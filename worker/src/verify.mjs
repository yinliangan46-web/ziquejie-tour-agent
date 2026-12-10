/**
 * 行程自检器：把「模型排出来的行程」当作待验证对象，用坐标和硬规则挑错。
 * 纯函数、无依赖（DB 由调用方传入），server 与 worker 共用同一份实现。
 */

const ERR = 'error', WARN = 'warn';

function baseName(name) { return String(name || '').replace(/观景台$/, ''); }

function haversine(a, b) {
  const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function spotsIn(text, DB) {
  const t = String(text || '');
  const hits = [];
  DB.attractions.forEach(a => {
    const k = Math.max(t.indexOf(a.name), t.indexOf(baseName(a.name)));
    if (k >= 0) hits.push({ a, k });
  });
  // 按在文中的出现顺序排，才能还原模型真正写的路线顺序
  return hits.sort((x, y) => x.k - y.k).map(h => h.a);
}

function tourKm(list) {
  let sum = 0;
  for (let i = 1; i < list.length; i++) sum += haversine(list[i - 1], list[i]) * 1.55; // 1.55：山路系数
  return sum;
}

/** 最近邻近似最优，用来判断当前顺序是否明显绕路 */
function bestKm(list) {
  if (list.length < 2) return 0;
  const rest = list.slice(1), seq = [list[0]];
  while (rest.length) {
    const last = seq[seq.length - 1];
    let bi = 0, bd = Infinity;
    rest.forEach((p, i) => { const d = haversine(last, p); if (d < bd) { bd = d; bi = i; } });
    seq.push(rest.splice(bi, 1)[0]);
  }
  return tourKm(seq);
}

function isSunrise(a) { return (a.tags || []).includes('日出'); }
function isSunset(a) { return (a.tags || []).includes('日落'); }

/**
 * @param {object} plan  最终交付 JSON
 * @param {object} DB    知识库（含 attractions）
 * @returns {{conflicts:Array, stats:object}}
 */
export function checkPlan(plan, DB) {
  const conflicts = [];
  const days = (plan && plan.itinerary) || [];
  let totalSpots = 0, totalKm = 0;

  days.forEach((d, i) => {
    const dayLabel = String(d.day || `Day ${i + 1}`);
    const text = [d.morning, d.noon, d.afternoon, d.evening].filter(Boolean).join(' ');
    const spots = [];
    spotsIn(text, DB).forEach(a => { if (!spots.includes(a)) spots.push(a); });
    totalSpots += spots.length;

    if (spots.length > 3) {
      conflicts.push({ level: WARN, code: 'DAY_OVERLOAD', day: dayLabel,
        message: `${dayLabel} 安排了 ${spots.length} 个点位（${spots.map(a => baseName(a.name)).join('、')}），一天 3 个以上基本变成赶路。`,
        hint: '把其中一个挪到别的半天，或换成同一片区的近邻点位。' });
    }

    const sunrises = spots.filter(isSunrise);
    const geo = spots.filter(a => typeof a.lat === 'number' && typeof a.lng === 'number');
    if (sunrises.length >= 2) {
      conflicts.push({ level: ERR, code: 'SUNRISE_CONFLICT', day: dayLabel,
        message: `${dayLabel} 同时排了 ${sunrises.map(a => baseName(a.name)).join('、')} 两处日出机位。`,
        hint: '日出机位同一清晨只能去一处，二者按住宿位置二选一，另一处换成下午顺光的点位。' });
    }

    if (geo.length >= 3) {
      const cur = tourKm(geo), best = bestKm(geo);
      if (cur > best * 1.25 + 1.0) {
        conflicts.push({ level: ERR, code: 'ROUTE_BACKTRACK', day: dayLabel,
          message: `${dayLabel} 的点位顺序在来回绕：按当前顺序 ${cur.toFixed(1)} km，最优顺序约 ${best.toFixed(1)} km。`,
          hint: '按“同一片区相邻走”的顺序重排，不要两次穿过同一片梯田。' });
      }
    }

    if (geo.length >= 2) {
      const km = tourKm(geo);
      totalKm += km;
      if (km > 40) {
        conflicts.push({ level: WARN, code: 'DAY_TOO_FAR', day: dayLabel,
          message: `${dayLabel} 单日车程约 ${km.toFixed(0)} km，山路弯多，实际会更累。`,
          hint: '砍掉最远的一个点位，或把它挪到另一天。' });
      }
    }

    if (sunrises.length && i > 0) {
      const prevLodging = String((days[i - 1] || {}).lodging || '');
      if (/县城|城区|新化/.test(prevLodging) && !/景区|民宿|山庄|山上/.test(prevLodging)) {
        conflicts.push({ level: ERR, code: 'LODGING_FAR_FROM_SUNRISE', day: dayLabel,
          message: `${dayLabel} 要赶日出，但前一晚住在新化县城（约 1 小时山路）。`,
          hint: '把前一晚住宿改到景区内近日出机位的民宿，或放弃这一天看日出。' });
      }
    }

    const sunsets = spots.filter(isSunset);
    if (/日落|夕阳/.test(String(d.evening || '')) && !sunsets.length && spots.length) {
      conflicts.push({ level: WARN, code: 'SUNSET_NO_SPOT', day: dayLabel,
        message: `${dayLabel} 晚上写了看日落，但当天没有排到明确适合日落的机位。`,
        hint: '日落在九龙坡或八卦冲这类西向机位，把其中一个排进傍晚。' });
    }

    if (!spots.length) {
      conflicts.push({ level: WARN, code: 'UNKNOWN_SPOT', day: dayLabel,
        message: `${dayLabel} 没有提到知识库里任何一个真实点位。`,
        hint: '只能用工具检索到的点位，不要编造地名。' });
    }
  });

  // 门票金额不得写死
  (plan && plan.budget || []).forEach(b => {
    if (/门票/.test(String(b.item || '')) && /[0-9０-９]+\s*元/.test(String(b.estimate || '') + String(b.note || ''))) {
      conflicts.push({ level: ERR, code: 'PRICE_HARDCODED', day: '预算',
        message: `预算里把门票写成了固定金额：「${b.estimate}」。`,
        hint: '门票以景区当日公示为准，只写优惠凭证类别与“占位估算”。' });
    }
  });

  const errors = conflicts.filter(c => c.level === ERR);
  return {
    conflicts,
    stats: { days: days.length, spots: totalSpots, km: Math.round(totalKm) },
    ok: errors.length === 0
  };
}

/** 把校验结果转成给模型的一次修正指令 */
export function repairInstruction(conflicts) {
  const lines = conflicts.map((c, i) => `${i + 1}. [${c.day}] ${c.message} 改法：${c.hint}`);
  return `【内部校验】刚交付的行程没通过自检，请修正后重新交付。问题如下：\n${lines.join('\n')}\n只输出修正后的完整 JSON，字段名与结构保持不变，不要解释。`;
}
