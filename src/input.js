// Tastatur, Maus, Touch und Gamepad auf wenige Größen reduziert.
import { clamp } from './math.js'
export function input(el, on) {
  const s = { mx: 0, mz: 0, run: false, touch: matchMedia('(pointer:coarse)').matches, active: false }, keys = new Set(), touches = new Map()
  let look = [0, 0], stick = null
  const KEY = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }, TURN = { ArrowLeft: [-1.8, 0], ArrowRight: [1.8, 0], PageUp: [0, -1.2], PageDown: [0, 1.2] } // ohne gefangene Maus drehen die Pfeile
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (KEY[e.code] || TURN[e.code]) { if (on.menuOpen()) return; keys.add(e.code); s.active = true; e.preventDefault(); return }
    if (e.key === 'Shift') s.run = true
    if (e.repeat) return
    if (e.code === 'KeyE' || e.code === 'Enter' && document.activeElement === document.body) on.use()
    else if (e.code === 'KeyT' || e.code === 'Tab' && document.pointerLockElement) { on.era(-1); e.preventDefault() }
    else if (/^Digit[123]$/.test(e.code)) on.era(+e.code[5] - 1)
    else if (e.code === 'KeyM' || e.code === 'Escape' && on.menuOpen()) on.menu()
  })
  addEventListener('keyup', e => { keys.delete(e.code); if (e.key === 'Shift') s.run = false })
  const reset = () => { keys.clear(); touches.clear(); stick = null; s.run = false; on.stick(null) }
  addEventListener('blur', reset); document.addEventListener('visibilitychange', reset)
  el.addEventListener('contextmenu', e => e.preventDefault())
  el.addEventListener('pointerdown', e => {
    on.wake(); s.active = true
    const o = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), move: false }
    if (e.pointerType !== 'mouse') {
      s.touch = true; try { el.setPointerCapture(e.pointerId) } catch {}
      o.stick = !stick && e.clientX < innerWidth * .42 && e.clientY > innerHeight * .3; if (o.stick) stick = o
    } else if (document.pointerLockElement === el) { on.use(); return } else o.mouse = true
    touches.set(e.pointerId, o)
  })
  addEventListener('pointermove', e => {
    if (document.pointerLockElement === el) { look[0] += e.movementX * .0021; look[1] += e.movementY * .0021; return }
    const o = touches.get(e.pointerId); if (!o) return
    const dx = e.clientX - o.x, dy = e.clientY - o.y; o.x = e.clientX; o.y = e.clientY
    if (Math.hypot(o.x - o.x0, o.y - o.y0) > 9) o.move = true
    if (o.stick) { const r = 52, X = o.x - o.x0, Y = o.y - o.y0, l = Math.hypot(X, Y); if (l > r) { o.x0 += X * (1 - r / l); o.y0 += Y * (1 - r / l) } if (o.move) on.stick([o.x0, o.y0, o.x, o.y]) }
    else if (o.move) { const k = o.mouse ? .0032 : .0052 * clamp(700 / Math.min(innerWidth, innerHeight), .6, 1.3); look[0] -= dx * k; look[1] -= dy * k }
  })
  const end = e => { if (e.type === 'pointerup' && e.pointerType !== 'mouse') on.wake() // erst das Loslassen gilt bei Touch als Geste
    const o = touches.get(e.pointerId); if (!o) return; touches.delete(e.pointerId); if (o === stick) { stick = null; on.stick(null) } if (!o.move && performance.now() - o.t < 350 && e.type === 'pointerup') { if (o.mouse) { el.requestPointerLock?.()?.catch?.(() => {}) } else on.use() } }
  addEventListener('pointerup', end); addEventListener('pointercancel', end)
  let pad = []
  s.poll = dt => {
    let x = 0, z = 0; const free = !document.pointerLockElement; for (const k of keys) if (TURN[k] && (free || !KEY[k])) { look[0] += TURN[k][0] * dt; look[1] += TURN[k][1] * dt } else { x += KEY[k][0]; z += KEY[k][1] }
    let run = s.run
    if (stick?.move) { const X = (stick.x - stick.x0) / 52, Y = (stick.y - stick.y0) / 52, l = Math.hypot(X, Y); if (l > .12) { x += X; z += Y; if (l > .96) run = true } }
    for (const g of navigator.getGamepads?.() || []) if (g?.mapping === 'standard') {
      const d = v => Math.abs(v) < .15 ? 0 : v; x += d(g.axes[0]); z += d(g.axes[1]); look[0] += d(g.axes[2]) * dt * 2.4; look[1] += d(g.axes[3]) * dt * 1.8
      g.buttons.forEach((b, i) => { if (b.pressed && !pad[i]) { on.wake(); i === 0 ? on.use() : i === 3 ? on.era(-1) : i === 9 ? on.menu() : 0 } pad[i] = b.pressed }); if (g.buttons[10]?.pressed || g.buttons[7]?.pressed) run = true
    }
    const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l }
    s.mx = x; s.mz = z; const out = { mx: x, mz: z, run, yaw: -look[0], pitch: -look[1] }; look = [0, 0]; return out
  }
  return s
}
