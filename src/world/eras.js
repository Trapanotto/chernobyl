// Drei Zeitstände. Orte überschreiben einzelne Werte mit b.env().
// sun.az: Himmelsrichtung im Uhrzeigersinn ab Norden (−z), el: Höhe, power/color: direktes Licht.
export const ERAS = [
  { key: '1986', label: '25. April 1986', short: '1986' },
  { key: 'nacht', label: '26. April 1986', short: '26. 4.' },
  { key: '2019', label: '2019', short: '2019' }
]
export const looks = [
  { // später Nachmittag, klar und warm
    sun: { az: 4.15, el: .42, color: [1, .8, .56], power: 3.4 }, sky: { night: 0, tint: [1, .98, .95], power: 1.15, ground: [.16, .15, .12] },
    fog: { color: [.86, .76, .62], density: .0012, height: 60, sun: .5 }, exposure: 1.12, grade: { sat: 1.06, contrast: 1.03, lift: [0, 0, 0], tint: [1.02, 1, .97] }, wear: 0, wet: 0, wind: .5
  },
  { // Nacht zum 26. April, kaltes Restlicht, Feuer kommt aus den Orten
    sun: { az: 2.2, el: .6, color: [.5, .64, 1], power: .3 }, sky: { night: 1, tint: [.52, .63, .9], power: .17, ground: [.012, .013, .016] },
    fog: { color: [.04, .047, .065], density: .004, height: 40, sun: .1 }, exposure: 1.9, grade: { sat: .82, contrast: 1.02, lift: [.0, .002, .006], tint: [.97, 1, 1.05] }, wear: .15, wet: .3, wind: .7
  },
  { // Herbst 2019, dünne Wolken, flache Sonne
    sun: { az: 4.0, el: .34, color: [1, .86, .68], power: 2.3 }, sky: { night: 0, tint: [.93, .98, 1.04], power: 1.1, ground: [.1, .1, .075] },
    fog: { color: [.68, .72, .74], density: .0026, height: 45, sun: .35 }, exposure: 1.12, grade: { sat: .9, contrast: 1.04, lift: [0, .002, .003], tint: [.99, 1.005, 1] }, wear: 1, wet: .16, wind: 1
  }
]
export function look(era, over = {}) {
  const o = structuredClone(looks[era])
  for (const k in over) o[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && over[k] ? { ...o[k], ...over[k] } : over[k]
  const { az, el } = o.sun
  o.sunDir = [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]
  return o
}
