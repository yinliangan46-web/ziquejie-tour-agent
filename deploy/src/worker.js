/**
 * 鹊渠 · 紫鹊界梯田 AI 自主行程智能体 —— Cloudflare Worker 后端
 *
 * - 静态前端由 wrangler [assets] 目录兜底返回；
 * - POST /api/agent 运行 L3 智能体循环，密钥从运行时环境 env.DEEPSEEK_API_KEY 读取，
 *   不进入前端、不进入仓库；无密钥或接口异常时走本地规则兜底，保证可演示。
 * - 已补齐：实时天气、会话记忆、结构校验、澄清追问、限流、trace、日历导出。
 */

import { DB } from './data.js';
import { getForecast } from './weather.js';
import { validateItinerary } from './validate.js';
import { buildICS } from './ics.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400'
};

function json(payload, status = 200, extra = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS, ...extra }
  });
}

/* ==================== 工具集 ==================== */
const toolDefinitions = [
  { type:'function', function:{ name:'search_attractions', description:'检索紫鹊界梯田景区内的观景台、古村、古道等景点。可按关键词或标签（日出/云海/日落/古村/徒步等）筛选。', parameters:{ type:'object', properties:{ keyword:{type:'string', description:'景点名称或描述关键词，可为空'}, tag:{type:'string', description:'标签，如 日出、云海、日落、古村、徒步，可为空'} }, required:[] } } },
  { type:'function', function:{ name:'get_weather_forecast', description:'查询紫鹊界梯田未来 1—3 天真实天气预报（天气、气温、降水概率、云量、日出日落时间），用于判断日出/云海/日落可行性。', parameters:{ type:'object', properties:{ days:{type:'number', description:'查询天数，1—3，默认 3'} }, required:[] } } },
  { type:'function', function:{ name:'list_foods', description:'列出紫鹊界 / 新化本地特色美食与农家菜。', parameters:{ type:'object', properties:{} } } },
  { type:'function', function:{ name:'list_lodgings', description:'列出景区内及新化县城的住宿选择（民宿 / 山庄 / 连锁酒店），可按预算或位置偏好筛选。', parameters:{ type:'object', properties:{ preference:{type:'string', description:'偏好，如 近日出机位、推窗见梯田、县城配套，可为空'} }, required:[] } } },
  { type:'function', function:{ name:'get_transport', description:'查询到达紫鹊界梯田的交通方案（自驾、高铁拼车、普速/大巴），可注明出发城市。', parameters:{ type:'object', properties:{ origin:{type:'string', description:'出发地城市，可为空'} }, required:[] } } },
  { type:'function', function:{ name:'get_ticket_info', description:'查询景区票务与优惠政策（免票 / 半票凭证类别）。', parameters:{ type:'object', properties:{} } } },
  { type:'function', function:{ name:'get_season_tips', description:'查询最佳观赏季节、灌水期 / 秋收期 / 云海规律及出行贴士。', parameters:{ type:'object', properties:{ month:{type:'string', description:'出行月份或时段，可为空'} }, required:[] } } }
];

function pick(list, keyword, tag) {
  let res = list;
  if (tag) res = res.filter(x => x.tags.some(t => t.includes(tag) || tag.includes(t)));
  if (keyword) { const k = keyword.toLowerCase(); res = res.filter(x => x.name.toLowerCase().includes(k) || x.desc.toLowerCase().includes(k) || (x.tags||[]).some(t => t.toLowerCase().includes(k))); }
  return res;
}

const handlers = {
  search_attractions(args) { const list = pick(DB.attractions, args.keyword, args.tag); return { count: list.length, attractions: list }; },
  async get_weather_forecast(args) { const res = await getForecast(args.days); if (!res.ok) throw new Error(res.data.error || '天气接口不可用'); return res.data; },
  list_foods() { return { foods: DB.foods }; },
  list_lodgings(args) { let list = DB.lodgings; if (args.preference) { const p = args.preference; const f = list.filter(x => x.tags.some(t => t.includes(p) || p.includes(t)) || x.area.includes(p)); if (f.length) list = f; } return { lodgings: list }; },
  get_transport(args) { let list = DB.transport; if (args.origin) list = list.map(t => ({ ...t, from: args.origin })); return { transport: list }; },
  get_ticket_info() { return DB.ticket; },
  get_season_tips(args) { let season = DB.seasonTips; if (args.month) { const m = args.month; const matched = season.filter(s => s.month.includes(m) || m.includes(s.month.slice(0,2))); if (matched.length) season = matched; } return { seasonTips: season, generalTips: DB.generalTips }; }
};

function summarize(name, data) {
  switch (name) {
    case 'search_attractions': return `命中 ${data.count} 个景点：${(data.attractions||[]).map(a=>a.name).join('、') || '无'}`;
    case 'get_weather_forecast': return data.error ? `天气获取失败：${data.error}` : `未来 ${data.days.length} 天实况预报已获取`;
    case 'list_foods': return `共 ${data.foods.length} 道本地美食`;
    case 'list_lodgings': return `共 ${data.lodgings.length} 个住宿选择`;
    case 'get_transport': return `共 ${data.transport.length} 种交通方案`;
    case 'get_ticket_info': return '已获取票务与优惠政策';
    case 'get_season_tips': return '已获取季节与出行贴士';
    default: return '工具已执行';
  }
}

async function execute(name, args = {}) {
  const handler = handlers[name];
  if (!handler) return { ok:false, data:{ error:`未知工具：${name}` }, summary:`未知工具 ${name}` };
  try {
    const data = await handler(args);
    return { ok:true, data, summary: summarize(name, data) };
  } catch (err) {
    return { ok:false, data:{ error:err.message }, summary:`${name} 执行失败：${err.message}` };
  }
}

/* ==================== 智能体循环 ==================== */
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
  "itinerary": [ { "day":"Day 1", "morning":"上午安排", "noon":"午餐", "afternoon":"下午安排", "evening":"傍晚/夜晚安排", "lodging":"当晚住宿", "food":"当日餐饮要点" } ],
  "budget": [ { "item":"项目", "note":"说明", "estimate":"估算或占位口径" } ],
  "tips": ["出行贴士"]
}`;

function safeParse(str) { if (!str) return {}; if (typeof str === 'object') return str; try { return JSON.parse(str); } catch { return {}; } }

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history.slice(-8)
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, 1500) }));
}

function loadSession(sessionId) {
  if (!sessionId) return null;
  const s = SESSIONS.get(sessionId);
  if (!s) return null;
  if (Date.now() - s.ts > SESSION_TTL) { SESSIONS.delete(sessionId); return null; }
  return s;
}

function saveSession(sessionId, profile, history) {
  if (!sessionId) return;
  if (SESSIONS.size > 200) SESSIONS.delete(SESSIONS.keys().next().value);
  SESSIONS.set(sessionId, { profile, history: history.slice(-12), ts: Date.now() });
}

function deriveProfile(history, input, base) {
  const p = {};
  if (base && typeof base === 'object') {
    ['origin', 'companions', 'diet'].forEach(k => { if (typeof base[k] === 'string' && base[k].trim()) p[k] = base[k].trim().slice(0, 20); });
    if (base.companion && !p.companions) p.companions = String(base.companion).trim().slice(0, 20);
    if (base.month) p.month = String(base.month).trim().slice(0, 20);
    if (base.days) p.days = Number(base.days);
    if (base.budget) p.budget = typeof base.budget === 'number' ? base.budget : String(base.budget).trim().slice(0, 20);
    if (Array.isArray(base.interests)) p.interests = base.interests.slice(0, 5);
  }
  const text = [...history.filter(m => m.role === 'user').map(m => m.content), input].join(' ');
  const days = text.match(/(\d+)\s*天/); if (days) p.days = Number(days[1]);
  const origin = text.match(/从\s*([\u4e00-\u9fa5]{2,8}?)\s*(?:出发|自驾|坐高铁|乘高铁|过来|去)/); if (origin) p.origin = origin[1];
  const companions = text.match(/(带老人|带小孩|孩子|亲子|情侣|朋友|独自|一个人)/); if (companions) p.companions = companions[1];
  const diet = text.match(/(不吃辣|素食|清真|忌口[^，。；]{0,10})/); if (diet) p.diet = diet[1];
  const budget = text.match(/预算\s*(\d{2,6})/); if (budget) p.budget = Number(budget[1]);
  const interests = ['日出', '云海', '日落', '摄影', '徒步', '古村', '星空'].filter(k => text.includes(k));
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

const CHAT_PATTERNS = [
  /^(你好|您好|hi|hello|hey|嗨|在吗|在不在)/i,
  /(你是谁|介绍一下你|你能做什么|你会什么|有什么功能|谢谢|感谢|再见|拜拜|叫什么名字|多大了)/
];
const TRIP_PATTERNS = [
  /(\d+\s*天|几天|行程|路线|线路|攻略|住宿|民宿|酒店|吃什么|美食|怎么去|交通|自驾|高铁|日出|云海|观景台|古村|古道|玩|游览|门票|季节|几月|几天几晚)/
];

function classifyIntent(text) {
  const t = (text || '').trim();
  if (TRIP_PATTERNS.some(re => re.test(t))) return 'trip';
  if (CHAT_PATTERNS.some(re => re.test(t))) return 'chat';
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

async function chat(messages, tools, env) {
  const key = env.DEEPSEEK_API_KEY;
  if (!key) return { ok:false, error:'未配置 DEEPSEEK_API_KEY，已切换本地规则兜底。', status:401 };
  const base = env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
  const model = env.DEEPSEEK_MODEL || 'deepseek-chat';
  const body = { model, messages, temperature:0.7, tools: tools.length ? tools : undefined, tool_choice: tools.length ? 'auto' : undefined };
  try {
    const resp = await fetch(`${base}/chat/completions`, {
      method:'POST',
      headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${key}` },
      body: JSON.stringify(body)
    });
    if (!resp.ok) { const text = await resp.text().catch(()=> ''); return { ok:false, error:`模型接口 ${resp.status}：${text.slice(0,200)}`, status:resp.status }; }
    const data = await resp.json();
    const msg = data.choices && data.choices[0] && data.choices[0].message;
    if (!msg) return { ok:false, error:'模型返回结构异常' };
    const toolCalls = (msg.tool_calls || []).map(tc => ({ id:tc.id, name:tc.function.name, args:safeParse(tc.function.arguments) }));
    return { ok:true, content:msg.content || '', toolCalls };
  } catch (err) {
    return { ok:false, error:`请求失败：${err.message}`, status:500 };
  }
}

function extractPayload(text) {
  if (!text) return null;
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1] : text;
  const start = candidate.indexOf('{'), end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try { const obj = JSON.parse(candidate.slice(start, end+1)); return (obj.itinerary || obj.summary) ? obj : null; }
  catch { return null; }
}

function fallbackPlan(userInput, profile = {}) {
  const days = profile.days ? Math.min(3, Math.max(1, Number(profile.days))) : 2;
  const from = profile.origin ? `从${profile.origin}出发，` : '';
  const itinerary = [];
  if (days === 1) {
    itinerary.push({ day:'Day 1（一日精简）', morning:'入园后先到长石梯田观景台，认识整片梯田格局与千年自流灌溉水系。', noon:'农家午餐：新化三合汤、山笋炒腊肉、紫鹊界贡米。', afternoon:'午后到月牙山观景台拍梯田曲线，顺光时线条感最好。', evening:'八卦冲观景台看日落与八卦阵型，随后返程或下山至新化县城。', lodging:'当日往返；如需过夜可住新化县城连锁酒店。', food:'午餐山里农家菜，返程前可在县城嗦向东街红汤牛肉粉。' });
  } else {
    itinerary.push({ day:'Day 1（古村与日落线）', morning:'抵达景区、办理入住；游正龙古村看梅山古民居，在石板巷里慢慢走。', noon:'农家午餐：水车鱼冻、坛子粉蒸肉、柴火腊肉。', afternoon:'瑶人冲观景台探访瑶寨遗迹与灌溉渠小道，午后侧光拍梯田肌理。', evening:'八卦冲观景台看日落与八卦阵型梯田，回民宿歇脚。', lodging:'石丰村 / 正龙古村民宿，推窗见梯田，含农家早餐。', food:'三餐以山里农家菜为主，晚餐可加猪血丸子、梅山擂茶。' });
    itinerary.push({ day:'Day 2（日出与云海线）', morning:'清晨 5:30 出发，丫髻寨观景台看日出晨雾与云海（出发前先看实时天气）。', noon:'民宿早餐后下山，农家午餐：柴火土鸡汤、时令山笋。', afternoon:'九龙坡观景台拍龙鳞曲线与村落同框，光线柔和时收尾。', evening:'收拾返程；途经县城可尝向东街红汤牛肉粉、杯子糕。', lodging:'第二晚如需续住，仍住景区内民宿；否则返程。', food:'早餐民宿稀饭腊肉，午餐农家土菜，小吃蒿子粑粑、雪花丸子。' });
    if (days === 3) {
      itinerary.push({ day:'Day 3（深度慢游）', morning:'睡到自然醒，沿秦人古道慢徒步，观察自流灌溉石渠与梯田水系。', noon:'古村民家午餐：粉蒸肉、贡米饭、时令野菜。', afternoon:'月牙山观景台补拍前两日光线不理想的曲线机位。', evening:'整理影像，傍晚在民宿附近看暮色梯田后返程。', lodging:'无（当日返程）。', food:'以乡土小吃与农家菜为主，避免与前两日重复。' });
    }
  }
  return {
    title:`紫鹊界梯田 ${days} 天自主规划行程`,
    summary:`${from}围绕紫鹊界梯田世界灌溉遗产核心景观，按 ${days} 天节奏编排：日出云海观景台、古村民俗、梯田曲线与日落机位串联成顺路环线；每日核心点位不超过 3 个，餐饮以新化本地农家菜为主，住宿就近日出机位。景点与餐饮信息来自景区知识库，票价以当日公示为准；天气与日出概率请以实时预报和当天实况为准。`,
    itinerary,
    budget: [
      { item:'门票', note:'免票 / 半票需带相应凭证（儿童、老人、军人、残疾人、记者、学生等）', estimate:'占位估算，以景区售票窗口或官方平台当日公示为准' },
      { item:'住宿', note:'景区民宿约 100—400 元/晚，县城连锁酒店约 140—260 元/晚', estimate:'按档位与旺淡季浮动' },
      { item:'餐饮', note:'山里农家餐人均约 40—60 元；县城早餐 10—20 元', estimate:'按人数与餐次估算' },
      { item:'交通', note:'自驾油费过路费；高铁至新化南站后拼车人均约 30 元', estimate:'按出发地与出行方式估算' }
    ],
    tips: DB.generalTips,
    pois: DB.attractions.map(a => ({ name:a.name, lng:a.lng, lat:a.lat, panoUrl:a.panoUrl, img:a.img, category:a.category, bestTime:a.bestTime, tags:a.tags, desc:a.desc, tip:a.tip })),
    foods: DB.foods,
    lodgings: DB.lodgings,
    transports: DB.transport
  };
}

async function runAgent(userInput, env, options = {}) {
  const startedAt = Date.now();
  const traceId = (globalThis.crypto && globalThis.crypto.randomUUID && globalThis.crypto.randomUUID()) || `t-${Date.now()}`;
  const intent = classifyIntent(userInput);

  const session = loadSession(options.sessionId);
  const clientHistory = sanitizeHistory(options.history);
  const history = clientHistory.length ? clientHistory : (session ? session.history : []);
  const profile = deriveProfile(history, userInput, {
    ...(session && session.profile),
    ...(options.profile && typeof options.profile === 'object' ? options.profile : (options.prefs && typeof options.prefs === 'object' ? options.prefs : {}))
  });
  const memory = { profile, turns: history.filter(m => m.role === 'user').length };

  const finish = (payload) => {
    payload.memory = memory;
    if (payload.validation && Array.isArray(payload.validation.issues) && payload.validation.issues.length) {
      payload.quality = { ok: payload.validation.ok, warnings: payload.validation.issues.map(i => i.msg) };
    }
    const prevMeta = payload.meta || {};
    payload.meta = {
      traceId,
      mode: payload.mode,
      rounds: prevMeta.rounds || 0,
      toolCalls: prevMeta.toolCalls || 0,
      elapsedMs: Date.now() - startedAt,
      model: env.DEEPSEEK_MODEL || 'deepseek-chat'
    };
    const assistantText = payload.mode === 'chat' ? payload.reply
      : payload.mode === 'clarify' ? payload.question
      : (payload.summary || payload.answer || '');
    saveSession(options.sessionId, profile, [
      ...history,
      { role:'user', content:userInput },
      { role:'assistant', content:String(assistantText).slice(0, 1500) }
    ]);
    try {
      console.log(JSON.stringify({
        event:'agent_trace', traceId, mode:payload.mode, intent,
        rounds:payload.meta.rounds, toolCalls:payload.meta.toolCalls,
        elapsedMs:payload.meta.elapsedMs, messageLength:userInput.length,
        hasKey:Boolean(env.DEEPSEEK_API_KEY)
      }));
    } catch (e) {}
    return payload;
  };

  if (intent === 'chat') return finish({ mode:'chat', reply:chatReply() });

  if (needsClarify(userInput, profile)) {
    return finish({
      mode:'clarify',
      question:'为了排得准一点，先确认两件事：玩几天、从哪里出发？有偏好也可以一起说。',
      options: [
        '2 天 1 晚，从长沙自驾，想看日出云海',
        '1 天，从新化县城出发，轻松打卡',
        '3 天，带老人慢慢玩，住景区民宿'
      ]
    });
  }

  // 实时感知：主动拉一次天气（模型调用工具时再覆盖）
  let wx = await getForecast(3);

  const fallbackResponse = (extra = {}) => {
    const payload = fallbackPlan(userInput, profile);
    const validation = validateItinerary(payload, userInput, DB.attractions);
    return finish({ mode:'fallback', plan:[], steps:[], answer:payload.summary, ...payload, validation, weather:wx, ...extra });
  };

  if (!env.DEEPSEEK_API_KEY) return fallbackResponse();

  const messages = [
    { role:'system', content:buildSystemPrompt(profile, wx) },
    ...history,
    { role:'user', content:userInput }
  ];

  const steps = [], plan = [], pois = [];
  let foods = [], lodgings = [], transports = [];
  const seenPoi = new Set();
  let finalPayload = null, validation = null, lastContent = '';
  let toolCalls = 0, rounds = 0, repaired = false;

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    rounds = round;
    const res = await chat(messages, toolDefinitions, env);
    if (!res.ok) return fallbackResponse({ agentError:res.error });
    lastContent = res.content;
    if (res.content && res.content.trim()) plan.push({ round, thought:res.content.trim() });

    if (res.toolCalls && res.toolCalls.length) {
      messages.push({ role:'assistant', content:res.content || '', tool_calls:res.toolCalls.map(tc => ({ id:tc.id, type:'function', function:{ name:tc.name, arguments:JSON.stringify(tc.args) } })) });
      for (const call of res.toolCalls) {
        toolCalls++;
        const exec = await execute(call.name, call.args);
        steps.push({ tool:call.name, args:call.args, summary:exec.summary, ok:exec.ok });
        if (call.name === 'get_weather_forecast' && exec.ok) {
          wx = { ok:true, data:exec.data, summary:(exec.data.days||[]).map(x => `${x.date.slice(5)} ${x.weather} ${x.tempMin}~${x.tempMax}℃ 降水${x.rainProb}% 云量${x.cloudCover}%`).join('；') };
        }
        if (call.name === 'search_attractions' && Array.isArray(exec.data.attractions)) {
          for (const a of exec.data.attractions) {
            if (a.lng && a.lat && !seenPoi.has(a.name)) {
              seenPoi.add(a.name);
              pois.push({ name:a.name, lng:a.lng, lat:a.lat, panoUrl:a.panoUrl || '', img:a.img || '', category:a.category, bestTime:a.bestTime, tags:a.tags, desc:a.desc, tip:a.tip });
            }
          }
        }
        if (call.name === 'list_foods' && Array.isArray(exec.data.foods)) foods = exec.data.foods;
        if (call.name === 'list_lodgings' && Array.isArray(exec.data.lodgings)) lodgings = exec.data.lodgings;
        if (call.name === 'get_transport' && Array.isArray(exec.data.transport)) transports = exec.data.transport;
        messages.push({ role:'tool', tool_call_id:call.id, content:JSON.stringify(exec.data).slice(0, 4000) });
      }
      continue;
    }

    const payload = extractPayload(res.content);
    if (!payload) break;

    const v = validateItinerary(payload, userInput, DB.attractions);
    if (!v.ok && !repaired) {
      repaired = true;
      messages.push({ role:'assistant', content:res.content || '' });
      messages.push({ role:'user', content:`【系统校验未通过】\n${v.issues.filter(i => i.level === 'error').map(i => `- ${i.msg}`).join('\n')}\n请修正后只输出最终 JSON，不要解释。` });
      continue;
    }

    finalPayload = payload;
    validation = v;
    break;
  }

  if (!finalPayload) {
    const fallback = fallbackPlan(userInput, profile);
    fallback.summary = (lastContent || fallback.summary) + '（注：模型未按契约返回结构化结果，已按规则整理）';
    validation = validateItinerary(fallback, userInput, DB.attractions);
    return finish({ mode:'llm', plan, steps, answer:fallback.summary, ...fallback, validation, weather:wx, meta:{ rounds, toolCalls } });
  }

  return finish({
    mode:'llm', plan, steps, answer:finalPayload.summary || lastContent, ...finalPayload,
    validation, weather:wx, meta:{ rounds, toolCalls },
    pois: pois.length ? pois : (finalPayload.pois || []),
    foods: foods.length ? foods : (finalPayload.foods || []),
    lodgings: lodgings.length ? lodgings : (finalPayload.lodgings || []),
    transports: transports.length ? transports : (finalPayload.transports || [])
  });
}

/* ==================== 护栏：限流 ==================== */
const RATE_WINDOW = 5 * 60 * 1000;
const RATE_MAX = 30;
const RATE_BUCKETS = new Map();

function rateLimit(ip) {
  const now = Date.now();
  const bucket = RATE_BUCKETS.get(ip);
  if (!bucket || now > bucket.resetAt) {
    RATE_BUCKETS.set(ip, { count:1, resetAt:now + RATE_WINDOW });
    return { ok:true };
  }
  bucket.count++;
  if (bucket.count > RATE_MAX) return { ok:false, retryAfter:Math.ceil((bucket.resetAt - now) / 1000) };
  return { ok:true };
}

async function handleAgent(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const limit = rateLimit(ip);
  if (!limit.ok) return json({ error:`请求过于频繁，请 ${limit.retryAfter} 秒后再试` }, 429);

  try {
    const raw = await request.text();
    if (raw.length > 256 * 1024) return json({ error:'请求体过大' }, 413);
    const { message, sessionId, history, profile, prefs } = JSON.parse(raw || '{}');
    if (!message || typeof message !== 'string' || !message.trim()) return json({ error:'message 不能为空' }, 400);
    if (message.length > 1000) return json({ error:'需求描述请控制在 1000 字以内' }, 400);
    const result = await runAgent(message.trim(), env, { sessionId, history, profile, prefs });
    return json(result);
  } catch (err) {
    return json({ error:err.message }, 500);
  }
}

async function handleIcs(request) {
  try {
    const raw = await request.text();
    const body = JSON.parse(raw || '{}');
    if (!Array.isArray(body.itinerary) || !body.itinerary.length) return json({ error:'itinerary 不能为空' }, 400);
    const ics = buildICS({
      title: body.title,
      startDate: body.startDate,
      itinerary: body.itinerary,
      tips: Array.isArray(body.tips) ? body.tips.slice(0, 20) : []
    });
    return new Response(ics, {
      status: 200,
      headers: {
        'Content-Type':'text/calendar; charset=utf-8',
        'Content-Disposition':'attachment; filename="quequ-itinerary.ics"',
        ...CORS_HEADERS
      }
    });
  } catch (err) {
    return json({ error:err.message }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status:204, headers:CORS_HEADERS });
    if (request.method === 'POST' && url.pathname === '/api/agent') return handleAgent(request, env);
    if (request.method === 'POST' && url.pathname === '/api/itinerary/ics') return handleIcs(request);
    if (request.method === 'GET') {
      if (env.ASSETS) return env.ASSETS.fetch(request);
      return new Response('静态资源尚未挂载到运行时', { status:502, headers:{ 'Content-Type':'text/plain; charset=utf-8' } });
    }
    return new Response('Method Not Allowed', { status:405, headers:CORS_HEADERS });
  }
};
