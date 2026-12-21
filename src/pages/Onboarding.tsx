import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Character } from '../components/Characters'
import { dayKey, useStore, type Wing } from '../lib/store'
import InstallCard from '../components/InstallCard'
import { unlock } from '../lib/sound'

const GOALS = [
  'Speak with clarity',
  'Beat nerves and stage fright',
  'Stop saying “um”',
  'Sound eloquent and polished',
  'Hold a room’s attention',
  'Host and MC events',
  'Persuade and lead',
  'Write with clarity',
]
const PATHS: { id: Wing; title: string; sub: string; who: 'orato' | 'ayo' | 'adaeze' }[] = [
  { id: 'stage', title: 'Speak with confidence', sub: 'Public speaking, MC work and clear writing', who: 'orato' },
  { id: 'chess', title: 'Get better at chess', sub: 'Learn the plans grandmasters use and play games', who: 'ayo' },
  { id: 'reading', title: 'Read books consistently', sub: 'Finish the books you start, a little every day', who: 'adaeze' },
]
const CHESS_LEVELS = [
  { id: 'new', label: 'I’m just learning how the pieces move' },
  { id: 'casual', label: 'I play now and then' },
  { id: 'rated', label: 'I play online and have a rating' },
] as const
const READ_GOALS = ['Finish the books I start', 'Read a little every day', 'Remember what I read', 'Read more self-help books']
const DAILY = [
  { xp: 10, label: 'Warm-up', mins: '5 min a day' },
  { xp: 20, label: 'Rehearsal', mins: '10 min a day' },
  { xp: 30, label: 'Performance', mins: '15 min a day' },
  { xp: 50, label: 'Masterclass', mins: '20 min a day' },
]

export default function Onboarding() {
  const { update } = useStore()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [path, setPath] = useState<Wing | null>(null)
  const [goal, setGoal] = useState('')
  const [rating, setRating] = useState('')
  const [daily, setDaily] = useState(20)
  const [target, setTarget] = useState(7)

  const ratingNum = Number(rating)
  const ratingOk = goal !== 'rated' || (ratingNum >= 100 && ratingNum <= 3000)
  const finish = () => {
    const today = dayKey()
    update((s) => ({
      ...s, onboarded: true, name: name.trim(), goal, dailyGoalXp: daily, streakTarget: target, focus: path ?? 'stage',
      chess: path === 'chess'
        ? { ...s.chess, introSeen: true, level: goal as 'new' | 'casual' | 'rated', ...(goal === 'rated' ? { startRating: ratingNum, ratings: [{ day: today, rating: ratingNum }] } : {}) }
        : s.chess,
    }))
    nav(path === 'chess' ? (goal === 'new' ? '/chess' : '/lesson/c0s1l1') : path === 'reading' ? '/reading' : '/lesson/a1s1l1', { replace: true })
  }
  const STEPS = 6
  return (
    <div className="screen" style={{ minHeight: '100dvh' }}>
      <div className="progress" style={{ flex: 'none' }}><div style={{ width: `${((step + 1) / STEPS) * 100}%` }} /></div>

      {step === 0 && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 18, textAlign: 'center' }}>
          <Character id="orato" mood="cheer" size={150} className="bounce" />
          <h1 className="display" style={{ fontSize: 44 }}>Welcome to the Podium</h1>
          <p style={{ margin: 0, color: 'var(--text-2)', fontSize: 16, lineHeight: 1.5 }}>I’m Ọ́ratọ̀. A few minutes a day, a streak to protect, and you get better at the thing you care about. Ready?</p>
          <InstallCard starting />
        </div>
      )}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="orato" size={90} /><div className="bubble"><strong>What should I call you?</strong></div></div>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" aria-label="Your first name" autoFocus />
        </div>
      )}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="orato" size={90} /><div className="bubble"><strong>What brings you to the Podium?</strong></div></div>
          {PATHS.map((p) => (
            <button key={p.id} className={`option ${path === p.id ? 'selected' : ''}`} onClick={() => { if (path !== p.id) { setPath(p.id); setGoal('') } }} style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', padding: '10px 14px' }}>
              <Character id={p.who} size={56} />
              <span><span style={{ display: 'block', fontWeight: 800 }}>{p.title}</span><span className="small muted" style={{ fontWeight: 500 }}>{p.sub}</span></span>
            </button>
          ))}
        </div>
      )}
      {step === 3 && path === 'stage' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="kemi" size={90} /><div className="bubble"><strong>What do you most want to work on?</strong></div></div>
          {GOALS.map((g) => <button key={g} className={`option ${goal === g ? 'selected' : ''}`} onClick={() => setGoal(g)}>{g}</button>)}
        </div>
      )}
      {step === 3 && path === 'chess' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="ayo" size={90} /><div className="bubble"><strong>Where are you with chess?</strong> Everyone starts somewhere.</div></div>
          {CHESS_LEVELS.map((l) => <button key={l.id} className={`option ${goal === l.id ? 'selected' : ''}`} onClick={() => setGoal(l.id)}>{l.label}</button>)}
          {goal === 'rated' && (
            <input inputMode="numeric" value={rating} onChange={(e) => setRating(e.target.value.replace(/\D/g, ''))} placeholder="Your rating, e.g. 800" aria-label="Your rating" autoFocus />
          )}
        </div>
      )}
      {step === 3 && path === 'reading' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="adaeze" size={90} /><div className="bubble"><strong>What do you want from your reading?</strong></div></div>
          {READ_GOALS.map((g) => <button key={g} className={`option ${goal === g ? 'selected' : ''}`} onClick={() => setGoal(g)}>{g}</button>)}
        </div>
      )}
      {step === 4 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="compere" size={90} /><div className="bubble"><strong>Pick a daily goal</strong></div></div>
          {DAILY.map((d) => (
            <button key={d.xp} className={`option ${daily === d.xp ? 'selected' : ''}`} onClick={() => setDaily(d.xp)} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{d.label}</span><span className="muted">{d.mins}</span>
            </button>
          ))}
        </div>
      )}
      {step === 5 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="adaeze" size={90} /><div className="bubble"><strong>Commit to a streak.</strong> People who set one are far more likely to keep going.</div></div>
          {[7, 14, 30].map((t) => (
            <button key={t} className={`option ${target === t ? 'selected' : ''}`} onClick={() => setTarget(t)} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{t} day spotlight</span><span className="muted">{t === 7 ? 'Good start' : t === 14 ? 'Committed' : 'Unstoppable'}</span>
            </button>
          ))}
          <p className="small muted" style={{ margin: '6px 0 0' }}>{path === 'chess' ? (goal === 'new' ? 'Next you’ll meet Ayọ̀ and can start with an easy game with training wheels.' : 'Your first chess lesson starts right away. It takes about 4 minutes, all on the board.') : path === 'reading' ? 'Next you’ll see the Reading Room.' : 'Your first lesson starts right away. It takes about 4 minutes and uses your microphone.'}</p>
        </div>
      )}

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button className="btn" disabled={(step === 1 && !name.trim()) || (step === 2 && !path) || (step === 3 && (!goal || !ratingOk))} onClick={() => { if (step < STEPS - 1) { setStep(step + 1) } else { unlock(); finish() } }}>
          {step === 0 ? 'Get started' : step === STEPS - 1 ? (path === 'chess' ? 'To the board' : path === 'reading' ? 'Let’s go' : 'Take the stage') : 'Continue'}
        </button>
      </div>
    </div>
  )
}
