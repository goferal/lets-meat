import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  key,
  localStamp,
  upcoming,
  match,
  nextWeekend,
  calendar,
  toUTC,
} from './src/guide/schedule.js'
import { stories } from './src/guide/stories.js'
import { cuts } from './src/guide/cuts.js'
import { historyItems } from './src/guide/history.js'
const events = JSON.parse(readFileSync('src/guide/events.json', 'utf8'))
const one = {
  name: 'Test Hall',
  address: '1 Main St',
  city: 'Stillwater',
  state: 'MN',
  zip: '55082',
  date: '2026-12-18',
  start: '17:00',
  end: '19:00',
  status: 'listed',
  details: 'First session',
  source: 'https://example.org',
}
test('Central time and calendar include seasonal offsets', () => {
  assert.equal(localStamp(new Date('2026-12-18T00:01Z')), '2026-12-17 18:01')
  assert.equal(toUTC('2026-12-18', '17:00'), '20261218T230000Z')
  assert.equal(toUTC('2026-07-04', '17:00'), '20260704T220000Z')
  assert.match(calendar(one), /DTEND:20261219T010000Z/)
  assert.ok(!calendar({ ...one, end: '' }).includes('DTEND'))
})
test('No unapproved events, inferred repeats or expired sessions', () => {
  const data = [one, { ...one, status: 'pending' }, { ...one, status: 'canceled' }]
  assert.deepEqual(upcoming(data, '2026-12-18 17:59'), [one])
  assert.deepEqual(upcoming(data, '2026-12-18 19:00'), [])
  assert.deepEqual(upcoming([{ ...one, end: '' }], '2026-12-18 17:01'), [])
  assert.deepEqual(nextWeekend('2026-12-16'), ['2026-12-18', '2026-12-20'])
})
test('Search handles punctuation and distinguishes sessions', () => {
  assert.ok(match({ ...one, name: 'Carbone’s' }, "carbone's"))
  assert.ok(match(one, '55082'))
  assert.notEqual(key(one), key({ ...one, start: '18:30' }))
  assert.equal(events.length, new Set(events.map(key)).size)
})
test('All entries have sources and valid timed downloads', () => {
  for (const e of events) {
    assert.match(e.source, /^https:\/\//)
    for (const line of calendar(e).split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75)
  }
  for (const s of stories) assert.ok(s.references.every((r) => r.url.startsWith('https://')))
  for (const h of historyItems) assert.ok(h.url.startsWith('https://'))
  for (const c of cuts)
    assert.ok(c.ingredients.length && c.steps.length && c.sourceUrl.startsWith('https://'))
})
