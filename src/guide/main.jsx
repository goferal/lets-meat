import { enabled, Submit } from './Submit'
import Wheel from './Wheel'
import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Icon, Search, Credit, PageIntro, More } from './common'
import { Raffles, Rows } from './Raffles'
import { localStamp, upcoming, normalize, key } from './schedule'
import { stories } from './stories'
import { historyItems } from './history'
import { cuts } from './cuts'
import events from './events.json'
import './guide.css'

const nav = {
  raffles: 'Raffles',
  stories: 'Stories',
  history: 'History',
  library: 'Meat Library',
  about: 'About',
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const photography = 'https://commons.wikimedia.org/wiki/File:Greener%E2%80%99s_Pub.jpg'
function Brand() {
  return (
    <a href="#home" className="brand">
      <img width="48" height="40" src="/guide/mark.svg" alt="" />
      Let’s Meat
    </a>
  )
}
function Menu({ page, count }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const close = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    addEventListener('keydown', close)
    return () => removeEventListener('keydown', close)
  }, [])
  return (
    <header className="mast">
      <div
        className="wrap mastInner"
        onClick={(e) => {
          if (e.target.closest('a')) setOpen(false)
        }}
      >
        <Brand />
        <nav id="menu" className={open ? 'show' : ''}>
          {Object.entries(nav).map(([id, title]) => (
            <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined}>
              {title}
            </a>
          ))}
        </nav>
        <a
          className="saved"
          href="#saved"
          aria-label={'Saved raffles, ' + count}
          aria-current={page === 'saved' ? 'page' : undefined}
        >
          <Icon name="mark" fill={count > 0} />
          <span>Saved{count ? ' (' + count + ')' : ''}</span>
        </a>
        <button
          className="menu"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-controls="menu"
          aria-expanded={open}
        >
          <Icon name={open ? 'x' : 'menu'} size={24} />
        </button>
      </div>
    </header>
  )
}
function Ticket() {
  return (
    <div className="ticket" aria-hidden="true">
      <div>
        <b>KEEP THIS COUPON</b>
        <strong>073856</strong>
      </div>
      <span>073856</span>
    </div>
  )
}
function Photo({ name, alt = '', priority = false }) {
  return (
    <img
      className="photo"
      src={'/guide/' + name + '.webp'}
      alt={alt}
      width="1200"
      height="800"
      loading={priority ? 'eager' : 'lazy'}
    />
  )
}
function Home({ items, saved, toggle }) {
  const first = items.filter((e) => e.date === items[0]?.date).slice(0, 3)
  return (
    <div className="wrap">
      <section className="hero">
        <div className="heroCopy">
          <p className="label">
            <Icon name="ticket" size={23} /> An Upper Midwest field guide
          </p>
          <h1>
            Get lucky.
            <br />
            Bring home
            <br />
            <em>dinner.</em>
          </h1>
          <p className="lead">
            Meat raffles, the people behind the wheel, and what to cook when your number comes up.
          </p>
          <div className="ctas">
            <a className="btn" href="#raffles">
              <Icon name="pin" />
              Find a raffle
            </a>
            <More to="#stories">Read the stories</More>
          </div>
        </div>
        <figure className="feature">
          <Photo
            name="ribeyes"
            priority
            alt="Two ribeyes tucked in at a wood-paneled motel, one smoking a cigarette."
          />
          <Ticket />
          <figcaption>Two ribeyes. One good night.</figcaption>
        </figure>
      </section>
      <section className="features">
        <a href={'#stories/' + stories[0].slug}>
          <Photo
            name="wheel"
            alt="A raffle wheel and paper tickets in an imagined Midwestern tavern"
          />
          <p className="label">Stories · Stillwater, MN</p>
          <h2>{stories[0].title}</h2>
          <p>{stories[0].dek}</p>
        </a>
        <a href="#history">
          <Photo name="oronoco" alt="An actual raffle banner outside Greener’s Pub in Oronoco" />
          <p className="label">History · The archives</p>
          <h2>Before the first spin</h2>
          <p>
            A butcher’s complaint, a change in the law and the people who kept the wheel turning.
          </p>
        </a>
        <a href="#library/ribeye">
          <Photo name="cuts" alt="Marbled beef, pork chops and bratwurst on butcher paper" />
          <p className="label">Meat Library · Recipes</p>
          <h2>So you won a ribeye.</h2>
          <p>
            Get to know your cut, then put it to work with a hot skillet and a little horseradish
            butter.
          </p>
        </a>
      </section>
      <section className="homeList">
        <div className="sectionHead">
          <h2>Next on the wheel</h2>
          <More to="#raffles">All raffles</More>
        </div>
        {first.length ? (
          <Rows items={first} saved={saved} toggle={toggle} />
        ) : (
          <p>No upcoming dates on file. Check back for the next round.</p>
        )}
        <p className="fine footnote">
          All times Central. Open a listing for its source and directions. Check with the venue
          before you go.
        </p>
      </section>
      <Wheel />
    </div>
  )
}
function Stories({ slug }) {
  const article = stories.find((s) => s.slug === slug)
  if (article)
    return (
      <article className="wrap page prose">
        <More to="#stories">All stories</More>
        <PageIntro tag={article.location} title={article.title}>
          {article.dek}
        </PageIntro>
        {article.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <div className="refs">
          <h3>Sources</h3>
          {article.references.map((r) => (
            <a key={r.url} href={r.url} rel="noreferrer" target="_blank">
              {r.label}
            </a>
          ))}
        </div>
        <div className="ctas">
          {article.relatedSearch && (
            <a className="btn" href={'#raffles/' + encodeURIComponent(article.relatedSearch)}>
              Raffles in {article.relatedSearch}
            </a>
          )}
          <More to="#history">Browse the archives</More>
        </div>
      </article>
    )
  return (
    <div className="wrap page">
      <PageIntro tag="Around the wheel" title="Stories">
        The volunteer with the keys. The couple on a date. The things a town can do with a pile of
        dollar bills.
      </PageIntro>
      <div className="split">
        <figure>
          <Photo name="wheel" priority alt="Illustration of a numbered wheel in a tavern" />
          <figcaption>Let’s Meat · Editorial illustration</figcaption>
        </figure>
        <div className="storyList">
          {stories.map((s) => (
            <a key={s.slug} href={'#stories/' + s.slug}>
              <p className="label">{s.location}</p>
              <h2>{s.title}</h2>
              <p>{s.dek}</p>
            </a>
          ))}
        </div>
      </div>
      <div className="note">
        <h3>From the editor’s notebook</h3>
        <p>
          These pieces draw on local reporting and public records. Next we’re taking a seat at the
          bar. The first question for the regulars is simple. Who brought you here the first time?
        </p>
        {enabled && <More to="#submit/story">Share your story</More>}
      </div>
    </div>
  )
}
function History() {
  return (
    <div className="wrap page">
      <PageIntro tag="Newspapers, photographs & public records" title="A history of meat raffles">
        Where did the first meat raffle happen? That’s still up for debate. By 1905, a group of
        Wisconsin butchers had already seen enough.
      </PageIntro>
      <div className="split history">
        <div>
          {historyItems.map((h) => (
            <section className="era" key={h.year}>
              <div className="year">{h.year}</div>
              <div>
                <p className="label">{h.place}</p>
                <h2>{h.title}</h2>
                <p>{h.body}</p>
                <a className="source" href={h.url} target="_blank" rel="noreferrer">
                  {h.source}
                </a>
                {h.year === '2010' && (
                  <p>
                    <More to={'#stories/' + stories[1].slug}>Read the story</More>
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>
        <aside>
          <figure>
            <a href={photography} rel="noreferrer" target="_blank">
              <Photo name="oronoco" priority alt="Meat raffle banner outside Greener’s Pub" />
            </a>
            <Credit />
          </figure>
          <figure className="law">
            <a
              href={historyItems.find((h) => h.year === '1978').url}
              target="_blank"
              rel="noreferrer"
            >
              <img
                loading="lazy"
                src="/guide/law.png"
                alt="Page 121 of Minnesota’s 1978 statutes defining the paddlewheel"
              />
            </a>
            <figcaption>
              Laws of Minnesota, 1978 ·{' '}
              <a href="/guide/law.png" target="_blank" rel="noreferrer">
                Enlarge page 121
              </a>
            </figcaption>
          </figure>
        </aside>
      </div>
    </div>
  )
}
function Library({ part }) {
  const [animal, setAnimal] = useState('')
  const [q, setQ] = useState('')
  const chosen = cuts.find((c) => slug(c.name) === part)
  const results = cuts.filter(
    (c) =>
      (!animal || c.animal === animal) &&
      normalize([c.name, c.animal, c.recipe, c.method, ...c.ingredients].join(' ')).includes(
        normalize(q),
      ),
  )
  if (chosen)
    return (
      <article className="wrap page recipe">
        <More to="#library">Meat Library</More>
        <PageIntro
          tag={chosen.animal + ' · ' + chosen.name + ' · ' + chosen.method}
          title={chosen.recipe}
        >
          {chosen.description}
        </PageIntro>
        <div className="recipeGrid">
          <div>
            <h2>Ingredients</h2>
            <p className="label">{chosen.serves}</p>
            <ul>
              {chosen.ingredients.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Method</h2>
            <ol>
              {chosen.steps.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ol>
            <a className="source" href={chosen.sourceUrl} rel="noreferrer" target="_blank">
              {chosen.source}
            </a>
          </div>
        </div>
        <div className="ctas">
          <button className="btn dark" onClick={() => window.print()}>
            <Icon name="print" />
            Print recipe
          </button>
          <More to="#library">All recipes</More>
        </div>
      </article>
    )
  return (
    <div className="wrap page">
      <div className="libraryHero">
        <PageIntro tag="Cuts & recipes" title="Meat Library">
          A little know-how for the ride home with a freezer full of possibilities. Pick a cut for a
          recipe, cooking method and temperature guide.
        </PageIntro>
        <Photo name="cuts" priority alt="A selection of steaks, brats and pork chops" />
      </div>
      <div className="libFilter">
        <div>
          {['', 'Beef', 'Pork', 'Chicken'].map((a) => (
            <button key={a} aria-pressed={animal === a} onClick={() => setAnimal(a)}>
              {a || 'All cuts'}
            </button>
          ))}
        </div>
        <Search label="Search cuts or ingredients" value={q} onChange={setQ} />
      </div>
      <div className="recipes">
        {results.map((c) => (
          <a key={c.name} href={'#library/' + slug(c.name)}>
            <p className="label">
              {c.animal} · {c.method}
            </p>
            <h2>{c.name}</h2>
            <p>{c.description}</p>
            <span className="textlink">{c.recipe}</span>
          </a>
        ))}
      </div>
      {!results.length && (
        <div className="empty">
          <h3>No recipes for that search yet.</h3>
          <button
            className="textlink"
            onClick={() => {
              setQ('')
              setAnimal('')
            }}
          >
            Show all cuts
          </button>
        </div>
      )}
    </div>
  )
}
function About() {
  return (
    <div className="wrap page">
      <PageIntro tag="About Let’s Meat" title="It starts with a ticket.">
        A meat raffle is a pretty good excuse to spend an hour with your neighbors.
      </PageIntro>
      <div className="split">
        <figure>
          <Photo name="ribeyes" priority alt="Two ribeyes sharing a motel bed" />
          <figcaption>Two ribeyes. One good night.</figcaption>
        </figure>
        <div className="copy">
          <h2>How it works</h2>
          <p>
            At a typical wheel raffle, a caller sells numbered tickets for a round. Once the numbers
            are spoken for, the wheel spins. If the pointer stops on yours, you might go home with
            steaks, pork chops or a whole tray of brats. Prices and rules vary by host.
          </p>
          <h2>Why we’re here</h2>
          <p>
            In Stillwater, a Thursday night raffle helps look after snowmobile trails. In
            Minneapolis, a neighborhood once raffled beef to help light a sidewalk. We’re following
            the connections between the people in the room and the things they make possible outside
            it.
          </p>
          <p>
            <More to="#stories">Read their stories</More>
          </p>
          <h2>How we list dates</h2>
          <p>
            We start with Minnesota and Wisconsin. Each date comes from a venue, organizer or local
            calendar. Open a listing to see the source and when we checked it. We check individual
            dates before adding them, especially over the holidays. Always confirm with the host
            before traveling.
          </p>
          <p>
            Let’s Meat is an independent publication. The hosts run the raffles. No tickets are sold
            here.
          </p>
          <h2>Image credits</h2>
          <p>
            The motel, tavern wheel and butcher’s counter are AI illustrations. The original{' '}
            <a href={photography} target="_blank" rel="noreferrer">
              Greener’s Pub photograph by REMbodied
            </a>{' '}
            is from Wikimedia Commons, CC0. The legislative scan comes from the Minnesota Office of
            the Revisor of Statutes.
          </p>
        </div>
      </div>
    </div>
  )
}
function readSaved() {
  try {
    return new Set(JSON.parse(localStorage.getItem('letsMeat.saved') || '[]'))
  } catch {
    return new Set()
  }
}
function App() {
  const [hash, setHash] = useState(location.hash)
  const [saved, setSaved] = useState(readSaved)
  const [notice, setNotice] = useState('')
  const [stamp, setStamp] = useState(() => localStamp(new Date()))
  const [raw, path = ''] = hash.slice(1).split('/')
  const page = raw === 'directory' ? 'raffles' : raw === 'winners' ? 'stories' : raw || 'home'
  let part = ''
  try {
    part = decodeURIComponent(path)
  } catch {}
  useEffect(() => {
    const navigate = () => setHash(location.hash)
    addEventListener('hashchange', navigate)
    const t = setInterval(() => setStamp(localStamp(new Date())), 30000)
    return () => {
      removeEventListener('hashchange', navigate)
      clearInterval(t)
    }
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector('main')?.focus({ preventScroll: true })
    document.title =
      (nav[page] ||
        (page === 'submit' && 'Share a tip') ||
        (page === 'saved' ? 'Saved raffles' : 'Upper Midwest meat raffles')) + ' | Let’s Meat'
  }, [hash])
  useEffect(() => {
    const t = setTimeout(() => setNotice(''), 2500)
    return () => clearTimeout(t)
  }, [notice])
  function toggle(id) {
    const next = new Set(saved)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSaved(next)
    try {
      localStorage.setItem('letsMeat.saved', JSON.stringify([...next]))
      setNotice(next.has(id) ? 'Raffle saved on this device' : 'Raffle removed from Saved')
    } catch {
      setNotice('Changes only last until this page closes')
    }
  }
  const items = upcoming(events, stamp)
  const props = { items, saved, toggle, today: stamp.slice(0, 10) }
  const pages = {
    raffles: <Raffles {...props} prefill={part} />,
    saved: <Raffles {...props} onlySaved />,
    stories: <Stories slug={part} />,
    history: <History />,
    library: <Library part={part} />,
    about: <About />,
    submit: enabled ? <Submit initial={part} /> : null,
  }
  return (
    <>
      <Menu page={page} count={items.filter((e) => saved.has(key(e))).length} />
      <main tabIndex="-1" key={hash}>
        {pages[page] || <Home {...props} />}
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <p>Independent field guide to Upper Midwest meat raffles</p>
          <a href="#about">About & credits</a>
        </div>
      </footer>
      <div role="status" className={notice ? 'notice' : ''}>
        {notice}
      </div>
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
