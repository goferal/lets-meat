import React, { useState, useEffect } from 'react'
import { cuts } from './cuts'
import { More } from './common'
const step = 360 / cuts.length
export default function Wheel() {
  const [angle, turn] = useState(0)
  const [busy, spin] = useState(false)
  const [pick, setPick] = useState(null)
  useEffect(() => {
    if (!busy) return
    const t = setTimeout(
      () => spin(false),
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2750,
    )
    return () => clearTimeout(t)
  }, [busy])
  function play() {
    const i = Math.floor(Math.random() * cuts.length)
    turn((a) => a + 1440 + ((360 - i * step - (a % 360) + 360) % 360))
    setPick(cuts[i])
    spin(true)
  }
  return (
    <section className="supper">
      <div aria-hidden="true" className="rim">
        <div
          className="dial"
          style={{
            transform: 'rotate(' + angle + 'deg)',
            background:
              'conic-gradient(from -' +
              step / 2 +
              'deg,' +
              cuts
                .map(
                  (c, i) =>
                    ['#a9231c', '#f4c26d', '#344d41'][i % 3] +
                    ' ' +
                    i * step +
                    'deg ' +
                    (i + 1) * step +
                    'deg',
                )
                .join(',') +
              ')',
          }}
        >
          {cuts.map((c, i) => (
            <span
              key={c.name}
              style={{
                transform: 'rotate(' + (i * step - 90) + 'deg)',
                color: i % 3 === 1 ? '#271d18' : 'white',
              }}
            >
              {c.name}
            </span>
          ))}
        </div>
      </div>
      <div>
        <p className="label">Practice wheel</p>
        <h2>What’s for dinner?</h2>
        <p>Give it a spin to pick a recipe. Just for fun, no tickets or prizes.</p>
        <button type="button" disabled={busy} className="btn" onClick={play}>
          {busy ? 'Spinning…' : pick ? 'Spin again' : 'Spin the wheel'}
        </button>
        <div aria-live="polite">
          {!busy && pick && (
            <More to={'#library/' + pick.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}>
              {pick.recipe}
            </More>
          )}
        </div>
      </div>
    </section>
  )
}
