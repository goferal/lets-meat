import { enabled } from './Submit'
import { lazy, Suspense } from 'react'
const TownMap = lazy(() => import('./TownMap'))
import React, { useState } from 'react'
import { Icon, Search, PageIntro, More } from './common'
import { displayDate, time, key, match, address, calendar, nextWeekend } from './schedule'
import { stories } from './stories'

function DateLine({ event: e, saved, toggle }) {
  const [open, setOpen] = useState(false)
  const story = stories.find((s) => s.relatedSearch === e.city)
  return (
    <article className={'event' + (open ? ' expanded' : '')}>
      <div className="row">
        <button className="rowBody" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="eventTime">{time(e.start)}</span>
          <span className="venue">{e.name}</span>
          <span className="locality">
            <Icon name="pin" size={16} />
            {e.city}, {e.state}
          </span>
          <span className="sourceKind">
            {e.kind === 'Calendar' ? 'Local calendar' : e.kind + ' listing'}
          </span>
          <Icon name="down" />
        </button>
        <button
          className="save"
          aria-pressed={saved}
          aria-label={(saved ? 'Unsave ' : 'Save ') + e.name + ' ' + e.date + ' ' + time(e.start)}
          onClick={() => toggle(key(e))}
        >
          <Icon name="mark" fill={saved} size={22} />
        </button>
      </div>
      {open && (
        <div className="rowDetails">
          <div>
            <strong>
              {time(e.start)}
              {e.end ? ' to ' + time(e.end) : ' start'} CT
              {e.price ? ' · ' + e.price + ' per ticket' : ''}
            </strong>
            <p>
              {address(e)}
              {e.phone && (
                <>
                  {' '}
                  · <a href={'tel:+1' + e.phone.replace(/\D/g, '')}>{e.phone}</a>
                </>
              )}
            </p>
            <p>{e.details}</p>
            <p className="fine">
              Listed by{' '}
              <a target="_blank" rel="noreferrer" href={e.source}>
                {e.publisher}
              </a>
              {e.additional && (
                <>
                  {' '}
                  ·{' '}
                  <a href={e.additional} target="_blank" rel="noreferrer">
                    Date listing
                  </a>
                </>
              )}{' '}
              · Checked{' '}
              {displayDate(e.checked, { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
            {story && <More to={'#stories/' + story.slug}>Read “{story.title}”</More>}
          </div>
          <div className="actions">
            <a
              className="btn dark"
              target="_blank"
              rel="noreferrer"
              href={
                'https://www.google.com/maps/dir/?api=1&destination=' +
                encodeURIComponent(address(e))
              }
            >
              <Icon name="pin" size={17} />
              Directions
            </a>
            <a
              className="btn outline"
              href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar(e))}
              download={'lets-meat-' + e.date + '-' + e.city.replaceAll(' ', '-') + '.ics'}
            >
              <Icon name="cal" size={17} />
              Add to calendar
            </a>
          </div>
        </div>
      )}
    </article>
  )
}
export function Rows({ items, saved, toggle }) {
  const groups = items.reduce((acc, e) => {
    ;(acc[e.date] ??= []).push(e)
    return acc
  }, {})
  return (
    <div className="list">
      {Object.entries(groups).map(([day, group]) => (
        <section key={day}>
          <h3 className="day">
            {displayDate(day)}
            <span> {day.slice(0, 4)}</span>
          </h3>
          {group.map((e) => (
            <DateLine key={key(e)} event={e} saved={saved.has(key(e))} toggle={toggle} />
          ))}
        </section>
      ))}
    </div>
  )
}
export function Raffles({ items, saved, toggle, prefill = '', onlySaved = false, today }) {
  const [q, setQ] = useState(prefill)
  const [showMap, setShowMap] = useState(false)
  const [state, setState] = useState('')
  const [when, setWhen] = useState('')
  const filtered = items.filter((e) => !onlySaved || saved.has(key(e)))
  let [fri, sun] = nextWeekend(today)
  const list = filtered.filter(
    (e) =>
      match(e, q) &&
      (!state || state === e.state) &&
      (!when || (when === 'weekend' ? e.date >= fri && e.date <= sun : e.date === when)),
  )
  const dates = [...new Set(filtered.map((e) => e.date))]
  const reset = () => {
    setQ('')
    setState('')
    setWhen('')
  }
  return (
    <div className="wrap page">
      <PageIntro tag="Minnesota & Wisconsin" title={onlySaved ? 'Saved raffles' : 'Find a raffle'}>
        {onlySaved
          ? 'Your upcoming picks, saved on this device.'
          : 'Look up a town, a favorite bar or the club you want to support.'}
      </PageIntro>
      {filtered.length > 0 && (
        <div className="filters">
          <Search label="City, ZIP, venue or club" value={q} onChange={setQ} />
          <label>
            <Icon name="pin" />
            <select aria-label="State" value={state} onChange={(e) => setState(e.target.value)}>
              <option value="">All states</option>
              <option value="MN">Minnesota</option>
              <option value="WI">Wisconsin</option>
            </select>
            <Icon name="down" />
          </label>
          <label>
            <Icon name="cal" />
            <select aria-label="Date" value={when} onChange={(e) => setWhen(e.target.value)}>
              <option value="">All dates</option>
              <option value="weekend">This weekend</option>
              {dates.map((day) => (
                <option key={day} value={day}>
                  {displayDate(day, { weekday: 'short', month: 'short', day: 'numeric' })}
                </option>
              ))}
            </select>
            <Icon name="down" />
          </label>
        </div>
      )}
      <div className="summary">
        {filtered.length > 0 && (
          <button className="textlink" aria-pressed={showMap} onClick={() => setShowMap(!showMap)}>
            {showMap ? 'Hide map' : 'Show map'}
          </button>
        )}
        <span role="status">
          {list.length} {list.length === 1 ? 'raffle' : 'raffles'} · Central time
        </span>
        {(q || state || when) && (
          <button className="textlink" onClick={reset}>
            Clear filters
          </button>
        )}
      </div>
      {showMap && list.length > 0 && (
        <Suspense fallback={<p>Loading map…</p>}>
          <TownMap list={list} choose={setQ} />
        </Suspense>
      )}
      {list.length ? (
        <Rows items={list} saved={saved} toggle={toggle} />
      ) : (
        <div className="empty">
          <h3>{!filtered.length && onlySaved ? 'No upcoming picks yet.' : 'No matching dates.'}</h3>
          <p>
            {!filtered.length && onlySaved
              ? 'Tap a bookmark in the directory to save a raffle here.'
              : 'We only list dates with a source. A blank calendar can mean we’re still missing a listing.'}
          </p>
          {filtered.length ? (
            <button className="btn" onClick={reset}>
              Show all dates
            </button>
          ) : (
            <More to={onlySaved ? '#raffles' : '#stories'}>
              {onlySaved ? 'Find a raffle' : 'Read the stories'}
            </More>
          )}
        </div>
      )}
      {enabled && (
        <p className="footnote">
          <More to="#submit/raffle">Suggest a raffle or send a correction</More>
        </p>
      )}
      <p className="fine footnote">
        Each listing links to a published schedule. We haven’t called the venues. Check ahead for
        changes, especially around holidays. <More to="#about">How we list dates</More>
      </p>
    </div>
  )
}
