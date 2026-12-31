import halle from './story/halle.js'
import warte from './story/warte.js'
import kraftwerk from './story/kraftwerk.js'
import prypjat from './story/prypjat.js'
// Orte und Spuren. Spuren sind Blicke auf Dinge; der Text erscheint nach kurzem Hinsehen.
export const places = {
  halle: { name: 'Reaktorhalle', out: false },
  warte: { name: 'Leitwarte 4', out: false },
  kraftwerk: { name: 'Vor Block 4', out: true },
  prypjat: { name: 'Prypjat', out: true }
}
// Schlüssel: ort.name (b.trace-Name). Ein Satz, höchstens zwei.
export const traces = Object.fromEntries(Object.entries({ halle, warte, kraftwerk, prypjat }).flatMap(([zone, l]) => Object.entries(l).map(([n, t]) => [zone + '.' + n, { zone, ...t }])))
export const total = () => Object.keys(traces).length
