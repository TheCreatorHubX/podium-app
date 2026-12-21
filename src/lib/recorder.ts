import { useCallback, useEffect, useRef, useState } from 'react'
import { detectPitch, type Frame } from './analyze'
import { isAndroid } from './device'
import { recStart, recStop } from './sound'

// Minimal typing for the Web Speech API (Chrome, Edge, Safari).
interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  abort: () => void
  onstart: (() => void) | null
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as Record<string, unknown>
  return (w.SpeechRecognition || w.webkitSpeechRecognition || null) as (new () => SpeechRecognitionLike) | null
}

// Some browsers offer speech recognition but have no service behind it. We only find out by trying.
let speechBroken = false
export const transcriptionSupported = () => !speechBroken && !!getRecognitionCtor()

/** Android gives the microphone to either the recorder or the speech service, never both at once: the loser hears silence. */
export const micIsExclusive = isAndroid

/** On Android, what a take should catch. Everywhere else a take always catches both. */
export type Catch = 'words' | 'voice'

const CAMERA = { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } }
const wait = (ms: number) => new Promise<void>((res) => setTimeout(res, ms))

async function micPermission(): Promise<string> {
  try { return (await navigator.permissions.query({ name: 'microphone' as PermissionName })).state } catch { return 'unknown' }
}

class SpeechError extends Error {}

/**
 * Text of one Android listening session. Android reports growing guesses ("good", "good evening", "good evening all")
 * as separate finished results, so a result that repeats the one before it replaces it.
 */
export function sessionText(results: ArrayLike<{ 0: { transcript: string } }>): string {
  const plain = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, '').replace(/\s+/g, ' ').trim()
  const parts: string[] = []
  for (let i = 0; i < results.length; i++) {
    const text = results[i][0].transcript.trim()
    if (!text) continue
    const last = parts[parts.length - 1]
    if (last !== undefined && (plain(text) + ' ').startsWith(plain(last) + ' ')) parts[parts.length - 1] = text
    else parts.push(text)
  }
  return parts.join(' ')
}

/** Start the Android speech service and keep it going through pauses. Resolves once it is listening. */
function listenOnAndroid(
  Ctor: new () => SpeechRecognitionLike,
  r: { recog?: SpeechRecognitionLike; finalText: string; interim: string; stopping: boolean },
  lang: string,
  onText: (t: string) => void,
  onEnded: () => void,
  giveUp: () => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    let listening = false
    let fatal = false
    const recog = new Ctor()
    r.recog = recog
    recog.continuous = true
    recog.interimResults = true
    recog.lang = lang
    const fail = (message: string) => {
      fatal = true
      if (!listening) reject(new SpeechError(message))
      else if (!r.stopping) giveUp() // keep whatever was heard so far
    }
    const noService = () => {
      speechBroken = true
      fail('This browser can’t turn speech into text, so Podium will record your voice instead. Tap to try again, or open Podium in Chrome.')
    }
    const slow = setTimeout(() => { if (!listening && !fatal) { recog.abort(); noService() } }, 6000)
    recog.onstart = () => { clearTimeout(slow); listening = true; resolve() }
    recog.onresult = (e) => {
      r.interim = sessionText(e.results)
      onText((r.finalText + ' ' + r.interim).trim())
    }
    recog.onerror = (e) => {
      if (fatal || e.error === 'no-speech' || e.error === 'aborted') return
      clearTimeout(slow)
      if (e.error === 'language-not-supported' && recog.lang !== 'en-US') { recog.lang = 'en-US'; return } // onend restarts it
      if (e.error === 'network') fail('Turning speech into text needs the internet on Android. Check your connection and try again.')
      else if (e.error === 'audio-capture') fail('Another app is using your microphone. Close it and try again.')
      else noService()
    }
    recog.onend = () => {
      r.finalText = (r.finalText + ' ' + r.interim).trim()
      r.interim = ''
      if (r.stopping || fatal) { onEnded(); return }
      // Android stops listening after every pause; pick up again
      setTimeout(() => { if (!r.stopping && !fatal) try { recog.start() } catch { /* already started */ } }, 120)
    }
    try { recog.start() } catch { clearTimeout(slow); noService() }
  })
}

export interface Take {
  blob: Blob | null
  url: string | null
  mimeType: string
  seconds: number
  transcript: string
  frames: Frame[]
  video: boolean
  /** What the microphone went to: a recording, a transcript, or both. */
  caught: 'both' | Catch
}

export type RecState = 'idle' | 'requesting' | 'recording' | 'done' | 'error'

export function useRecorder(opts: { video: boolean; maxSeconds?: number; lang?: string; want?: Catch }) {
  const [state, setState] = useState<RecState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [liveText, setLiveText] = useState('')
  const [level, setLevel] = useState(0)
  const [take, setTake] = useState<Take | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)

  const refs = useRef<{
    stream?: MediaStream
    rec?: MediaRecorder
    chunks: Blob[]
    recog?: SpeechRecognitionLike
    finalText: string
    interim: string
    ctx?: AudioContext
    frames: Frame[]
    startedAt: number
    timer?: number
    sampler?: number
    busy: boolean
    stopping: boolean
    gone: boolean
    onStop?: () => void
  }>({ chunks: [], finalText: '', interim: '', frames: [], startedAt: 0, busy: false, stopping: false, gone: false })

  const cleanup = useCallback(() => {
    const r = refs.current
    if (r.timer) clearInterval(r.timer)
    if (r.sampler) clearInterval(r.sampler)
    r.stream?.getTracks().forEach((t) => t.stop())
    r.ctx?.close().catch(() => {})
    r.ctx = undefined
    r.busy = false
    setStream(null)
  }, [])

  useEffect(() => {
    const r = refs.current
    r.gone = false
    return () => {
      r.gone = true
      r.stopping = true
      r.recog?.abort()
      cleanup()
    }
  }, [cleanup])

  const stop = useCallback(() => {
    const r = refs.current
    if (r.stopping || !r.onStop) return
    r.stopping = true
    recStop()
    r.onStop()
  }, [])

  const start = useCallback(async () => {
    const r = refs.current
    if (r.busy) return
    r.busy = true
    setError(null)
    setTake(null)
    setLiveText('')
    setElapsed(0)
    setLevel(0)
    setState('requesting')
    r.chunks = []; r.finalText = ''; r.interim = ''; r.frames = []; r.stopping = false
    r.rec = undefined; r.recog = undefined; r.onStop = undefined; r.stream = undefined

    const Ctor = transcriptionSupported() ? getRecognitionCtor() : null
    const caught: Take['caught'] = !micIsExclusive ? 'both' : opts.want === 'voice' || !Ctor ? 'voice' : 'words'

    const begin = () => {
      r.startedAt = performance.now()
      setState('recording')
      r.timer = window.setInterval(() => {
        const secs = (performance.now() - r.startedAt) / 1000
        setElapsed(secs)
        if (opts.maxSeconds && secs >= opts.maxSeconds) stop()
      }, 200)
    }
    const deliver = (seconds: number, mimeType: string) => {
      if (r.gone) return
      const blob = r.chunks.length ? new Blob(r.chunks, { type: mimeType }) : null
      const transcript = (r.finalText + ' ' + r.interim).replace(/\s+/g, ' ').trim()
      setTake({ blob, url: blob ? URL.createObjectURL(blob) : null, mimeType, seconds, transcript, frames: r.frames, video: opts.video, caught })
      setState('done')
      cleanup()
    }
    const secondsSoFar = () => Math.round((performance.now() - r.startedAt) / 100) / 10
    const pickMime = (types: string[]) => types.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) ?? ''

    try {
      if (caught === 'words' && Ctor) {
        // Ask for the microphone the normal way the first time, then let go of it so the phone's speech service can have it.
        const granted = await micPermission() === 'granted'
        if (!granted || opts.video) {
          const s = await navigator.mediaDevices.getUserMedia({ audio: !granted, video: opts.video ? CAMERA : false })
          if (r.gone) { s.getTracks().forEach((t) => t.stop()); return }
          s.getAudioTracks().forEach((t) => { t.stop(); s.removeTrack(t) })
          r.stream = s
          if (opts.video) setStream(s)
          if (!granted) await wait(300)
        }
        const mimeType = pickMime(['video/webm;codecs=vp9', 'video/webm', 'video/mp4'])
        const rec = opts.video && r.stream ? new MediaRecorder(r.stream, mimeType ? { mimeType } : undefined) : null
        if (rec) { r.rec = rec; rec.ondataavailable = (e) => { if (e.data.size) r.chunks.push(e.data) } }

        let ended: () => void = () => {}
        await listenOnAndroid(Ctor, r, opts.lang ?? 'en-NG', setLiveText, () => ended(), () => stop())
        if (r.gone) return

        r.onStop = () => {
          const seconds = secondsSoFar()
          if (r.timer) clearInterval(r.timer)
          // The last words often arrive after stop, just before the service ends
          const words = new Promise<void>((res) => { ended = res; setTimeout(res, 2000); r.recog?.stop() })
          const film = new Promise<void>((res) => { if (rec && rec.state !== 'inactive') { rec.onstop = () => res(); rec.stop() } else res() })
          void Promise.all([words, film]).then(() => { r.recog?.abort(); deliver(seconds, rec?.mimeType || mimeType) })
        }
        rec?.start(250)
        begin()
        return
      }

      const s = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: opts.video ? CAMERA : false,
      })
      if (r.gone) { s.getTracks().forEach((t) => t.stop()); return }
      r.stream = s
      setStream(s)
      const mimeType = pickMime(opts.video ? ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4', 'audio/webm', 'audio/mp4'] : ['audio/webm', 'audio/mp4'])
      const rec = new MediaRecorder(s, mimeType ? { mimeType } : undefined)
      r.rec = rec
      rec.ondataavailable = (e) => { if (e.data.size) r.chunks.push(e.data) }
      rec.onstop = () => {
        const seconds = secondsSoFar()
        // Give speech recognition a moment to deliver its last result
        setTimeout(() => deliver(seconds, rec.mimeType || mimeType), 700)
      }
      r.onStop = () => {
        r.recog?.stop()
        if (rec.state !== 'inactive') rec.stop()
      }

      // Audio analysis: loudness and pitch every 50 ms
      const ctx = new AudioContext()
      r.ctx = ctx
      const src = ctx.createMediaStreamSource(s)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      src.connect(analyser)
      const buf = new Float32Array(analyser.fftSize)
      r.sampler = window.setInterval(() => {
        analyser.getFloatTimeDomainData(buf)
        let sum = 0
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
        const rms = Math.sqrt(sum / buf.length)
        const db = 20 * Math.log10(rms + 1e-8)
        const t = (performance.now() - r.startedAt) / 1000
        r.frames.push({ t, db, pitch: detectPitch(buf, ctx.sampleRate) })
        setLevel(Math.max(0, Math.min(1, (db + 60) / 50)))
      }, 50)

      // Live transcription alongside the recording (iPhone and computers)
      if (caught === 'both' && Ctor) {
        const recog = new Ctor()
        recog.continuous = true
        recog.interimResults = true
        recog.lang = opts.lang ?? 'en-NG'
        recog.onresult = (e) => {
          let interim = ''
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i]
            if (res.isFinal) r.finalText += ' ' + res[0].transcript
            else interim += res[0].transcript
          }
          r.interim = interim
          setLiveText((r.finalText + ' ' + interim).trim())
        }
        recog.onerror = () => {}
        recog.onend = () => {
          // Chrome ends recognition after silences; restart while still recording
          if (!r.stopping && r.rec?.state === 'recording') {
            r.finalText += ' ' + r.interim
            r.interim = ''
            try { recog.start() } catch { /* already started */ }
          }
        }
        try { recog.start() } catch { /* ignore */ }
        r.recog = recog
      }

      rec.start(250)
      recStart()
      begin()
    } catch (e) {
      if (r.gone) return
      r.stopping = true
      r.recog?.abort()
      cleanup()
      const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e)
      setError(e instanceof SpeechError ? e.message
        : /denied|permission|NotAllowed/i.test(msg)
          ? 'Podium needs your microphone' + (opts.video ? ' and camera' : '') + '. Allow access in your browser and try again.'
          : 'Recording could not start: ' + msg)
      setState('error')
    }
  }, [opts.video, opts.maxSeconds, opts.lang, opts.want, cleanup, stop])

  const reset = useCallback(() => { setTake(null); setState('idle'); setElapsed(0); setLiveText('') }, [])

  return { state, error, elapsed, liveText, level, take, stream, start, stop, reset }
}

export function fmtTime(secs: number) {
  const s = Math.max(0, Math.floor(secs))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
