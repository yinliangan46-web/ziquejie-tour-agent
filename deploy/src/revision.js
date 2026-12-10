const FIELDS = [
  ['morning', '上午'], ['noon', '午餐'], ['afternoon', '下午'],
  ['evening', '傍晚'], ['lodging', '住宿'], ['food', '美食']
];

export function isRevisionRequest(text) {
  const value = String(text || '').trim();
  if (!value || /重新规划|重新生成|另做一份|全新行程/.test(value)) return false;
  return /^(把|将|请|帮我)?.*(修改|改一下|改成|改为|调整|换成|换掉|去掉|删除|减少|增加|提前|推迟|轻松一点|慢一点|低一点)|第[一二三四五六123456]天/.test(value);
}

function compactItinerary(itinerary) {
  return (Array.isArray(itinerary) ? itinerary : []).slice(0, 5).map((day, index) => {
    const output = { day: String(day?.day || `Day ${index + 1}`).slice(0, 12) };
    const max = itinerary.length > 3 ? 12 : 24;
    FIELDS.forEach(([key]) => {
      const value = String(day?.[key] || '').replace(/\s+/g, ' ').trim();
      if (value) output[key] = value.slice(0, max);
    });
    return output;
  });
}

export function buildRevisionBody(body) {
  if (!isRevisionRequest(body?.message) || !Array.isArray(body?.previousItinerary) || !body.previousItinerary.length) return body;
  const compact = compactItinerary(body.previousItinerary);
  const request = String(body.message).trim().slice(0, 180);
  let message = `请基于原行程做局部修改，不要推倒重排。修改要求：${request}\n原行程：${JSON.stringify(compact)}\n要求：返回修改后的完整行程；未提及的天数尽量不变；每天不超过3个点位；减少点位时补入休息或用餐；不得编造点位。`;
  if (message.length > 960) {
    const lean = compact.map(day => ({
      day: day.day,
      morning: String(day.morning || '').slice(0, 8),
      afternoon: String(day.afternoon || '').slice(0, 8),
      evening: String(day.evening || '').slice(0, 8)
    }));
    message = `请局部修改原行程。要求：${request.slice(0, 120)}\n原行程：${JSON.stringify(lean)}\n返回完整行程；未提及的天数保持不变；不得编造点位。`;
  }
  const { previousItinerary, previousPois, ...rest } = body;
  return { ...rest, message };
}

export function preserveUnmentionedDays(previous, next, request) {
  if (!Array.isArray(previous) || !Array.isArray(next) || previous.length !== next.length) {
    return { itinerary: next, lockedDays: [] };
  }
  const text = String(request || '');
  if (/每天|全部|所有|整个行程|整份行程/.test(text)) return { itinerary: next, lockedDays: [] };
  const targets = new Set();
  const chinese = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6 };
  for (const match of text.matchAll(/第([一二两三四五六123456])天/g)) {
    const token = match[1];
    targets.add(chinese[token] || Number(token));
  }
  if (!targets.size) return { itinerary: next, lockedDays: [] };
  const lockedDays = [];
  const itinerary = next.map((day, index) => {
    const number = index + 1;
    if (!targets.has(number) && previous[index]) {
      lockedDays.push(number);
      return { ...previous[index] };
    }
    return day;
  });
  return { itinerary, lockedDays };
}

function dayLabel(day, index) {
  return String(day?.day || `Day ${index + 1}`);
}

export function diffItineraries(previous, next, request = '') {
  if (!Array.isArray(previous) || !previous.length || !Array.isArray(next) || !next.length) return null;
  const changes = [];
  const unchangedDays = [];
  const changedDayNumbers = new Set();
  const max = Math.max(previous.length, next.length);
  for (let i = 0; i < max; i++) {
    const before = previous[i];
    const after = next[i];
    const label = dayLabel(after || before, i);
    if (!before && after) {
      changes.push(`${label}：新增一天安排`);
      changedDayNumbers.add(i + 1);
      continue;
    }
    if (before && !after) {
      changes.push(`${label}：移除这一天，行程缩短`);
      changedDayNumbers.add(i + 1);
      continue;
    }
    let changed = false;
    FIELDS.forEach(([key, text]) => {
      const a = String(before?.[key] || '').trim();
      const b = String(after?.[key] || '').trim();
      if (a !== b) {
        changed = true;
        if (changes.length < 8) changes.push(`${label} · ${text}：${a || '未安排'} → ${b || '留空休息'}`);
      }
    });
    if (changed) changedDayNumbers.add(i + 1); else unchangedDays.push(i + 1);
  }
  return {
    isRevision: true,
    request: String(request).slice(0, 180),
    summary: changes.length ? `已按你的要求重排 ${changedDayNumbers.size} 天，保留 ${unchangedDays.length} 天不变` : '日程安排未变；预算或贴士可能已调整',
    changes: changes.slice(0, 8),
    changedDays: [...changedDayNumbers],
    unchangedDays,
    truncated: changes.length > 8
  };
}
