import { useEffect, useMemo, useRef, useState } from 'react'
import type { Exercise } from '../content/types'
import { Character } from './Characters'
import { useRecorder, transcriptionSupported, fmtTime } from '../lib/recorder'
import { findHedges, lineMatch, textMetrics, tokenize, voicedSpan } from '../lib/analyze'
import { MicIcon, StopIcon } from './Icons'
import * as sfx from '../lib/sound'

export interface ExResult {
  correct: boolean | null // null = practice, not graded
  title?: string
  detail?: string
  speakSeconds?: number
}

interface Props<T extends Exercise['type']> {
  ex: Extract<Exercise, { type: T }>
  onResult: (r: ExResult) => void
  locked: boolean // feedback is showing
}

function shuffle<T>(xs: T[], seed = Math.random()): T[] {
  const a = [...xs]
  let s = seed * 9301 + 49297
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const wordsOf = (t: string) => t.trim().split(/\s+/).filter(Boolean).length

function Prompt({ text, character }: { text: string; character?: Parameters<typeof Character>[0]['id'] }) {
  if (!character) return <h2 className="display" style={{ fontSize: 24 }}>{text}</h2>
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
      <Character id={character} size={96} />
      <div className="bubble"><strong>{text}</strong></div>
    </div>
  )
}

/* ---------- Learn ---------- */
export function LearnEx({ ex }: Props<'learn'>) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}><Character id={ex.character} size={150} className="bounce" /></div>
      <p className="eyebrow" style={{ margin: 0 }}>New idea</p>
      <h2 className="display" style={{ fontSize: 30 }}>{ex.title}</h2>
      <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, whiteSpace: 'pre-line', color: 'var(--text-2)' }}>{ex.body}</p>
      {ex.example && <div className="card" style={{ whiteSpace: 'pre-line', lineHeight: 1.6, borderColor: 'rgba(251,176,0,.35)' }}>{ex.example}</div>}
    </div>
  )
}

/* ---------- Choice ---------- */
export function ChoiceEx({ ex, onResult, locked, setCheck }: Props<'choice'> & { setCheck: (fn: (() => void) | null) => void }) {
  const [sel, setSel] = useState<number | null>(null)
  useEffect(() => {
    setCheck(sel === null ? null : () => onResult({ correct: sel === ex.answer, detail: ex.explain, title: sel === ex.answer ? undefined : `Answer: ${ex.options[ex.answer]}` }))
  }, [sel, ex, onResult, setCheck])
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Prompt text={ex.prompt} character={ex.character} />
      {ex.options.map((o, i) => {
        const cls = locked ? (i === ex.answer ? 'right' : i === sel ? 'wrong' : '') : sel === i ? 'selected' : ''
        return <button key={i} className={`option ${cls}`} disabled={locked && i !== ex.answer && i !== sel} onClick={() => !locked && setSel(i)}>{o}</button>
      })}
    </div>
  )
}

/* ---------- Match pairs ---------- */
export function MatchEx({ ex, onResult }: Props<'match'>) {
  const right = useMemo(() => shuffle(ex.pairs.map((p) => p[1])), [ex])
  const [left, setLeft] = useState<number | null>(null)
  const [done, setDone] = useState<Set<number>>(new Set())
  const [wrong, setWrong] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)

  const pickRight = (val: string) => {
    if (left === null) return
    if (ex.pairs[left][1] === val) {
      const next = new Set(done); next.add(left); setDone(next); setLeft(null)
      if (next.size < ex.pairs.length) sfx.pairPop(next.size - 1)
      if (next.size === ex.pairs.length) onResult({ correct: mistakes <= 1, title: mistakes ? `${mistakes} mismatch${mistakes > 1 ? 'es' : ''}` : 'All matched!' })
    } else {
      setMistakes((m) => m + 1); setWrong(val); sfx.wrong(); setTimeout(() => setWrong(null), 500)
    }
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 className="display" style={{ fontSize: 24 }}>{ex.prompt}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ex.pairs.map(([l], i) => (
            <button key={l} className={`option ${done.has(i) ? 'right' : left === i ? 'selected' : ''}`} disabled={done.has(i)} onClick={() => setLeft(i)} style={{ fontSize: 14, minHeight: 64 }}>{l}</button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {right.map((r) => {
            const isDone = [...done].some((i) => ex.pairs[i][1] === r)
            return <button key={r} className={`option ${isDone ? 'right' : wrong === r ? 'wrong' : ''}`} disabled={isDone} onClick={() => pickRight(r)} style={{ fontSize: 14, minHeight: 64 }}>{r}</button>
          })}
        </div>
      </div>
    </div>
  )
}

/* ---------- Order ---------- */
export function OrderEx({ ex, onResult, locked, setCheck }: Props<'order'> & { setCheck: (fn: (() => void) | null) => void }) {
  const bank = useMemo(() => {
    let s = shuffle(ex.items)
    if (s.every((x, i) => x === ex.items[i])) s = [...s.slice(1), s[0]]
    return s
  }, [ex])
  const [picked, setPicked] = useState<string[]>([])
  useEffect(() => {
    setCheck(picked.length === ex.items.length ? () => {
      const ok = picked.every((p, i) => p === ex.items[i])
      onResult({ correct: ok, title: ok ? undefined : 'Correct order:', detail: ok ? ex.explain : ex.items.map((x, i) => `${i + 1}. ${x}`).join('\n') })
    } : null)
  }, [picked, ex, onResult, setCheck])
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 className="display" style={{ fontSize: 24 }}>{ex.prompt}</h2>
      <div className="card" style={{ minHeight: 120, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {picked.length === 0 && <span className="muted small">Tap the pieces below in order</span>}
        {picked.map((p, i) => (
          <button key={p} className="chip" disabled={locked} onClick={() => setPicked(picked.filter((x) => x !== p))} style={{ textAlign: 'left' }}>
            <span style={{ color: 'var(--amber)', fontWeight: 800, marginRight: 8 }}>{i + 1}</span>{p}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {bank.filter((b) => !picked.includes(b)).map((b) => (
          <button key={b} className="chip" disabled={locked} onClick={() => setPicked([...picked, b])} style={{ textAlign: 'left' }}>{b}</button>
        ))}
      </div>
    </div>
  )
}

/* ---------- Mic block shared by speaking exercises ---------- */
function MicButton({ live, onClick, level }: { live: boolean; onClick: () => void; level: number }) {
  return (
    <button className={`mic ${live ? 'live' : ''}`} onClick={onClick} aria-label={live ? 'Stop recording' : 'Start recording'}
      style={live ? { transform: `scale(${1 + level * 0.08})` } : undefined}>
      {live ? <StopIcon /> : <MicIcon />}
    </button>
  )
}

/** Renders *word* as a highlighted, stressed word. */
function Emph({ text }: { text: string }) {
  return <>{text.split(/(\*[^*]+\*)/).map((part, i) => part.startsWith('*') && part.endsWith('*')
    ? <span key={i} style={{ color: 'var(--amber)', fontSize: '1.15em', textDecoration: 'underline', textUnderlineOffset: 6 }}>{part.slice(1, -1)}</span>
    : <span key={i}>{part}</span>)}</>
}

/* ---------- Speak a line ---------- */
export function SpeakLineEx({ ex, onResult, locked }: Props<'speak-line'>) {
  const rec = useRecorder({ video: false, maxSeconds: 15 })
  const canTranscribe = transcriptionSupported()
  useEffect(() => {
    if (rec.state !== 'done' || !rec.take || locked) return
    const t = rec.take
    if (!canTranscribe || !t.transcript.trim()) return
    const score = lineMatch(ex.line, t.transcript)
    const m = textMetrics(t.transcript, t.seconds)
    onResult({
      correct: score >= 0.7,
      title: score >= 0.7 ? (m.fillers ? 'Good, but watch the filler' : 'Clear as a bell!') : 'Not quite. Try again next round.',
      detail: `We heard: "${t.transcript || '…'}"${ex.tip ? `\nTip: ${ex.tip}` : ''}`,
      speakSeconds: t.seconds,
    })
  }, [rec.state, rec.take, ex, onResult, canTranscribe, locked])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'stretch' }}>
      <Prompt text={ex.prompt} character={ex.character} />
      <div className="card" style={{ fontSize: 21, fontWeight: 700, lineHeight: 1.45, textAlign: 'center', padding: 22 }}>“<Emph text={ex.line} />”</div>
      {ex.tip && <p className="muted small" style={{ margin: 0, textAlign: 'center' }}>{ex.tip}</p>}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginTop: 8 }}>
        <MicButton live={rec.state === 'recording'} level={rec.level} onClick={() => (rec.state === 'recording' ? rec.stop() : rec.start())} />
        <span className="muted small">{rec.state === 'recording' ? `Listening… ${fmtTime(rec.elapsed)}` : rec.state === 'requesting' ? 'Getting ready…' : rec.state === 'done' ? 'Got it' : 'Tap to speak'}</span>
        {rec.liveText && rec.state === 'recording' && <p className="small" style={{ margin: 0, textAlign: 'center' }}>{rec.liveText}</p>}
        {rec.error && <p className="small" style={{ color: '#ff8a8c', textAlign: 'center', margin: 0 }}>{rec.error}</p>}
        {rec.state === 'done' && (!canTranscribe || !rec.take?.transcript.trim()) && !locked && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
            {rec.take?.url && <audio controls src={rec.take.url} style={{ width: '100%' }} />}
            <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>{canTranscribe ? 'We couldn’t make out the words.' : 'This browser can’t transcribe.'} {rec.take?.url ? 'Listen back: did' : 'Did'} you say it clearly?</p>
            <button className="btn teal" onClick={() => onResult({ correct: true, speakSeconds: rec.take?.seconds })}>Yes, clearly</button>
            <button className="btn ghost" onClick={() => rec.reset()}>Try again</button>
          </div>
        )}
      </div>
      {!locked && rec.state !== 'recording' && <button className="link-btn" onClick={() => onResult({ correct: null, title: 'Skipped for now', detail: 'Speaking exercises never cost Breath. Come back when you can speak.' })}>Can’t speak now</button>}
    </div>
  )
}

/* ---------- Open speaking (mini Mirror take) ---------- */
export function SpeakOpenEx({ ex, onResult, locked }: Props<'speak-open'>) {
  const [phase, setPhase] = useState<'ready' | 'think' | 'speak' | 'review'>('ready')
  const [thinkLeft, setThinkLeft] = useState(ex.think)
  const [ticks, setTicks] = useState<boolean[]>(ex.checklist.map(() => false))
  const rec = useRecorder({ video: false, maxSeconds: ex.seconds })

  useEffect(() => {
    if (phase !== 'think') return
    if (thinkLeft <= 0) { setPhase('speak'); void rec.start(); return }
    sfx.tick(thinkLeft === 1)
    const t = setTimeout(() => setThinkLeft((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, thinkLeft, rec.start])

  useEffect(() => { if (rec.state === 'done' && phase === 'speak') setPhase('review') }, [rec.state, phase])
  useEffect(() => { if (rec.state === 'error') setPhase('ready') }, [rec.state])

  const m = rec.take ? textMetrics(rec.take.transcript, rec.take.seconds) : null
  const tokens = rec.take ? tokenize(rec.take.transcript) : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Prompt text={ex.prompt} character={ex.character} />
      <div className="card" style={{ textAlign: 'center', padding: 20 }}>
        <div className="eyebrow">Your topic</div>
        <div style={{ fontSize: 21, fontWeight: 800, marginTop: 6 }}>{ex.topic}</div>
        <div className="muted small" style={{ marginTop: 6 }}>{ex.think}s to think · up to {ex.seconds}s to speak</div>
      </div>
      {phase === 'ready' && (
        <>
          <button className="btn red" onClick={() => { setThinkLeft(ex.think); setPhase('think') }}>I’m ready</button>
          {rec.error && <p className="small" style={{ color: '#ff8a8c', margin: 0 }}>{rec.error}</p>}
          <button className="link-btn" onClick={() => onResult({ correct: null, title: 'Skipped for now', detail: 'Try it in the Mirror tab later.' })}>Can’t speak now</button>
        </>
      )}
      {phase === 'think' && (
        <div style={{ textAlign: 'center' }}>
          <div className="eyebrow">Think</div>
          <div className="display pop" key={thinkLeft} style={{ fontSize: 88, color: 'var(--amber)' }}>{thinkLeft}</div>
          <p className="muted small">Point first. Then your reason.</p>
        </div>
      )}
      {phase === 'speak' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div className="display" style={{ fontSize: 44 }}>{fmtTime(ex.seconds - rec.elapsed)}</div>
          <MicButton live level={rec.level} onClick={() => rec.stop()} />
          <span className="muted small">Speaking… tap to finish</span>
          {rec.liveText && <p className="small" style={{ margin: 0, textAlign: 'center', color: 'var(--text-2)' }}>{rec.liveText.split(' ').slice(-18).join(' ')}</p>}
        </div>
      )}
      {phase === 'review' && rec.take && m && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rec.take.url && <audio controls src={rec.take.url} style={{ width: '100%' }} />}
          {rec.take.transcript ? (
            <div className="card small" style={{ lineHeight: 1.7, maxHeight: 160, overflow: 'auto' }}>
              {tokens.map((t, i) => <span key={i}>{t.kind === 'filler' ? <span className="filler">{t.text}</span> : t.kind === 'hedge' ? <span className="hedge">{t.text}</span> : t.text}{' '}</span>)}
            </div>
          ) : <p className="muted small" style={{ margin: 0 }}>{transcriptionSupported() ? 'No words were picked up. Check your mic.' : 'Transcripts need Chrome, Edge or Safari.'}</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            <div className="metric"><b>{fmtTime(rec.take.seconds)}</b><span>spoken</span></div>
            <div className="metric"><b>{m.words ? m.wpm : '–'}</b><span>words/min</span></div>
            <div className="metric"><b style={{ color: 'var(--amber)' }}>{m.words ? m.fillers : '–'}</b><span>fillers</span></div>
          </div>
          <div className="eyebrow">Check yourself</div>
          {ex.checklist.map((c, i) => (
            <label key={c} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 15 }}>
              <input type="checkbox" checked={ticks[i]} disabled={locked} onChange={() => setTicks(ticks.map((t, k) => (k === i ? !t : t)))} style={{ width: 22, height: 22, accentColor: '#2EC4B6' }} />
              {c}
            </label>
          ))}
          {!locked && (
            <>
              <button className="btn" onClick={() => onResult({ correct: null, title: `${ticks.filter(Boolean).length} of ${ex.checklist.length} on your checklist`, detail: !m.words ? 'Good work getting up and speaking.' : m.fillers ? `${m.fillers} filler${m.fillers > 1 ? 's' : ''} this time. Next take: close your mouth and pause instead.` : 'Zero fillers heard. Beautiful.', speakSeconds: rec.take!.seconds })}>Done</button>
              <button className="link-btn" onClick={() => { rec.reset(); setPhase('ready') }}>Retake</button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- Writing ---------- */
export function WriteEx({ ex, onResult, locked, setCheck }: Props<'write'> & { setCheck: (fn: (() => void) | null) => void }) {
  const [text, setText] = useState(ex.start ?? '')
  const n = wordsOf(text)
  useEffect(() => {
    if (!text.trim() || (ex.start && text.trim() === ex.start.trim())) { setCheck(null); return }
    setCheck(() => {
      let ok = true
      let title = 'Sharp!'
      const hedges = findHedges(text)
      if (ex.mode === 'hedge' && hedges.length) { ok = false; title = `Still hedging: "${hedges[0]}"` }
      if (ex.maxWords && n > ex.maxWords) { ok = false; title = `${n} words. Aim for ${ex.maxWords} or fewer.` }
      if (ex.minWords && n < ex.minWords) { ok = false; title = `Only ${n} words. Say a little more.` }
      if (n < 3) { ok = false; title = 'Too short to land the point.' }
      onResult({ correct: ok, title, detail: `One strong version: "${ex.model}"` })
    })
  }, [text, n, ex, onResult, setCheck])
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Prompt text={ex.prompt} character={ex.character} />
      <textarea rows={4} value={text} disabled={locked} onChange={(e) => setText(e.target.value)} aria-label="Your answer" />
      <div className="small muted" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>{n} words{ex.maxWords ? ` · max ${ex.maxWords}` : ''}</span>
        {ex.mode !== 'free' && findHedges(text).length > 0 && <span style={{ color: '#ff8a8c' }}>Hedges: {findHedges(text).join(', ')}</span>}
      </div>
    </div>
  )
}

/* ---------- Box breathing ---------- */
export function BreatheEx({ ex, onResult }: Props<'breathe'>) {
  const phases = ['Breathe in', 'Hold', 'Breathe out', 'Hold']
  const [running, setRunning] = useState(false)
  const [tick, setTick] = useState(0) // seconds elapsed
  const total = ex.cycles * 16
  useEffect(() => {
    if (!running) return
    if (tick >= total) { onResult({ correct: null, title: 'Reset complete', detail: 'Use this before every speaking moment.' }); setRunning(false); return }
    const t = setTimeout(() => setTick((n) => n + 1), 1000)
    return () => clearTimeout(t)
  }, [running, tick, total, onResult])
  const phase = Math.floor((tick % 16) / 4)
  useEffect(() => { if (running && tick % 4 === 0 && tick < total) sfx.breathCue(phase as 0 | 1 | 2 | 3) }, [running, tick, phase, total])
  const within = (tick % 4) + 1
  const scale = phase === 0 ? 0.6 + within * 0.1 : phase === 1 ? 1 : phase === 2 ? 1 - within * 0.1 : 0.6
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
      <h2 className="display" style={{ fontSize: 24, alignSelf: 'stretch' }}>{ex.prompt}</h2>
      <div style={{ width: 220, height: 220, border: '4px solid var(--amber)', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 150, height: 150, borderRadius: '50%', background: 'radial-gradient(circle, #ffe29a, var(--amber))', transform: `scale(${running ? scale : 0.6})`, transition: 'transform 1s linear', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: 'var(--ink)', fontWeight: 800, fontSize: 18, transform: `scale(${running ? 1 / scale : 1.6})` }}>{running ? within : ''}</span>
        </div>
      </div>
      <div className="display" style={{ fontSize: 28, color: 'var(--amber)' }}>{running ? phases[phase] : 'Ready?'}</div>
      <div className="muted small">Round {Math.min(ex.cycles, Math.floor(tick / 16) + 1)} of {ex.cycles}</div>
      {!running && tick === 0 && <button className="btn" onClick={() => setRunning(true)}>Begin</button>}
    </div>
  )
}

/* ---------- Read a passage at a target pace ---------- */
export function SpeakPaceEx({ ex, onResult, locked }: Props<'speak-pace'>) {
  const rec = useRecorder({ video: false, maxSeconds: 40, want: 'voice' })
  const [missed, setMissed] = useState(false)
  const words = ex.passage.split(/\s+/).length
  useEffect(() => {
    if (rec.state !== 'done' || !rec.take || locked) return
    const span = voicedSpan(rec.take.frames) || rec.take.seconds
    const wpm = Math.round(words / (span / 60))
    if (wpm > 280 || span < 1.5) { setMissed(true); rec.reset(); return }
    setMissed(false)
    const ok = wpm >= ex.min && wpm <= ex.max
    onResult({
      correct: ok,
      title: ok ? `${wpm} words a minute. Right on target!` : wpm < ex.min ? `${wpm} words a minute: a touch slow` : `${wpm} words a minute: a touch fast`,
      detail: `Target: ${ex.min} to ${ex.max} words a minute.`,
      speakSeconds: rec.take.seconds,
    })
  }, [rec.state, rec.take, ex, words, onResult, locked, rec])
  const live = rec.state === 'recording'
  const pct = Math.min(100, (rec.elapsed / ((words / ((ex.min + ex.max) / 2)) * 60)) * 100)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Prompt text={ex.prompt} character={ex.character} />
      <div className="card" style={{ fontSize: 18, lineHeight: 1.6, fontWeight: 600 }}>{ex.passage}</div>
      <div>
        <div className="small muted" style={{ display: 'flex', justifyContent: 'space-between' }}><span>Target pace</span><span>{ex.min}–{ex.max} wpm</span></div>
        <div className="bar" style={{ marginTop: 6 }}><div style={{ width: `${live ? pct : 0}%`, transition: 'width .2s linear' }} /></div>
        <p className="small muted" style={{ margin: '6px 0 0' }}>The bar shows where an on-target reader would be.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <MicButton live={live} level={rec.level} onClick={() => (live ? rec.stop() : rec.start())} />
        <span className="muted small">{live ? `Reading… ${fmtTime(rec.elapsed)} · tap when done` : 'Tap, then read the passage aloud'}</span>
        {rec.error && <p className="small" style={{ color: '#ff8a8c', textAlign: 'center', margin: 0 }}>{rec.error}</p>}
        {missed && !live && <p className="small" style={{ color: 'var(--amber)', textAlign: 'center', margin: 0 }}>We didn’t catch the whole passage. Tap and read it all the way through.</p>}
      </div>
      {!locked && !live && <button className="link-btn" onClick={() => onResult({ correct: null, title: 'Skipped for now', detail: 'Speaking exercises never cost Breath.' })}>Can’t speak now</button>}
    </div>
  )
}

/* ---------- Camera mirror drill (nothing is recorded) ---------- */
export function CameraEx({ ex, onResult, locked }: Props<'camera'>) {
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const [phase, setPhase] = useState<'ready' | 'live' | 'check'>('ready')
  const [left, setLeft] = useState(ex.seconds)
  const [err, setErr] = useState<string | null>(null)
  const [ticks, setTicks] = useState<boolean[]>(ex.checklist.map(() => false))

  const stopCam = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }
  useEffect(() => stopCam, [])

  const begin = async () => {
    setErr(null)
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      stream.current = s
      setLeft(ex.seconds)
      setPhase('live')
      sfx.recStart()
      requestAnimationFrame(() => { if (video.current) video.current.srcObject = s })
    } catch {
      setErr('Podium needs your camera for this drill. Allow access in your browser, or skip it for now.')
    }
  }

  useEffect(() => {
    if (phase !== 'live') return
    if (left <= 0) { stopCam(); sfx.recStop(); setPhase('check'); return }
    if (left <= 3) sfx.tick(left === 1)
    const t = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, left])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Prompt text={ex.prompt} character={ex.character} />
      <div className="card" style={{ fontSize: 15, lineHeight: 1.55 }}>{ex.instruction}</div>
      {phase === 'ready' && (
        <>
          <button className="btn red" onClick={begin}>Open the mirror ({ex.seconds}s)</button>
          {err && <p className="small" style={{ color: '#ff8a8c', margin: 0 }}>{err}</p>}
          {!locked && <button className="link-btn" onClick={() => onResult({ correct: null, title: 'Skipped for now', detail: 'Try this one when you can use your camera.' })}>Can’t use camera now</button>}
        </>
      )}
      {phase === 'live' && (
        <div style={{ position: 'relative' }}>
          <video ref={video} autoPlay muted playsInline style={{ transform: 'scaleX(-1)' }} />
          <div style={{ position: 'absolute', top: 10, right: 12, padding: '4px 10px', borderRadius: 10, background: 'rgba(0,0,0,.55)', fontFamily: 'var(--display)', fontSize: 22 }}>{left}</div>
          <p className="small muted" style={{ margin: '8px 0 0', textAlign: 'center' }}>Nothing is recorded. This is just your mirror.</p>
          <button className="link-btn" style={{ display: 'block', margin: '0 auto' }} onClick={() => setLeft(0)}>Done early</button>
        </div>
      )}
      {phase === 'check' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="eyebrow">Be honest with yourself</div>
          {ex.checklist.map((c, i) => (
            <label key={c} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 15 }}>
              <input type="checkbox" checked={ticks[i]} disabled={locked} onChange={() => setTicks(ticks.map((t, k) => (k === i ? !t : t)))} style={{ width: 22, height: 22, accentColor: '#2EC4B6' }} />{c}
            </label>
          ))}
          {!locked && (
            <>
              <button className="btn" onClick={() => onResult({ correct: null, title: `${ticks.filter(Boolean).length} of ${ex.checklist.length} checked`, detail: ticks.every(Boolean) ? 'Presence like that fills a room.' : 'Repeat this drill in front of a real mirror today.' })}>Done</button>
              <button className="link-btn" onClick={() => { setTicks(ex.checklist.map(() => false)); setPhase('ready') }}>Try again</button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
