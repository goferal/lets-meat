import React from 'react'

const icons = {
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  mark: 'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z',
  menu: 'M3 6h18M3 12h18M3 18h18',
  x: 'M5 5l14 14M19 5 5 19',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.5 5 5',
  cal: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4M17 3v4M3 10h18M8 15h2',
  down: 'm6 9 6 6 6-6',
  ticket: 'M3 5h18v5c-3 0-3 4 0 4v5H3v-5c3 0 3-4 0-4ZM15 5v2m0 4v2m0 4v2',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  print: 'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6ZM17 11h1',
}
export function Icon({ name, fill = false, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={icons[name]} />
    </svg>
  )
}
export function Search({ label, value, onChange }) {
  return (
    <label className="search">
      <Icon name="search" />
      <input
        aria-label={label}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
      />
    </label>
  )
}
export function More({ to, children }) {
  return (
    <a className="textlink" href={to}>
      {children}
    </a>
  )
}
export function Credit() {
  return (
    <figcaption>
      Greener’s Pub, Oronoco, MN.{' '}
      <a
        href="https://commons.wikimedia.org/wiki/File:Greener%E2%80%99s_Pub.jpg"
        rel="noreferrer"
        target="_blank"
      >
        REMbodied, 2026 · CC0
      </a>
    </figcaption>
  )
}
export function PageIntro({ tag, title, children }) {
  return (
    <header className="intro">
      <p className="label">{tag}</p>
      <h1>{title}</h1>
      <p className="lead">{children}</p>
    </header>
  )
}
