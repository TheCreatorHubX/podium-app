import { useCallback, useEffect, useRef, useState } from 'react'
import { detectPitch, type Frame } from './analyze'
import { recStart, recStop } from './sound'

// Minimal typing for the Web Speech API (Chrome, Edge, Safari).
interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as Record<string, unknown>
  return (w.SpeechRecognition || w.webkitSpeechRecognition || null) as (new () => SpeechRecognitionLike) | null
}

export const transcriptionSupported = () => !!getRecognitionCtor()

export interface Take {
  blob: Blob | null
  url: string | null
  mimeType: string
  seconds: number
  transcript: string
  frames: Frame[]
  video: boolean
}

export type RecState = 'idle' | 'requesting' | 'recording' | 'done' | 'error'

export function useRecorder(opts: { video: boolean; maxSeconds?: number; lang?: string }) {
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
    stopping: boolean
  }>({ chunks: [], finalText: '', interim: '', frames: [], startedAt: 0, stopping: false })

  const cleanup = useCallback(() => {
    const r = refs.current
    if (r.timer) clearInterval(r.timer)
    if (r.sampler) clearInterval(r.sampler)
    r.stream?.getTracks().forEach((t) => t.stop())
    r.ctx?.close().catch(() => {})
    r.ctx = undefined
    setStream(null)
  }, [])

  useEffect(() => () => {
    refs.current.recog?.abort()
    cleanup()
  }, [cleanup])

  const stop = useCallback(() => {
    const r = refs.current
    if (r.stopping || !r.rec) return
    r.stopping = true
    recStop()
    r.recog?.stop()
    if (r.rec.state !== 'inactive') r.rec.stop()
  }, [])

  const start = useCallback(async () => {
    setError(null)
    setTake(null)
    setLiveText('')
    setElapsed(0)
    setState('requesting')
    const r = refs.current
    r.chunks = []; r.finalText = ''; r.interim = ''; r.frames = []; r.stopping = false
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: opts.video ? { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } } : false,
      })
      r.stream = s
      setStream(s)
      const mimeType = ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4', 'audio/webm', 'audio/mp4'].find((m) => {
        if (!opts.video && m.startsWith('video')) return false
        return typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)
      }) ?? ''
      const rec = new MediaRecorder(s, mimeType ? { mimeType } : undefined)
      r.rec = rec
      rec.ondataavailable = (e) => { if (e.data.size) r.chunks.push(e.data) }
      rec.onstop = () => {
        const seconds = Math.round((performance.now() - r.startedAt) / 100) / 10
        const blob = r.chunks.length ? new Blob(r.chunks, { type: rec.mimeType || mimeType }) : null
        // Give speech recognition a moment to deliver its last result
        setTimeout(() => {
          const transcript = (r.finalText + ' ' + r.interim).replace(/\s+/g, ' ').trim()
          setTake({ blob, url: blob ? URL.createObjectURL(blob) : null, mimeType: rec.mimeType || mimeType, seconds, transcript, frames: r.frames, video: opts.video })
          setState('done')
          cleanup()
        }, 700)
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

      // Live transcription
      const Ctor = getRecognitionCtor()
      if (Ctor) {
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

      r.startedAt = performance.now()
      rec.start(250)
      recStart()
      setState('recording')
      r.timer = window.setInterval(() => {
        const secs = (performance.now() - r.startedAt) / 1000
        setElapsed(secs)
        if (opts.maxSeconds && secs >= opts.maxSeconds) stop()
      }, 200)
    } catch (e) {
      cleanup()
      const msg = e instanceof Error ? e.message : String(e)
      setError(/denied|permission|NotAllowed/i.test(msg)
        ? 'Podium needs your microphone' + (opts.video ? ' and camera' : '') + '. Allow access in your browser and try again.'
        : 'Recording could not start: ' + msg)
      setState('error')
    }
  }, [opts.video, opts.maxSeconds, opts.lang, cleanup, stop])

  const reset = useCallback(() => { setTake(null); setState('idle'); setElapsed(0); setLiveText('') }, [])

  return { state, error, elapsed, liveText, level, take, stream, start, stop, reset }
}

export function fmtTime(secs: number) {
  const s = Math.max(0, Math.floor(secs))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
