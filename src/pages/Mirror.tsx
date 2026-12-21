import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '../components/TopBar'
import { Character } from '../components/Characters'
import { MicIcon, StopIcon } from '../components/Icons'
import { MIRROR_PROMPTS } from '../content/act1'
import { ACTS } from '../content'
import { useRecorder, transcriptionSupported, micIsExclusive, fmtTime, type Catch, type Take } from '../lib/recorder'
import { audioMetrics, clarityScore, deliveryScore, paceLabel, textMetrics, tokenize, type AudioMetrics, type TextMetrics } from '../lib/analyze'
import { useStore } from '../lib/store'
import type { CurtainCallState } from './CurtainCall'
import * as sfx from '../lib/sound'

const STRUCTURE = ['My point came in the first sentence', 'I gave a clear reason', 'I used an example or story', 'I ended on a strong line, not “that’s all”']
const PRESENCE = ['I looked at the lens most of the time', 'My hands were still or purposeful', 'My face matched my words', 'I sat or stood tall']

type Phase = 'setup' | 'think' | 'record' | 'review'

export default function Mirror() {
  const [params] = useSearchParams()
  const rehearsalAct = ACTS.find((a) => a.id === params.get('rehearsal') && a.rehearsal)
  const rehearsal = !!rehearsalAct
  const REHEARSAL = rehearsalAct?.rehearsal ?? { prompt: '', seconds: 60 }
  const nav = useNavigate()
  const { state, addTake, update } = useStore()
  // Teach-back from the Reading Room: ?teach=<bookId>:<chapter>&prompt=...
  const teach = params.get('teach')
  const teachPrompt = teach ? params.get('prompt') : null

  const [prompt, setPrompt] = useState(rehearsal ? REHEARSAL.prompt : teachPrompt ?? MIRROR_PROMPTS[Math.floor(Math.random() * MIRROR_PROMPTS.length)])
  const [length, setLength] = useState(rehearsal ? REHEARSAL.seconds : 60)
  const [useVideo, setUseVideo] = useState(true)
  const [phase, setPhase] = useState<Phase>('setup')
  const [think, setThink] = useState(10)
  const [want, setWant] = useState<Catch>('words')
  const rec = useRecorder({ video: useVideo, maxSeconds: length, want })
  const live = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (phase !== 'think') return
    if (think <= 0) { setPhase('record'); void rec.start(); return }
    if (think <= 3) sfx.tick(think === 1)
    const t = setTimeout(() => setThink((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, think, rec.start])

  useEffect(() => { if (live.current && rec.stream) live.current.srcObject = rec.stream }, [rec.stream, phase])
  useEffect(() => { if (rec.state === 'done' && phase === 'record') setPhase('review') }, [rec.state, phase])
  useEffect(() => { if (rec.state === 'error') setPhase('setup') }, [rec.state])

  const spin = () => {
    sfx.swoosh()
    let p = prompt
    while (p === prompt) p = MIRROR_PROMPTS[Math.floor(Math.random() * MIRROR_PROMPTS.length)]
    setPrompt(p)
  }

  if (phase === 'review' && rec.take) {
    return <Review take={rec.take} prompt={prompt} onRetake={() => { rec.reset(); setPhase('setup') }} onSave={(cc, rec2) => {
      const r = addTake(rehearsalAct ? { ...rec2, rehearsal: rehearsalAct.id } : rec2)
      if (teach) {
        const [bookId, ch] = teach.split(':')
        update((s) => ({ ...s, reading: { ...s.reading, books: s.reading.books.map((b) => b.id === bookId && !b.taught.includes(Number(ch)) ? { ...b, taught: [...b.taught, Number(ch)] } : b) } }))
      }
      nav('/curtain-call', { state: { ...cc, ...r, ...(teach ? { wing: 'reading', title: 'Teach-back' } : {}) } })
    }} />
  }

  return (
    <>
      {phase === 'setup' && <TopBar />}
      <div className="screen">
        {phase === 'setup' && (
          <>
            <div>
              <div className="eyebrow">{rehearsalAct ? `Act ${rehearsalAct.number} Rehearsal` : teach ? 'Teach-back' : 'The Mirror'}</div>
              <h1 className="display" style={{ fontSize: 32, marginTop: 4 }}>Record. Then really look.</h1>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <Character id="adaeze" size={90} />
              <div className="bubble small">Speak for a minute or two. Then you’ll review it three ways: read it, hear it with no picture, and watch it with no sound.</div>
            </div>
            <div className="card" style={{ textAlign: 'center', padding: 20, borderColor: 'rgba(251,176,0,.35)' }}>
              <div className="eyebrow">Your prompt</div>
              <div style={{ fontSize: 20, fontWeight: 800, marginTop: 8, lineHeight: 1.35 }}>{prompt}</div>
              {!rehearsal && !teach && <button className="link-btn" onClick={spin} style={{ marginTop: 6 }}>Spin again</button>}
              {teach && <div className="small muted" style={{ marginTop: 8 }}>Explain it as if to a friend who hasn’t read it. Teaching is the surest way to remember.</div>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }} role="radiogroup" aria-label="Length">
              {[60, 90, 120].map((s) => (
                <button key={s} role="radio" aria-checked={length === s} className={`option ${length === s ? 'selected' : ''}`} style={{ textAlign: 'center', padding: 12 }} onClick={() => setLength(s)}>{s / 60 === 1 ? '1 min' : s === 90 ? '1.5 min' : '2 min'}</button>
              ))}
            </div>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600 }} className="card">
              Camera on
              <input type="checkbox" checked={useVideo} onChange={(e) => setUseVideo(e.target.checked)} style={{ width: 24, height: 24, accentColor: '#FBB000' }} />
            </label>
            {micIsExclusive && transcriptionSupported() && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }} role="radiogroup" aria-label="What to catch">
                  {([['words', 'My words', 'Read it back, count fillers, check pace'], ['voice', 'My voice', 'Listen back, check pauses and pitch']] as const).map(([id, title, sub]) => (
                    <button key={id} role="radio" aria-checked={want === id} className={`option ${want === id ? 'selected' : ''}`} style={{ padding: 12 }} onClick={() => setWant(id)}>
                      <span style={{ display: 'block', fontWeight: 800 }}>{title}</span><span className="small muted" style={{ fontWeight: 500 }}>{sub}</span>
                    </button>
                  ))}
                </div>
                <p className="small muted" style={{ margin: 0 }}>Android can do one of these at a time. For the full picture, give the same speech twice.</p>
              </div>
            )}
            {!transcriptionSupported() && <p className="small" style={{ color: '#ff8a8c', margin: 0 }}>This browser can’t transcribe speech. Use Chrome, Edge or Safari for the Read-it view.</p>}
            {rec.error && <p className="small" style={{ color: '#ff8a8c', margin: 0 }}>{rec.error}</p>}
            <button className="btn red" onClick={() => { setThink(10); setPhase('think') }}>Take the stage</button>

            {state.takes.length > 0 && (
              <>
                <div className="eyebrow" style={{ marginTop: 8 }}>Your recent takes</div>
                {state.takes.slice(0, 5).map((t) => (
                  <div key={t.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.prompt}</div>
                      <div className="muted small">{new Date(t.at).toLocaleDateString()} · {fmtTime(t.seconds)}{!t.noText && ` · ${t.wpm} wpm`}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontWeight: 800, color: 'var(--amber)' }}>{t.noText ? 'Voice' : `${t.fillers} fillers`}</div>
                      {!t.noText && <div className="muted small">Clarity {t.clarity}</div>}
                    </div>
                  </div>
                ))}
              </>
            )}
          </>
        )}

        {phase === 'think' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center' }}>
            <div className="eyebrow">Think</div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{prompt}</div>
            <div className="display pop" key={think} style={{ fontSize: 120, color: 'var(--amber)' }}>{think}</div>
            <p className="muted">Point first. Breathe. Smile before your first word.</p>
            <button className="link-btn" onClick={() => setThink(0)}>I’m ready now</button>
          </div>
        )}

        {phase === 'record' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#ff6b6e' }}><span style={{ width: 12, height: 12, borderRadius: 6, background: '#ff4b4f' }} />REC</span>
              <span className="display" style={{ fontSize: 30 }}>{fmtTime(length - rec.elapsed)}</span>
            </div>
            {useVideo
              ? <video ref={live} autoPlay muted playsInline style={{ transform: 'scaleX(-1)' }} />
              : <div style={{ display: 'flex', justifyContent: 'center', padding: 20 }}><Character id="echo" size={170} className="bounce" /></div>}
            <p className="small" style={{ margin: 0, color: 'var(--text-2)', textAlign: 'center', minHeight: 40 }}>{rec.liveText.split(' ').slice(-16).join(' ')}</p>
            <button className="mic live" onClick={() => rec.stop()} aria-label="Finish take" style={{ transform: `scale(${1 + rec.level * 0.08})` }}>{rec.state === 'recording' ? <StopIcon /> : <MicIcon />}</button>
            <span className="muted small">{rec.state === 'requesting' ? 'Starting camera…' : 'Tap to finish'}</span>
          </div>
        )}
      </div>
    </>
  )
}

function Waveform({ take, audio }: { take: Take; audio: AudioMetrics }) {
  const pts = take.frames
  if (pts.length < 2) return null
  const W = 340, H = 70
  const step = Math.max(1, Math.floor(pts.length / 170))
  const bars = [] as { x: number; h: number }[]
  for (let i = 0; i < pts.length; i += step) {
    const db = pts[i].db
    bars.push({ x: (pts[i].t / take.seconds) * W, h: Math.max(2, ((db + 60) / 50) * H) })
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label={`Volume over time, ${audio.pauses} pauses`}>
      {bars.map((b, i) => <rect key={i} x={b.x} y={(H - Math.min(H, b.h)) / 2} width={1.4} height={Math.min(H, b.h)} rx={0.7} fill="#FBB000" opacity={0.85} />)}
    </svg>
  )
}

function Review({ take, prompt, onRetake, onSave }: { take: Take; prompt: string; onRetake: () => void; onSave: (cc: CurtainCallState, t: Parameters<ReturnType<typeof useStore>['addTake']>[0]) => void }) {
  const [tab, setTab] = useState<'read' | 'hear' | 'see'>(take.caught === 'voice' ? 'hear' : 'read')
  const [structure, setStructure] = useState(STRUCTURE.map(() => false))
  const [presence, setPresence] = useState(PRESENCE.map(() => false))
  const text: TextMetrics = useMemo(() => textMetrics(take.transcript, take.seconds), [take])
  const audio = useMemo(() => audioMetrics(take.frames), [take])
  const tokens = useMemo(() => tokenize(take.transcript), [take])
  const heard = text.words > 0
  const clarity = heard ? clarityScore(text) : null
  const delivery = heard ? deliveryScore(text, audio) : null
  const structureScore = Math.round((structure.filter(Boolean).length / STRUCTURE.length) * 100)
  const presenceScore = take.video ? Math.round((presence.filter(Boolean).length / PRESENCE.length) * 100) : null

  const tip = take.caught === 'voice' ? 'This take caught your voice only. Listen once for pauses, then once for pitch. Next, do a “My words” take to count fillers and check your pace.'
    : !heard ? 'No words were picked up this time, so Clarity and Delivery are blank. Check your microphone, or use Chrome, Edge or Safari.'
    : text.fillersPerMin > 2
    ? `About ${text.fillersPerMin} fillers a minute. Next take: when a filler is coming, close your mouth and pause for one beat instead.`
    : text.hedges > 2 ? 'Hedges like “kind of” and “I think” make good ideas sound unsure. Say it once, plainly.'
    : text.wpm > 170 ? 'You raced. Slow down on the line you most want remembered.'
    : audio.available && audio.pitchVariety < 2 ? 'Your pitch stayed quite flat. Let it rise and fall: emphasis comes from contrast.'
    : audio.available && audio.pauses === 0 ? 'No real pauses. Try one beat of silence before and after your key line.'
    : 'Strong take. Now try the same prompt in a different register: formal, then energised.'

  return (
    <div className="screen">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div className="eyebrow">The Mirror · your take</div>
          <h1 className="display" style={{ fontSize: 22, marginTop: 4 }}>{prompt}</h1>
        </div>
        <div className="metric" style={{ padding: '8px 12px', fontWeight: 800 }}>{fmtTime(take.seconds)}</div>
      </div>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'read'} onClick={() => setTab('read')} disabled={take.caught === 'voice'} style={take.caught === 'voice' ? { opacity: 0.4 } : undefined}>Read it</button>
        <button role="tab" aria-selected={tab === 'hear'} onClick={() => setTab('hear')} disabled={take.caught === 'words'} style={take.caught === 'words' ? { opacity: 0.4 } : undefined}>Hear it</button>
        <button role="tab" aria-selected={tab === 'see'} onClick={() => setTab('see')} disabled={!take.video} style={!take.video ? { opacity: 0.4 } : undefined}>See it</button>
      </div>

      {tab === 'read' && (
        <div className="card" style={{ lineHeight: 1.75, fontSize: 15 }}>
          {take.transcript
            ? tokens.map((t, i) => <span key={i}>{t.kind === 'filler' ? <span className="filler">{t.text}</span> : t.kind === 'hedge' ? <span className="hedge">{t.text}</span> : t.text}{' '}</span>)
            : <span className="muted">{transcriptionSupported() ? 'No words were picked up. Check your microphone and try again.' : 'Transcripts need Chrome, Edge or Safari.'}</span>}
          <div className="small muted" style={{ display: 'flex', gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
            <span><span className="filler">um</span> filler</span><span><span className="hedge">kind of</span> hedge</span>
          </div>
          <p className="small muted" style={{ margin: '10px 0 0' }}>How does it read on paper? Would you write it this way?</p>
        </div>
      )}
      {tab === 'hear' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Waveform take={take} audio={audio} />
          {take.url && <audio controls src={take.url} style={{ width: '100%' }} />}
          <p className="small muted" style={{ margin: 0 }}>Close your eyes. Judge your vocal image only: pace, pitch, pauses, projection.</p>
        </div>
      )}
      {tab === 'see' && take.url && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <video src={take.url} controls muted playsInline style={{ transform: 'scaleX(-1)' }} onVolumeChange={(e) => { e.currentTarget.muted = true }} />
          <p className="small muted" style={{ margin: 0 }}>Sound is off on purpose. Judge your visual image: eyes, hands, face, posture.</p>
          {PRESENCE.map((c, i) => (
            <label key={c} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input type="checkbox" checked={presence[i]} onChange={() => setPresence(presence.map((x, k) => (k === i ? !x : x)))} style={{ width: 22, height: 22, accentColor: '#2EC4B6' }} />{c}
            </label>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
        <div className="metric"><b>{heard ? text.wpm : '–'}</b><span>words/min</span></div>
        <div className="metric"><b style={{ color: 'var(--amber)' }}>{heard ? text.fillers : '–'}</b><span>fillers</span></div>
        <div className="metric"><b style={{ color: '#ff6b6e' }}>{heard ? text.hedges : '–'}</b><span>hedges</span></div>
        <div className="metric"><b style={{ color: 'var(--teal)' }}>{audio.available ? audio.pauses : '–'}</b><span>pauses</span></div>
      </div>
      <p className="small muted" style={{ margin: 0 }}>{heard && `Pace: ${paceLabel(text.wpm)}.`}{audio.available ? ` Pitch range ${audio.pitchVariety} semitones.` : ''}</p>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="eyebrow">Scorecard</div>
        {([['Clarity', clarity, 'auto'], ['Delivery', delivery, 'auto'], ['Structure', structureScore, 'you'], ['Presence', presenceScore, 'you']] as [string, number | null, string][]).map(([label, v, who]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
            <span style={{ width: 78, fontWeight: 700 }}>{label}</span>
            <div className="bar"><div style={{ width: `${v ?? 0}%`, background: (v ?? 0) >= 80 ? 'var(--teal)' : 'var(--amber)' }} /></div>
            <span style={{ width: 30, textAlign: 'right', fontWeight: 800 }}>{v ?? '–'}</span>
            <span className="muted" style={{ width: 30, fontSize: 10 }}>{who === 'you' ? 'self' : ''}</span>
          </div>
        ))}
        <p className="small muted" style={{ margin: 0 }}>Clarity and Delivery are measured from your words and voice. Structure and Presence come from your own check below and in See it.</p>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="eyebrow">Structure check</div>
        {STRUCTURE.map((c, i) => (
          <label key={c} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input type="checkbox" checked={structure[i]} onChange={() => setStructure(structure.map((x, k) => (k === i ? !x : x)))} style={{ width: 22, height: 22, accentColor: '#2EC4B6' }} />{c}
          </label>
        ))}
      </div>

      <div style={{ padding: '12px 14px', borderRadius: 14, background: 'rgba(46,196,182,.12)', border: '1px solid rgba(46,196,182,.4)', fontSize: 14, lineHeight: 1.5 }}>
        <strong style={{ color: 'var(--teal)' }}>Coach’s note: </strong>{tip}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <button className="btn ghost" onClick={onRetake}>Retake</button>
        <button className="btn" onClick={() => {
          const xp = 15 + Math.round(take.seconds / 10)
          onSave(
            { kind: 'take', title: prompt, xp, seconds: Math.round(take.seconds), fillers: heard ? text.fillers : undefined, wpm: text.wpm, streakExtended: false, newStreak: 0, milestone: null },
            { id: crypto.randomUUID(), at: Date.now(), prompt, seconds: Math.round(take.seconds), wpm: text.wpm, fillers: text.fillers, hedges: text.hedges, clarity: clarity ?? 0, delivery: delivery ?? 0, structure: structureScore, presence: presenceScore, ...(heard ? {} : { noText: true }) },
          )
        }}>Save take</button>
      </div>
      <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>Your video stays on this device. Only the scores are saved.</p>
    </div>
  )
}
