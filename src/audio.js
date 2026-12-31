// Klang ohne Dateien: Wind, Raumton, Schritte, Zählrohr und Zeitsprung aus Rauschen und Oszillatoren.
export function audio() {
  let c, out, noise, wind, hum, fire, on = true, room, cur = {}
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d) }
  const A = {
    start() {
      if (c) { c.state !== 'running' && on && c.resume(); return }
      const K = window.AudioContext || window.webkitAudioContext; if (!K) return
      try { c = new K({ latencyHint: 'balanced' }) } catch { return }
      out = c.createGain(); out.gain.value = on ? .8 : 0; const lim = c.createDynamicsCompressor(); out.connect(lim).connect(c.destination)
      document.addEventListener('visibilitychange', () => { document.hidden ? c.suspend() : on && c.resume() })
      const n = c.sampleRate * 3, b = noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; p = p * .985 + w * .12; d[i] = p * .6 + w * .08 } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k) }
      const loop = (type, f, q) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / c.sampleRate; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl).connect(g).connect(out); s.start(0, Math.random() * 2); return { f: fl.frequency, g: g.gain } }
      wind = loop('bandpass', 380, .7); fire = loop('lowpass', 900, .5)
      const h = c.createGain(); h.gain.value = 0; for (const [f, v] of [[50, .5], [100, .3], [149.6, .12], [300.4, .04]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(h); o.start() } h.connect(out); hum = { g: h.gain }
      const ir = c.createBuffer(2, c.sampleRate * 1.8, c.sampleRate); for (let k = 0; k < 2; k++) { const x = ir.getChannelData(k); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3.2 } room = c.createConvolver(); room.buffer = ir; const rg = room.g = c.createGain(); rg.gain.value = 0; room.connect(rg).connect(out)
      A.scene(cur)
    },
    set(v) { on = v; if (c) { v && c.resume(); out.gain.setTargetAtTime(v ? .8 : 0, c.currentTime, .1); v || setTimeout(() => on || c.suspend(), 500) } }, get on() { return on },
    scene(o) { cur = o; if (!c) return; const t = c.currentTime, s = (p, v) => p.setTargetAtTime(v, t, .7); s(wind.g, o.wind || 0); s(hum.g, o.hum || 0); s(fire.g, o.fire || 0); s(room.g.gain, o.room || 0) },
    tick(t) { if (c && on) wind.f.setTargetAtTime(330 + Math.sin(t * .31) * 110 + Math.sin(t * .83) * 60, c.currentTime, .3) },
    burst(f, q, peak, d, type = 'bandpass', wet = .5) { if (!c || !on) return; const t = c.currentTime, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q; env(g, t, .004, peak, d); s.connect(fl).connect(g); g.connect(out); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(room) } s.start(t, Math.random() * 2); s.stop(t + d + .1) },
    step(soft, run) { const k = .85 + Math.random() * .3; soft ? A.burst(420 * k, .6, .32, .12, 'lowpass', 0) : (A.burst(170 * k, 1, .5, .07), A.burst(1500 * k, .8, run ? .16 : .1, .05)) },
    click() { A.burst(3200, 3, .35, .012, 'bandpass', .1) },
    found() { if (!c || !on) return; const t = c.currentTime; for (const [i, f] of [392, 587.3].entries()) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; env(g, t + i * .13, .02, .09, 1.6); o.connect(g).connect(out); g.connect(room); o.start(t); o.stop(t + 2.4) } },
    shift() { if (!c || !on) return; const t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(160, t); f.frequency.exponentialRampToValueAtTime(2600, t + .45); f.frequency.exponentialRampToValueAtTime(110, t + 1.2); env(g, t, .35, .9, .9); s.connect(f).connect(g).connect(out); g.connect(room); s.start(t); s.stop(t + 1.5) }
  }
  return A
}
