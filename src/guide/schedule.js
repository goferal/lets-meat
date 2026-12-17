export const zone = 'America/Chicago'
const dtf = new Intl.DateTimeFormat('sv-SE', {
  timeZone: zone,
  dateStyle: 'short',
  timeStyle: 'short',
  hourCycle: 'h23',
})
export const localStamp = (instant) => dtf.format(instant).replace(', ', ' ')
export const key = (e) => [e.name, e.city, e.date, e.start].join('|')
export const displayDate = (day, opts = { weekday: 'long', month: 'long', day: 'numeric' }) =>
  new Date(day + 'T12:00:00Z').toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' })
export function time(t) {
  let [h, m] = t.split(':')
  return (h % 12 || 12) + (m === '00' ? '' : ':' + m) + (h >= 12 ? ' PM' : ' AM')
}
export function nextWeekend(today) {
  const d = new Date(today + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7))
  const end = d.toISOString().slice(0, 10)
  d.setUTCDate(d.getUTCDate() - 2)
  return [d.toISOString().slice(0, 10), end]
}
export function isUpcoming(e, stamp) {
  if (e.status !== 'listed') return false
  // With no published ending, stop promoting the listing after its start.
  return e.end ? stamp < e.date + ' ' + e.end : stamp <= e.date + ' ' + e.start
}
export function upcoming(data, stamp) {
  return data
    .filter((e) => isUpcoming(e, stamp))
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
}
export const address = (e) => [e.address, e.city, e.state + ' ' + e.zip].join(', ').trim()
export const normalize = (s) => s.toLowerCase().replace(/[’'.]/g, '').trim()
export const match = (e, q) =>
  normalize([e.name, address(e), e.publisher, e.details].join(' ')).includes(normalize(q))
const icsTime = (instant) => instant.toISOString().replace(/[-:]/g, '').replace('.000', '')
export function toUTC(date, hour) {
  const raw = date + ' ' + hour
  for (const offset of ['-06:00', '-05:00']) {
    const instant = new Date(date + 'T' + hour + ':00' + offset)
    if (localStamp(instant) === raw) return icsTime(instant)
  }
  throw new Error('Check daylight saving time for ' + raw)
}
function fold(line) {
  let row = '',
    n = 0
  const utf8 = new TextEncoder()
  for (const char of line) {
    const len = utf8.encode(char).length
    if (n + len > 74) {
      row += '\r\n '
      n = 1
    }
    row += char
    n += len
  }
  return row
}
export function calendar(e) {
  const escape = (s) => s.replace(/[\\,;]/g, '\\$&').replace(/\r?\n/g, '\\n')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lets Meat//Raffles//EN',
    'BEGIN:VEVENT',
    'UID:' + encodeURIComponent(key(e)) + '@lets-meat.com',
    'DTSTAMP:' + icsTime(new Date()),
    'DTSTART:' + toUTC(e.date, e.start),
    ...(e.end ? ['DTEND:' + toUTC(e.date, e.end)] : []),
    'SUMMARY:' + escape('Meat raffle at ' + e.name),
    'LOCATION:' + escape(address(e)),
    'DESCRIPTION:' + escape(e.details + ' Check with the venue before leaving. ' + e.source),
    'URL:' + e.source,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n')
}
