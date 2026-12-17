import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const schedule = fileURLToPath(new URL('../src/guide/events.json', import.meta.url))
const columns = [
  'name',
  'city',
  'state',
  'address',
  'zip',
  'date',
  'start',
  'end',
  'source',
  'publisher',
  'kind',
  'details',
  'phone',
  'price',
  'additional',
  'checked',
  'status',
]
const optional = new Set(['zip', 'end', 'phone', 'price', 'additional'])
process.env.TZ = 'America/Chicago'

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00Z')
  return Number.isFinite(+date) && date.toISOString().startsWith(value)
}

function validTime(day, clock) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) return false
  // Local dates roll forward across the spring daylight saving gap.
  const date = new Date(day + 'T' + clock)
  return date.getHours() === Number(clock.slice(0, 2))
}

function validLink(value) {
  if (!/^https?:\/\/[^/\s]/i.test(value) || /[\s\\]/.test(value)) return false
  try {
    const url = new URL(value)
    return Boolean(url.hostname) && !url.username && !url.password
  } catch {
    return false
  }
}

function checkColumns(keys) {
  const unknown = keys.filter((key) => !columns.includes(key))
  const missing = columns.filter((key) => !keys.includes(key))
  if (unknown.length) throw Error('Unknown columns: ' + unknown.join(', '))
  if (missing.length) throw Error('Missing columns: ' + missing.join(', '))
  if (keys.length !== columns.length) throw Error('Duplicate column headers')
}

function validate(events) {
  if (!Array.isArray(events) || !events.length) throw Error('Expected at least one listed event')
  const seen = new Map()
  for (const [index, event] of events.entries()) {
    const fail = (message) => {
      throw Error(`Listed event ${index + 1}: ${message}`)
    }
    if (!event || typeof event !== 'object' || Array.isArray(event)) fail('expected an object')
    checkColumns(Object.keys(event))
    for (const key of columns) {
      if (typeof event[key] !== 'string') fail(`${key} must be text`)
      if (!optional.has(key) && !event[key].trim()) fail(`missing ${key}`)
    }
    const {
      name,
      city,
      state,
      address,
      zip,
      date,
      start,
      end,
      source,
      additional,
      checked,
      status,
    } = event
    if (status !== 'listed') fail('only listed records belong in events.json')
    if (!/^[A-Z]{2}$/.test(state)) fail('use a two-letter uppercase state')
    if (zip && !/^\d{5}(-\d{4})?$/.test(zip)) fail('invalid ZIP code')
    if (!validDate(date) || !validDate(checked))
      fail('date and checked must be valid YYYY-MM-DD dates')
    if (!validTime(date, start)) fail('invalid start time, expected HH:MM Central')
    if (end && (!validTime(date, end) || end <= start))
      fail('end must be a later local time on that day')
    if (!validLink(source) || (additional && !validLink(additional)))
      fail('invalid source or additional URL')
    const key = [name, city, state, address, date, start]
      .map((part) => part.trim().toLowerCase().replace(/['’.]/g, '').replace(/\s+/g, ' '))
      .join('|')
    if (seen.has(key)) fail(`duplicate venue and start time with listed event ${seen.get(key)}`)
    seen.set(key, index + 1)
  }
}

// CSV allows commas, escaped quotes, and newlines inside a quoted field.
function parseCsv(text) {
  const rows = []
  let row = [],
    field = '',
    quoted = false,
    closed = false
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  for (const char of text + '\n') {
    if (quoted) {
      if (char === '"') {
        quoted = false
        closed = true
      } else field += char
    } else if (char === ',' || char === '\n') {
      row.push(field)
      field = ''
      closed = false
      if (char === '\n') {
        if (row.length > 1 || row[0] !== '') rows.push(row)
        row = []
      }
    } else if (char === '"' && (closed || field === '')) {
      if (closed) field += '"'
      quoted = true
      closed = false
    } else {
      if (closed || char === '"')
        throw Error(`Unexpected character in CSV record ${rows.length + 1}`)
      field += char
    }
  }
  if (quoted) throw Error('Unclosed quoted CSV field')
  return rows
}

function importSchedule(file) {
  const [headers, ...records] = parseCsv(readFileSync(file, 'utf8'))
  if (!headers) throw Error('Empty CSV')
  checkColumns(headers)
  const events = []
  for (const [index, record] of records.entries()) {
    if (record.length !== headers.length)
      throw Error(`Wrong column count in CSV record ${index + 2}`)
    if (record[headers.indexOf('status')] !== 'listed') continue
    events.push(
      Object.fromEntries(columns.map((key) => [key, record[headers.indexOf(key)].trim()])),
    )
  }
  console.log(
    `Read ${records.length} records, skipped ${records.length - events.length} without status "listed".`,
  )
  validate(events)
  const temp = schedule + '.' + process.pid + '.tmp'
  writeFileSync(temp, JSON.stringify(events, null, 2) + '\n', { flag: 'wx' })
  renameSync(temp, schedule)
  console.log(`Imported ${events.length} listed events.`)
}

function main([command, file, ...extra]) {
  const csv = file && /\.csv$/i.test(file)
  if (
    extra.length ||
    !((command === 'check' && !file) || (['import', 'export'].includes(command) && csv))
  ) {
    throw Error('Usage: node scripts/schedule.mjs check | export <file.csv> | import <file.csv>')
  }
  if (command === 'import') return importSchedule(file)
  const events = JSON.parse(readFileSync(schedule, 'utf8'))
  validate(events)
  if (command === 'check') {
    console.log(`Checked ${events.length} listed events in America/Chicago.`)
    return
  }
  const quote = (value) => '"' + value.replaceAll('"', '""') + '"'
  const rows = events.map((event) => columns.map((key) => quote(event[key])).join(','))
  writeFileSync(file, [columns.join(','), ...rows, ''].join('\r\n'), { flag: 'wx' })
  console.log(`Exported ${events.length} listed events to ${file}.`)
}

try {
  main(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
