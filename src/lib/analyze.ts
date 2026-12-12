// Text and audio analysis for spoken takes. Everything runs in the browser.

export const FILLERS = ['um', 'umm', 'uh', 'uhh', 'uhm', 'er', 'erm', 'ermm', 'ah', 'hmm', 'like', 'you know', 'basically', 'literally', 'i mean', 'so yeah', 'you see']
export const HEDGES = ['kind of', 'sort of', 'i think', 'i guess', 'maybe', 'perhaps', 'probably', 'a little bit', 'i feel like', 'just', 'somewhat', 'i believe']

export type TokenKind = 'word' | 'filler' | 'hedge'
export interface Token { text: string; kind: TokenKind }

const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '')

/** Split a transcript into tokens, marking fillers and hedges (multi-word phrases included). */
export function tokenize(transcript: string): Token[] {
  const words = transcript.split(/\s+/).filter(Boolean)
  const out: Token[] = []
  let i = 0
  const phrases = [...FILLERS.map((p) => ({ p, kind: 'filler' as const })), ...HEDGES.map((p) => ({ p, kind: 'hedge' as const }))]
    .sort((a, b) => b.p.split(' ').length - a.p.split(' ').length)
  while (i < words.length) {
    let matched = false
    for (const { p, kind } of phrases) {
      const parts = p.split(' ')
      const slice = words.slice(i, i + parts.length).map(norm)
      if (slice.length === parts.length && slice.every((w, k) => w === parts[k])) {
        // "like" is only a filler when it is not doing grammatical work: count it when set off by a comma or repeated
        if (p === 'like' && !/,$/.test(words[i]) && !/,$/.test(words[i - 1] ?? '') && norm(words[i + 1] ?? '') !== 'like') break
        out.push({ text: words.slice(i, i + parts.length).join(' '), kind })
        i += parts.length
        matched = true
        break
      }
    }
    if (!matched) { out.push({ text: words[i], kind: 'word' }); i += 1 }
  }
  return out
}

export interface TextMetrics {
  words: number
  wpm: number
  fillers: number
  hedges: number
  fillersPerMin: number
  repeats: number
}

export function textMetrics(transcript: string, seconds: number): TextMetrics {
  const tokens = tokenize(transcript)
  const words = transcript.split(/\s+/).filter(Boolean)
  const mins = Math.max(seconds / 60, 1 / 60)
  let repeats = 0
  for (let i = 1; i < words.length; i++) if (norm(words[i]) && norm(words[i]) === norm(words[i - 1])) repeats++
  const fillers = tokens.filter((t) => t.kind === 'filler').length
  return {
    words: words.length,
    wpm: Math.round(words.length / mins),
    fillers,
    hedges: tokens.filter((t) => t.kind === 'hedge').length,
    fillersPerMin: Math.round((fillers / mins) * 10) / 10,
    repeats,
  }
}

export interface AudioMetrics {
  pauses: number // silences of 0.6s or more after speech began
  longestPause: number
  pitchVariety: number // semitone standard deviation of voiced frames
  volumeVariety: number // dB standard deviation of voiced frames
  voicedRatio: number
  available: boolean
}

export const emptyAudioMetrics: AudioMetrics = { pauses: 0, longestPause: 0, pitchVariety: 0, volumeVariety: 0, voicedRatio: 0, available: false }

function std(xs: number[]) {
  if (xs.length < 2) return 0
  const m = xs.reduce((a, b) => a + b, 0) / xs.length
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length)
}

/** Autocorrelation pitch estimate (Hz) for one frame, or null if unvoiced. */
export function detectPitch(buf: Float32Array, sampleRate: number): number | null {
  const n = buf.length
  let rms = 0
  for (let i = 0; i < n; i++) rms += buf[i] * buf[i]
  rms = Math.sqrt(rms / n)
  if (rms < 0.01) return null
  const minLag = Math.floor(sampleRate / 400)
  const maxLag = Math.floor(sampleRate / 70)
  let bestLag = -1
  let best = 0
  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0
    for (let i = 0; i < n - lag; i++) sum += buf[i] * buf[i + lag]
    if (sum > best) { best = sum; bestLag = lag }
  }
  let energy = 0
  for (let i = 0; i < n; i++) energy += buf[i] * buf[i]
  if (bestLag < 0 || best / energy < 0.3) return null
  return sampleRate / bestLag
}

export interface Frame { t: number; db: number; pitch: number | null }

export function audioMetrics(frames: Frame[]): AudioMetrics {
  if (frames.length < 10) return emptyAudioMetrics
  const dbs = frames.map((f) => f.db).sort((a, b) => a - b)
  const floor = dbs[Math.floor(dbs.length * 0.15)]
  const peak = dbs[Math.floor(dbs.length * 0.95)]
  const threshold = floor + Math.max(6, (peak - floor) * 0.3)
  const voiced = frames.filter((f) => f.db > threshold)
  const start = frames.find((f) => f.db > threshold)?.t ?? 0
  let pauses = 0
  let longest = 0
  let silentSince: number | null = null
  for (const f of frames) {
    if (f.t < start) continue
    if (f.db <= threshold) { if (silentSince === null) silentSince = f.t }
    else if (silentSince !== null) {
      const len = f.t - silentSince
      if (len >= 0.6) { pauses++; longest = Math.max(longest, len) }
      silentSince = null
    }
  }
  const pitches = voiced.map((f) => f.pitch).filter((p): p is number => p !== null)
  const semis = pitches.map((p) => 12 * Math.log2(p / 100))
  return {
    pauses,
    longestPause: Math.round(longest * 10) / 10,
    pitchVariety: Math.round(std(semis) * 10) / 10,
    volumeVariety: Math.round(std(voiced.map((f) => f.db)) * 10) / 10,
    voicedRatio: voiced.length / frames.length,
    available: true,
  }
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))

/** Clarity: fillers, hedges and repeated words. */
export function clarityScore(t: TextMetrics) {
  return clamp(100 - t.fillersPerMin * 9 - t.hedges * 4 - t.repeats * 3)
}

/** Delivery: the Four Ps that audio can measure (pace, pitch, pause, volume). */
export function deliveryScore(t: TextMetrics, a: AudioMetrics) {
  let pace = 100
  if (t.wpm > 165) pace -= (t.wpm - 165) * 1.5
  if (t.wpm < 120) pace -= (120 - t.wpm) * 1.2
  if (!a.available) return clamp(pace)
  const pitch = clamp(a.pitchVariety >= 3 ? 100 : 40 + a.pitchVariety * 20)
  const pause = clamp(a.pauses === 0 ? 55 : a.longestPause > 4 ? 70 : 100)
  const volume = clamp(a.volumeVariety >= 5 ? 100 : 50 + a.volumeVariety * 10)
  return clamp(pace * 0.4 + pitch * 0.25 + pause * 0.2 + volume * 0.15)
}

export function paceLabel(wpm: number) {
  if (wpm === 0) return 'No words heard'
  if (wpm < 100) return 'Slow: it may feel laboured'
  if (wpm < 120) return 'Unhurried'
  if (wpm <= 165) return 'Right in the sweet spot'
  if (wpm <= 185) return 'A little fast'
  return 'Too fast for the room'
}

/** Does a spoken attempt contain the target line? Returns share of target words heard. */
export function lineMatch(target: string, heard: string) {
  const t = target.split(/\s+/).map(norm).filter(Boolean)
  const h = new Set(heard.split(/\s+/).map(norm).filter(Boolean))
  if (!t.length) return 0
  return t.filter((w) => h.has(w)).length / t.length
}

/** Word-level hedges for writing exercises. */
export function findHedges(text: string) {
  return tokenize(text).filter((t) => t.kind === 'hedge').map((t) => t.text.toLowerCase().replace(/[^a-z' ]/g, ''))
}

/** Seconds between the first and last voiced frame, so silence before and after doesn't count. */
export function voicedSpan(frames: Frame[]): number {
  if (frames.length < 5) return 0
  const dbs = frames.map((f) => f.db).sort((a, b) => a - b)
  const floor = dbs[Math.floor(dbs.length * 0.15)]
  const peak = dbs[Math.floor(dbs.length * 0.95)]
  const threshold = floor + Math.max(6, (peak - floor) * 0.3)
  const voiced = frames.filter((f) => f.db > threshold)
  if (voiced.length < 2) return 0
  return voiced[voiced.length - 1].t - voiced[0].t
}
