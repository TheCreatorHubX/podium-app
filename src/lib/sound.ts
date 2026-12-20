// Podium sound kit. Every sound is synthesized with Web Audio, so there are no files to load.
// A small "hall" reverb gives everything a stage feel.

const PREF_KEY = 'podium:sound'
let ctx: AudioContext | null = null
let master: GainNode | null = null
let hall: GainNode | null = null

export function soundOn(): boolean {
  return localStorage.getItem(PREF_KEY) !== 'off'
}
export function setSoundOn(on: boolean) {
  localStorage.setItem(PREF_KEY, on ? 'on' : 'off')
}

function haptic(pattern: number | number[]) {
  try { if ('vibrate' in navigator) navigator.vibrate(pattern) } catch { /* not supported */ }
}

function audio() {
  if (!soundOn()) return null
  try {
    if (!ctx) {
      ctx = new AudioContext()
      const comp = ctx.createDynamicsCompressor()
      comp.threshold.value = -14
      comp.ratio.value = 4
      comp.connect(ctx.destination)
      master = ctx.createGain()
      master.gain.value = 0.9
      master.connect(comp)
      // generated impulse response: a short, warm room
      const len = Math.floor(ctx.sampleRate * 1.4)
      const ir = ctx.createBuffer(2, len, ctx.sampleRate)
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch)
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2)
      }
      const conv = ctx.createConvolver()
      conv.buffer = ir
      hall = ctx.createGain()
      hall.gain.value = 0.22
      hall.connect(conv).connect(master)
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return { c: ctx, out: master!, verb: hall! }
  } catch {
    return null
  }
}

interface ToneOpts { type?: OscillatorType; vol?: number; attack?: number; decay?: number; delay?: number; glideTo?: number; verb?: boolean; detune?: number }

function tone(freq: number, o: ToneOpts = {}) {
  const a = audio(); if (!a) return
  const { c, out, verb } = a
  const t = c.currentTime + (o.delay ?? 0)
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = o.type ?? 'sine'
  osc.frequency.setValueAtTime(freq, t)
  if (o.detune) osc.detune.value = o.detune
  if (o.glideTo) osc.frequency.exponentialRampToValueAtTime(o.glideTo, t + (o.decay ?? 0.3))
  const vol = o.vol ?? 0.15
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + (o.attack ?? 0.008))
  g.gain.exponentialRampToValueAtTime(0.0001, t + (o.attack ?? 0.008) + (o.decay ?? 0.3))
  osc.connect(g)
  g.connect(out)
  if (o.verb !== false) g.connect(verb)
  osc.start(t)
  osc.stop(t + (o.attack ?? 0.008) + (o.decay ?? 0.3) + 0.05)
}

/** A bell-like note: fundamental plus soft inharmonic partials. */
function bell(freq: number, delay = 0, vol = 0.12, decay = 0.9) {
  tone(freq, { type: 'sine', vol, decay, delay })
  tone(freq * 2.01, { type: 'sine', vol: vol * 0.35, decay: decay * 0.6, delay })
  tone(freq * 3.02, { type: 'triangle', vol: vol * 0.12, decay: decay * 0.4, delay })
}

function noise(seconds: number, opts: { vol?: number; freq?: number; q?: number; type?: BiquadFilterType; delay?: number; sweepTo?: number; verb?: boolean }) {
  const a = audio(); if (!a) return
  const { c, out, verb } = a
  const t = c.currentTime + (opts.delay ?? 0)
  const len = Math.floor(c.sampleRate * seconds)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = opts.type ?? 'bandpass'
  f.frequency.setValueAtTime(opts.freq ?? 1200, t)
  if (opts.sweepTo) f.frequency.exponentialRampToValueAtTime(opts.sweepTo, t + seconds)
  f.Q.value = opts.q ?? 0.8
  const g = c.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(opts.vol ?? 0.2, t + seconds * 0.3)
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
  src.connect(f).connect(g)
  g.connect(out)
  if (opts.verb !== false) g.connect(verb)
  src.start(t)
}

const NOTE = (semi: number) => 440 * Math.pow(2, (semi - 9) / 12) // semitones from C4 (0 = C4)

/* ---------- The kit ---------- */

/** Soft wooden tap for selecting an option or chip. */
export function tap() {
  tone(NOTE(19), { type: 'triangle', vol: 0.07, decay: 0.06, verb: false })
  tone(NOTE(7), { type: 'sine', vol: 0.05, decay: 0.05, verb: false })
  haptic(8)
}

/** Heavier press for primary buttons (Continue, Check). */
export function press() {
  tone(NOTE(0), { type: 'sine', vol: 0.1, decay: 0.08, glideTo: NOTE(-5), verb: false })
  noise(0.04, { vol: 0.05, freq: 3000, q: 1, verb: false })
}

/** Correct answer: a bright two-note rise, like a stage bell. */
export function correct() {
  bell(NOTE(12), 0, 0.13, 0.5)
  bell(NOTE(19), 0.09, 0.14, 0.9)
  haptic([12, 40, 18])
}

/** Wrong answer: a soft, low "hmm", never harsh. */
export function wrong() {
  tone(NOTE(-5), { type: 'triangle', vol: 0.12, decay: 0.22, verb: false })
  tone(NOTE(-6), { type: 'triangle', vol: 0.1, decay: 0.3, delay: 0.12, verb: false })
  haptic([40, 50, 40])
}

/** Matched pair: a pop that climbs with each match. */
export function pairPop(step: number) {
  const scale = [0, 2, 4, 7, 9, 12, 14, 16]
  bell(NOTE(12 + scale[Math.min(step, scale.length - 1)]), 0, 0.12, 0.45)
  haptic(10)
}

/** Five right in a row: a sparkly arpeggio. */
export function combo() {
  ;[0, 4, 7, 12, 16, 19].forEach((s, i) => bell(NOTE(12 + s), i * 0.055, 0.08, 0.6))
  noise(0.6, { vol: 0.05, freq: 7000, q: 2, type: 'highpass', delay: 0.1 })
  haptic([10, 30, 10, 30, 10])
}

/** Breath coming back: a gentle inhale-like whoosh up. */
export function breathIn() {
  noise(0.55, { vol: 0.12, freq: 500, sweepTo: 2400, q: 1.2 })
  tone(NOTE(7), { type: 'sine', vol: 0.05, decay: 0.5, delay: 0.3 })
}

/** Mic tap: the sound of a speaker tapping the microphone, used when a lesson or take starts. */
export function micTap() {
  tone(110, { type: 'sine', vol: 0.25, decay: 0.12, glideTo: 60, verb: true })
  noise(0.05, { vol: 0.08, freq: 900, q: 0.7 })
  tone(110, { type: 'sine', vol: 0.18, decay: 0.12, glideTo: 60, delay: 0.22 })
  noise(0.05, { vol: 0.06, freq: 900, q: 0.7, delay: 0.22 })
}

/** Recording starts / stops. */
export function recStart() {
  tone(NOTE(7), { type: 'sine', vol: 0.12, decay: 0.12 })
  tone(NOTE(14), { type: 'sine', vol: 0.12, decay: 0.2, delay: 0.1 })
  haptic(20)
}
export function recStop() {
  tone(NOTE(14), { type: 'sine', vol: 0.12, decay: 0.12 })
  tone(NOTE(7), { type: 'sine', vol: 0.12, decay: 0.25, delay: 0.1 })
  haptic(20)
}

/** Countdown tick; the final one rings higher. */
export function tick(final = false) {
  if (final) { bell(NOTE(24), 0, 0.12, 0.6); haptic(30) }
  else tone(NOTE(12), { type: 'triangle', vol: 0.06, decay: 0.08, verb: false })
}

/** Page swoosh between exercises. */
export function swoosh() {
  noise(0.22, { vol: 0.06, freq: 900, sweepTo: 3500, q: 0.9, verb: false })
}

/** Unlock / new node lit. */
export function unlock() {
  bell(NOTE(7), 0, 0.1, 0.4)
  bell(NOTE(14), 0.08, 0.1, 0.4)
  bell(NOTE(19), 0.16, 0.12, 0.8)
}

/** Curtain Call fanfare: a brass-ish chord stab and rise. */
export function fanfare() {
  const brass = (s: number, delay: number, dur: number, vol = 0.07) => {
    tone(NOTE(s), { type: 'sawtooth', vol, decay: dur, delay, attack: 0.03 })
    tone(NOTE(s), { type: 'sawtooth', vol: vol * 0.7, decay: dur, delay, attack: 0.03, detune: 9 })
  }
  brass(0, 0, 0.18); brass(4, 0, 0.18); brass(7, 0, 0.18)
  brass(0, 0.2, 0.12); brass(4, 0.2, 0.12); brass(7, 0.2, 0.12)
  brass(5, 0.34, 0.14); brass(9, 0.34, 0.14); brass(12, 0.34, 0.14)
  brass(7, 0.5, 0.9, 0.08); brass(12, 0.5, 0.9, 0.08); brass(16, 0.5, 0.9, 0.08)
  tone(NOTE(-12), { type: 'sine', vol: 0.18, decay: 1.1, delay: 0.5 }) // timpani-ish low
  noise(1.2, { vol: 0.06, freq: 8000, q: 1.5, type: 'highpass', delay: 0.55 }) // cymbal shimmer
  haptic([20, 60, 20, 60, 60])
}

/** A burst of synthesized applause: many tiny filtered noise claps. */
export function applause(seconds = 2.4) {
  const a = audio(); if (!a) return
  const { c, out, verb } = a
  const len = Math.floor(c.sampleRate * seconds)
  const buf = c.createBuffer(2, len, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let k = 0; k < 220; k++) {
      const start = Math.floor(Math.random() * (len - 2000))
      const amp = 0.2 + Math.random() * 0.5
      for (let i = 0; i < 900; i++) d[start + i] += (Math.random() * 2 - 1) * amp * Math.exp(-i / 140)
    }
    for (let i = 0; i < len; i++) d[i] *= Math.min(1, i / (len * 0.12), (len - i) / (len * 0.4))
  }
  const src = c.createBufferSource(); src.buffer = buf
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.6
  const g = c.createGain(); g.gain.value = 0.3
  src.connect(f).connect(g); g.connect(out); g.connect(verb)
  src.start(c.currentTime + 0.3)
}

/** The crowd goes "ooh": a vowel-ish formant swell, for the streak screen. */
export function crowdOoh() {
  const a = audio(); if (!a) return
  for (let v = 0; v < 7; v++) {
    const base = 150 + Math.random() * 120
    tone(base, { type: 'sawtooth', vol: 0.018, attack: 0.25, decay: 1.1, glideTo: base * 1.12, delay: Math.random() * 0.12 })
  }
  noise(1.3, { vol: 0.05, freq: 450, q: 3, delay: 0.05 })
}

/** Streak flame / spotlight switching on: a thunk, then a warm rising hum and chime. */
export function spotlightOn() {
  tone(70, { type: 'sine', vol: 0.3, decay: 0.25, glideTo: 45, verb: true })
  noise(0.08, { vol: 0.12, freq: 600, q: 0.6 })
  tone(NOTE(0), { type: 'triangle', vol: 0.06, attack: 0.3, decay: 0.8, delay: 0.15, glideTo: NOTE(7) })
  ;[0, 7, 12, 16].forEach((s, i) => bell(NOTE(12 + s), 0.45 + i * 0.08, 0.09, 0.9))
  haptic([60, 40, 20])
}

/** Prop box opening: creak, pop and a shower of sparkles. */
export function chestOpen() {
  tone(180, { type: 'sawtooth', vol: 0.04, decay: 0.3, glideTo: 260, verb: false })
  tone(NOTE(-12), { type: 'sine', vol: 0.2, decay: 0.15, delay: 0.3 })
  ;[0, 4, 7, 11, 14, 16, 19, 23, 24].forEach((s, i) => bell(NOTE(12 + s), 0.35 + i * 0.045, 0.06, 0.7))
  noise(0.9, { vol: 0.05, freq: 9000, q: 1, type: 'highpass', delay: 0.35 })
  haptic([30, 30, 30, 30, 80])
}

/** Breathing guide cues: in (rising), hold (soft), out (falling). */
export function breathCue(phase: 0 | 1 | 2 | 3) {
  if (phase === 0) tone(NOTE(0), { type: 'sine', vol: 0.07, attack: 0.4, decay: 0.6, glideTo: NOTE(7) })
  if (phase === 2) tone(NOTE(7), { type: 'sine', vol: 0.07, attack: 0.4, decay: 0.6, glideTo: NOTE(0) })
  if (phase === 1 || phase === 3) tone(NOTE(4), { type: 'sine', vol: 0.03, decay: 0.3 })
}

/** Sad trombone-lite for leaving a lesson or running out of Breath. */
export function deflate() {
  tone(NOTE(4), { type: 'triangle', vol: 0.08, decay: 0.25 })
  tone(NOTE(3), { type: 'triangle', vol: 0.08, decay: 0.25, delay: 0.22 })
  tone(NOTE(2), { type: 'triangle', vol: 0.08, decay: 0.6, delay: 0.44, glideTo: NOTE(-1) })
}

/** Kept for older calls. */
export const chime = unlock

/* ---------- Chess wing ---------- */

/** A piece set down on a wooden board. */
export function pieceMove() {
  noise(0.05, { vol: 0.22, freq: 900, q: 1.4, verb: false })
  tone(NOTE(-12), { type: 'sine', vol: 0.12, decay: 0.07, verb: false })
  haptic(10)
}

/** A capture: two pieces knock together. */
export function pieceCapture() {
  noise(0.05, { vol: 0.25, freq: 1400, q: 1.2, verb: false })
  noise(0.06, { vol: 0.2, freq: 700, q: 1.2, delay: 0.06, verb: false })
  tone(NOTE(-10), { type: 'triangle', vol: 0.1, decay: 0.08, delay: 0.05, verb: false })
  haptic([10, 30, 14])
}

/** Check: a short warning ping. */
export function check() {
  bell(NOTE(16), 0, 0.08, 0.35)
}

/** Structure Spotter tick-tock. */
export function clockTick() {
  tone(NOTE(24), { type: 'square', vol: 0.025, decay: 0.03, verb: false })
}

/* ---------- Reading Room ---------- */

/** A paper page turning. */
export function pageTurn() {
  noise(0.28, { vol: 0.07, freq: 2400, sweepTo: 900, q: 0.6, verb: false })
  noise(0.12, { vol: 0.04, freq: 5200, q: 1.2, delay: 0.08, verb: false })
  haptic(6)
}

/** A highlighter stroke: a quick soft squeak and a tiny chime. */
export function highlight() {
  noise(0.16, { vol: 0.05, freq: 3800, sweepTo: 5200, q: 2, verb: false })
  tone(NOTE(24), { type: 'sine', vol: 0.05, decay: 0.2, delay: 0.06 })
  haptic(10)
}

/** A chapter closes: a warm three-note bell. */
export function chapterBell() {
  bell(NOTE(0), 0, 0.12, 0.9)
  bell(NOTE(7), 0.12, 0.12, 0.9)
  bell(NOTE(16), 0.24, 0.13, 1.4)
}
