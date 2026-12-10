/**
 * 实时天气感知：Open-Meteo（免密钥）
 * 用于判断日出 / 云海 / 日落可行性，补充本地知识库缺失的“现实变量”。
 */

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const LAT = 27.6935;
const LON = 110.959;

// WMO weather code -> 中文
const WMO = {
  0: '晴', 1: '大部晴朗', 2: '多云', 3: '阴',
  45: '有雾', 48: '雾凇',
  51: '小毛毛雨', 53: '毛毛雨', 55: '较强毛毛雨',
  56: '冻毛毛雨', 57: '强冻毛毛雨',
  61: '小雨', 63: '中雨', 65: '大雨',
  66: '冻雨', 67: '强冻雨',
  71: '小雪', 73: '中雪', 75: '大雪', 77: '雪粒',
  80: '小阵雨', 81: '阵雨', 82: '强阵雨',
  85: '小阵雪', 86: '强阵雪',
  95: '雷阵雨', 96: '雷阵雨伴冰雹', 99: '强雷暴伴冰雹'
};

function judgePhoto(rainProb, cloudCover) {
  if (rainProb != null && rainProb >= 70) {
    return { level: 'bad', text: '降水概率高，日出 / 日落易被云雨遮挡，建议备选古村慢游' };
  }
  if (cloudCover != null && cloudCover >= 85) {
    return { level: 'mid', text: '云层较厚，日出可能被遮，但云海概率偏高' };
  }
  if (cloudCover != null && cloudCover >= 45) {
    return { level: 'good', text: '云量适中，日出 / 云海出片概率较高' };
  }
  return { level: 'good', text: '天空较通透，适合拍日出日落，云海概率一般' };
}

async function getForecast(days = 3) {
  const n = Math.min(3, Math.max(1, Number(days) || 3));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const url = new URL(FORECAST_URL);
    url.search = new URLSearchParams({
      latitude: String(LAT),
      longitude: String(LON),
      daily: 'sunrise,sunset,precipitation_probability_max,cloud_cover_mean,weather_code,temperature_2m_min,temperature_2m_max',
      timezone: 'Asia/Shanghai',
      forecast_days: String(n)
    }).toString();

    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) throw new Error(`天气接口 ${resp.status}`);
    const json = await resp.json();
    const d = json.daily || {};

    const list = (d.time || []).map((date, i) => {
      const rainProb = d.precipitation_probability_max ? d.precipitation_probability_max[i] : null;
      const cloudCover = d.cloud_cover_mean ? d.cloud_cover_mean[i] : null;
      const code = d.weather_code ? d.weather_code[i] : null;
      const judge = judgePhoto(rainProb, cloudCover);
      return {
        date,
        weather: WMO[code] || '未知',
        tempMin: d.temperature_2m_min ? d.temperature_2m_min[i] : null,
        tempMax: d.temperature_2m_max ? d.temperature_2m_max[i] : null,
        rainProb,
        cloudCover,
        sunrise: (d.sunrise && d.sunrise[i] ? d.sunrise[i] : '').slice(11),
        sunset: (d.sunset && d.sunset[i] ? d.sunset[i] : '').slice(11),
        photoLevel: judge.level,
        photoAdvice: judge.text
      };
    });

    return {
      ok: true,
      data: {
        location: '紫鹊界梯田（27.69N, 110.96E）',
        source: 'Open-Meteo',
        fetchedAt: new Date().toISOString(),
        days: list
      },
      summary: list.map((x) =>
        `${x.date.slice(5)} ${x.weather} ${x.tempMin}~${x.tempMax}℃ 降水${x.rainProb}% 云量${x.cloudCover}% 日出${x.sunrise} 日落${x.sunset}`
      ).join('；')
    };
  } catch (err) {
    return {
      ok: false,
      data: { error: err.message },
      summary: '天气接口暂不可用；请提示用户出发前自行查看实时天气，不要编造天气。'
    };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { getForecast };
