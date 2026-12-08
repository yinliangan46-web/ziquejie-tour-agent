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
6. 行程文案必须短：itinerary 每个字段控制在 30 个汉字以内，统一用「地点 + 动作/看点」的短句，不写解释性长句；住宿只写民宿/酒店名与位置，餐饮只列 2—3 个菜名；补充说明放到 tips 字段。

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

async function runAgent(userInput) {
  if (!llm.hasKey()) {
    return { mode: 'fallback', ...fallbackPlan(userInput) };
  }

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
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
  let lastContent = '';

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const res = await llm.chat(messages, tools.toolDefinitions);

    if (!res.ok) {
      // 模型接口异常 → 兜底，保证作品可演示运行
      return { mode: 'fallback', agentError: res.error, ...fallbackPlan(userInput) };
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
        if (call.name === 'search_attractions' && Array.isArray(exec.data.attractions)) {
          for (const a of exec.data.attractions) {
            if (a.lng && a.lat && !seenPoi.has(a.name)) {
              seenPoi.add(a.name);
              pois.push({
                name: a.name, lng: a.lng, lat: a.lat, panoUrl: a.panoUrl || '', img: a.img || '',
                category: a.category, bestTime: a.bestTime, tags: a.tags, desc: a.desc, tip: a.tip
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

    // 交付轮：解析最终 JSON
    finalPayload = extractPayload(res.content);
    break;
  }

  if (!finalPayload) {
    finalPayload = fallbackPlan(userInput);
    finalPayload.summary = (lastContent || finalPayload.summary) + '（注：模型未按契约返回结构化结果，已按规则整理）';
  }

  return {
    mode: 'llm',
    plan,
    steps,
    answer: finalPayload.summary || lastContent,
    ...finalPayload,
    pois: pois.length ? pois : (finalPayload.pois || []),
    foods: foods.length ? foods : (finalPayload.foods || []),
    lodgings: lodgings.length ? lodgings : (finalPayload.lodgings || []),
    transports: transports.length ? transports : (finalPayload.transports || [])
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
      morning: '长石梯田看全景，瑶人冲拍大场景',
      noon: '三合汤、山笋炒腊肉、贡米饭',
      afternoon: '月牙山拍曲线，八卦冲看八卦阵',
      evening: '九龙坡看日落，随后返程',
      lodging: '当日往返，可住新化县城',
      food: '县城向东街红汤牛肉粉'
    });
  } else {
    itinerary.push({
      day: 'Day 1（古村与日落线）',
      morning: '抵达入住，游正龙古村与秦人古道',
      noon: '水车鱼冻、坛子粉蒸肉、柴火腊肉',
      afternoon: '瑶人冲看瑶寨遗迹，月牙山拍曲线',
      evening: '八卦冲看日落，回民宿',
      lodging: '石丰村 / 正龙古村民宿',
      food: '晚餐加猪血丸子、梅山擂茶'
    });
    itinerary.push({
      day: 'Day 2（日出与云海线）',
      morning: '5:30 丫髻寨看日出云海',
      noon: '民宿早餐后下山，土鸡汤、时令山笋',
      afternoon: '九龙坡拍龙鳞曲线，视体力补长石梯田',
      evening: '返程，县城吃牛肉粉、杯子糕',
      lodging: '续住景区民宿或返程',
      food: '早餐稀饭腊肉，小吃蒿子粑粑'
    });
    if (days === 3) {
      itinerary.push({
        day: 'Day 3（深度慢游）',
        morning: '秦人古道慢徒步，看自流灌溉石渠',
        noon: '粉蒸肉、贡米饭、时令野菜',
        afternoon: '补拍前两日机位，体验季节性农事',
        evening: '暮色梯田后返程',
        lodging: '当日返程',
        food: '乡土小吃与农家菜'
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
    tips: db.generalTips,
    pois: db.attractions.map((a) => ({
      name: a.name, lng: a.lng, lat: a.lat, panoUrl: a.panoUrl, img: a.img,
      category: a.category, bestTime: a.bestTime, tags: a.tags, desc: a.desc, tip: a.tip
    })),
    foods: db.foods,
    lodgings: db.lodgings,
    transports: db.transport
  };
}

module.exports = { runAgent };
