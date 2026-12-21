import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Character } from '../components/Characters'
import Confetti from '../components/Confetti'
import { ChestIcon, CheckIcon } from '../components/Icons'
import { addDays, dailyCues, dayKey, STREAK_MILESTONES, useStore } from '../lib/store'
import { applause, chestOpen, combo, crowdOoh, fanfare, spotlightOn } from '../lib/sound'
import { fmtTime } from '../lib/recorder'

export interface CurtainCallState {
  kind?: 'lesson' | 'take'
  title: string
  xp: number
  accuracy?: number
  seconds: number
  streakExtended: boolean
  newStreak: number
  milestone: number | null
  gold?: boolean
  fillers?: number
  wpm?: number
  wing?: 'stage' | 'chess' | 'reading'
  /** Reading Room: where to go afterwards, and the chapter just finished */
  next?: string
  chapterDone?: string
}

export default function CurtainCall() {
  const loc = useLocation()
  const nav = useNavigate()
  const { state, claimCues } = useStore()
  const r = loc.state as CurtainCallState | null
  const [step, setStep] = useState<'stats' | 'streak' | 'cues'>('stats')
  const [open, setOpen] = useState(false)

  useEffect(() => { if (r) { fanfare(); applause() } }, [r])
  useEffect(() => {
    if (step !== 'streak' || !r) return
    spotlightOn()
    const t = setTimeout(() => { crowdOoh(); if (r.milestone) combo() }, 650)
    return () => clearTimeout(t)
  }, [step, r])

  if (!r) return <Navigate to="/" replace />
  const chessWing = r.wing === 'chess'
  const readWing = r.wing === 'reading'
  const home = r.next ?? (chessWing ? '/chess' : readWing ? '/reading' : '/')

  const cues = dailyCues(state)
  const allCues = cues.every((c) => c.value >= c.target)
  const afterStats = () => setStep(r.streakExtended ? 'streak' : 'cues')

  if (step === 'stats') {
    return (
      <div className="screen" style={{ position: 'relative', overflow: 'hidden', justifyContent: 'flex-end', minHeight: '100dvh' }}>
        <div className="curtain left" /><div className="curtain right" />
        <Confetti />
        <div style={{ position: 'absolute', left: '50%', top: 0, width: 220, marginLeft: -110, height: '50%', background: 'linear-gradient(180deg, rgba(255,230,160,.35), rgba(255,230,160,.03))', clipPath: 'polygon(42% 0,58% 0,100% 100%,0 100%)' }} />
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
          {chessWing ? <Character id="ayo" size={180} className="pop" /> : readWing ? <Character id="adaeze" size={180} className="pop" /> : <Character id="orato" mood="cheer" size={180} className="pop" />}
          <h1 className="display pop" style={{ fontSize: 46, color: 'var(--amber)', textAlign: 'center', animationDelay: '.15s' }}>{chessWing ? (r.gold ? 'Flawless!' : 'Checkmate!') : readWing ? (r.next?.startsWith('/reading/bow') ? 'The end!' : r.chapterDone ? 'Chapter done!' : r.kind === 'take' ? 'Well taught!' : 'Page turned!') : r.gold ? 'Encore!' : 'Curtain call!'}</h1>
          <p style={{ margin: 0, color: 'var(--text-2)', textAlign: 'center' }}>{r.kind === 'take' ? (readWing ? 'You taught it back. Now it’s yours.' : 'Take recorded. That is how speakers are made.') : r.chapterDone ? `You finished “${r.chapterDone}”.` : `“${r.title}” complete.`}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, width: '100%' }}>
            <div className="statbox pop" style={{ borderColor: 'var(--amber)', animationDelay: '.3s' }}><div className="h" style={{ background: 'var(--amber)', color: 'var(--ink)' }}>TOTAL XP</div><div className="v">+{r.xp}</div></div>
            {r.kind === 'take'
              ? <div className="statbox pop" style={{ borderColor: 'var(--teal)', animationDelay: '.45s' }}><div className="h" style={{ background: 'var(--teal)', color: '#0b2b28' }}>FILLERS</div><div className="v">{r.fillers ?? '–'}</div></div>
              : <div className="statbox pop" style={{ borderColor: 'var(--teal)', animationDelay: '.45s' }}><div className="h" style={{ background: 'var(--teal)', color: '#0b2b28' }}>{readWing ? 'RECALL' : 'ACCURACY'}</div><div className="v">{r.accuracy}%</div></div>}
            <div className="statbox pop" style={{ borderColor: 'var(--cream)', animationDelay: '.6s' }}><div className="h" style={{ background: 'var(--cream)', color: 'var(--stage)' }}>TIME</div><div className="v">{fmtTime(r.seconds)}</div></div>
          </div>
          {r.kind === 'take' && r.wpm ? <p className="muted small" style={{ margin: 0 }}>{r.wpm} words per minute</p> : null}
          <button className="btn" style={{ marginTop: 10 }} onClick={afterStats}>Take a bow</button>
        </div>
      </div>
    )
  }

  if (step === 'streak') {
    const today = dayKey()
    const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
    const nextMilestone = STREAK_MILESTONES.find((m) => m > r.newStreak)
    return (
      <div className="screen" style={{ alignItems: 'center', justifyContent: 'center', gap: 18, minHeight: '100dvh', position: 'relative', overflow: 'hidden' }}>
        {r.milestone && <Confetti count={60} />}
        <svg width="190" height="200" viewBox="0 0 220 230" className="pop" role="img" aria-label="Your spotlight, glowing">
          <defs><radialGradient id="g" cx="50%" cy="60%" r="50%"><stop offset="0" stopColor="#FFE29A" /><stop offset=".5" stopColor="#FBB000" /><stop offset="1" stopColor="#FBB000" stopOpacity="0" /></radialGradient></defs>
          <circle cx="110" cy="128" r="104" fill="url(#g)" opacity=".45" />
          <path d="M70 30 h80 l-8 20 h-64z" fill="#3a1414" /><rect x="102" y="6" width="16" height="26" rx="4" fill="#3a1414" />
          <path d="M60 50 h100 a10 10 0 0 1 10 10 v40 a60 60 0 0 1 -120 0 v-40 a10 10 0 0 1 10 -10z" fill="#6C0000" stroke="#FBB000" strokeWidth="4" />
          <circle cx="110" cy="104" r="40" fill="#FFE29A" /><circle cx="110" cy="104" r="28" fill="#FBB000" />
          <path d="M60 170 l-30 50 M160 170 l30 50 M110 178 v44" stroke="#6C0000" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <div style={{ textAlign: 'center' }}>
          <div className="display pop" style={{ fontSize: 96, color: 'var(--amber)', lineHeight: .95 }}>{r.newStreak}</div>
          <div className="display" style={{ fontSize: 26, letterSpacing: 2 }}>{r.newStreak === 1 ? 'day spotlight!' : 'day spotlight!'}</div>
          {r.milestone && <p style={{ color: 'var(--teal)', fontWeight: 800, margin: '8px 0 0' }}>Milestone! +20 Stars and an Understudy</p>}
        </div>
        <div className="card" style={{ width: '100%' }}>
          <div className="week small muted" style={{ fontWeight: 700 }}>
            {week.map((d) => <span key={d}>{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][new Date(d + 'T12:00').getDay()]}</span>)}
          </div>
          <div className="week" style={{ marginTop: 8 }}>
            {week.map((d) => (
              <div key={d} className={`day ${state.days[d] ?? ''}`} title={state.days[d] === 'understudy' ? 'An Understudy covered this day' : undefined}>
                {state.days[d] === 'done' && <CheckIcon size={18} color="#3a0000" />}
                {state.days[d] === 'understudy' && <span style={{ fontSize: 10, fontWeight: 800, color: '#0b2b28' }}>U</span>}
              </div>
            ))}
          </div>
          <p className="small" style={{ margin: '14px 0 0', textAlign: 'center', color: 'var(--text-2)' }}>
            {state.freezeFreeRun >= 7 ? <>You’re under the <strong style={{ color: 'var(--amber)' }}>Golden Spotlight</strong>: a week with no Understudy.</> : nextMilestone ? <>Next Curtain Call milestone: <strong style={{ color: 'var(--amber)' }}>{nextMilestone} days</strong>.</> : 'Legendary.'}
          </p>
        </div>
        <button className="btn" onClick={() => setStep('cues')}>Continue</button>
      </div>
    )
  }

  return (
    <div className="screen" style={{ justifyContent: 'center', gap: 16, minHeight: '100dvh' }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Character id="compere" size={100} />
        <h1 className="display" style={{ fontSize: 30 }}>Daily Cues</h1>
      </div>
      {cues.map((c) => {
        const pct = Math.min(100, (c.value / c.target) * 100)
        return (
          <div key={c.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>{c.label}</span><span className="muted small">{Math.min(c.value, c.target)}/{c.target}{c.unit ?? ''}</span></div>
            <div className="bar" style={{ marginTop: 10 }}><div style={{ width: `${pct}%`, background: pct >= 100 ? 'var(--teal)' : 'var(--amber)' }} /></div>
          </div>
        )
      })}
      {allCues && !state.cues.claimed && (
        <button className="btn teal" onClick={() => { setOpen(true); claimCues(); chestOpen() }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <ChestIcon size={30} /> Open your prop box
        </button>
      )}
      {open && <p className="pop" style={{ textAlign: 'center', fontWeight: 800, color: 'var(--amber)' }}>+25 Stars!</p>}
      <button className="btn" onClick={() => nav(home, { replace: true })}>{r.next?.startsWith('/reading/bow') ? 'Take your Final Bow' : chessWing ? 'Back to the board' : readWing ? 'Back to the Reading Room' : 'Back to the stage'}</button>
    </div>
  )
}
