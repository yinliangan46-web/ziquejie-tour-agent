/* 今日执行运行手册：把已生成的行程 + 追光计划转成“现在该做什么”。 */
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

function shanghaiNow(input) {
  if (input) {
    const parsed = new Date(input);
    if (!Number.isNaN(parsed.getTime())) {
      const shifted = new Date(parsed.getTime() + 8 * 3600 * 1000);
      return {
        date: shifted.toISOString().slice(0, 10),
        time: shifted.toISOString().slice(11, 16),
        source: 'client'
      };
    }
  }
  const shifted = new Date(Date.now() + 8 * 3600 * 1000);
  return { date: shifted.toISOString().slice(0, 10), time: shifted.toISOString().slice(11, 16), source: 'server' };
}

const toMinutes = (text) => {
  const match = String(text || '').match(/(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

const toClock = (minutes) => {
  const value = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(value % 60).padStart(2, '0');
};

function humanGap(minutes) {
  const value = Math.max(0, Math.round(minutes));
  if (value < 60) return `${value} 分钟`;
  return `${Math.floor(value / 60)} 小时 ${value % 60 ? (value % 60) + ' 分' : ''}`.trim();
}

function findDay(plan, date) {
  const days = plan?.bestByDay || [];
  return days.find(item => item.date === date) || null;
}

function nextDay(plan, date) {
  return (plan?.bestByDay || []).find(item => item.date > date) || null;
}

function windowStatus(window, nowMinutes, travelMinutes) {
  const start = toMinutes(window.start);
  const end = toMinutes(window.end);
  if (start === null || end === null) return { status: 'none', leaveBy: null, minutesToLeave: null };
  const leaveBy = start - travelMinutes - 10;
  if (nowMinutes > end) return { status: 'passed', leaveBy, minutesToLeave: null };
  if (nowMinutes >= start) return { status: 'now', leaveBy, minutesToLeave: 0 };
  if (nowMinutes >= leaveBy) return { status: 'prepare', leaveBy, minutesToLeave: 0 };
  return { status: 'before', leaveBy, minutesToLeave: leaveBy - nowMinutes };
}

function statusText(status, window, leaveBy, minutesToLeave, fallback) {
  const spot = window.spotName || '目标机位';
  const range = `${window.start}–${window.end}`;
  if (status === 'now') return `现在就是黄金光线（${range}），直接前往 ${spot}，优先占机位。`;
  if (status === 'prepare') return `现在出发，预计 ${window.start} 前到达 ${spot}；到点先找前景，再等光。`;
  if (status === 'before') return `建议 ${toClock(leaveBy)} 前出发，还有 ${humanGap(minutesToLeave)}；先安排用餐或近处慢游。`;
  if (status === 'passed') {
    if (fallback?.name) return `今日窗口已过。若仍想拍，执行雨天/备选：${fallback.name}；否则保留体力，明天再追。`;
    return '今日窗口已过，建议收工用餐，保留体力给明天。';
  }
  return '今天没有可用的追光窗口，按行程慢游即可。';
}

function weatherAdvice(window) {
  const m = window?.metrics;
  if (!m) return '';
  const bits = [`降水 ${m.rain}%`, `能见度 ${m.visibilityKm}km`, `云量 ${m.cloud}%`];
  if (m.rain >= 50) bits.push('降雨概率偏高，优先准备 B 案');
  else if (m.rain <= 15) bits.push('降水风险低，值得上山');
  if (m.visibilityKm < 5) bits.push('能见度偏低，降低远景预期');
  return bits.join(' · ');
}

function dayTitle(itinerary, index) {
  return String(itinerary?.[index]?.day || `Day ${index + 1}`).slice(0, 20);
}

export function buildRunbook(body = {}) {
  const plan = body.photoPlan;
  const itinerary = Array.isArray(body.itinerary) ? body.itinerary : [];
  const travelMinutes = clamp(Number(body.travelMinutes) || 40, 5, 180);
  const now = shanghaiNow(body.now);
  const nowMinutes = toMinutes(now.time);
  const today = findDay(plan, now.date);
  const days = plan?.bestByDay || [];

  const timeline = days.map((item, index) => {
    const status = item.date < now.date ? 'past' : item.date > now.date ? 'upcoming' : 'today';
    return {
      day: item.day, date: item.date, start: item.start, end: item.end,
      score: item.score, spot: item.spotName, grade: item.grade, status,
      label: status === 'today' ? '今天' : status === 'past' ? '已过' : `Day ${item.day}`
    };
  });

  if (!today) {
    const upcoming = nextDay(plan, now.date);
    return {
      ok: true, timezone: 'Asia/Shanghai', now, travelMinutes,
      state: upcoming ? 'upcoming' : 'none',
      today: null,
      next: upcoming ? {
        day: upcoming.day, date: upcoming.date, start: upcoming.start, end: upcoming.end,
        spot: upcoming.spotName, score: upcoming.score,
        advice: `今天不在追光计划内；最近的好窗口是 ${upcoming.date} ${upcoming.start}–${upcoming.end} · ${upcoming.spotName}。`
      } : null,
      timeline,
      clock: { date: now.date, time: now.time }
    };
  }

  const info = windowStatus(today, nowMinutes, travelMinutes);
  const fallback = today.fallback || null;
  const advice = statusText(info.status, today, info.leaveBy, info.minutesToLeave, fallback);
  const tomorrow = nextDay(plan, now.date);
  const tomorrowLeave = tomorrow ? toMinutes(tomorrow.start) - travelMinutes - 10 : null;
  const minutesToTomorrowLeave = tomorrowLeave === null ? null : (1440 - nowMinutes) + tomorrowLeave;
  const dayIndex = Math.max(0, Number(today.day) - 1);

  return {
    ok: true, timezone: 'Asia/Shanghai', now, travelMinutes,
    state: info.status,
    clock: { date: now.date, time: now.time, minutes: nowMinutes },
    today: {
      day: today.day, date: today.date, title: dayTitle(itinerary, dayIndex),
      window: {
        start: today.start, end: today.end, score: today.score, grade: today.grade,
        spot: today.spotName, slot: today.slotLabel, confidence: today.confidenceLabel
      },
      status: info.status,
      leaveBy: info.leaveBy === null ? null : toClock(info.leaveBy),
      minutesToLeave: info.minutesToLeave,
      countdown: info.status === 'before' ? `距建议出发 ${humanGap(info.minutesToLeave)}` : info.status === 'now' ? '黄金窗口进行中' : info.status === 'prepare' ? '现在就该出发' : '今日窗口已过',
      advice,
      weather: weatherAdvice(today),
      risks: today.risks || [],
      fallback,
      tomorrow: tomorrow ? {
        date: tomorrow.date, start: tomorrow.start, end: tomorrow.end,
        spot: tomorrow.spotName, score: tomorrow.score,
        leaveBy: tomorrowLeave === null ? null : toClock(tomorrowLeave),
        countdown: minutesToTomorrowLeave === null ? null : `距明天出发 ${humanGap(minutesToTomorrowLeave)}`,
        note: `明天 ${tomorrow.start}–${tomorrow.end} · ${tomorrow.spotName}（${tomorrow.score} 分）`
      } : null
    },
    timeline,
    actions: [
      { key: 'navigate', label: `导航到${today.spotName}` },
      { key: 'refresh', label: '刷新状态' },
      { key: 'fallback', label: '查看雨天 B 案' }
    ],
    disclaimer: '执行时间按山路预留估算，出发前请以实时路况和景区公告为准。'
  };
}
