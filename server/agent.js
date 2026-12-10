/**
 * L3 自主智能体核心循环
 * 能力对应课程判定：
 *  - 自己拆任务：把用户需求拆成景点 / 交通 / 餐饮 / 住宿 / 票务 / 贴士 / 编排等子任务
 *  - 调工具：通过 function calling 调用本地知识库工具 + 实时天气
 *  - 多步交付：多轮收集信息后，一次性交付结构化行程单 + 报价 + 贴士，并做结构校验
 *
 * 本轮补齐：实时天气感知、会话记忆、可验证规划、澄清追问、trace。
 */

const crypto = require('crypto');
const llm = require('./llm');
const tools = require('./tools');
const db = require('./data');
const weather = require('./weather');
const { validateItinerary } = require('./validate');

const MAX_ROUNDS = 6;
const SESSION_TTL = 30 * 60 * 1000;
const SESSIONS = new Map();

const BASE_PROMPT = `你是「鹊渠」，紫鹊界梯田自主行程智能体，服务于湖南娄底新化紫鹊界梯田景区。名字取自景区灵鹊与千年自流灌溉的水圳：鹊为向导，渠串联脉络；请以“鹊渠”自称。
你属于严格意义上的 L3 自主智能体：能自己拆解任务、调用工具、并多步完成一整件行程规划。

工作规范：
1. 先理解用户需求：出行天数、人数、出发地、同行人偏好、预算与出行月份；结合系统提供的【用户画像】与历史对话，不要重复追问已经说过的信息。只有在关键信息完全缺失且无法合理默认时，才提出一个简短的澄清问题。
2. 主动拆解子任务：景点调研、实时天气、到达交通、本地餐饮、住宿安排、票务优惠、季节贴士、行程编排。按需调用工具获取真实信息。
3. 景点、美食、住宿、交通只能来自工具返回结果，禁止编造不存在的点位；门票等易变价格不要写死金额，注明“以景区当日公示为准”。
4. 涉及日出 / 云海 / 日落时，必须参考【实时天气】或调用 get_weather_forecast，并明确说明“天气预报仅供参考，能否看到以当天实况为准”；天气不利时给出备选方案。
5. 行程编排规则：每日核心点位不超过 3 个，注意顺路、避免折返；日期少（1—2 天）每日 2 个左右核心景点；每日餐饮尽量不重复；住宿优先就近日出机位或推窗见梯田的民宿。
6. 信息收集齐全后，再进入交付轮：只输出一个最终 JSON 对象，不要输出多余解释。

最终交付 JSON 契约（字段名保持一致）：
{
  "title": "行程标题",
  "summary": "一段自然语言总览，涵盖亮点、节奏与适合人群",
  "itinerary": [
    {
      "day": "Day 1",
      "morning": "上午安排（景点 + 时间/看点）",
      "noon": "午餐（菜品或类别）",
      "afternoon": "下午安排",
      "evening": "傍晚/夜晚安排",
      "lodging": "当晚住宿类型与位置",
      "food": "当日餐饮要点"
    }
  ],
  "budget": [
    { "item": "项目", "note": "说明", "estimate": "估算或占位口径" }
  ],
  "tips": ["出行贴士"]
}`;

/* ---------------- 会话记忆 ---------------- */

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .slice(-8)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
}

function loadSession(sessionId) {
  if (!sessionId) return null;
  const s = SESSIONS.get(sessionId);
  if (!s) return null;
  if (Date.now() - s.ts > SESSION_TTL) {
    SESSIONS.delete(sessionId);
    return null;
  }
  return s;
}

function saveSession(sessionId, profile, history) {
  if (!sessionId) return;
  if (SESSIONS.size > 200) {
    const first = SESSIONS.keys().next().value;
    SESSIONS.delete(first);
  }
  SESSIONS.set(sessionId, { profile, history: history.slice(-12), ts: Date.now() });
}

function deriveProfile(history, input, base) {
  const p = {};
  if (base && typeof base === 'object') {
    ['origin', 'companions', 'diet'].forEach((k) => {
      if (typeof base[k] === 'string' && base[k].trim()) p[k] = base[k].trim().slice(0, 20);
    });
    if (base.companion && !p.companions) p.companions = String(base.companion).trim().slice(0, 20);
    if (base.month) p.month = String(base.month).trim().slice(0, 20);
    if (base.days) p.days = Number(base.days);
    if (base.budget) p.budget = typeof base.budget === 'number' ? base.budget : String(base.budget).trim().slice(0, 20);
    if (Array.isArray(base.interests)) p.interests = base.interests.slice(0, 5);
  }

  const text = [...history.filter((m) => m.role === 'user').map((m) => m.content), input].join(' ');

  const days = text.match(/(\d+)\s*天/);
  if (days) p.days = Number(days[1]);
  const origin = text.match(/从\s*([\u4e00-\u9fa5]{2,8}?)\s*(?:出发|自驾|坐高铁|乘高铁|过来|去)/);
  if (origin) p.origin = origin[1];
  const companions = text.match(/(带老人|带小孩|孩子|亲子|情侣|朋友|独自|一个人)/);
  if (companions) p.companions = companions[1];
  const diet = text.match(/(不吃辣|素食|清真|忌口[^，。；]{0,10})/);
  if (diet) p.diet = diet[1];
  const budget = text.match(/预算\s*(\d{2,6})/);
  if (budget) p.budget = Number(budget[1]);

  const interests = ['日出', '云海', '日落', '摄影', '徒步', '古村', '星空'].filter((k) => text.includes(k));
  if (interests.length) p.interests = [...new Set([].concat(p.interests || [], interests))].slice(0, 5);

  if (p.days) p.days = Math.min(10, Math.max(1, p.days));
  return p;
}

function profileLines(profile) {
  const lines = [];
  if (profile.days) lines.push(`出行天数：${profile.days} 天`);
  if (profile.origin) lines.push(`出发地：${profile.origin}`);
  if (profile.companions) lines.push(`同行人：${profile.companions}`);
  if (profile.month) lines.push(`出行月份：${profile.month}`);
  if (profile.diet) lines.push(`饮食偏好：${profile.diet}`);
  if (profile.budget) lines.push(`预算：约 ${profile.budget} 元`);
  if (profile.interests && profile.interests.length) lines.push(`兴趣：${profile.interests.join('、')}`);
  return lines;
}

function buildSystemPrompt(profile, wx) {
  let prompt = BASE_PROMPT;
  const facts = profileLines(profile);
  if (facts.length) {
    prompt += `\n\n【用户画像（同一会话记忆，来自历史对话，直接使用，不要重复追问）】\n- ${facts.join('\n- ')}`;
  }
  if (wx && wx.ok) {
    prompt += `\n\n【实时天气（Open-Meteo，${wx.data.fetchedAt}，预报仅供参考）】\n${wx.summary}\n安排日出 / 云海 / 日落时结合天气，并向用户说明以当天实况为准。`;
  } else if (wx) {
    prompt += `\n\n【实时天气】暂不可用（${wx.summary}）。不要编造天气数据。`;
  }
  return prompt;
}

/* ---------------- 意图与澄清 ---------------- */

const CHAT_PATTERNS = [
  /^(你好|您好|hi|hello|hey|嗨|在吗|在不在)/i,
  /(你是谁|介绍一下你|你能做什么|你会什么|有什么功能|谢谢|感谢|再见|拜拜|叫什么名字|多大了)/
];
const TRIP_PATTERNS = [
  /(\d+\s*天|几天|行程|路线|线路|攻略|住宿|民宿|酒店|吃什么|美食|怎么去|交通|自驾|高铁|日出|云海|观景台|古村|古道|玩|游览|门票|季节|几月|几天几晚)/
];

function classifyIntent(text) {
  const t = (text || '').trim();
  if (TRIP_PATTERNS.some((re) => re.test(t))) return 'trip';
  if (CHAT_PATTERNS.some((re) => re.test(t))) return 'chat';
  return 'trip';
}

function needsClarify(input, profile) {
  const msg = String(input || '').trim();
  if (!msg) return false;
  const hasDays = /(\d+\s*天|一天|两天|三天|四天|周末)/.test(msg) || profile.days;
  const hasOrigin = /从[\u4e00-\u9fa5]{2,6}/.test(msg) || profile.origin;
  const hasPref = /(日出|日落|云海|老人|孩子|亲子|情侣|摄影|徒步|古村|不吃辣|预算|民宿|美食)/.test(msg) ||
    (profile.interests && profile.interests.length) || profile.diet || profile.companions;
  return msg.length <= 20 && !hasDays && !hasOrigin && !hasPref;
}

function chatReply() {
  return '你好，我是鹊渠，紫鹊界梯田的 AI 行程向导。告诉我出行天数、出发地、同行人和偏好（比如想看日出云海、住推窗见梯田的民宿、不吃辣、带老人等）。我会查实时天气、检索本地知识库，再为你编排一份可校验、可加进日历的完整行程。';
}

/* ---------------- 主循环 ---------------- */

async function runAgent(userInput, options = {}) {
  const startedAt = Date.now();
  const traceId = (crypto.randomUUID && crypto.randomUUID()) || `t-${Date.now()}`;
  const intent = classifyIntent(userInput);

  const session = loadSession(options.sessionId);
  const clientHistory = sanitizeHistory(options.history);
  const history = clientHistory.length ? clientHistory : (session ? session.history : []);
  const profile = deriveProfile(history, userInput, {
    ...(session && session.profile),
    ...(options.profile && typeof options.profile === 'object' ? options.profile : (options.prefs && typeof options.prefs === 'object' ? options.prefs : {}))
  });
  const memory = {
    profile,
    turns: history.filter((m) => m.role === 'user').length
  };

  const finish = (payload) => {
    payload.memory = memory;
    if (payload.validation && Array.isArray(payload.validation.issues) && payload.validation.issues.length) {
      payload.quality = { ok: payload.validation.ok, warnings: payload.validation.issues.map((i) => i.msg) };
    }
    payload.meta = {
      traceId,
      mode: payload.mode,
      rounds: payload.meta ? payload.meta.rounds : 0,
      toolCalls: payload.meta ? payload.meta.toolCalls : 0,
      elapsedMs: Date.now() - startedAt,
      model: process.env.DEEPSEEK_MODEL || 'deepseek-chat'
    };
    const assistantText = payload.mode === 'chat'
      ? payload.reply
      : payload.mode === 'clarify'
        ? payload.question
        : (payload.summary || payload.answer || '');
    saveSession(options.sessionId, profile, [
      ...history,
      { role: 'user', content: userInput },
      { role: 'assistant', content: String(assistantText).slice(0, 1500) }
    ]);
    try {
      console.log(JSON.stringify({
        event: 'agent_trace',
        traceId,
        mode: payload.mode,
        intent,
        rounds: payload.meta.rounds,
        toolCalls: payload.meta.toolCalls,
        elapsedMs: payload.meta.elapsedMs,
        messageLength: userInput.length,
        hasKey: llm.hasKey()
      }));
    } catch (e) {}
    return payload;
  };

  if (intent === 'chat') {
    return finish({ mode: 'chat', reply: chatReply() });
  }

  if (needsClarify(userInput, profile)) {
    return finish({
      mode: 'clarify',
      question: '为了排得准一点，先确认两件事：玩几天、从哪里出发？有偏好也可以一起说。',
      options: [
        '2 天 1 晚，从长沙自驾，想看日出云海',
        '1 天，从新化县城出发，轻松打卡',
        '3 天，带老人慢慢玩，住景区民宿'
      ]
    });
  }

  // 实时感知：主动拉一次天气（模型调用工具时再覆盖）
  let wx = null;
  if (!options.skipWeather) wx = await weather.getForecast(3);

  const fallbackResponse = (extra = {}) => {
    const payload = fallbackPlan(userInput, profile);
    const validation = validateItinerary(payload, userInput, db.attractions);
    return finish({
      mode: 'fallback',
      plan: [],
      steps: [],
      answer: payload.summary,
      ...payload,
      validation,
      weather: wx,
      ...extra
    });
  };

  if (!llm.hasKey()) {
    return fallbackResponse();
  }

  const messages = [
    { role: 'system', content: buildSystemPrompt(profile, wx) },
    ...history,
    { role: 'user', content: userInput }
  ];

  const steps = [];
  const plan = [];
  const pois = [];
  const seenPoi = new Set();
  let foods = [];
  let lodgings = [];
  let transports = [];
  let finalPayload = null;
  let validation = null;
  let lastContent = '';
  let toolCalls = 0;
  let rounds = 0;
  let repaired = false;

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    rounds = round;
    const res = await llm.chat(messages, tools.toolDefinitions);

    if (!res.ok) {
      return fallbackResponse({ agentError: res.error });
    }

    lastContent = res.content;
    if (res.content && res.content.trim()) {
      plan.push({ round, thought: res.content.trim() });
    }

    if (res.toolCalls && res.toolCalls.length) {
      messages.push({
        role: 'assistant',
        content: res.content || '',
        tool_calls: res.toolCalls.map((tc) => ({
          id: tc.id,
          type: 'function',
          function: { name: tc.name, arguments: JSON.stringify(tc.args) }
        }))
      });

      for (const call of res.toolCalls) {
        toolCalls++;
        const exec = await tools.execute(call.name, call.args);
        steps.push({ tool: call.name, args: call.args, summary: exec.summary, ok: exec.ok });
        if (call.name === 'get_weather_forecast' && exec.ok) {
          wx = { ok: true, data: exec.data, summary: (exec.data.days || []).map((x) =>
            `${x.date.slice(5)} ${x.weather} ${x.tempMin}~${x.tempMax}℃ 降水${x.rainProb}% 云量${x.cloudCover}%`
          ).join('；') };
        }
        if (call.name === 'search_attractions' && Array.isArray(exec.data.attractions)) {
          for (const a of exec.data.attractions) {
            if (a.lng && a.lat && !seenPoi.has(a.name)) {
              seenPoi.add(a.name);
              pois.push({
                name: a.name, lng: a.lng, lat: a.lat, category: a.category,
                bestTime: a.bestTime, tags: a.tags, desc: a.desc, tip: a.tip
              });
            }
          }
        }
        if (call.name === 'list_foods' && Array.isArray(exec.data.foods)) foods = exec.data.foods;
        if (call.name === 'list_lodgings' && Array.isArray(exec.data.lodgings)) lodgings = exec.data.lodgings;
        if (call.name === 'get_transport' && Array.isArray(exec.data.transport)) transports = exec.data.transport;
        messages.push({
          role: 'tool',
          tool_call_id: call.id,
          content: JSON.stringify(exec.data).slice(0, 4000)
        });
      }
      continue;
    }

    const payload = extractPayload(res.content);
    if (!payload) break;

    const v = validateItinerary(payload, userInput, db.attractions);
    if (!v.ok && !repaired) {
      // 自动修复：把校验失败项回灌给模型，要求重排一次
      repaired = true;
      messages.push({ role: 'assistant', content: res.content || '' });
      messages.push({
        role: 'user',
        content: `【系统校验未通过】\n${v.issues.filter((i) => i.level === 'error').map((i) => `- ${i.msg}`).join('\n')}\n请修正后只输出最终 JSON，不要解释。`
      });
      continue;
    }

    finalPayload = payload;
    validation = v;
    break;
  }

  if (!finalPayload) {
    const fallback = fallbackPlan(userInput, profile);
    fallback.summary = (lastContent || fallback.summary) + '（注：模型未按契约返回结构化结果，已按规则整理）';
    validation = validateItinerary(fallback, userInput, db.attractions);
    return finish({
      mode: 'llm',
      plan,
      steps,
      answer: fallback.summary,
      ...fallback,
      validation,
      weather: wx,
      meta: { rounds, toolCalls }
    });
  }

  return finish({
    mode: 'llm',
    plan,
    steps,
    answer: finalPayload.summary || lastContent,
    ...finalPayload,
    validation,
    weather: wx,
    meta: { rounds, toolCalls },
    pois: pois.length ? pois : (finalPayload.pois || []),
    foods: foods.length ? foods : (finalPayload.foods || []),
    lodgings: lodgings.length ? lodgings : (finalPayload.lodgings || []),
    transports: transports.length ? transports : (finalPayload.transports || [])
  });
}

/** 从文本中抽取最终 JSON 对象 */
function extractPayload(text) {
  if (!text) return null;
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1] : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const obj = JSON.parse(candidate.slice(start, end + 1));
    if (obj.itinerary || obj.summary) return obj;
    return null;
  } catch {
    return null;
  }
}

/** 本地规则兜底：无 key / 接口异常时仍能产出完整行程，且每日点位 ≤3 */
function fallbackPlan(userInput, profile = {}) {
  const days = profile.days ? Math.min(3, Math.max(1, Number(profile.days))) : 2;
  const from = profile.origin ? `从${profile.origin}出发，` : '';

  const itinerary = [];
  if (days === 1) {
    itinerary.push({
      day: 'Day 1（一日精简）',
      morning: '入园后先到长石梯田观景台，认识整片梯田格局与千年自流灌溉水系。',
      noon: '农家午餐：新化三合汤、山笋炒腊肉、紫鹊界贡米。',
      afternoon: '午后到月牙山观景台拍梯田曲线，顺光时线条感最好。',
      evening: '八卦冲观景台看日落与八卦阵型，随后返程或下山至新化县城。',
      lodging: '当日往返；如需过夜可住新化县城连锁酒店。',
      food: '午餐山里农家菜，返程前可在县城嗦向东街红汤牛肉粉。'
    });
  } else {
    itinerary.push({
      day: 'Day 1（古村与日落线）',
      morning: '抵达景区、办理入住；游正龙古村看梅山古民居，在石板巷里慢慢走。',
      noon: '农家午餐：水车鱼冻、坛子粉蒸肉、柴火腊肉。',
      afternoon: '瑶人冲观景台探访瑶寨遗迹与灌溉渠小道，午后侧光拍梯田肌理。',
      evening: '八卦冲观景台看日落与八卦阵型梯田，回民宿歇脚。',
      lodging: '石丰村 / 正龙古村民宿，推窗见梯田，含农家早餐。',
      food: '三餐以山里农家菜为主，晚餐可加猪血丸子、梅山擂茶。'
    });
    itinerary.push({
      day: 'Day 2（日出与云海线）',
      morning: '清晨 5:30 出发，丫髻寨观景台看日出晨雾与云海（出发前先看实时天气）。',
      noon: '民宿早餐后下山，农家午餐：柴火土鸡汤、时令山笋。',
      afternoon: '九龙坡观景台拍龙鳞曲线与村落同框，光线柔和时收尾。',
      evening: '收拾返程；途经县城可尝向东街红汤牛肉粉、杯子糕。',
      lodging: '第二晚如需续住，仍住景区内民宿；否则返程。',
      food: '早餐民宿稀饭腊肉，午餐农家土菜，小吃蒿子粑粑、雪花丸子。'
    });
    if (days === 3) {
      itinerary.push({
        day: 'Day 3（深度慢游）',
        morning: '睡到自然醒，沿秦人古道慢徒步，观察自流灌溉石渠与梯田水系。',
        noon: '古村民家午餐：粉蒸肉、贡米饭、时令野菜。',
        afternoon: '月牙山观景台补拍前两日光线不理想的曲线机位。',
        evening: '整理影像，傍晚在民宿附近看暮色梯田后返程。',
        lodging: '无（当日返程）。',
        food: '以乡土小吃与农家菜为主，避免与前两日重复。'
      });
    }
  }

  return {
    title: `紫鹊界梯田 ${days} 天自主规划行程`,
    summary: `${from}围绕紫鹊界梯田世界灌溉遗产核心景观，按 ${days} 天节奏编排：日出云海观景台、古村民俗、梯田曲线与日落机位串联成顺路环线；每日核心点位不超过 3 个，餐饮以新化本地农家菜为主，住宿就近日出机位。景点与餐饮信息来自景区知识库，票价以当日公示为准；天气与日出概率请以实时预报和当天实况为准。`,
    itinerary,
    budget: [
      { item: '门票', note: '免票 / 半票需带相应凭证（儿童、老人、军人、残疾人、记者、学生等）', estimate: '占位估算，以景区售票窗口或官方平台当日公示为准' },
      { item: '住宿', note: '景区民宿约 100—400 元/晚，县城连锁酒店约 140—260 元/晚', estimate: '按档位与旺淡季浮动' },
      { item: '餐饮', note: '山里农家餐人均约 40—60 元；县城早餐 10—20 元', estimate: '按人数与餐次估算' },
      { item: '交通', note: '自驾油费过路费；高铁至新化南站后拼车人均约 30 元', estimate: '按出发地与出行方式估算' }
    ],
    tips: db.generalTips,
    pois: db.attractions.map((a) => ({
      name: a.name, lng: a.lng, lat: a.lat, category: a.category
    }))
  };
}

module.exports = { runAgent };
