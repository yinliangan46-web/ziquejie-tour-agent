/**
 * 鹊渠 · 紫鹊界梯田 AI 自主行程智能体 —— Cloudflare Worker 后端
 *
 * - 静态前端由 wrangler [assets] 目录兜底返回；
 * - POST /api/agent 运行 L3 智能体循环，密钥从运行时环境 env.DEEPSEEK_API_KEY 读取，
 *   不进入前端、不进入仓库；无密钥或接口异常时走本地规则兜底，保证可演示。
 */

/* ==================== 本地知识库 ==================== */
const DB = {
  attractions: [
    { id:'yajizhai', name:'丫髻寨观景台', category:'观景台', bestTime:'清晨 5:30—7:00', tags:['日出','云海','晨雾','全景'], desc:'景区海拔较高的日出机位之一，清晨云雾缠绕田垄、远山如黛，是拍“日出云海”的黄金点位；需早起，注意保暖与防滑。', tip:'日出前 30 分钟到位占位，穿浅色衣物更出片。' },
    { id:'laomadang', name:'老马凼观景台', category:'观景台', bestTime:'清晨 6:00 前后', tags:['日出','全景','航拍'], desc:'俯瞰整片梯田壮阔风光的绝佳机位，太阳跃出山脊时云海被染成橙红金黄，无人机视角更震撼。', tip:'与丫髻寨同为日出线，按住宿位置二选一，避免清晨两头跑。' },
    { id:'yaorenchong', name:'瑶人冲观景台', category:'观景台', bestTime:'上午 / 午后侧光', tags:['大场景','瑶寨遗迹','梯田肌理'], desc:'视野开阔，可拍梯田与远山层叠的大场景；附近保留瑶族古寨遗迹与原始灌溉渠小道，能听当地老人讲梯田故事。', tip:'适合午后侧光拍摄田垄肌理，兼顾民俗体验。' },
    { id:'baguachong', name:'八卦冲观景台', category:'观景台', bestTime:'下午至日落', tags:['八卦阵型','局部特写','日落'], desc:'梯田呈八卦（太极）状层层延展，造型独特、层次分明，步行栈道可近距离触摸田垄；傍晚光影流转，氛围感强。', tip:'适合拍局部特写与田园人像，可安排在日落前。' },
    { id:'yueyashan', name:'月牙山观景台', category:'观景台', bestTime:'下午顺光', tags:['曲线','线条感','顺光'], desc:'梯田弧度如月牙般舒展，线条感强，适合下午顺光拍摄梯田曲线。', tip:'附近有民宿（如永兴客栈距此约 300 米），方便傍晚与次日清晨往返。' },
    { id:'jiulongpo', name:'九龙坡观景台', category:'观景台', bestTime:'傍晚', tags:['龙鳞曲线','村落同框','日落'], desc:'层叠梯田曲线如龙鳞，可拍摄村落与梯田同框画面；傍晚可在此观赏日落，夕阳染红梯田。', tip:'与八卦冲二选一作为日落点，视当日光线与住宿位置决定。' },
    { id:'zhenglong', name:'正龙古村', category:'古村', bestTime:'上午 / 傍晚', tags:['古民居','民俗','慢生活'], desc:'保存较为完整的梅山古民居村落，石板巷、老屋与梯田相映，可感受山里田园烟火气；村内民宿集中，便于早起上山。', tip:'傍晚可沿村道散步，听虫鸣蛙叫，适合作为入住落脚点。' },
    { id:'qinren', name:'秦人古道', category:'古道', bestTime:'傍晚', tags:['徒步','石板路','历史'], desc:'沿山势蜿蜒的石板古道，串联村寨与观景台，傍晚漫步可看炊烟与暮色梯田，是体验农耕步道的线性景点。', tip:'步道有坡度，穿防滑鞋；与观景台行程穿插安排。' },
    { id:'changshi', name:'长石梯田观景台', category:'观景台', bestTime:'上午', tags:['V 型田垄','自流灌溉'], desc:'俯瞰 V 型田垄连绵起伏，可观察山泉水沿石渠自流灌溉的千年农耕智慧。', tip:'适合作为入园后的第一站，先建立对整片梯田格局的认知。' }
  ],
  foods: [
    { id:'sanhetang', name:'新化三合汤', tags:['招牌','酸辣'], desc:'牛肉、牛肚、牛血同煮，山胡椒油提香，酸辣暖胃；吃不惯木姜子（山胡椒）油味可提前备注。', price:'人均 40—60 元（农家餐）' },
    { id:'lairou', name:'柴火腊肉 / 山笋炒腊肉', tags:['腊味','下饭'], desc:'梯田旁烟熏腊肉，肥而不腻，配山笋同炒是山里常见家常菜。', price:'人均 40—60 元（农家餐）' },
    { id:'yudong', name:'水车鱼冻', tags:['特色','上过央视'], desc:'晶莹剔透的本地鱼冻，口感清爽，是紫鹊界一带代表性冷菜。', price:'人均 40—60 元（农家餐）' },
    { id:'fenzhenrou', name:'坛子粉蒸肉', tags:['土菜'], desc:'本地坛子菜与米粉蒸肉，咸香软糯，山野土味浓厚。', price:'人均 40—60 元（农家餐）' },
    { id:'xuezhawa', name:'猪血丸子（猪血粑）', tags:['腊味','便携'], desc:'猪血、豆腐与猪肉熏制，可煎可炒，是常见的乡土腊味。', price:'人均 40—60 元（农家餐）' },
    { id:'gongmi', name:'紫鹊界贡米', tags:['主食'], desc:'本地梯田稻米，软糯香甜，多数农家民宿以米饭配腊味上桌。', price:'含在农家餐内' },
    { id:'leicha', name:'梅山擂茶 / 蒿子粑粑', tags:['小吃','点心'], desc:'午后或歇脚时的乡土点心，擂茶清香，蒿子粑粑软糯。', price:'街边小食，单价较低' },
    { id:'niuroufen', name:'向东街红汤牛肉粉', tags:['早餐','新化城区'], desc:'新化城区代表性早餐，红汤宽粉配牛肉，离开前后可在县城嗦粉。', price:'城区早餐 10—20 元' }
  ],
  lodgings: [
    { id:'minsongshan', name:'石丰村 / 龙普村山间民宿', area:'景区内半山腰', level:'民宿', price:'约 200—400 元/晚（含农家早餐）', tags:['推窗见梯田','近观景台'], desc:'首选住宿带，步行可达观景台，方便清晨追云海日出；旺季建议提前预订。' },
    { id:'minzhailong', name:'丫髻寨附近民宿', area:'景区内近日出机位', level:'民宿', price:'约 180—300 元/晚', tags:['近日出','云海'], desc:'距离日出观景台最近，适合不想赶夜路、要早起占位的游客。' },
    { id:'zhenglongmin', name:'正龙古村民宿', area:'正龙古村', level:'民宿', price:'淡季 100—180 元，旺季 180—300 元/晚', tags:['古村','步行到观景台'], desc:'清晨出门直达观景台，村落氛围浓；傍晚散步便利。' },
    { id:'baishuidong', name:'白水洞山庄', area:'景区内', level:'山庄', price:'以平台当日报价为准', tags:['出门看日出','停车方便'], desc:'位于梯田景区内，出门即可看日出，农家山庄氛围，停车方便。' },
    { id:'chengchain', name:'新化县城连锁酒店', area:'新化县城', level:'酒店', price:'约 140—260 元/晚', tags:['配套完善','适合一日游'], desc:'配套与餐饮更完善，自驾约 1 小时到景区；适合一日往返或对住宿条件要求较高者。' }
  ],
  transport: [
    { mode:'自驾', fit:'3—4 人同行、随走随停（推荐）', detail:'长沙出发：长韶娄高速转娄怀高速（S70），在炉观（紫鹊界）出口下，经连接线约 40 分钟到景区，全程约 2.5—3 小时；新化县城出发约 48 公里、车程约 1 小时，经 S225 途经炉观镇、文田镇、水车镇至奉家村景区大门。', note:'各观景台分散、盘山公路弯多，减速慢行；景区内无统一观光车，自驾体验最佳。' },
    { mode:'高铁 + 拼车', fit:'无车游客', detail:'高铁至新化南站，出站拼车 / 包车直达景区，人均约 30 元；也可到县城汽车西站转乘往奉家、上团、双林、白源方向的城乡班车，均经过紫鹊界梯田。', note:'城乡班车班次有限，需提前核对时刻；景区内点位分散，公共交通衔接不如自驾灵活。' },
    { mode:'普速 / 长途大巴', fit:'预算优先', detail:'普速至新化站；长沙汽车西站 / 南站有发新化班车（约 30—60 分钟一班），娄底汽车站至新化约 30 分钟一班，再转城乡车上山。', note:'换乘环节多，适合时间充裕、预算敏感的行程。' }
  ],
  ticket: {
    policy:'景区门票及观光政策以当日官方公示为准；下列为常见优惠类别。',
    discounts:['身高 130cm 以下儿童、70 岁以上老人、现役军人、残疾人、记者等凭证免票','学生、60—69 岁老人、新化县居民等凭证半票','进山前请备好身份证 / 学生证等优惠凭证'],
    estimateNote:'报价表中的门票为占位估算，实际金额请以景区售票窗口或官方平台为准。'
  },
  seasonTips: [
    { month:'4—6 月', label:'灌水镜面期', desc:'梯田蓄满水，田面如镜面倒映天光，是春季出片窗口。' },
    { month:'9—10 月', label:'金黄秋收期', desc:'稻谷成熟，金色稻浪层层叠叠，丰收画卷感最强。' },
    { month:'雨后次日清晨', label:'云海高发', desc:'山谷水汽蒸腾，雨后初晴最易形成壮观云海。' }
  ],
  generalTips: [
    '山间早晚温差大，备一件薄外套 / 冲锋衣；山路有坡度，穿防滑徒步鞋。',
    '拍照建议穿浅色、亮色衣物（白、明黄、天蓝），在深色田埂与绿 / 金色稻田中更出片。',
    '黄金拍摄时段：早上 6:30—8:00 拍日出晨雾；下午 16:30 至日落拍柔和侧光。',
    '本地菜偏辣，不吃辣提前跟老板说明；山胡椒油味因人而异。',
    '观景台分散，一天内不必贪多；按“日出点 + 午后线 + 日落点”串成一条顺路环线。'
  ]
};

/* ==================== 工具集 ==================== */
const toolDefinitions = [
  { type:'function', function:{ name:'search_attractions', description:'检索紫鹊界梯田景区内的观景台、古村、古道等景点。可按关键词或标签（日出/云海/日落/古村/徒步等）筛选。', parameters:{ type:'object', properties:{ keyword:{type:'string', description:'景点名称或描述关键词，可为空'}, tag:{type:'string', description:'标签，如 日出、云海、日落、古村、徒步，可为空'} }, required:[] } } },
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
  list_foods() { return { foods: DB.foods } },
  list_lodgings(args) { let list = DB.lodgings; if (args.preference) { const p = args.preference; const f = list.filter(x => x.tags.some(t => t.includes(p) || p.includes(t)) || x.area.includes(p)); if (f.length) list = f; } return { lodgings: list }; },
  get_transport(args) { let list = DB.transport; if (args.origin) list = list.map(t => ({ ...t, from: args.origin })); return { transport: list }; },
  get_ticket_info() { return DB.ticket; },
  get_season_tips(args) { let season = DB.seasonTips; if (args.month) { const m = args.month; const matched = season.filter(s => s.month.includes(m) || m.includes(s.month.slice(0,2))); if (matched.length) season = matched; } return { seasonTips: season, generalTips: DB.generalTips }; }
};

function summarize(name, data) {
  switch (name) {
    case 'search_attractions': return `命中 ${data.count} 个景点：${(data.attractions||[]).map(a=>a.name).join('、') || '无'}`;
    case 'list_foods': return `共 ${data.foods.length} 道本地美食`;
    case 'list_lodgings': return `共 ${data.lodgings.length} 个住宿选择`;
    case 'get_transport': return `共 ${data.transport.length} 种交通方案`;
    case 'get_ticket_info': return '已获取票务与优惠政策';
    case 'get_season_tips': return '已获取季节与出行贴士';
    default: return '工具已执行';
  }
}

function execute(name, args = {}) {
  const handler = handlers[name];
  if (!handler) return { ok:false, data:{ error:`未知工具：${name}` }, summary:`未知工具 ${name}` };
  const data = handler(args);
  return { ok:true, data, summary: summarize(name, data) };
}

/* ==================== 智能体循环 ==================== */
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
  "itinerary": [ { "day":"Day 1", "morning":"上午安排", "noon":"午餐", "afternoon":"下午安排", "evening":"傍晚/夜晚安排", "lodging":"当晚住宿", "food":"当日餐饮要点" } ],
  "budget": [ { "item":"项目", "note":"说明", "estimate":"估算或占位口径" } ],
  "tips": ["出行贴士"]
}`;

function safeParse(str) { if (!str) return {}; if (typeof str === 'object') return str; try { return JSON.parse(str); } catch { return {}; } }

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
    const json = await resp.json();
    const msg = json.choices && json.choices[0] && json.choices[0].message;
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

function fallbackPlan(userInput) {
  const m = userInput.match(/(\d+)\s*天/);
  const days = m ? Math.min(3, Math.max(1, parseInt(m[1],10))) : 2;
  const itinerary = [];
  if (days === 1) {
    itinerary.push({ day:'Day 1（一日精简）', morning:'入园后先到长石梯田观景台认识整片梯田格局，再游瑶人冲观景台拍大场景与瑶寨遗迹。', noon:'农家午餐：新化三合汤、山笋炒腊肉、紫鹊界贡米。', afternoon:'月牙山观景台拍梯田曲线，八卦冲观景台看八卦阵型与局部特写。', evening:'九龙坡或八卦冲看日落，随后返程或下山至新化县城。', lodging:'当日往返；如需过夜可住新化县城连锁酒店。', food:'午餐山里农家菜，返程前可在县城嗦向东街红汤牛肉粉。' });
  } else {
    itinerary.push({ day:'Day 1（古村与日落线）', morning:'抵达景区、办理入住；游正龙古村看梅山古民居，漫步秦人古道石板路。', noon:'农家午餐：水车鱼冻、坛子粉蒸肉、柴火腊肉。', afternoon:'瑶人冲观景台探访瑶寨遗迹与原始灌溉渠小道；月牙山观景台顺光拍曲线。', evening:'八卦冲观景台看日落与八卦阵型梯田，回民宿歇脚。', lodging:'石丰村 / 正龙古村民宿，推窗见梯田，含农家早餐。', food:'三餐以山里农家菜为主，晚餐可加猪血丸子、梅山擂茶。' });
    itinerary.push({ day:'Day 2（日出与云海线）', morning:'清晨 5:30 出发，丫髻寨或老马凼观景台看日出晨雾与云海。', noon:'民宿早餐后下山，农家午餐：柴火土鸡汤、时令山笋。', afternoon:'九龙坡观景台拍龙鳞曲线与村落同框；视体力补访长石梯田。', evening:'收拾返程；途经县城可尝向东街红汤牛肉粉、杯子糕。', lodging:'第二晚如需续住，仍住景区内民宿；否则返程。', food:'早餐民宿稀饭腊肉，午餐农家土菜，小吃蒿子粑粑、雪花丸子。' });
    if (days === 3) {
      itinerary.push({ day:'Day 3（深度慢游）', morning:'睡到自然醒，沿秦人古道慢徒步，观察自流灌溉石渠与梯田水系。', noon:'古村民家午餐：粉蒸肉、贡米饭、时令野菜。', afternoon:'补拍前两日光线不理想的机位，体验季节性农事（插秧 / 摸鱼，视季节）。', evening:'整理影像，傍晚再选一处观景台看暮色梯田后返程。', lodging:'无（当日返程）。', food:'以乡土小吃与农家菜为主，避免与前两日重复。' });
    }
  }
  return {
    title:`紫鹊界梯田 ${days} 天自主规划行程`,
    summary:`围绕紫鹊界梯田世界灌溉遗产核心景观，按 ${days} 天节奏编排：日出云海观景台、古村民俗、梯田曲线与日落机位串联成顺路环线；餐饮以新化本地农家菜为主，住宿就近日出机位。景点与餐饮信息来自景区知识库，票价以当日公示为准。`,
    itinerary,
    budget: [
      { item:'门票', note:'免票 / 半票需带相应凭证（儿童、老人、军人、残疾人、记者、学生等）', estimate:'占位估算，以景区售票窗口或官方平台当日公示为准' },
      { item:'住宿', note:'景区民宿约 100—400 元/晚，县城连锁酒店约 140—260 元/晚', estimate:'按档位与旺淡季浮动' },
      { item:'餐饮', note:'山里农家餐人均约 40—60 元；县城早餐 10—20 元', estimate:'按人数与餐次估算' },
      { item:'交通', note:'自驾油费过路费；高铁至新化南站后拼车人均约 30 元', estimate:'按出发地与出行方式估算' }
    ],
    tips: DB.generalTips
  };
}

/* ==================== 意图分流：闲聊直答，需求才进入行程编排 ==================== */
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

function chatReply() {
  return {
    mode: 'chat',
    reply: '你好，我是鹊渠，紫鹊界梯田的 AI 行程向导。你可以告诉我出行天数、出发地、同行人和偏好（比如想看日出云海、住推窗见梯田的民宿、不吃辣、带老人等），我会先检索本地知识库中的景点、美食、住宿与交通，再为你编排一份完整行程单。'
  };
}

async function runAgent(userInput, env) {
  // 闲聊 / 身份咨询：直接应答，不强行套行程线路
  if (classifyIntent(userInput) === 'chat') return { mode:'chat', ...chatReply() };

  if (!env.DEEPSEEK_API_KEY) return { mode:'fallback', ...fallbackPlan(userInput) };

  const messages = [ { role:'system', content:SYSTEM_PROMPT }, { role:'user', content:userInput } ];
  const steps = [], plan = [];
  let finalPayload = null, lastContent = '';

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const res = await chat(messages, toolDefinitions, env);
    if (!res.ok) return { mode:'fallback', agentError:res.error, ...fallbackPlan(userInput) };
    lastContent = res.content;
    if (res.content && res.content.trim()) plan.push({ round, thought:res.content.trim() });

    if (res.toolCalls && res.toolCalls.length) {
      messages.push({ role:'assistant', content:res.content || '', tool_calls:res.toolCalls.map(tc => ({ id:tc.id, type:'function', function:{ name:tc.name, arguments:JSON.stringify(tc.args) } })) });
      for (const call of res.toolCalls) {
        const exec = execute(call.name, call.args);
        steps.push({ tool:call.name, args:call.args, summary:exec.summary, ok:exec.ok });
        messages.push({ role:'tool', tool_call_id:call.id, content:JSON.stringify(exec.data).slice(0,4000) });
      }
      continue;
    }
    finalPayload = extractPayload(res.content);
    break;
  }

  if (!finalPayload) {
    finalPayload = fallbackPlan(userInput);
    finalPayload.summary = (lastContent || finalPayload.summary) + '（注：模型未按契约返回结构化结果，已按规则整理）';
  }
  return { mode:'llm', plan, steps, answer:finalPayload.summary || lastContent, ...finalPayload };
}

async function handleAgent(request, env) {
  let body = '';
  try {
    body = await request.text();
    const { message } = JSON.parse(body || '{}');
    if (!message || !message.trim()) return Response.json({ error:'message 不能为空' }, { status:400 });
    const result = await runAgent(message.trim(), env);
    return Response.json(result);
  } catch (err) {
    return Response.json({ error:err.message }, { status:500 });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'POST' && url.pathname === '/api/agent') return handleAgent(request, env);
    if (request.method === 'GET') return env.ASSETS.fetch(request);
    return new Response('Method Not Allowed', { status:405 });
  }
};
