// Bewegung und Kollision: Kreis gegen gedrehte Quader, Höhe über Rampen und Oberseiten.
import { sin, cos, hypot, min, max, clamp, abs } from './math.js'
const R = .3, STEP = .48, EYE = 1.68, CELL = 8
export class Player {
  constructor() { this.x = 0; this.y = 0; this.z = 0; this.yaw = 0; this.pitch = 0; this.vx = 0; this.vz = 0; this.vy = 0; this.walked = 0; this.bob = 0; this.eye = EYE }
  world(w) {
    this.w = w; this.grid = new Map()
    const add = (a, n, i, k) => { const r = hypot(a[i + 2], a[i + 3]) + R, x = a[i], z = a[i + 1]; for (let u = Math.floor((x - r) / CELL); u <= Math.floor((x + r) / CELL); u++) for (let v = Math.floor((z - r) / CELL); v <= Math.floor((z + r) / CELL); v++) { const q = u * 65536 + v; let c = this.grid.get(q); if (!c) this.grid.set(q, c = [[], []]); c[k].push(i) } }
    for (let i = 0; i < w.solids.length; i += 7) add(w.solids, 7, i, 0)
    for (let i = 0; i < w.ramps.length; i += 7) add(w.ramps, 7, i, 1)
  }
  near(x, z) { return this.grid.get(Math.floor(x / CELL) * 65536 + Math.floor(z / CELL)) }
  ground(x, z, y) {
    let g = this.w.scene.ground ?? 0; if (g > y + STEP) g = -Infinity
    const c = this.near(x, z); if (!c) return g
    const { solids: s, ramps: r } = this.w
    for (const i of c[0]) { const t = s[i + 6]; if (t > y + STEP || t <= g) continue; const dx = x - s[i], dz = z - s[i + 1], a = s[i + 4], u = dx * cos(a) - dz * sin(a), v = dx * sin(a) + dz * cos(a); if (abs(u) < s[i + 2] + .05 && abs(v) < s[i + 3] + .05) g = t }
    for (const i of c[1]) { const dx = x - r[i], dz = z - r[i + 1], a = r[i + 4], u = dx * cos(a) - dz * sin(a), v = dx * sin(a) + dz * cos(a); if (abs(u) <= r[i + 2] + .02 && abs(v) <= r[i + 3] + .02) { const h = r[i + 5] + (r[i + 6] - r[i + 5]) * clamp((v / (r[i + 3] || 1) + 1) / 2); if (h <= y + STEP && h > g) g = h } }
    return g
  }
  push() {
    const c = this.near(this.x, this.z); if (!c) return
    const s = this.w.solids
    for (let k = 0; k < 2; k++) for (const i of c[0]) {
      if (s[i + 6] <= this.y + STEP || s[i + 5] >= this.y + 1.75) continue
      const dx = this.x - s[i], dz = this.z - s[i + 1], a = s[i + 4], ca = cos(a), sa = sin(a), u = dx * ca - dz * sa, v = dx * sa + dz * ca, hx = s[i + 2], hz = s[i + 3]
      const qx = clamp(u, -hx, hx), qz = clamp(v, -hz, hz); let ex = u - qx, ez = v - qz, d = hypot(ex, ez)
      if (d >= R) continue
      let nu, nv, m
      if (d > 1e-5) { nu = ex / d; nv = ez / d; m = R - d } else { const px = hx - abs(u), pz = hz - abs(v); if (px < pz) { nu = Math.sign(u) || 1; nv = 0; m = px + R } else { nu = 0; nv = Math.sign(v) || 1; m = pz + R } }
      this.x += (nu * ca + nv * sa) * m; this.z += (-nu * sa + nv * ca) * m
    }
  }
  place({ x, z, y = 0, yaw = 0, pitch = 0 }) { Object.assign(this, { x, z, y, yaw, pitch, vx: 0, vz: 0, vy: 0 }); this.y = max(this.ground(x, z, y + .3), y - 3) }
  // Nach einem Zeitsprung kann hier eine Wand stehen: an die nächste freie Stelle ausweichen.
  settle(fallback) {
    const free = (x, z) => { const s = this.w.solids, c = this.near(x, z); if (c) for (const i of c[0]) { if (s[i + 6] <= this.y + STEP || s[i + 5] >= this.y + 1.7) continue; const dx = x - s[i], dz = z - s[i + 1], a = s[i + 4]; if (abs(dx * cos(a) - dz * sin(a)) < s[i + 2] + R * .8 && abs(dx * sin(a) + dz * cos(a)) < s[i + 3] + R * .8) return false } const g = this.ground(x, z, this.y), b = this.w.bounds; return g > this.y - 1.2 && x > b[0] && x < b[2] && z > b[1] && z < b[3] }
    if (free(this.x, this.z)) return
    const far = this.w.scene.box ? 45 : 9 // Innenräume sind lückenlos gesperrt, dort darf die Suche weit gehen
    for (let r = .4; r < far; r += r < 9 ? .4 : .8) for (let i = 0, n = r < 9 ? 16 : 48; i < n; i++) { const a = i / n * 6.283, x = this.x + cos(a) * r, z = this.z + sin(a) * r; if (free(x, z)) { this.x = x; this.z = z; return } }
    this.place(fallback)
  }
  step(dt, mx, mz, run) {
    const sp = run ? 5.2 : 2.7, l = max(1, hypot(mx, mz)), s = sin(this.yaw), c = cos(this.yaw)
    const tx = (mx * c + mz * s) / l * sp, tz = (-mx * s + mz * c) / l * sp, k = 1 - Math.exp(-dt * 11)
    this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k
    const n = Math.ceil(hypot(this.vx, this.vz) * dt / .2) || 1, b = this.w.bounds, ox = this.x, oz = this.z
    for (let i = 0; i < n; i++) {
      const px = this.x, pz = this.z; this.x += this.vx * dt / n; this.z += this.vz * dt / n; this.push()
      this.x = clamp(this.x, b[0] + .5, b[2] - .5); this.z = clamp(this.z, b[1] + .5, b[3] - .5)
      if (this.w.scene.edges && this.ground(this.x, this.z, this.y) < this.y - 1.2) { this.x = px; this.z = pz } // nicht von Galerien stürzen
    }
    const g = this.ground(this.x, this.z, this.y)
    if (g >= this.y - .02 || this.y - g < STEP && this.vy >= 0) { this.y += (g - this.y) * (1 - Math.exp(-dt * 16)); this.vy = 0 } else { this.vy -= 14 * dt; this.y = max(g, this.y + this.vy * dt); if (this.y === g) this.vy = 0 }
    const d = hypot(this.x - ox, this.z - oz); this.walked += d; this.bob += (min(1, d / dt / 2.5) - this.bob) * (1 - Math.exp(-dt * 8))
    return d
  }
  camera(calm) { const a = this.walked * 4.1, k = calm ? 0 : this.bob; return { x: this.x + cos(this.yaw) * cos(a * .5) * .012 * k, y: this.y + this.eye + sin(a) * .022 * k, z: this.z - sin(this.yaw) * cos(a * .5) * .012 * k, yaw: this.yaw, pitch: this.pitch, fov: 1.12 } }
}
