/**
 * 行程结构校验：把“模型说得好听”变成“可验证的交付”。
 * 错误（error）会触发一次自动修复重规划；提醒（warn）只展示。
 */

const REQUIRED_FIELDS = [
  ['morning', '上午'],
  ['noon', '午餐'],
  ['afternoon', '下午'],
  ['evening', '傍晚 / 夜晚'],
  ['lodging', '当晚住宿'],
  ['food', '餐饮要点']
];

function parseDays(text) {
  const m = String(text || '').match(/(\d+)\s*天/);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= 10 ? n : null;
}

function validateItinerary(payload, userInput, attractions) {
  const issues = [];
  const list = payload && Array.isArray(payload.itinerary) ? payload.itinerary : [];
  const requestedDays = parseDays(userInput);
  const known = (attractions || []).map((a) => a.name);

  if (!list.length) {
    issues.push({ level: 'error', code: 'no_itinerary', msg: '没有生成可用的每日行程' });
  }
  if (requestedDays && list.length !== requestedDays) {
    issues.push({
      level: 'error',
      code: 'day_mismatch',
      msg: `用户要求 ${requestedDays} 天，实际生成 ${list.length} 天`
    });
  }

  const poiDays = new Map();

  list.forEach((day, idx) => {
    const dayNo = idx + 1;
    const text = [day.morning, day.noon, day.afternoon, day.evening, day.lodging, day.food]
      .filter(Boolean).join(' ');

    const hits = known.filter((name) => {
      const short = name.replace(/观景台|古村|古道/g, '');
      return text.includes(name) || (short.length >= 2 && text.includes(short));
    });
    const uniqueHits = [...new Set(hits)];
    if (uniqueHits.length > 3) {
      issues.push({
        level: 'error',
        code: 'too_many_pois',
        msg: `第 ${dayNo} 天排了 ${uniqueHits.length} 个点位（${uniqueHits.join('、')}），超过每天 3 个`
      });
    }
    uniqueHits.forEach((name) => {
      if (!poiDays.has(name)) poiDays.set(name, []);
      poiDays.get(name).push(dayNo);
    });

    // 识别知识库外的“观景台 / 古村 / 古道”名称，防止编造点位
    const named = [...text.matchAll(/([\u4e00-\u9fa5]{2,8}(?:观景台|古村|古道))/g)].map((m) => m[1]);
    const unknown = [...new Set(named)].filter((n) => !known.some((k) => k.includes(n) || n.includes(k)));
    if (unknown.length) {
      issues.push({
        level: 'warn',
        code: 'unknown_poi',
        msg: `第 ${dayNo} 天提到知识库外点位：${unknown.join('、')}`
      });
    }

    REQUIRED_FIELDS.forEach(([field, label]) => {
      if (!day[field] || !String(day[field]).trim()) {
        issues.push({
          level: 'error',
          code: 'missing_field',
          msg: `第 ${dayNo} 天缺少「${label}」`
        });
      }
    });
  });

  poiDays.forEach((days, name) => {
    if (days.length > 1) {
      issues.push({
        level: 'warn',
        code: 'poi_repeat',
        msg: `${name} 在第 ${days.join('、')} 天重复出现，确认是否折返`
      });
    }
  });

  if (!payload || !Array.isArray(payload.budget) || !payload.budget.length) {
    issues.push({ level: 'error', code: 'no_budget', msg: '缺少费用构成表' });
  }
  if (!payload || !Array.isArray(payload.tips) || !payload.tips.length) {
    issues.push({ level: 'error', code: 'no_tips', msg: '缺少出行贴士' });
  }

  return {
    ok: issues.every((i) => i.level !== 'error'),
    issues,
    stats: {
      requestedDays,
      days: list.length,
      uniquePois: poiDays.size
    }
  };
}

module.exports = { validateItinerary, parseDays };
