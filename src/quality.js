// Wählt die Startstufe und regelt Auflösung und Stufe nach gemessener Bildzeit.
export function guess(R) {
  const g = R.gpu.toLowerCase(), touch = matchMedia('(pointer:coarse)').matches, mem = navigator.deviceMemory || (touch ? 4 : 8), cores = navigator.hardwareConcurrency || 4
  if (/swiftshader|llvmpipe|software|basic render/.test(g)) return 0
  if (/mali-(4|t[678]|g3|g5[127])|adreno.{0,8} [345]\d\d|powervr|videocore|sgx/.test(g)) return 0
  if (touch && /apple/.test(g)) return 1 // Safari meldet auf jedem iPhone höchstens 4 Kerne
  if (touch) return mem <= 3 || cores <= 4 ? 0 : 1
  if (/rtx|radeon.{0,12}(rx|pro) ?[5-9]|geforce.{0,8}gtx 1[06]|arc.{0,6}[ab]\d|apple m\d+ (pro|max|ultra)/.test(g)) return R.canHDR ? 3 : 1
  if (/apple m\d|geforce|radeon.{0,6}(rx|pro)|apple gpu/.test(g)) return 2
  if (/hd graphics [2-5]|hd graphics\b(?! ?\d)|gma/.test(g)) return 0
  if (/intel|uhd|iris|radeon|vega/.test(g)) return 1
  return mem <= 4 || cores <= 4 ? 0 : 1
}
export class Governor {
  constructor(R, auto, onTier) { this.R = R; this.auto = auto; this.onTier = onTier; this.reset(); this.limit = 18.4 }
  reset(hold = 40) { this.s = []; this.hold = hold; this.good = 0; this.bad = 0 }
  frame(dt) {
    if (this.hold > 0) { this.hold--; return }
    if (dt > 250) return // Tabwechsel, kein Maßstab
    this.s.push(dt); if (this.s.length < 45) return
    const a = this.s.slice().sort((p, q) => p - q), med = a[22], p85 = a[38]; this.s = []; this.last = [med, p85]
    const R = this.R
    // Gleichmäßig langsam: fester Takt (Stromsparmodus) oder Grafikkarte am Anschlag? Einmal deutlich gröber rechnen und vergleichen.
    if (this.probe) {
      const { scale, was } = this.probe; this.probe = null
      if (med > was * .95) { this.limit = med * 1.1; R.setScale(scale); return this.reset(10) }
      R.setScale(scale * .78); this.ceil = scale; return this.reset(10)
    }
    if (this.limit > 19 && med < this.limit * .75) { this.limit = 18.4; this.probed = false } // Takt wieder frei
    if (med > this.limit && !this.probed && a[4] > med * .9 && a[40] < med * 1.12) { this.probed = true; this.probe = { scale: R.scale, was: med }; R.setScale(R.scale * .55); return this.reset(10) }
    const limit = this.limit
    if (med > limit || p85 > limit * 1.45) {
      this.good = 0; this.bad++
      if (R.scale > .56) { R.setScale(R.scale * (med > limit * 1.5 ? .78 : .89)); this.ceil = R.scale * 1.08; this.reset(10); this.bad++ }
      else if (this.auto && R.tier > 0) { this.onTier(R.tier - 1); R.setScale(.85); this.reset(90) }
    } else if (med < limit * .94 && p85 < limit * 1.12) {
      this.good++; this.bad = 0
      if (this.good >= 4 && R.scale < 1 && R.scale * 1.08 < (this.ceil || 2) + .001) { R.setScale(R.scale * 1.08); this.good = 0; this.s = [] }
      else if (this.good >= 24 && R.scale < 1) { this.ceil = undefined; this.good = 0 }
    }
  }
}
