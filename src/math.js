// Spaltenweise 4x4-Matrizen und kleine Vektorhelfer.
export const { sin, cos, PI, min, max, abs, hypot, floor, sqrt } = Math
export const TAU = PI * 2
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = t => (t = clamp(t), t * t * (3 - 2 * t))
export const norm = v => { const l = hypot(...v) || 1; return v.map(c => c / l) }
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export function mul(a, b, o = new Float32Array(16)) {
  for (let c = 0; c < 16; c += 4) for (let r = 0; r < 4; r++)
    o[c + r] = a[r] * b[c] + a[4 + r] * b[c + 1] + a[8 + r] * b[c + 2] + a[12 + r] * b[c + 3]
  return o
}
export function perspective(fovY, aspect, n, f) {
  const t = 1 / Math.tan(fovY / 2)
  return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0])
}
export function ortho(l, r, b, t, n, f) {
  return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1])
}
export function lookDir(p, d, up = [0, 1, 0]) {
  const z = norm(d.map(c => -c)), x = norm(cross(up, z)), y = cross(z, x)
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, p), -dot(y, p), -dot(z, p), 1])
}
export const viewDir = (yaw, pitch) => [-sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch)]
export function invert(m) {
  const o = new Float32Array(16), [a, b, c, d, e, f, g, h, i, j, k, l, n, p, q, r] = m
  const A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g
  const G = i * p - j * n, H = i * q - k * n, I = i * r - l * n, J = j * q - k * p, K = j * r - l * p, L = k * r - l * q
  const t = 1 / (A * L - B * K + C * J + D * I - E * H + F * G)
  o[0] = (f * L - g * K + h * J) * t; o[1] = (c * K - b * L - d * J) * t; o[2] = (p * F - q * E + r * D) * t; o[3] = (k * E - j * F - l * D) * t
  o[4] = (g * I - e * L - h * H) * t; o[5] = (a * L - c * I + d * H) * t; o[6] = (q * C - n * F - r * B) * t; o[7] = (i * F - k * C + l * B) * t
  o[8] = (e * K - f * I + h * G) * t; o[9] = (b * I - a * K - d * G) * t; o[10] = (n * E - p * C + r * A) * t; o[11] = (j * C - i * E - l * A) * t
  o[12] = (f * H - e * J - g * G) * t; o[13] = (a * J - b * H + c * G) * t; o[14] = (p * B - n * D - q * A) * t; o[15] = (i * D - j * B + k * A) * t
  return o
}
// Sechs Ebenen des Sichtkegels, Normale nach innen.
export function frustum(m, o = new Float32Array(24)) {
  for (let i = 0; i < 6; i++) {
    const s = i & 1 ? -1 : 1, r = i >> 1
    const x = m[3] + s * m[r], y = m[7] + s * m[4 + r], z = m[11] + s * m[8 + r], w = m[15] + s * m[12 + r], l = hypot(x, y, z)
    o.set([x / l, y / l, z / l, w / l], i * 4)
  }
  return o
}
export function seen(f, a, i) { // a: minx,miny,minz,maxx,maxy,maxz ab Index i
  for (let k = 0; k < 24; k += 4)
    if (f[k] * (f[k] > 0 ? a[i + 3] : a[i]) + f[k + 1] * (f[k + 1] > 0 ? a[i + 4] : a[i + 1]) + f[k + 2] * (f[k + 2] > 0 ? a[i + 5] : a[i + 2]) + f[k + 3] < 0) return false
  return true
}
export function random(seed) { // mulberry32, überall bitgleich
  let s = seed >>> 0
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}

// Runden mit Abstand zur halben Zahl: Browser rechnen sin, hypot usw. in der letzten Stelle verschieden, Stückzahlen müssen trotzdem gleich bleiben.
export const round = v => Math.round(v - 1e-6), ceil = v => Math.ceil(v - 1e-6), cellOf = (v, cell) => Math.floor((v + 5e-4) / cell)
