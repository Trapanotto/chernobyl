import { Builder } from './build.js'
import { look } from './eras.js'
import { halle } from './halle.js'
import { warte } from './warte.js'
import { kraftwerk } from './kraftwerk.js'
import { prypjat } from './prypjat.js'
export const zones = { halle, warte, kraftwerk, prypjat }
export function make(zone, era) {
  const z = zones[zone], b = new Builder(zone, era, z.grid)
  z.build(b, era)
  const w = b.finish()
  w.scene = look(era, w.scene)
  return w
}
