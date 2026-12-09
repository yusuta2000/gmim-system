// The Eğlence modu scene and sounds, made by code alone (no files): Drunken Sailor (traditional, public domain) on a
// loop with waves under it, a ship that follows the pointer, stick-figure pirates on an island, a horn on Onayla.
// Loaded on demand by src/features/fun-mode; nothing here runs while the mode is off.

// ---- Sound ----
// Durations are in eighths; the bass plays one root per 4 eighths.
const SAILOR_MELODY: [string, number][] = [
  ['A4', 2], ['A4', 1], ['A4', 1], ['A4', 2], ['A4', 1], ['A4', 1], ['A4', 2], ['D4', 2], ['F4', 2], ['A4', 2],
  ['G4', 2], ['G4', 1], ['G4', 1], ['G4', 2], ['G4', 1], ['G4', 1], ['G4', 2], ['C4', 2], ['E4', 2], ['G4', 2],
  ['A4', 2], ['A4', 1], ['A4', 1], ['A4', 2], ['A4', 1], ['A4', 1], ['A4', 2], ['B4', 2], ['C5', 2], ['D5', 2],
  ['C5', 2], ['A4', 2], ['G4', 2], ['E4', 2], ['D4', 4], ['D4', 4],
  ['A4', 4], ['A4', 4], ['A4', 2], ['D4', 2], ['F4', 2], ['A4', 2],
  ['G4', 4], ['G4', 4], ['G4', 2], ['C4', 2], ['E4', 2], ['G4', 2],
  ['A4', 4], ['A4', 4], ['A4', 2], ['B4', 2], ['C5', 2], ['D5', 2],
  ['C5', 2], ['A4', 2], ['G4', 2], ['E4', 2], ['D4', 4], ['D4', 4],
]
const SAILOR_BASS = 'D3 D3 A2 A2 C3 C3 C3 C3 D3 D3 D3 D3 C3 C3 D3 D3 D3 D3 D3 D3 C3 C3 C3 C3 D3 D3 D3 D3 C3 C3 D3 D3'.split(' ')
const EIGHTH = 60 / 132 / 2
const VOLUME = 0.35

let audio: AudioContext | null = null
let master: GainNode | null = null
let music: { out: GainNode; timer: ReturnType<typeof setTimeout> | undefined } | null = null
let waves: GainNode | null = null

function freq(name: string) {
  const match = /^([A-G])(\d)$/.exec(name)!
  const semitone = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[match[1] as 'C']
  return 440 * 2 ** ((semitone + (Number(match[2]) + 1) * 12 - 69) / 12)
}

// The browser starts sound only after a press on the page: on a reload with the mode on, the first press resumes it.
function context() {
  if (!audio) {
    audio = new AudioContext()
    master = audio.createGain()
    master.gain.value = VOLUME
    master.connect(audio.destination)
  }
  if (audio.state === 'suspended') {
    void audio.resume().catch(() => undefined)
    const resume = () => { void audio?.resume().catch(() => undefined) }
    window.addEventListener('pointerdown', resume, { once: true })
  }
  return audio
}

function tone(ctx: AudioContext, out: AudioNode, note: string, start: number, length: number, type: OscillatorType, level: number) {
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq(note)
  env.gain.setValueAtTime(0, start)
  env.gain.linearRampToValueAtTime(level, start + 0.015)
  env.gain.exponentialRampToValueAtTime(level * 0.4, start + length * 0.6)
  env.gain.linearRampToValueAtTime(0, start + length * 0.95)
  osc.connect(env).connect(out)
  osc.start(start)
  osc.stop(start + length)
}

function startMusic() {
  if (music) return
  const ctx = context()
  const out = ctx.createGain()
  const soften = ctx.createBiquadFilter()
  soften.type = 'lowpass'
  soften.frequency.value = 2600
  out.connect(soften).connect(master!)
  const run: { out: GainNode; timer: ReturnType<typeof setTimeout> | undefined } = { out, timer: undefined }
  music = run
  const scheduleFrom = (t0: number) => {
    let t = t0
    for (const [note, eighths] of SAILOR_MELODY) {
      tone(ctx, out, note, t, eighths * EIGHTH, 'square', 0.1)
      t += eighths * EIGHTH
    }
    SAILOR_BASS.forEach((note, i) => tone(ctx, out, note, t0 + i * 4 * EIGHTH, 4 * EIGHTH, 'triangle', 0.25))
    run.timer = setTimeout(() => { if (music === run) scheduleFrom(t) }, (t - ctx.currentTime - 0.3) * 1000)
  }
  scheduleFrom(ctx.currentTime + 0.05)
}

// Waves: looped noise through a low-pass filter, swelling slowly up and down.
function startWaves() {
  if (waves) return
  const ctx = context()
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  noise.loop = true
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 500
  const swell = ctx.createGain()
  swell.gain.value = 0.12
  const lfo = ctx.createOscillator()
  const depth = ctx.createGain()
  lfo.frequency.value = 0.12
  depth.gain.value = 0.1
  lfo.connect(depth).connect(swell.gain)
  const out = ctx.createGain()
  out.gain.value = 0
  out.gain.setTargetAtTime(1, ctx.currentTime, 0.5)
  noise.connect(filter).connect(swell).connect(out).connect(master!)
  noise.start()
  lfo.start()
  waves = out
}

function fadeOut(node: GainNode) {
  node.gain.setTargetAtTime(0, audio!.currentTime, 0.1)
  setTimeout(() => node.disconnect(), 600)
}

export function setSound(on: boolean) {
  if (on) {
    startMusic()
    startWaves()
    return
  }
  if (music) {
    clearTimeout(music.timer)
    fadeOut(music.out)
    music = null
  }
  if (waves) {
    fadeOut(waves)
    waves = null
  }
}

// A short ship's horn: two slightly detuned low saws and a third above, filtered.
export function horn() {
  const ctx = context()
  const t = ctx.currentTime + 0.05
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 700
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(0.25, t + 0.08)
  env.gain.setValueAtTime(0.25, t + 0.45)
  env.gain.linearRampToValueAtTime(0, t + 0.8)
  filter.connect(env).connect(master!)
  for (const f of [110, 111.2, 138.6]) {
    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.value = f
    osc.connect(filter)
    osc.start(t)
    osc.stop(t + 0.9)
  }
}

// ---- Scene ----
// One canvas over the page that takes no presses, drawn at most 30 times a second and not at all in a hidden tab.
// With "reduce motion" asked by the system there is no scene; the sound still follows the choice.
const FRAME_MS = 1000 / 30

let scene: { canvas: HTMLCanvasElement; g: CanvasRenderingContext2D; raf: number; last: number; drawn: number; stopListeners: () => void } | null = null
const pointer = { x: 0, y: 0 }
const ship = { x: 0, y: 0, dir: 1 }
let pirates: { at: number; speed: number; dir: number; phase: number }[] = []

export function startScene() {
  if (scene || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.dataset.part = 'fun-scene'
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60'
  document.body.append(canvas)
  const g = canvas.getContext('2d')
  if (!g) { canvas.remove(); return }
  pointer.x = ship.x = innerWidth / 2
  pointer.y = ship.y = innerHeight / 2
  pirates = [0, 1, 2].map((i) => ({ at: Math.random(), speed: 0.04 + i * 0.015, dir: i % 2 ? -1 : 1, phase: i }))

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = innerWidth * dpr
    canvas.height = innerHeight * dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  const move = (event: PointerEvent) => { pointer.x = event.clientX; pointer.y = event.clientY }
  const visibility = () => {
    if (!scene) return
    cancelAnimationFrame(scene.raf)
    if (!document.hidden) { scene.last = performance.now(); scene.raf = requestAnimationFrame(frame) }
  }
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', move, { passive: true })
  document.addEventListener('visibilitychange', visibility)
  resize()
  scene = {
    canvas, g, raf: 0, last: performance.now(), drawn: 0,
    stopListeners: () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', visibility)
    },
  }
  scene.raf = requestAnimationFrame(frame)
}

export function stopScene() {
  if (!scene) return
  cancelAnimationFrame(scene.raf)
  scene.stopListeners()
  scene.canvas.remove()
  scene = null
}

function frame(now: number) {
  if (!scene) return
  scene.raf = requestAnimationFrame(frame)
  if (now - scene.drawn < FRAME_MS) return
  scene.drawn = now
  const dt = Math.min((now - scene.last) / 1000, 0.1)
  scene.last = now
  const { g } = scene
  const W = innerWidth
  const H = innerHeight
  const t = now / 1000
  const ink = document.documentElement.classList.contains('dark') ? '#e8eef0' : '#1b2a33'
  g.clearRect(0, 0, W, H)
  drawSea(g, W, H, t)
  const island = drawIsland(g, W, H)
  for (const p of pirates) {
    p.at += p.dir * p.speed * dt
    if (p.at > 1 || p.at < 0) { p.dir *= -1; p.at = Math.max(0, Math.min(1, p.at)) }
    drawPirate(g, island.left + p.at * (island.right - island.left), island.top, p.dir, t * 8 + p.phase * 2, ink)
  }
  // The ship eases toward the pointer and turns to face where it goes.
  const dx = pointer.x - ship.x
  ship.x += dx * Math.min(1, dt * 2.5)
  ship.y += (pointer.y + 30 - ship.y) * Math.min(1, dt * 2.5)
  if (Math.abs(dx) > 4) ship.dir = dx > 0 ? 1 : -1
  drawShip(g, ship.x, ship.y + Math.sin(t * 2) * 3, ship.dir, Math.sin(t * 2) * 0.05)
}

function drawSea(g: CanvasRenderingContext2D, W: number, H: number, t: number) {
  const top = H - 36
  g.fillStyle = 'rgba(30, 110, 150, 0.8)'
  g.beginPath()
  g.moveTo(0, H)
  for (let x = 0; x <= W; x += 10) g.lineTo(x, top + Math.sin(x / 40 + t * 1.5) * 4)
  g.lineTo(W, H)
  g.fill()
}

function drawIsland(g: CanvasRenderingContext2D, W: number, H: number) {
  const cx = W * 0.75
  const half = Math.min(150, W * 0.2)
  const base = H - 32
  g.fillStyle = '#e6c88a'
  g.beginPath()
  g.ellipse(cx, base, half, 30, 0, Math.PI, 0)
  g.fill()
  // Palm tree.
  const trunkX = cx + half * 0.55
  const crownX = cx + half * 0.5
  const crownY = base - 100
  g.strokeStyle = '#7a5530'
  g.lineWidth = 6
  g.beginPath()
  g.moveTo(trunkX, base - 10)
  g.quadraticCurveTo(cx + half * 0.65, base - 60, crownX, crownY)
  g.stroke()
  g.strokeStyle = '#2f7d3a'
  g.lineWidth = 5
  for (const a of [-2.6, -2, -1.2, -0.5]) {
    g.beginPath()
    g.moveTo(crownX, crownY)
    g.quadraticCurveTo(crownX + Math.cos(a) * 30, crownY + Math.sin(a) * 30 - 10, crownX + Math.cos(a) * 50, crownY + Math.sin(a) * 20 + 20)
    g.stroke()
  }
  return { left: cx - half * 0.6, right: cx + half * 0.35, top: base - 24 }
}

function drawPirate(g: CanvasRenderingContext2D, x: number, ground: number, dir: number, step: number, ink: string) {
  const swing = Math.sin(step) * 6
  g.strokeStyle = ink
  g.fillStyle = ink
  g.lineWidth = 2
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(x, ground - 14); g.lineTo(x - swing, ground)
  g.moveTo(x, ground - 14); g.lineTo(x + swing, ground)
  g.moveTo(x, ground - 14); g.lineTo(x, ground - 32)
  g.moveTo(x, ground - 28); g.lineTo(x - dir * 7, ground - 20)
  g.moveTo(x, ground - 28); g.lineTo(x + dir * 9, ground - 26)
  g.lineTo(x + dir * 22, ground - 38)
  g.stroke()
  g.beginPath()
  g.arc(x, ground - 38, 6, 0, Math.PI * 2)
  g.stroke()
  g.beginPath()
  g.moveTo(x - 9, ground - 42); g.lineTo(x + 9, ground - 42); g.lineTo(x, ground - 51)
  g.fill()
  g.fillRect(x + dir, ground - 40, dir * 4, 3)
}

function drawShip(g: CanvasRenderingContext2D, x: number, y: number, dir: number, tilt: number) {
  g.save()
  g.translate(x, y)
  g.rotate(tilt)
  g.scale(dir, 1)
  g.fillStyle = '#6b4226'
  g.beginPath()
  g.moveTo(-34, 0); g.lineTo(34, 0); g.lineTo(24, 16); g.lineTo(-26, 16)
  g.fill()
  g.strokeStyle = '#3d2614'
  g.lineWidth = 3
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -52); g.stroke()
  g.fillStyle = '#f2efe6'
  g.beginPath()
  g.moveTo(2, -48); g.quadraticCurveTo(26, -30, 2, -10)
  g.fill()
  g.fillStyle = '#111'
  g.fillRect(0, -62, -16, 10)
  g.fillStyle = '#fff'
  g.beginPath(); g.arc(-8, -57, 2, 0, Math.PI * 2); g.fill()
  g.restore()
}
