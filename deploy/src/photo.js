/* 追光决策引擎：把逐小时气象预报转成可解释的机位 / 时段建议。 */
const CACHE = new Map();
const CACHE_TTL = 10 * 60 * 1000;
const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n));
const num = (v, fallback = 0) => Number.isFinite(Number(v)) ? Number(v) : fallback;

function timeToMinutes(text) {
  const m = String(text || '').match(/(\d{1,2}):(\d{2})/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
}

function minutesToTime(minutes) {
  const v = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
}

function addMinutes(text, delta) {
  return minutesToTime(timeToMinutes(text) + delta);
}

function slotsForSpot(spot) {
  const text = [spot.name, spot.bestTime, (spot.tags || []).join(' ')].join(' ');
  const slots = [];
  if (/日出|清晨|云海/.test(text)) slots.push('sunrise');
  if (/日落|傍晚|夕阳/.test(text)) slots.push('sunset');
  if (!slots.length) slots.push('day');
  return slots;
}

function slotLabel(slot) {
  return { sunrise: '日出追光', sunset: '日落追光', day: '日间慢游' }[slot] || '户外观景';
}

function windowTimes(slot, date, sunrise, sunset) {
  if (slot === 'sunrise') return { start: addMinutes(sunrise, -30), end: addMinutes(sunrise, 60), sample: sunrise };
  if (slot === 'sunset') return { start: addMinutes(sunset, -60), end: addMinutes(sunset, 30), sample: sunset };
  return { start: '09:00', end: '11:00', sample: date + 'T09:00' };
}

function sampleHour(forecast, date, sample) {
  const h = forecast.hourly || {};
  const times = h.time || [];
  const raw = String(sample || '');
  const hh = raw.includes('T') ? raw.slice(0, 13) + ':00' : date + 'T' + raw.slice(0, 2) + ':00';
  let index = times.indexOf(hh);
  if (index < 0) index = times.findIndex(t => t.startsWith(date));
  if (index < 0) return null;
  return {
    rain: clamp(num(h.precipitation_probability?.[index], 0)),
    precipitation: Math.max(0, num(h.precipitation?.[index], 0)),
    cloud: clamp(num(h.cloud_cover?.[index], 50)),
    cloudLow: clamp(num(h.cloud_cover_low?.[index], 0)),
    cloudMid: clamp(num(h.cloud_cover_mid?.[index], 0)),
    cloudHigh: clamp(num(h.cloud_cover_high?.[index], 0)),
    humidity: clamp(num(h.relative_humidity_2m?.[index], 70)),
    visibility: Math.max(0, num(h.visibility?.[index], 12000)),
    wind: Math.max(0, num(h.wind_speed_10m?.[index], 8)),
    temp: num(h.temperature_2m?.[index], 18),
    weatherCode: num(h.weather_code?.[index], 0)
  };
}

function cloudSeaIndex(m) {
  if (!m) return 0;
  const humidity = clamp((m.humidity - 65) * 2.4, 0, 42);
  const lowCloud = m.cloudLow >= 35 && m.cloudLow <= 88 ? 28 : m.cloudLow > 88 ? 12 : m.cloudLow * 0.45;
  const calm = m.wind <= 12 ? 20 : m.wind <= 22 ? 12 : 2;
  const wet = m.precipitation > 0 && m.precipitation < 2 ? 10 : m.rain >= 70 ? 3 : 6;
  return Math.round(clamp(humidity + lowCloud + calm + wet));
}

export function scoreWindow(spot, slot, metrics, dayIndex = 0) {
  if (!metrics) return null;
  const golden = slot !== 'day';
  const light = golden ? 30 : 15;
  const midHigh = Math.round((metrics.cloudMid + metrics.cloudHigh) / 2);
  let sky;
  if (golden) {
    sky = 25 - Math.abs(midHigh - 45) * 0.32;
    if (metrics.cloudLow > 82) sky -= 10;
    if (metrics.cloud < 5) sky -= 4;
  } else {
    sky = 25 - Math.abs(metrics.cloud - 45) * 0.22;
    if (metrics.cloudLow > 90) sky -= 5;
  }
  sky = clamp(sky, 0, 25);
  const rain = clamp(20 * (1 - metrics.rain / 100) - Math.min(metrics.precipitation, 5) * 2.5, 0, 20);
  const visibility = clamp(metrics.visibility / 20000 * 15, 0, 15);
  const windScore = metrics.wind <= 12 ? 5 : metrics.wind <= 24 ? 3 : metrics.wind <= 36 ? 1 : 0;
  const tempScore = metrics.temp >= 8 && metrics.temp <= 28 ? 5 : metrics.temp >= 2 && metrics.temp <= 33 ? 3 : 1;
  const score = Math.round(clamp(light + sky + rain + visibility + windScore + tempScore));
  const sea = slot === 'sunrise' ? cloudSeaIndex(metrics) : null;
  const grade = score >= 82 ? '极佳' : score >= 70 ? '推荐' : score >= 58 ? '可尝试' : '不建议';
  const confidenceValue = clamp(0.9 - dayIndex * 0.12 - (metrics.visibility ? 0 : 0.05), 0.5, 0.92);
  const reasons = [];
  reasons.push(golden ? (slot === 'sunrise' ? '日出前后 90 分钟柔和光线' : '日落前后 90 分钟暖色光线') : '上午光线与游览体感较均衡');
  reasons.push(`降水概率 ${Math.round(metrics.rain)}% · 能见度 ${(metrics.visibility / 1000).toFixed(1)}km`);
  if (golden) reasons.push(`中高云 ${midHigh}% · ${midHigh >= 20 && midHigh <= 70 ? '云霞条件较好' : midHigh < 20 ? '天空偏晴' : '云层偏厚'}`);
  if (sea !== null) reasons.push(`云海条件指数 ${sea}/100`);
  const risks = [];
  if (metrics.rain >= 50 || metrics.precipitation >= 1) risks.push('降雨风险');
  if (metrics.cloudLow >= 82) risks.push('低云可能遮挡');
  if (metrics.visibility < 5000) risks.push('能见度偏低');
  if (metrics.wind > 30) risks.push('山顶风大');
  return {
    score, grade, reasons: reasons.slice(0, 4), risks,
    cloudSea: sea,
    confidence: Math.round(confidenceValue * 100),
    confidenceLabel: confidenceValue >= 0.82 ? '较高' : confidenceValue >= 0.68 ? '中等' : '参考',
    metrics: {
      rain: Math.round(metrics.rain), visibilityKm: Number((metrics.visibility / 1000).toFixed(1)),
      cloud: Math.round(metrics.cloud), cloudLow: Math.round(metrics.cloudLow),
      midHighCloud: midHigh, wind: Math.round(metrics.wind), temp: Math.round(metrics.temp)
    }
  };
}

function isRainFriendly(spot) {
  const text = [spot.name, spot.kind, spot.bestTime, (spot.tags || []).join(' ')].join(' ');
  return /古村|溶洞|美食|农家|文化|博物馆|室内/.test(text);
}

function rainFallback(primary, pois) {
  if (isRainFriendly(primary.spot)) return null;
  const candidate = pois.find(p => p.id !== primary.spot.id && isRainFriendly(p));
  if (candidate) return { name: candidate.name, reason: '转为古村 / 溶洞等低暴露场景，减少山顶等待，待雨势减弱再上山。' };
  return { name: '古村慢游 + 农家用餐', reason: '先暂停山顶追光，以室内和村落体验为主；是否开放以景区当日公告为准。' };
}

export function rankPhotoWindows(pois, forecast) {
  const valid = (pois || []).filter(p => typeof p.lng === 'number' && typeof p.lat === 'number');
  const daily = forecast?.daily;
  if (!valid.length || !daily?.time?.length || !forecast?.hourly?.time?.length) return null;
  const windows = [];
  daily.time.forEach((date, dayIndex) => {
    const sunrise = daily.sunrise?.[dayIndex] || date + 'T06:45';
    const sunset = daily.sunset?.[dayIndex] || date + 'T17:45';
    valid.forEach(spot => {
      slotsForSpot(spot).forEach(slot => {
        const times = windowTimes(slot, date, sunrise, sunset);
        const metrics = sampleHour(forecast, date, times.sample);
        const scored = scoreWindow(spot, slot, metrics, dayIndex);
        if (!scored) return;
        windows.push({
          dayIndex, day: dayIndex + 1, date, spot,
          spotId: spot.id, spotName: String(spot.name || '').replace('观景台', ''),
          slot, slotLabel: slotLabel(slot), start: times.start, end: times.end,
          sunrise: sunrise.slice(11, 16), sunset: sunset.slice(11, 16), ...scored
        });
      });
    });
  });
  if (!windows.length) return null;
  const bestByDay = daily.time.map((date, dayIndex) => {
    const candidates = windows.filter(w => w.dayIndex === dayIndex).sort((a, b) => b.score - a.score);
    if (!candidates.length) return null;
    const best = { ...candidates[0] };
    const better = windows.find(w => w.spotId === best.spotId && w.slot === best.slot && w.dayIndex !== best.dayIndex && w.score >= best.score + 8);
    if (better) best.betterAlternative = { day: better.day, date: better.date, start: better.start, end: better.end, score: better.score };
    best.fallback = rainFallback(best, valid);
    delete best.spot;
    return best;
  }).filter(Boolean);
  const globalBest = [...windows].sort((a, b) => b.score - a.score)[0];
  const headline = globalBest.score >= 58
    ? `最值得追光：Day ${globalBest.day} ${globalBest.start}–${globalBest.end} · ${globalBest.spotName}（${globalBest.score} 分）`
    : '未来 72 小时户外光线偏弱，建议降低追光预期并保留雨天方案';
  return {
    ok: true, version: 'light-1.0', scope: '未来 72 小时', headline,
    generatedAt: new Date().toISOString(), source: 'Open-Meteo 逐小时预报', sourceUrl: 'https://open-meteo.com/',
    bestByDay,
    factors: [
      { name: '光线时段', weight: 30 }, { name: '云霞条件', weight: 25 },
      { name: '降水概率', weight: 20 }, { name: '能见度', weight: 15 }, { name: '风与体感', weight: 10 }
    ],
    disclaimer: '出片指数是气象条件评分，不代表出片保证；云海指数为启发式估计。山区天气多变，请以现场和景区公告为准。'
  };
}

async function getForecast(pois, fetchImpl) {
  const lng = pois.reduce((s, p) => s + p.lng, 0) / pois.length;
  const lat = pois.reduce((s, p) => s + p.lat, 0) / pois.length;
  const key = lat.toFixed(3) + ',' + lng.toFixed(3);
  const cached = CACHE.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.data;
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(5) + '&longitude=' + lng.toFixed(5) +
    '&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,visibility,wind_speed_10m,weather_code' +
    '&daily=sunrise,sunset&timezone=Asia%2FShanghai&forecast_days=3';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetchImpl(url, { signal: controller.signal, headers: { 'User-Agent': 'Quequ-Light-Planner/1.0' } });
    if (!response.ok) throw new Error('weather ' + response.status);
    const data = await response.json();
    CACHE.set(key, { at: Date.now(), data });
    return data;
  } finally { clearTimeout(timer); }
}

export async function buildPhotoPlan(pois, options = {}) {
  const valid = (pois || []).filter(p => typeof p.lng === 'number' && typeof p.lat === 'number');
  if (!valid.length) return null;
  try {
    const forecast = options.forecast || await getForecast(valid, options.fetchImpl || fetch);
    return rankPhotoWindows(valid, forecast);
  } catch (error) {
    return { ok: false, error: '逐小时气象服务暂不可用', detail: String(error?.message || error).slice(0, 100) };
  }
}
