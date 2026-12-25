// The heavy sound work, away from the page: cleaning the noise, then cutting, speeding up and levelling the voice.
import init, { df_create, df_get_frame_length, df_process_frame } from './denoise/df'
import type { Piece } from './cut'
import { SPEED } from './cut'
import type { Hit } from './sound'

const RATE = 48000
const post = self.postMessage.bind(self) as (m: unknown, transfer?: Transferable[]) => void

/** DeepFilterNet 3: takes hum, hiss and room noise out of speech. */
async function clean(sound: Float32Array, wasm: string, model: string) {
  await init(wasm)
  const res = await fetch(model)
  if (!res.ok) throw new Error('The sound cleaner did not load.')
  const net = df_create(new Uint8Array(await res.arrayBuffer()), 100)
  const size = df_get_frame_length(net)
  const late = size * 3 // the cleaner answers this much later than it hears
  const out = new Float32Array(sound.length)
  const chunk = new Float32Array(size)
  for (let i = 0; i < sound.length + late; i += size) {
    chunk.fill(0)
    chunk.set(sound.subarray(Math.min(i, sound.length), Math.min(i + size, sound.length)))
    const done = df_process_frame(net, chunk)
    const to = i - late
    if (to >= 0) out.set(done.subarray(0, Math.max(0, Math.min(size, out.length - to))), to)
    if ((i / size) % 100 === 0) post({ part: Math.min(1, i / sound.length) })
  }
  return out
}

/** The kept pieces in a row, with tiny fades so no cut clicks. */
function join(sound: Float32Array, pieces: Piece[]) {
  const spans = pieces.map((p) => [Math.round(p.from * RATE), Math.min(sound.length, Math.round(p.to * RATE))])
  const out = new Float32Array(spans.reduce((n, [a, b]) => n + b - a, 0))
  const fade = Math.round(RATE * 0.008)
  let at = 0
  for (const [a, b] of spans) {
    for (let i = a; i < b; i++) out[at++] = sound[i] * Math.min(1, (i - a) / fade, (b - 1 - i) / fade)
  }
  return out
}

/** Faster without raising the pitch: overlapping slices, each nudged to line up with the one before. */
function hurry(x: Float32Array, speed: number) {
  const size = 1440, hop = size / 2, reach = 400, skip = 4
  const out = new Float32Array(Math.floor(x.length / speed))
  const bell = Float32Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / size))
  let from = 0
  for (let at = 0; at + size < out.length + hop; at += hop) {
    if (at) {
      const want = Math.round(at * speed), next = from + hop // carrying straight on would sound perfect
      let best = -Infinity, pick = want
      for (let c = Math.max(0, want - reach); c <= want + reach; c += skip) {
        let dot = 0, power = 1e-9
        for (let i = 0; i < hop; i += skip) { const v = x[c + i] ?? 0; dot += v * (x[next + i] ?? 0); power += v * v }
        const score = dot / Math.sqrt(power)
        if (score > best) { best = score; pick = c }
      }
      from = pick
    }
    for (let i = 0; i < size && at + i < out.length; i++) out[at + i] += (x[from + i] ?? 0) * (at === 0 && i < hop ? 1 : bell[i])
  }
  return out
}

type Filter = [b0: number, b1: number, b2: number, a1: number, a2: number]
function filter(x: Float32Array, [b0, b1, b2, a1, a2]: Filter) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  return x.map((v) => { const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; return y })
}
const RUMBLE_CUT: Filter = [0.992622, -1.985245, 0.992622, -1.985191, 0.985299] // everything under about 80 Hz
// How loud people hear it (ITU-R BS.1770 at 48 kHz)
const EAR: Filter[] = [[1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585], [1, -2, 1, -1.99004745483398, 0.99007225036621]]

/** Evens out the voice, brings it to the level social apps use (-14 LUFS) and stops any peak from crackling. */
function level(voice: Float32Array) {
  let x = filter(voice, RUMBLE_CUT)
  let heard = 0
  const rise = Math.exp(-1 / (RATE * 0.005)), fall = Math.exp(-1 / (RATE * 0.12))
  const loud = EAR.reduce(filter, x)
  const blocks = []
  for (let i = 0; i + 19200 <= loud.length; i += 4800) { let s = 0; for (let j = i; j < i + 19200; j++) s += loud[j] * loud[j]; blocks.push(s / 19200) }
  const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length)
  const spoken = blocks.filter((b) => b > 1e-7)
  const now = mean(spoken.filter((b) => b > mean(spoken) / 10))
  if (!(now > 0)) return x
  const gain = Math.sqrt(10 ** ((-14 + 0.691) / 10) / now)
  const knee = 0.22
  x = x.map((v) => {
    const g = Math.abs(v * gain)
    heard = g > heard ? rise * heard + (1 - rise) * g : fall * heard + (1 - fall) * g
    return v * gain * (heard > knee ? (knee / heard) ** 0.4 : 1) * 1.12
  })
  return x
}

function limit(x: Float32Array) {
  const top = 0.87, ahead = 240
  let hold = 1
  const need = new Float32Array(x.length)
  for (let i = x.length - 1; i >= 0; i--) { hold = Math.min(1, hold + 1 / ahead, top / Math.max(top, Math.abs(x[i]))); need[i] = hold }
  hold = 1
  return x.map((v, i) => { hold = Math.min(need[i], hold + 1 / 9600); return Math.max(-top, Math.min(top, v * hold)) })
}

/** Small sounds made from scratch, kept well under the voice. */
function addHit(out: Float32Array, { at, kind }: Hit, volume: number) {
  const len = { whoosh: 0.55, hit: 0.5, tick: 0.06, rise: 0.8, chime: 1.4 }[kind]
  const lead = { whoosh: 0.3, hit: 0, tick: 0, rise: 0.8, chime: 0 }[kind] // so its peak lands on the moment
  const start = Math.round((at - lead) * RATE)
  let low = 0, band = 0, turn = 0, seed = Math.abs(start) + 1
  for (let i = 0; i < len * RATE; i++) {
    const p = i / (len * RATE), t = i / RATE
    let v: number
    if (kind === 'whoosh' || kind === 'rise') {
      seed = (seed * 16807) % 2147483647
      const pitch = kind === 'rise' ? 400 + 3200 * p * p : 500 + 2200 * Math.sin(Math.PI * p)
      const f = 2 * Math.sin(Math.PI * pitch / RATE)
      low += f * band
      band += f * (seed / 1073741824 - 1 - low - 0.5 * band)
      v = band * (kind === 'rise' ? 0.05 * p * p * Math.min(1, (1 - p) * 30) : 0.09 * Math.sin(Math.PI * p) ** 2)
    } else if (kind === 'hit') {
      turn += (48 + 70 * Math.exp(-t * 28)) / RATE
      v = 0.2 * Math.sin(2 * Math.PI * turn) * Math.exp(-t * 9) * Math.min(1, t * 400)
    } else if (kind === 'tick') v = 0.06 * Math.sin(2 * Math.PI * 1700 * t) * Math.exp(-t * 90)
    else v = 0.028 * [1, 2.01, 3.02].reduce((s, k, n) => s + Math.sin(2 * Math.PI * 880 * k * t) * Math.exp(-t * (3 + n * 2)) / (n + 1), 0) * Math.min(1, t * 300)
    if (start + i >= 0 && start + i < out.length) out[start + i] += v * volume
  }
}

interface Ask { sound: Float32Array; wasm?: string; model?: string; pieces?: Piece[]; hits?: Hit[]; volume?: number }
self.onmessage = async ({ data: m }: MessageEvent<Ask>) => {
  try {
    let done: Float32Array
    if (m.pieces) {
      done = level(hurry(join(m.sound, m.pieces), SPEED))
      for (const h of m.hits ?? []) addHit(done, h, m.volume ?? 1)
      done = limit(done)
    } else done = await clean(m.sound, m.wasm!, m.model!)
    post({ done }, [done.buffer])
  } catch (e) { post({ error: String((e as Error)?.message ?? e) }) }
}
