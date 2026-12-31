import * as S from './shaders.js'
import { LAYERS, id as MAT, textured, layerOf } from '../materials.js'
import { mul, ortho, lookDir, perspective, invert, frustum, seen, viewDir, hypot, min, max, clamp, TAU, random, PI } from '../math.js'
import { skySun } from '../sky-data.js'
import { drawSigns } from './signs.js'

// Vier Stufen. dist: Sichtweite der Detailklassen 1..3, grass: [Raster, Abstand] innen/außen.
export const TIERS = [
  { name: 'Sparsam', q: 0, dpr: 1.25, msaa: 2, hdr: 0, shadow: 2048, near: 0, env: 32, dist: [70, 24, 0], grass: [[26, .62, 8, 0]], tree: 16, far: 260, tex: 512, relief: 0, mirror: 0, dust: .25, aniso: 2 },
  { name: 'Mittel', q: 1, dpr: 1.6, msaa: 4, hdr: 0, shadow: 2048, near: 1024, env: 64, dist: [130, 42, 0], grass: [[44, .45, 9.5, 0], [44, 1.1, 24, 9]], tree: 30, far: 420, tex: 512, relief: 1, mirror: 0, dust: .5, aniso: 4 },
  { name: 'Hoch', q: 2, dpr: 1.75, msaa: 4, hdr: 1, shadow: 2048, near: 2048, env: 128, dist: [220, 75, 40], grass: [[72, .34, 12, 0], [80, .8, 32, 11]], tree: 48, far: 700, tex: 1024, relief: 1, mirror: .5, dust: 1, aniso: 8 },
  { name: 'Ultra', q: 3, dpr: 2, msaa: 4, hdr: 2, shadow: 4096, near: 4096, env: 256, dist: [420, 130, 80], grass: [[120, .25, 15, 0], [130, .6, 39, 14]], tree: 80, far: 1200, tex: 1024, relief: 1, mirror: 1, dust: 1.5, aniso: 16 }
]
const NEAR = .12, FAR = 1600
export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', desynchronized: false })
  if (!gl) return null
  const par = gl.getExtension('KHR_parallel_shader_compile'), an = gl.getExtension('EXT_texture_filter_anisotropic')
  const fl = gl.getExtension('EXT_color_buffer_float'), hf = gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear')
  const dbg = gl.getExtension('WEBGL_debug_renderer_info'), gpu = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  // Apple: Kann der Treiber Schatten vergleichen? Sonst übernimmt der Shader.
  const ownSh = /apple/i.test(gpu) && !(() => {
    const [d, q] = S.probe.map(l => { const p = gl.createProgram(); l.forEach((s, i) => { const o = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); gl.deleteShader(o) }); gl.linkProgram(p); return p }), v = gl.createVertexArray(), px = new Uint8Array(4)
    const t = gl.createTexture(), c = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindVertexArray(v); gl.bindTexture(gl.TEXTURE_2D, c); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 4, 4)
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 4, 4); for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, w)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, 4, 4); gl.drawBuffers([gl.NONE]); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(d); gl.uniform1f(gl.getUniformLocation(d, 'z'), .5); gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, null, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.disable(gl.DEPTH_TEST); gl.useProgram(q); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.deleteFramebuffer(fb); gl.deleteTexture(t); gl.deleteTexture(c); gl.deleteProgram(d); gl.deleteProgram(q); gl.deleteVertexArray(v)
    return px[0] > 200 && px[1] < 50
  })()
  if (ownSh) S.ownShadows()
  const compare = () => { if (ownSh) return par2(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL) }
  const canHDR = !!fl, maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE)
  let tier = 1, T = TIERS[1], cssW = 1, cssH = 1, W = 1, H = 1, scale = 1, now = null, want = null, waiting = [], mirrorOK = false
  const R = { gl, gpu, canHDR, ownSh, stats: { calls: 0, tris: 0 }, get tier() { return want ?? tier }, get scale() { return scale }, get size() { return [W, H] } }

  // --- Programme: sofort anstoßen, ohne zu blockieren abfragen ---
  const progs = new Map()
  function prog(key, make) {
    let p = progs.get(key)
    if (!p) {
      const [vs, fs] = make(), pr = gl.createProgram(), sh = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); return o })
      gl.linkProgram(pr); progs.set(key, p = { pr, sh, ok: false, u: {}, key })
    }
    return p
  }
  const UNITS = { uC: 0, uN: 1, uE: 2, uA: 3, uS0: 4, uS1: 5, uM: 6, uG: 7, uB: 3 + 5, uH: 9, uX: 10, uD: 11 }
  function ready(p, wait) {
    if (p.ok) return true
    if (!wait && par && !gl.getProgramParameter(p.pr, par.COMPLETION_STATUS_KHR)) return false
    if (!gl.getProgramParameter(p.pr, gl.LINK_STATUS)) { if (gl.isContextLost()) return false; throw Error(p.key + ': ' + p.sh.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p.pr)) }
    gl.useProgram(p.pr); state.p = p
    const n = gl.getProgramParameter(p.pr, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p.pr, i), l = gl.getUniformLocation(p.pr, a.name); if (l) { p.u[a.name] = l; if (a.type !== gl.FLOAT_VEC4 && a.type !== gl.FLOAT_VEC2 && UNITS[a.name] !== undefined) gl.uniform1i(l, UNITS[a.name]) } }
    const b = gl.getUniformBlockIndex(p.pr, 'F'); if (b !== gl.INVALID_INDEX) gl.uniformBlockBinding(p.pr, b, 0)
    p.sh.forEach(s => gl.deleteShader(s)); return p.ok = true
  }
  const state = { p: null }
  const use = p => { if (!ready(p)) return false; if (state.p !== p) { gl.useProgram(p.pr); state.p = p } return p }
  const P = {
    surf: () => prog('surf' + T.q, () => S.surface(T.q)), inst: () => prog('inst' + T.q, () => S.surface(T.q, { INST: 1 })), leaf: () => prog('leaf' + T.q, () => S.surface(T.q, { INST: 1, LEAF: 1 })), trans: () => prog('trans' + T.q, () => S.surface(T.q, { TRANS: 1 })),
    sky: () => prog('sky', S.sky), grass: () => prog('grass' + min(T.q, 1), () => S.grass(T.q)), imp: () => prog('imp' + min(T.q, 1), () => S.impostor(T.q)), fx: () => prog('fx', S.fx),
    d: () => prog('d', () => S.depth()), di: () => prog('di', () => S.depth({ INST: 1 })), dl: () => prog('dl', () => S.depth({ INST: 1, LEAF: 1 })),
    final: () => prog('final' + (T.hdr ? 1 : 0), () => S.final(!!T.hdr)), bright: () => prog('bright', S.bright), down: () => prog('down', S.down), up: () => prog('up', S.up), half: () => prog('half' + T.q, () => S.half(T.q)), soften: () => prog('soften', S.soften), copy: () => prog('copy', S.copy)
  }
  const flat = () => prog('flat', () => [`#version 300 es
precision highp float;layout(location=0) in vec3 p;layout(location=2) in int m;layout(location=3) in vec4 c;layout(location=4) in vec2 t;uniform mat4 uV;out vec2 T;out vec4 C;void main(){T=t;C=c;gl_Position=uV*vec4(p,1.);}`, `#version 300 es
precision highp float;in vec2 T;in vec4 C;uniform sampler2D uA;uniform vec4 uP;out vec4 o;void main(){if(uP.x>.5){vec4 a=texture(uA,T);if(a.a<.4)discard;o=vec4(sqrt(a.rgb*a.rgb*C.rgb*C.rgb*1.35),1.);}else o=vec4(C.rgb*.95,1.);}`])
  R.warm = () => { const n = ['surf', 'inst', 'trans', 'sky', 'd', 'di', 'final', 'leaf', 'dl', 'fx', 'imp', 'grass']; if (T.hdr) n.push('bright', 'down', 'up', 'half', 'soften'); const l = n.map(k => P[k]()); flat(); P.copy(); return l }
  R.ready = () => { R.warm(); return ['surf', 'inst', 'trans', 'sky', 'd', 'di', 'final', ...(T.hdr ? ['bright', 'down', 'up', 'half', 'soften'] : [])].every(k => ready(P[k]())) }
  R.readyAll = () => R.warm().every(p => ready(p))

  // --- Texturen ---
  const tex = (target, unit = 12) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); return t }
  const bind = (unit, target, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t) }
  const par2 = (t, mi, ma, wr) => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, mi); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, ma); gl.texParameteri(t, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(t, gl.TEXTURE_WRAP_T, wr) }
  const levels = s => Math.floor(Math.log2(s)) + 1
  function array(size) {
    const t = tex(gl.TEXTURE_2D_ARRAY); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels(size), gl.RGBA8, size, size, LAYERS); par2(gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.REPEAT)
    if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, min(T.aniso, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t
  }
  const G = { color: null, relief: null, flora: null, sky: null, noise: null }
  { // 1×1-Platzhalter, damit nie ein ungültiger Sampler gebunden ist
    const one = (px) => { const t = tex(gl.TEXTURE_2D_ARRAY); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, 1, 1, LAYERS, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(LAYERS * 4).map((_, i) => px[i % 4])); par2(gl.TEXTURE_2D_ARRAY, gl.NEAREST, gl.NEAREST, gl.REPEAT); return t }
    G.color = one([128, 128, 128, 255]); G.relief = one([128, 128, 128, 255])
    const t = G.white = tex(gl.TEXTURE_2D); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 110, 60, 0])); par2(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE); G.flora = t; G.sky = t
    // Kachelndes Wolkenrauschen
    const n = 128, a = new Uint8Array(n * n), r = random(5), g = [8, 16, 32, 64].map(m => ({ m, v: Float32Array.from({ length: m * m }, r) }))
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, w = .5; for (const { m, v } of g) { const X = x / n * m, Y = y / n * m, i = X | 0, j = Y | 0, u = X - i, q = Y - j, e = u * u * (3 - 2 * u), f = q * q * (3 - 2 * q), I = (i + 1) % m, J = (j + 1) % m; s += w * ((v[j * m + i] * (1 - e) + v[j * m + I] * e) * (1 - f) + (v[J * m + i] * (1 - e) + v[J * m + I] * e) * f); w *= .5 } a[y * n + x] = clamp((s / .94 - .5) * 1.7 + .5) * 255 }
    G.noise = tex(gl.TEXTURE_2D); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, a); gl.generateMipmap(gl.TEXTURE_2D); par2(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.REPEAT)
  }
  R.image2D = (img, { mips = true, wrap = gl.CLAMP_TO_EDGE } = {}) => {
    const t = tex(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img)
    if (mips) gl.generateMipmap(gl.TEXTURE_2D); par2(gl.TEXTURE_2D, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR, wrap); return t
  }
  R.setSky = img => { const old = G.sky; G.sky = R.image2D(img); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); if (old && old !== G.white) gl.deleteTexture(old) }
  R.setFlora = img => { const old = G.flora; G.flora = R.image2D(img); if (old && old !== G.white) gl.deleteTexture(old); for (const f of florae) if (f) f.atlas = null }
  // Ebenen einzeln hochladen, damit kein Bild ausfällt. next() wartet auf freie Zeit.
  R.setLayers = async (kind, size, images, next) => {
    const t = array(size); let k = 0
    if (kind === 'color' || kind === 'relief') { bind(12, gl.TEXTURE_2D_ARRAY, t); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(size * size * 4).fill(128)) }
    for await (const [name, img] of images) {
      if (next && k++) await next()
      bind(12, gl.TEXTURE_2D_ARRAY, t); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 1 + textured.indexOf(name), size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, img); img.close?.()
    }
    if (next) await next()
    bind(12, gl.TEXTURE_2D_ARRAY, t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.deleteTexture(G[kind]); G[kind] = t
  }

  // --- Netze ---
  const buf = (data, target = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b }
  function mesh(m, light, lightAt = 0) {
    const v = gl.createVertexArray(), own = []; gl.bindVertexArray(v)
    const at = (i, data, n, type, norm, stride = 0, off = 0, int) => { if (data) own.push(buf(data)); gl.enableVertexAttribArray(i); int ? gl.vertexAttribIPointer(i, n, type, stride, off) : gl.vertexAttribPointer(i, n, type, norm, stride, off) }
    at(0, m.pos, 3, gl.FLOAT, false)
    at(1, m.nrm, 3, gl.BYTE, true, 4, 0); at(2, null, 1, gl.BYTE, false, 4, 3, true)
    at(3, m.col, 4, gl.UNSIGNED_BYTE, true); at(4, m.uv, 2, gl.FLOAT, false)
    if (light) { if (light instanceof WebGLBuffer) gl.bindBuffer(gl.ARRAY_BUFFER, light); else own.push(light = buf(light)); at(5, null, 3, gl.UNSIGNED_BYTE, true, 3, lightAt * 3) }
    own.push(buf(m.idx, gl.ELEMENT_ARRAY_BUFFER)); gl.bindVertexArray(null)
    return { v, own, light, chunks: m.chunks, tris: m.idx.length / 3, count: m.idx.length }
  }
  const drop = m => { m.own.forEach(b => gl.deleteBuffer(b)); gl.deleteVertexArray(m.v) }

  const florae = [null, null]
  R.setFloraMeshes = (autumn, list) => { florae[autumn ? 1 : 0] = { list: list.map(k => ({ ...k, trunk: mesh(k.trunk), leaves: mesh(k.leaves) })), atlas: null } }
  function impostors(f) {
    const w = 256, h = 512, n = f.list.length, t = f.atlas = tex(gl.TEXTURE_2D)
    gl.texStorage2D(gl.TEXTURE_2D, 6, gl.RGBA8, w * n > maxTex ? maxTex : w * n, h); par2(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE)
    const fb = gl.createFramebuffer(), d = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w * n, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d)
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.clearColor(.32, .36, .2, 0); gl.viewport(0, 0, w * n, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const p = use(flat()); bind(3, gl.TEXTURE_2D, G.flora)
    f.list.forEach((k, i) => { gl.viewport(i * w, 0, w, h); const r = k.width * 5; gl.uniformMatrix4fv(p.u.uV, false, mul(ortho(-r, r, -.2, 10.4, -20, 20), lookDir([0, 0, 0], [0, 0, -1]))); for (const [m, leaf] of [[k.trunk, 0], [k.leaves, 1]]) if (m.count) { gl.uniform4f(p.u.uP, leaf, 0, 0, 0); gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0) } })
    bind(12, gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(d); gl.enable(gl.CULL_FACE)
  }

  // --- Ort hochladen ---
  R.upload = w => {
    const signs = drawSigns(w, T.q ? 2048 : 1024), light = buf(w.light)
    const h = { zone: w.zone, era: w.era, w, S: w.scene, main: mesh(w, light), own: [light], signs: signs && R.image2D(signs), fresh: true, at: 0 }
    if (h.signs && an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4)
    let li = w.verts
    const partLight = []
    h.inst = w.inst.map(g => {
      const near = mesh(g.near), far = g.far && mesh(g.far), r = { near, far, lod: g.lod, level: g.level, runs: g.runs, data: buf(g.data), tint: buf(g.tint), light: 0 }
      r.light = li; li += g.count; h.own.push(r.data, r.tint); return r
    })
    // Reihenfolge im Lichtstrom: Hauptnetz, bewegliche Teile, Instanzen, Bäume
    li = w.verts; h.parts = w.parts.map(p => { const m = mesh(p.mesh, light, li); li += p.mesh.verts; const c = p.mesh.chunks.map(c => c.b); return { ...p, mesh: m, r: max(...c.map(b => hypot(max(-b[0], b[3]), max(-b[1], b[4]), max(-b[2], b[5])))), cur: new Float32Array(p.m), v: 0 } })
    h.inst.forEach((r, i) => { r.light = li; li += w.inst[i].count })
    h.treeLight = li; h.lightBuf = light
    if (w.trees.length) {
      const kinds = [...new Set(w.trees.map(t => t.kind))], a = new Float32Array(w.trees.length * 8), f = w.era === 2
      h.trees = { list: w.trees, a, buf: null, near: new Map(), nb: gl.createBuffer(), nl: gl.createBuffer(), nt: gl.createBuffer(), far: null }; h.own.push(h.trees.nb, h.trees.nl, h.trees.nt)
    }
    if (w.grass) { const t = h.grass = tex(gl.TEXTURE_2D); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w.grass.n, w.grass.n, 0, gl.RGBA, gl.UNSIGNED_BYTE, w.grass.data); par2(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE) }
    // Partikel
    const r = random(11), px = [], N = [1, 14, 16, 8, 260, 40, 70, 0]
    for (const e of w.fx) { let n = N[e.kind]; if (e.kind === 4 || e.kind === 6) n = Math.round(n * T.dust); for (let i = 0; i < n; i++) px.push({ add: e.kind !== 2 && e.kind !== 3 && e.kind !== 6, d: [...e.p, e.size, e.kind, e.kind ? (i + r()) / n : 0, 0, 0, ...e.color.map(c => c / 255), e.k] }) }
    px.sort((a, b) => a.d[4] - b.d[4] || 0)
    if (px.length) { const v = gl.createVertexArray(), b = buf(new Float32Array(px.flatMap(p => p.d))); gl.bindVertexArray(v); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1) } gl.bindVertexArray(null); h.fx = { v, n: px.length }; h.own.push(b) }
    const [x0, z0, x1, z1] = w.bounds, sb = h.S.shadow || [x0, z0, x1, z1, h.S.box ? h.S.box[4] : 30, h.S.box ? h.S.box[1] : -1]
    h.sun = { box: sb }
    // CPU-Kopien freigeben, die nur für die GPU nötig waren
    for (const m of [w, ...w.inst.flatMap(g => [g.near, g.far]), ...w.parts.map(p => p.mesh)]) if (m) { m.pos = m.nrm = m.col = m.uv = m.idx = null }
    return h
  }
  R.free = h => { drop(h.main); h.inst.forEach(i => { drop(i.near); i.far && drop(i.far) }); h.parts.forEach(p => drop(p.mesh)); h.own.forEach(b => gl.deleteBuffer(b)); for (const t of [h.signs, h.grass, h.env, h.sun.tex, h.sun.near]) t && gl.deleteTexture(t); if (h.fx) gl.deleteVertexArray(h.fx.v); if (h.trees?.far) gl.deleteVertexArray(h.trees.far) }

  function treeFar(h) { // braucht die Kartenbreiten der Baumnetze
    const t = h.trees, f = florae[h.era === 2 ? 1 : 0]; if (!f) return false
    const idx = new Map(f.list.map((k, i) => [k.kind + k.v, i]))
    t.k = t.list.map(o => idx.get(o.kind + o.v % 2)); t.f = f
    const a = new Float32Array(t.list.length * 8); t.list.forEach((o, i) => { a.set([o.x, o.y, o.z, o.h, t.k[i], f.list[t.k[i]].width, o.ry / TAU, o.tint], i * 8) })
    const v = t.far = gl.createVertexArray(), b = buf(a); h.own.push(b); gl.bindVertexArray(v)
    for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1) }
    gl.bindBuffer(gl.ARRAY_BUFFER, h.lightBuf); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 3, h.treeLight * 3); gl.vertexAttribDivisor(2, 1); gl.bindVertexArray(null)
    t.b = t.list.map(o => { const r = o.h * .5; return [o.x - r, o.y, o.z - r, o.x + r, o.y + o.h, o.z + r] }); return true
  }
  function treeNear(h, eye, reach) { // nahe Bäume nach Netz gruppiert in einen Puffer
    const t = h.trees, by = new Map()
    t.list.forEach((o, i) => { if (hypot(o.x - eye[0], o.z - eye[2]) < reach) { const k = t.k[i]; by.has(k) ? by.get(k).push(i) : by.set(k, [i]) } })
    let n = 0; const all = [...by.values()].flat(), M = new Float32Array(all.length * 12), L = new Uint8Array(all.length * 3), C = new Uint8Array(all.length * 4); t.near.clear()
    for (const [k, l] of by) { t.near.set(k, { from: n, list: l }); for (const i of l) { const o = t.list[i], s = o.h / 10, c = Math.cos(o.ry) * s, q = Math.sin(o.ry) * s; M.set([c, 0, q, o.x, 0, s, 0, o.y, -q, 0, c, o.z], n * 12); for (let j = 0; j < 3; j++) { L[n * 3 + j] = t.light[i * 3 + j]; C[n * 4 + j] = [205, 215, 190][j] + 40 * o.tint } C[n * 4 + 3] = 255; n++ } }
    for (const [b, d] of [[t.nb, M], [t.nl, L], [t.nt, C]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW) }
  }
  function instAttribs(data, light, tint, from, lightFrom = from) {
    gl.bindBuffer(gl.ARRAY_BUFFER, data)
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(6 + i); gl.vertexAttribPointer(6 + i, 4, gl.FLOAT, false, 48, from * 48 + i * 16); gl.vertexAttribDivisor(6 + i, 1) }
    if (light) { gl.bindBuffer(gl.ARRAY_BUFFER, light); gl.enableVertexAttribArray(9); gl.vertexAttribPointer(9, 3, gl.UNSIGNED_BYTE, true, 3, lightFrom * 3); gl.vertexAttribDivisor(9, 1); gl.bindBuffer(gl.ARRAY_BUFFER, tint); gl.enableVertexAttribArray(10); gl.vertexAttribPointer(10, 4, gl.UNSIGNED_BYTE, true, 4, from * 4); gl.vertexAttribDivisor(10, 1) }
  }

  // --- Bilddaten ---
  const ubo = gl.createBuffer(), F = new Float32Array(108); gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferData(gl.UNIFORM_BUFFER, F.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo)
  const flush = () => { gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, F) }
  function frameData(h, eye, t) {
    const s = h.S, sky = s.sky, b = s.box, m = s.mirror
    F.set(h.sun.m || new Float32Array(16), 16); F.set(h.sun.n || new Float32Array(16), 32)
    F.set([...eye, t], 48); F.set([...s.sunDir, h.sun.nearOn ? 1 : 0], 52); F.set([...s.sun.color.map(c => c * s.sun.power), 1], 56)
    F.set([...s.fog.color, s.fog.density], 60); F.set([s.fog.height, s.fog.sun, s.wet, s.wear], 64)
    F.set([s.exposure * (R.expo ?? 1), s.grade.sat, s.grade.contrast, s.wind], 68); F.set([...s.grade.tint, 0], 72); F.set([...s.grade.lift, s.volume ?? (b ? .02 : .0035)], 76)
    F.set(b ? [...b.slice(0, 3), 1, ...b.slice(3), Math.log2(T.env) - 1.5] : [0, 0, 0, 0, 0, 0, 0, Math.log2(T.env) - 1.5], 80)
    F.set([m ?? -999, 0, 0, 0], 92); F.set([...h.w.ground, 1], 96); F.set([...sky.tint, sky.power * (h.S.skyGain ?? 1)], 100); F.set([s.sun.az, skySun.u, sky.night, 0], 104)
  }

  // --- Zeichnen einer Ansicht ---
  const fr = new Float32Array(24), vis = []
  function chunks(m, pass, eye, casters) {
    vis.length = 0
    for (const c of m.chunks) {
      if (c.pass !== pass || casters && c.detail > 1) continue
      const b = c.b, dx = max(b[0] - eye[0], 0, eye[0] - b[3]), dy = max(b[1] - eye[1], 0, eye[1] - b[4]), dz = max(b[2] - eye[2], 0, eye[2] - b[5]), d = hypot(dx, dy, dz)
      if (!casters && c.detail && d > T.dist[c.detail - 1]) continue
      if (seen(fr, b, 0)) { c.d = d; vis.push(c) }
    }
    if (!casters) vis.sort(pass < 2 ? (a, b) => a.d - b.d : (a, b) => b.d - a.d)
    return vis
  }
  const draw = (count, from, n) => { n === undefined ? gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, from * 4) : gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_INT, from * 4, n); R.stats.calls++; R.stats.tris += count / 3 * (n || 1) }
  const list = (m, pass, eye, casters) => { for (const c of chunks(m, pass, eye, casters)) draw(c.count, c.from) }
  function instanced(h, eye, casters) {
    for (const g of h.inst) {
      if (casters && g.level > 1) continue
      for (const r of g.runs) {
        const b = r.b, d = hypot(max(b[0] - eye[0], 0, eye[0] - b[3]), max(b[2] - eye[2], 0, eye[2] - b[5]))
        if (!casters && g.level && d > T.dist[g.level - 1] || !seen(fr, b, 0)) continue
        const m = g.far && (casters || d > g.lod * [.5, .8, 1.2, 2][T.q]) ? g.far : g.near
        gl.bindVertexArray(m.v); instAttribs(g.data, h.lightBuf, g.tint, r.from, g.light + r.from); gl.disableVertexAttribArray(5); gl.vertexAttrib4f(5, -1, 0, 0, 0)
        for (const c of m.chunks) if (c.pass === 0) draw(c.count, c.from, r.n)
      }
    }
  }
  function parts(h) {
    for (const p of h.parts) {
      const m = p.cur, b = [m[3] - p.r, m[7] - p.r, m[11] - p.r, m[3] + p.r, m[7] + p.r, m[11] + p.r]; if (!seen(fr, b, 0)) continue
      gl.bindVertexArray(p.mesh.v); for (let i = 0; i < 3; i++) gl.vertexAttrib4f(6 + i, m[i * 4], m[i * 4 + 1], m[i * 4 + 2], m[i * 4 + 3]); gl.vertexAttrib4f(9, .5, .5, .5, 1); gl.vertexAttrib4f(10, 1, 1, 1, 1)
      for (const c of p.mesh.chunks) if (c.pass === 0) draw(c.count, c.from)
    }
  }
  function trees(h, prog, leaf, reachAll) {
    const t = h.trees; if (!t?.far) return
    for (const [k, r] of t.near) { const m = t.f.list[k][leaf ? 'leaves' : 'trunk']; if (!m.count) continue; gl.bindVertexArray(m.v); instAttribs(t.nb, t.nl, t.nt, r.from); gl.disableVertexAttribArray(5); gl.vertexAttrib4f(5, -1, 0, 0, 0); draw(m.count, 0, r.list.length) }
  }
  function common(h) { bind(0, gl.TEXTURE_2D_ARRAY, G.color); bind(1, gl.TEXTURE_2D_ARRAY, G.relief); bind(2, gl.TEXTURE_CUBE_MAP, h.env || G.cube); bind(4, gl.TEXTURE_2D, h.sun.tex || G.sh); bind(5, gl.TEXTURE_2D, h.sun.nearOn ? h.sun.near : G.sh) }
  { const t = G.cube = tex(gl.TEXTURE_CUBE_MAP); for (let i = 0; i < 6; i++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 42, 45, 255])); par2(gl.TEXTURE_CUBE_MAP, gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE)
    const s = G.sh = tex(gl.TEXTURE_2D); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT16, 1, 1, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_SHORT, new Uint16Array([65535])); par2(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE); compare() }

  // mode: 0 Bild, 1 Umgebung, 2 Spiegel
  function view(h, vp, eye, o) {
    F.set(vp, 0); F.set([o.w, o.h, 1, o.tone ? 1 : 0], 88); F[93] = o.mirror ? 1 : 0; F[95] = o.clip ? 1 : 0; flush(); frustum(vp, fr); common(h)
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.frontFace(o.flip ? gl.CW : gl.CCW)
    bind(6, gl.TEXTURE_2D, o.mirror ? mirror.tex : G.white)
    let p
    if (use(P.surf())) { gl.bindVertexArray(h.main.v); list(h.main, 0, eye) }
    if (use(P.inst())) { instanced(h, eye); parts(h); if (o.mode === 0 && h.trees) trees(h, null, false) }
    const a2c = T.q > 0 && o.mode === 0; gl.disable(gl.CULL_FACE); if (a2c) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
    bind(3, gl.TEXTURE_2D, G.flora)
    if (use(P.leaf())) { if (h.trees && o.mode === 0) trees(h, null, true)
      if (h.main.chunks.some(c => c.pass === 1)) { gl.bindVertexArray(h.main.v); for (const [i, r] of [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]].entries()) gl.vertexAttrib4f(6 + i, ...r); gl.vertexAttrib4f(9, .35, .35, .35, 1); gl.vertexAttrib4f(10, 1, 1, 1, 1); list(h.main, 1, eye) } }
    if (h.trees?.far && (p = use(P.imp())) && h.trees.f.atlas) { bind(3, gl.TEXTURE_2D, h.trees.f.atlas); gl.uniform2f(p.u.uK, 1 / h.trees.f.list.length, 1); gl.uniform4f(p.u.uD, o.mode === 0 ? h.trees.reach : 0, T.far, 0, 0); gl.bindVertexArray(h.trees.far); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, h.trees.list.length); R.stats.calls++; R.stats.tris += h.trees.list.length * 2; bind(3, gl.TEXTURE_2D, G.flora) }
    if (h.grass && o.mode === 0 && (p = use(P.grass()))) {
      bind(7, gl.TEXTURE_2D, h.grass); const [x0, z0, x1, z1] = h.w.bounds; gl.uniform4f(p.u.uB, x0, z0, x1 - x0, z1 - z0); gl.uniform2f(p.u.uH, 0, h.era === 2 ? 1 : 0); gl.bindVertexArray(quadVAO)
      for (const [n, s, r, q] of T.grass) { gl.uniform4f(p.u.uR, n, s, r, q); gl.drawElementsInstanced(gl.TRIANGLES, 12, gl.UNSIGNED_SHORT, 0, n * n); R.stats.calls++; R.stats.tris += n * n * 4 }
    }
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)
    if (o.mode !== 0 || !h.S.closed) if (p = use(P.sky())) { gl.depthFunc(gl.LEQUAL); gl.depthMask(false); bind(3, gl.TEXTURE_2D, G.sky); gl.uniformMatrix4fv(p.u.uI, false, invert(vp)); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LESS) }
    gl.depthMask(false); gl.enable(gl.BLEND)
    if (use(P.trans())) { bind(3, gl.TEXTURE_2D, h.signs || G.white); gl.bindVertexArray(h.main.v); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); list(h.main, 2, eye); if (o.mode === 0 && T.q < 2) { gl.blendFunc(gl.ONE, gl.ONE); list(h.main, 3, eye) } }
    if (h.fx && o.mode !== 1 && (p = use(P.fx()))) { bind(3, gl.TEXTURE_2D, G.noise); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniformMatrix4fv(p.u.uV, false, o.view); gl.bindVertexArray(h.fx.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, h.fx.n); R.stats.calls++; R.stats.tris += h.fx.n * 2 }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW)
  }
  const empty = gl.createVertexArray(), quadVAO = gl.createVertexArray(); gl.bindVertexArray(quadVAO); buf(new Uint16Array([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7]), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null)

  // --- Schatten: einmal für den ganzen Ort, zusätzlich fein um den Spieler ---
  const shFB = gl.createFramebuffer()
  function shadowMap(h, size, m, t) {
    if (!t) { t = tex(gl.TEXTURE_2D); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size); par2(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE); compare() }
    bind(4, gl.TEXTURE_2D, G.sh); bind(5, gl.TEXTURE_2D, G.sh)
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.viewport(0, 0, size, size)
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); frustum(m, fr)
    const eye = [0, 0, 0], go = p => { p = use(p); if (p) gl.uniformMatrix4fv(p.u.uV, false, m); return p }
    if (go(P.d())) { gl.bindVertexArray(h.main.v); list(h.main, 0, eye, true) }
    if (go(P.di())) { instanced(h, eye, true); parts(h) }
    if (h.trees?.far) { bind(3, gl.TEXTURE_2D, G.flora); if (go(P.di())) trees(h, null, false); if (go(P.dl())) trees(h, null, true) }
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.CULL_FACE); return t
  }
  const BIAS = new Float32Array([.5, 0, 0, 0, 0, .5, 0, 0, 0, 0, .5, 0, .5, .5, .5, 1])
  function fit(h, pts, pad = 0, grid = 0) {
    const v = lookDir([0, 0, 0], h.S.sunDir.map(c => -c), Math.abs(h.S.sunDir[1]) > .95 ? [1, 0, 0] : [0, 1, 0]), a = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    for (const [x, y, z] of pts) for (let k = 0; k < 3; k++) { const c = v[k] * x + v[4 + k] * y + v[8 + k] * z; a[k] = min(a[k], c); a[k + 3] = max(a[k + 3], c) }
    if (grid) for (const k of [0, 1]) { const q = Math.ceil((a[k + 3] - a[k]) * 1.02) / grid, n = q * grid; a[k] = Math.floor(a[k] / q) * q; a[k + 3] = a[k] + n } // auf Schattenpunkte einrasten
    return mul(ortho(a[0] - pad, a[3] + pad, a[1] - pad, a[4] + pad, -a[5] - 150, -a[2] + 40), v)
  }
  function farShadow(h) {
    const [x0, z0, x1, z1, y1 = 30, y0 = -1] = h.sun.box, pts = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z])
    if (h.trees && treeReady(h)) { treeNear(h, [0, 0, 0], 1e9); h.trees.at = null }
    const m = fit(h, pts); if (h.sun.size !== T.shadow && h.sun.tex) { gl.deleteTexture(h.sun.tex); h.sun.tex = null }
    h.sun.tex = shadowMap(h, T.shadow, m, h.sun.tex); h.sun.size = T.shadow; h.sun.m = mul(BIAS, m)
  }
  const treeReady = h => { if (!h.trees || G.flora === G.white) return false; if (!h.trees.far) { if (!treeFar(h)) return false; h.trees.light = h.w.light.subarray(h.treeLight * 3) } if (!h.trees.f.atlas && ready(flat())) impostors(h.trees.f); return !!h.trees.f.atlas }
  function nearShadow(h, eye) {
    if (!T.near) { h.sun.nearOn = false; return }
    const s = h.sun, r = h.S.box ? 14 : 26, step = r * .22
    if (s.at && hypot(eye[0] - s.at[0], eye[2] - s.at[2]) < step && s.nsize === T.near) return
    s.at = [Math.round(eye[0] / step) * step, eye[1], Math.round(eye[2] / step) * step]
    const [x, y, z] = s.at, m = fit(h, [[x - r, y, z - r], [x + r, y, z - r], [x - r, y, z + r], [x + r, y, z + r], [x, y + r * .6, z], [x, y - 3, z]], 0, T.near)
    if (s.nsize !== T.near && s.near) { gl.deleteTexture(s.near); s.near = null }
    s.near = shadowMap(h, T.near, m, s.near); s.nsize = T.near; s.n = mul(BIAS, m); s.nearOn = true
  }
  // Umgebungswürfel für Spiegelungen, einmal je Ort
  function* envMap(h, t) {
    const n = T.env, hdr = canHDR || hf, ty = hdr ? gl.RGBA16F : gl.RGBA8; const before = h.env
    const c = tex(gl.TEXTURE_CUBE_MAP); gl.texStorage2D(gl.TEXTURE_CUBE_MAP, levels(n), ty, n, n); par2(gl.TEXTURE_CUBE_MAP, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE)
    const b = h.S.box, sp = Object.values(h.w.spawns)[0] || { x: 0, y: 0, z: 0 }, e = h.S.probe || (b ? [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2] : [sp.x, sp.y + 2.5, sp.z])
    const fb = gl.createFramebuffer(), d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, n, n)
    const pr = perspective(PI / 2, 1, .2, FAR), keep = T.dist, dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], ups = [[0, -1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, -1, 0]]
    for (let i = 0; i < 6; i++) {
      T.dist = [60, 0, 0]
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, c, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d)
      gl.viewport(0, 0, n, n); gl.clearColor(0, 0, 0, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const v = lookDir(e, dirs[i], ups[i]); frameData(h, e, t); view(h, mul(pr, v), e, { mode: 1, w: n, h: n, tone: false, view: v }); T.dist = keep; if (i < 5) yield
    }
    bind(12, gl.TEXTURE_CUBE_MAP, c); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(d); if (before) gl.deleteTexture(before); h.env = c
  }

  // --- Bildpuffer ---
  let B = null, mirror = { tex: G.white }
  function target(w, h, fmt, { depth, filter = gl.LINEAR, mips } = {}) {
    const t = tex(gl.TEXTURE_2D), fb = gl.createFramebuffer(); gl.texStorage2D(gl.TEXTURE_2D, mips ? min(mips, levels(max(w, h))) : 1, fmt, w, h); par2(gl.TEXTURE_2D, mips ? gl.LINEAR_MIPMAP_LINEAR : filter, filter, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { tex: t, fb, w, h }
  }
  function buffers() {
    if (B) { for (const t of B.all) { t.tex && gl.deleteTexture(t.tex); t.fb && gl.deleteFramebuffer(t.fb); t.rb && gl.deleteRenderbuffer(t.rb) } }
    const all = [], hdr = T.hdr && canHDR, fmt = hdr ? (T.hdr > 1 ? gl.RGBA16F : gl.R11F_G11F_B10F) : gl.RGBA8, s = min(T.msaa, ...[gl.getInternalformatParameter(gl.RENDERBUFFER, fmt, gl.SAMPLES)[0] || 0])
    const rb = (f) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, f, W, H); all.push({ rb: r }); return r }
    const ms = gl.createFramebuffer(), c = rb(fmt), d = rb(gl.DEPTH_COMPONENT24); all.push({ fb: ms }); gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d)
    const color = target(W, H, fmt); all.push(color); B = { all, ms, color, hdr }
    if (hdr) {
      const dt = tex(gl.TEXTURE_2D); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, W, H); par2(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, color.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dt, 0); B.depth = dt; all.push({ tex: dt })
      const w2 = max(1, W / 3 | 0), h2 = max(1, H / 3 | 0); B.half = target(w2, h2, gl.RGBA8); B.soft = target(w2, h2, gl.RGBA8); all.push(B.half, B.soft)
      B.bloom = []; for (let i = 1; i < 7 && (H >> i) > 6; i++) { const b = target(max(1, W >> i), max(1, H >> i), gl.R11F_G11F_B10F); B.bloom.push(b); all.push(b) }
    }
    if (T.mirror) { const k = T.mirror * .75, m = mirror = target(max(1, W * k | 0), max(1, H * k | 0), hdr ? gl.R11F_G11F_B10F : gl.RGBA8, { mips: 6 }), r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, m.w, m.h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); all.push(m, { rb: r }) } else mirror = { tex: G.white }
    B.prev = null
  }
  R.resize = (w, h, dpr) => { cssW = w; cssH = h; const k = min(dpr, T.dpr), cap = Math.sqrt(min(1, [1.0e6, 2.1e6, 3.3e6, 5.6e6][T.q] / (w * h * k * k))); const nw = max(2, Math.round(w * k * cap)), nh = max(2, Math.round(h * k * cap)); if (B && nw === W && nh === H) return; W = canvas.width = nw; H = canvas.height = nh; buffers() }
  // Stufe wechseln: erst die Programme übersetzen, bis dahin läuft das Bild mit der alten Stufe weiter.
  const under = (t, f) => { const k = T; T = TIERS[t]; try { return f() } finally { T = k } }
  const commit = () => { tier = want; T = TIERS[tier]; want = null; W = 0; if (B) R.resize(cssW, cssH, devicePixelRatio || 1); waiting.splice(0).forEach(f => f()) }
  R.setTier = t => { if (!canHDR && t > 1) t = 1; if (t === tier && want === null && B) return; want = t; under(t, R.warm); if (!now) commit() }
  R.settled = () => want === null ? Promise.resolve() : new Promise(r => waiting.push(r))
  R.setScale = s => { scale = clamp(s, .45, 1) }
  R.show = h => { now = h }
  const full = p => { gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3) }

  // Schatten und Umgebungswürfel in kleinen Schritten, damit das Vorbereiten im Hintergrund nicht ruckelt
  R.steps = function* (h, t = 0) {
    if (h.trees) treeReady(h)
    h.tier = tier; h.hadTrees = !h.trees || !!h.trees.f?.atlas; h.leafOK = P.dl().ok
    frameData(h, [0, 0, 0], t); flush(); farShadow(h); h.sun.at = null; h.sun.nearOn = false; yield
    yield* envMap(h, t); h.fresh = false
  }
  R.prepare = (h, t) => { for (const _ of R.steps(h, t)); }
  R.isReady = h => !h.fresh && h.tier === tier
  const light = { sway: (p, t) => Math.sin(t * p.anim.speed + (p.anim.phase || 0)) * p.anim.amp * (now?.S.wind ?? 1), spin: (p, t) => t * p.anim.speed, door: (p, t, dt) => p.v += ((p.anim.open || 0) - p.v) * min(1, dt * 4) }
  function animate(h, t, dt) {
    for (const p of h.parts) {
      const f = light[p.anim.kind]; if (!f) continue
      const a = f(p, t, dt), [x, y, z] = p.anim.axis || [0, 1, 0], c = Math.cos(a), s = Math.sin(a), k = 1 - c, m = p.m, o = p.cur
      const r = [k * x * x + c, k * x * y - s * z, k * x * z + s * y, k * x * y + s * z, k * y * y + c, k * y * z - s * x, k * x * z - s * y, k * y * z + s * x, k * z * z + c]
      for (let i = 0; i < 12; i += 4) for (let j = 0; j < 3; j++) o[i + j] = m[i] * r[j] + m[i + 1] * r[3 + j] + m[i + 2] * r[6 + j]
    }
  }
  // cam: {x,y,z,yaw,pitch,fov,roll}; fx: {t: Zeitsprung 0..1, fade, time, dt}
  R.render = (cam, fx) => {
    const h = now; if (!h || !B) return false
    if (want !== null && under(want, R.readyAll)) commit()
    R.stats.calls = R.stats.tris = 0
    const eye = [cam.x, cam.y, cam.z]
    if (h.fresh || h.tier !== tier || h.trees && (!h.hadTrees || !h.trees.f.atlas) && treeReady(h) || h.trees && !h.leafOK && P.dl().ok || h.envStale) { h.envStale = false; R.prepare(h, fx.time) }
    animate(h, fx.time, fx.dt)
    if (h.trees && h.trees.far) { const t = h.trees; t.reach = T.tree; if (!t.at || hypot(eye[0] - t.at[0], eye[2] - t.at[1]) > 3) { t.at = [eye[0], eye[2]]; treeNear(h, eye, T.tree + 3) } }
    frameData(h, eye, fx.time); nearShadow(h, eye); frameData(h, eye, fx.time)
    const vw = max(2, Math.round(W * scale)), vh = max(2, Math.round(H * scale)), asp = cssW / cssH
    const fov = asp > 1 ? cam.fov : 2 * Math.atan(Math.tan(cam.fov / 2) * min(1.45, 1 / Math.sqrt(asp)))
    const pr = perspective(fov, asp, NEAR, FAR), v = lookDir(eye, viewDir(cam.yaw, cam.pitch)), vp = mul(pr, v); R.vp = vp; R.fovY = fov
    // Spiegelbild des Bodens
    const my = h.S.mirror, mir = T.mirror && my !== null && my !== undefined && eye[1] > my && B.hdr
    if (mir) {
      const e2 = [eye[0], 2 * my - eye[1], eye[2]], M = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * my, 0, 1]), v2 = mul(v, M), mw = max(1, mirror.w * scale | 0), mh = max(1, mirror.h * scale | 0)
      gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.fb); gl.viewport(0, 0, mirror.w, mirror.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const keep = T.dist; T.dist = [keep[0] * .5, 0, 0]; F.set([...e2, fx.time], 48); view(h, mul(pr, v2), e2, { mode: 2, w: mirror.w, h: mirror.h, tone: false, clip: true, flip: true, view: v2 }); T.dist = keep; F.set([...eye, fx.time], 48)
      bind(12, gl.TEXTURE_2D, mirror.tex); gl.generateMipmap(gl.TEXTURE_2D)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, B.ms); gl.viewport(0, 0, vw, vh); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, vw, vh); gl.clearColor(0, 0, 0, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST)
    view(h, vp, eye, { mode: 0, w: vw, h: vh, tone: !B.hdr, mirror: mir, view: v })
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, B.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, B.color.fb); gl.blitFramebuffer(0, 0, vw, vh, 0, 0, vw, vh, gl.COLOR_BUFFER_BIT | (B.hdr ? gl.DEPTH_BUFFER_BIT : 0), gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT])
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND)
    const sx = vw / W, sy = vh / H; let p
    if (B.hdr) {
      const iv = invert(vp)
      if (p = use(P.half())) { gl.bindFramebuffer(gl.FRAMEBUFFER, B.half.fb); gl.viewport(0, 0, B.half.w, B.half.h); bind(11, gl.TEXTURE_2D, B.depth); bind(4, gl.TEXTURE_2D, h.sun.tex); gl.uniformMatrix4fv(p.u.uI, false, iv); gl.uniformMatrix4fv(p.u.uPr, false, pr); gl.uniform4f(p.u.uP, sx, sy, 3 / vw, 3 / vh); full() }
      if (p = use(P.soften())) { gl.bindFramebuffer(gl.FRAMEBUFFER, B.soft.fb); bind(3, gl.TEXTURE_2D, B.half.tex); gl.uniform4f(p.u.uP, 1 / B.half.w, 1 / B.half.h, sx, sy); full() }
      let src = B.color; B.bloom.forEach((b, i) => { p = use(i ? P.down() : P.bright()); gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb); gl.viewport(0, 0, b.w, b.h); bind(3, gl.TEXTURE_2D, src.tex); i ? gl.uniform4f(p.u.uP, .5 / src.w, .5 / src.h, 0, 0) : gl.uniform4f(p.u.uP, 1 / W, 1 / H, sx, sy); full(); src = b })
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); p = use(P.up())
      for (let i = B.bloom.length - 1; i > 0; i--) { const b = B.bloom[i - 1], s = B.bloom[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb); gl.viewport(0, 0, b.w, b.h); bind(3, gl.TEXTURE_2D, s.tex); gl.uniform4f(p.u.uP, .5 / s.w, .5 / s.h, .85, 0); full() }
      gl.disable(gl.BLEND)
    }
    p = use(P.final()); if (!p) return false
    const out = (fb, t) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, W, H); bind(3, gl.TEXTURE_2D, B.color.tex); if (B.hdr) { bind(8, gl.TEXTURE_2D, B.bloom[0].tex); bind(9, gl.TEXTURE_2D, B.soft.tex) } bind(10, gl.TEXTURE_2D, t > 0 && B.prev && fb !== B.prev.fb ? B.prev.tex : G.white); gl.uniform4f(p.u.uP, sx, sy, 1 / vw, 1 / vh); gl.uniform4f(p.u.uQ, t, scale < .8 ? .55 : .3, fx.fade || 0, .05); full() }
    if (fx.keep) { if (!B.prev) { B.prev = target(W, H, gl.RGBA8); B.all.push(B.prev); use(p) } out(B.prev.fb, 0) }
    out(null, B.prev ? fx.t || 0 : 0)
    return true
  }
  R.lost = () => gl.isContextLost()
  return R
}
