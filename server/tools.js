const db = require('./data');
const weather = require('./weather');

/**
 * 工具元数据（OpenAI / DeepSeek function-calling 格式）
 * 每个工具对应一个 execute 处理器，返回结构化结果。
 */
const toolDefinitions = [
  {
    type: 'function',
    function: {
      name: 'search_attractions',
      description: '检索紫鹊界梯田景区内的观景台、古村、古道等景点。可按关键词或标签（日出/云海/日落/古村/徒步等）筛选。',
      parameters: {
        type: 'object',
        properties: {
          keyword: { type: 'string', description: '景点名称或描述关键词，可为空' },
          tag: { type: 'string', description: '标签，如 日出、云海、日落、古村、徒步，可为空' }
        },
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_weather_forecast',
      description: '查询紫鹊界梯田未来 1—3 天真实天气预报（天气、气温、降水概率、云量、日出日落时间），用于判断日出/云海/日落可行性。',
      parameters: {
        type: 'object',
        properties: {
          days: { type: 'number', description: '查询天数，1—3，默认 3' }
        },
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'list_foods',
      description: '列出紫鹊界 / 新化本地特色美食与农家菜。',
      parameters: { type: 'object', properties: {} }
    }
  },
  {
    type: 'function',
    function: {
      name: 'list_lodgings',
      description: '列出景区内及新化县城的住宿选择（民宿 / 山庄 / 连锁酒店），可按预算或位置偏好筛选。',
      parameters: {
        type: 'object',
        properties: {
          preference: { type: 'string', description: '偏好，如 近日出机位、推窗见梯田、县城配套，可为空' }
        },
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_transport',
      description: '查询到达紫鹊界梯田的交通方案（自驾、高铁拼车、普速/大巴），可注明出发城市。',
      parameters: {
        type: 'object',
        properties: {
          origin: { type: 'string', description: '出发地城市，可为空' }
        },
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_ticket_info',
      description: '查询景区票务与优惠政策（免票 / 半票凭证类别）。',
      parameters: { type: 'object', properties: {} }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_season_tips',
      description: '查询最佳观赏季节、灌水期 / 秋收期 / 云海规律及出行贴士。',
      parameters: {
        type: 'object',
        properties: {
          month: { type: 'string', description: '出行月份或时段，可为空' }
        },
        required: []
      }
    }
  }
];

function pick(list, keyword, tag) {
  let res = list;
  if (tag) res = res.filter((x) => x.tags.some((t) => t.includes(tag) || tag.includes(t)));
  if (keyword) {
    const k = keyword.toLowerCase();
    res = res.filter((x) =>
      x.name.toLowerCase().includes(k) ||
      x.desc.toLowerCase().includes(k) ||
      (x.tags || []).some((t) => t.toLowerCase().includes(k))
    );
  }
  return res;
}

const handlers = {
  search_attractions(args) {
    const list = pick(db.attractions, args.keyword, args.tag);
    return { count: list.length, attractions: list };
  },
  async get_weather_forecast(args) {
    const res = await weather.getForecast(args.days);
    if (!res.ok) throw new Error(res.data.error || '天气接口不可用');
    return res.data;
  },
  list_foods() {
    return { foods: db.foods };
  },
  list_lodgings(args) {
    let list = db.lodgings;
    if (args.preference) {
      const p = args.preference;
      list = list.filter((x) => x.tags.some((t) => t.includes(p) || p.includes(t)) || x.area.includes(p));
      if (!list.length) list = db.lodgings;
    }
    return { lodgings: list };
  },
  get_transport(args) {
    let list = db.transport;
    if (args.origin) list = list.map((t) => ({ ...t, from: args.origin }));
    return { transport: list };
  },
  get_ticket_info() {
    return db.ticket;
  },
  get_season_tips(args) {
    let season = db.seasonTips;
    if (args.month) {
      const m = args.month;
      const matched = season.filter((s) => s.month.includes(m) || m.includes(s.month.slice(0, 2)));
      if (matched.length) season = matched;
    }
    return { seasonTips: season, generalTips: db.generalTips };
  }
};

/** 执行工具调用，返回 { ok, data, summary }（天气工具为异步） */
async function execute(name, args = {}) {
  const handler = handlers[name];
  if (!handler) return { ok: false, data: { error: `未知工具：${name}` }, summary: `未知工具 ${name}` };
  try {
    const data = await handler(args);
    return { ok: true, data, summary: summarize(name, data) };
  } catch (err) {
    return { ok: false, data: { error: err.message }, summary: `${name} 执行失败：${err.message}` };
  }
}

function summarize(name, data) {
  switch (name) {
    case 'search_attractions':
      return `命中 ${data.count} 个景点：${data.attractions.map((a) => a.name).join('、') || '无'}`;
    case 'get_weather_forecast':
      return data.error ? `天气获取失败：${data.error}` : `未来 ${data.days.length} 天实况预报已获取`;
    case 'list_foods':
      return `共 ${data.foods.length} 道本地美食`;
    case 'list_lodgings':
      return `共 ${data.lodgings.length} 个住宿选择`;
    case 'get_transport':
      return `共 ${data.transport.length} 种交通方案`;
    case 'get_ticket_info':
      return '已获取票务与优惠政策';
    case 'get_season_tips':
      return '已获取季节与出行贴士';
    default:
      return '工具已执行';
  }
}

module.exports = { toolDefinitions, execute };
