import React, { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet.markercluster'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'

// Approximate town centers only. Use the listing address for routing.
const towns = {
  'Stillwater MN': [45.056, -92.806],
  'Hudson WI': [44.975, -92.756],
  'St. Paul Park MN': [44.842, -92.991],
  'Pequot Lakes MN': [46.603, -94.31],
  'Brainerd MN': [46.358, -94.2],
  'Forest Lake MN': [45.279, -92.985],
  'Danbury WI': [46.006, -92.371],
  'Albertville MN': [45.238, -93.655],
  'Cold Spring MN': [45.455, -94.429],
  'Mound MN': [44.937, -93.666],
  'Wayzata MN': [44.974, -93.507],
  'Menahga MN': [46.753, -95.098],
  'Edgerton WI': [42.835, -89.067],
  'Siren WI': [45.785, -92.381],
  'Shorewood MN': [44.902, -93.589],
  'Eau Claire WI': [44.812, -91.499],
  'Webster WI': [45.878, -92.366],
}
const icon = (n, cluster = false) =>
  L.divIcon({
    className: 'townPin' + (cluster ? ' grouped' : ''),
    html: String(n),
    iconSize: [34, 34],
  })
export default function TownMap({ list, choose }) {
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)
  const counts = {}
  for (const e of list) {
    const town = e.city + ' ' + e.state
    counts[town] = (counts[town] || 0) + 1
  }
  const signature = JSON.stringify(counts)
  useEffect(() => {
    const map = L.map(ref.current, { scrollWheelZoom: false, minZoom: 4, maxZoom: 12 })
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    })
    tiles
      .on('tileerror', () => setFailed(true))
      .on('tileload', () => setFailed(false))
      .addTo(map)
    const layer = L.markerClusterGroup({
      maxClusterRadius: 46,
      showCoverageOnHover: false,
      iconCreateFunction: (c) =>
        icon(
          c.getAllChildMarkers().reduce((a, m) => a + m.options.sessions, 0),
          true,
        ),
    })
    for (const [town, n] of Object.entries(JSON.parse(signature))) {
      if (!towns[town]) continue
      const title = town + ' · ' + n + (n === 1 ? ' raffle' : ' raffles')
      const marker = L.marker(towns[town], { icon: icon(n), title, sessions: n })
      marker.on('add', () => marker.getElement()?.setAttribute('aria-label', title))
      marker.bindTooltip(title).on('click', () => choose(town.slice(0, -3)))
      layer.addLayer(marker)
    }
    const bounds = layer.getBounds()
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [36, 36], maxZoom: 10 })
    else map.setView([45, -93], 6)
    layer.addTo(map)
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      map.remove()
    }
  }, [signature, choose])
  return (
    <section className="towns">
      <div ref={ref} role="region" aria-label="Raffles by town" className="mapBox" />
      <p className="fine">
        Numbers count raffles. Select a dark circle to zoom or a red circle to filter by town. Pins
        mark town centers. Open a listing below for directions.
      </p>
      {failed && <p role="status">Some map tiles didn’t load. All matches are listed below.</p>}
      {Object.keys(counts).some((t) => !towns[t]) && <p>Some towns are only in the list below.</p>}
    </section>
  )
}
