/**
 * 行程 -> iCalendar (.ics)
 * 让智能体的交付物可以直接落到用户的日历里，形成行动闭环。
 */

function pad(n) {
  return String(n).padStart(2, '0');
}

function dateOnly(d) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
}

function escIcs(text) {
  return String(text == null ? '' : text)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function fold(line) {
  const str = String(line);
  if (str.length <= 75) return str;
  const parts = [str.slice(0, 75)];
  let rest = str.slice(75);
  while (rest.length > 74) {
    parts.push(' ' + rest.slice(0, 74));
    rest = rest.slice(74);
  }
  if (rest) parts.push(' ' + rest);
  return parts.join('\r\n');
}

function buildICS({ title, startDate, itinerary = [], tips = [] }) {
  const start = /^\d{4}-\d{2}-\d{2}$/.test(startDate || '')
    ? new Date(`${startDate}T00:00:00Z`)
    : new Date();
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Quequ//Ziquejie Agent//CN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escIcs(title || '紫鹊界梯田行程')}`
  ];

  itinerary.forEach((day, i) => {
    const begin = new Date(start.getTime() + i * 86400000);
    const end = new Date(begin.getTime() + 86400000);
    const desc = [
      day.morning && `上午：${day.morning}`,
      day.noon && `午餐：${day.noon}`,
      day.afternoon && `下午：${day.afternoon}`,
      day.evening && `傍晚：${day.evening}`,
      day.lodging && `住宿：${day.lodging}`,
      day.food && `餐饮：${day.food}`,
      tips.length ? `\n贴士：\n- ${tips.join('\n- ')}` : ''
    ].filter(Boolean).join('\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:${dateOnly(begin)}-day${i + 1}@quequ`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dateOnly(begin)}`,
      `DTEND;VALUE=DATE:${dateOnly(end)}`,
      `SUMMARY:${escIcs(day.day || `Day ${i + 1}`)}`,
      `DESCRIPTION:${escIcs(desc)}`,
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

module.exports = { buildICS };
