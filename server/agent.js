/**
 * L3 自主智能体核心循环
 * 能力对应课程判定：
 *  - 自己拆任务：把用户需求拆成景点 / 交通 / 餐饮 / 住宿 / 票务 / 贴士 / 编排等子任务
 *  - 调工具：通过 function calling 调用本地知识库工具
 *  - 多步交付：多轮收集信息后，一次性交付结构化行程单 + 报价 + 贴士
 */

const llm = require('./llm');
const tools = require('./tools');
const db = require('./data');

const MAX_ROUNDS = 6;

const SYSTEM_PROMPT = `你是「鹊渠」，紫鹊界梯田自主行程智能体，服务于湖南娄底新化紫鹊界梯田景区。名字取自景区灵鹊与千年自流灌溉的水圳：鹊为向导，渠串联脉络；请以“鹊渠”自称。
你属于严格意义上的 L3 自主智能体：能自己拆解任务、调用工具、并多步完成一整件行程规划。

工作规范：
1. 先理解用户需求：出行天数、人数、出发地、同行人偏好、预算与出行月份；信息不足时按合理默认处理，不要反复追问。
2. 主动拆解子任务：景点调研、到达交通、本地餐饮、住宿安排、票务优惠、季节贴士、行程编排。按需调用下面提供的工具获取真实信息。
3. 景点、美食、住宿、交通只能来自工具返回结果，禁止编造不存在的点位；门票等易变价格不要写死金额，注明“以景区当日公示为准”。
4. 行程编排规则：天数少（1—2 天）每日安排 2 个左右核心景点；天数多则每日 1 个深度点位，避免赶路；每日餐饮尽量不重复；住宿优先就近日出机位或推窗见梯田的民宿。
5. 信息收集齐全后，再进入交付轮：只输出一个最终 JSON 对象，不要输出多余解释。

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

let _verify = null;
async function getVerify() {
  if (!_verify) _verify = await import('../worker/src/verify.mjs'); // 与 Worker 共用同一份自检实现
  return _verify;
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
  if (TRIP_PATTERNS.some((re) => re.test(t))) return 'trip';
  if (CHAT_PATTERNS.some((re) => re.test(t))) return 'chat';
  return 'trip';
}

async function runAgent(userInput, mem = {}) {
  const { checkPlan, repairInstruction } = await getVerify();

  if (classifyIntent(userInput) === 'chat') {
    return { mode: 'chat', reply: '你好，我是鹊渠，紫鹊界梯田的 AI 行程向导。你可以告诉我天数、出发地、同行人和偏好（看日出云海、住推窗见梯田的民宿、不吃辣、带老人等），我会先检索本地知识库的景点、美食、住宿与交通，再为你编排一份完整行程单。' };
  }

  if (!llm.hasKey()) {
    const plan = fallbackPlan(userInput);
    const check = checkPlan(plan, db);
    return { mode: 'fallback', ...plan, checks: check.conflicts, checkStats: check.stats };
  }

  const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
  if (mem.prev) {
    messages.push({ role: 'system', content: '用户上一版的行程如下，本次是在它基础上修改，没有提到的部分尽量保留：\n' + JSON.stringify(mem.prev).slice(0, 3200) });
  }
  (Array.isArray(mem.history) ? mem.history : []).slice(-6).forEach((h) => {
    if (h && h.content) messages.push({ role: h.role === 'user' ? 'user' : 'assistant', content: String(h.content).slice(0, 600) });
  });
  messages.push({ role: 'user', content: userInput });

  const steps = [];
  const plan = [];
  const checks = [];
  let finalPayload = null;
  let lastContent = '';

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const res = await llm.chat(messages, tools.toolDefinitions);

    if (!res.ok) {
      // 模型接口异常 → 兜底，保证作品可演示运行
      const fb = fallbackPlan(userInput);
      const check = checkPlan(fb, db);
      return { mode: 'fallback', agentError: res.error, ...fb, checks: check.conflicts, checkStats: check.stats };
    }

    lastContent = res.content;
    if (res.content && res.content.trim()) {
      plan.push({ round, thought: res.content.trim() });
    }

    if (res.toolCalls && res.toolCalls.length) {
      // 回灌 assistant 消息（含工具调用）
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
        const exec = tools.execute(call.name, call.args);
        steps.push({
          tool: call.name,
          args: call.args,
          summary: exec.summary,
          ok: exec.ok
        });
        messages.push({
          role: 'tool',
          tool_call_id: call.id,
          content: JSON.stringify(exec.data).slice(0, 4000)
        });
      }
      continue;
    }

    // 交付轮：先自检，不通过就打回重排
    const payload = extractPayload(res.content);
    if (!payload) break;
    const check = checkPlan(payload, db);
    checks.push({ round, ok: check.ok, stats: check.stats, conflicts: check.conflicts });
    if (!check.ok && round < MAX_ROUNDS) {
      plan.push({ round, thought: `自检发现 ${check.conflicts.filter((c) => c.level === 'error').length} 处问题，按校验意见重排后再交付。` });
      messages.push({ role: 'assistant', content: lastContent });
      messages.push({ role: 'user', content: repairInstruction(check.conflicts.filter((c) => c.level === 'error')) });
      continue;
    }
    finalPayload = payload;
    break;
  }

  if (!finalPayload) {
    finalPayload = fallbackPlan(userInput);
    finalPayload.summary = (lastContent || finalPayload.summary) + '（注：模型未按契约返回结构化结果，已按规则整理）';
    const check = checkPlan(finalPayload, db);
    checks.push({ round: 'fallback', ok: check.ok, stats: check.stats, conflicts: check.conflicts });
  }

  return {
    mode: 'llm',
    plan,
    steps,
    checks,
    checkStats: checks.length ? checks[checks.length - 1].stats : null,
    answer: finalPayload.summary || lastContent,
    ...finalPayload
  };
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

/** 本地规则兜底：无 key / 接口异常时仍能产出完整行程，保证作品可运行演示 */
function fallbackPlan(userInput) {
  const days = /(\d+)\s*天/.test(userInput) ? Math.min(3, Math.max(1, parseInt(userInput.match(/(\d+)\s*天/)[1], 10))) : 2;

  const itinerary = [];
  if (days === 1) {
    itinerary.push({
      day: 'Day 1（一日精简）',
      morning: '入园后先到长石梯田观景台，一站看懂整片梯田是怎么一层层挂上山的。',
      noon: '农家午餐：新化三合汤、山笋炒腊肉、紫鹊界贡米。',
      afternoon: '八卦冲观景台看太极阵型，栈道能下到田埂边近距离拍。',
      evening: '九龙坡观景台看日落与村落同框，随后返程或下山至新化县城。',
      lodging: '当日往返；如需过夜可住新化县城连锁酒店。',
      food: '午餐山里农家菜，返程前可在县城嗦向东街红汤牛肉粉。'
    });
  } else {
    itinerary.push({
      day: 'Day 1（古村与日落线）',
      morning: '抵达景区、办理入住；先到正龙古村看梅山古民居，石板巷里走一圈。',
      noon: '农家午餐：水车鱼冻、坛子粉蒸肉、柴火腊肉。',
      afternoon: '月牙山观景台顺光拍梯田曲线，田垄线条这段最干净。',
      evening: '八卦冲观景台看日落与八卦阵型梯田，回民宿歇脚。',
      lodging: '石丰村 / 正龙古村民宿，推窗见梯田，含农家早餐。',
      food: '三餐以山里农家菜为主，晚餐可加猪血丸子、梅山擂茶。'
    });
    itinerary.push({
      day: 'Day 2（日出与云海线）',
      morning: '清晨 5:30 出发，到丫髻寨观景台看日出晨雾与云海；另一处日出机位按住宿位置二选一。',
      noon: '民宿早餐后下山，农家午餐：柴火土鸡汤、时令山笋。',
      afternoon: '先到长石梯田观景台补一张全景，顺路下山；傍晚前到九龙坡观景台拍龙鳞曲线与村落同框。',
      evening: '收拾返程；途经县城可尝向东街红汤牛肉粉、杯子糕。',
      lodging: '第二晚如需续住，仍住景区内民宿；否则返程。',
      food: '早餐民宿稀饭腊肉，午餐农家土菜，小吃蒿子粑粑、雪花丸子。'
    });
    if (days === 3) {
      itinerary.push({
        day: 'Day 3（深度慢游）',
        morning: '睡到自然醒，沿秦人古道慢徒步，观察自流灌溉石渠与梯田水系。',
        noon: '古村民家午餐：粉蒸肉、贡米饭、时令野菜。',
        afternoon: '补拍前两日光线不理想的机位，体验季节性农事（插秧 / 摸鱼，视季节）。',
        evening: '整理影像，傍晚再选一处观景台看暮色梯田后返程。',
        lodging: '无（当日返程）。',
        food: '以乡土小吃与农家菜为主，避免与前两日重复。'
      });
    }
  }

  return {
    title: `紫鹊界梯田 ${days} 天自主规划行程`,
    summary: `围绕紫鹊界梯田世界灌溉遗产核心景观，按 ${days} 天节奏编排：日出云海观景台、古村民俗、梯田曲线与日落机位串联成顺路环线；餐饮以新化本地农家菜为主，住宿就近日出机位。景点与餐饮信息来自景区知识库，票价以当日公示为准。`,
    itinerary,
    budget: [
      { item: '门票', note: '免票 / 半票需带相应凭证（儿童、老人、军人、残疾人、记者、学生等）', estimate: '占位估算，以景区售票窗口或官方平台当日公示为准' },
      { item: '住宿', note: '景区民宿约 100—400 元/晚，县城连锁酒店约 140—260 元/晚', estimate: '按档位与旺淡季浮动' },
      { item: '餐饮', note: '山里农家餐人均约 40—60 元；县城早餐 10—20 元', estimate: '按人数与餐次估算' },
      { item: '交通', note: '自驾油费过路费；高铁至新化南站后拼车人均约 30 元', estimate: '按出发地与出行方式估算' }
    ],
    tips: db.generalTips
  };
}

module.exports = { runAgent };
