import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Character } from '../components/Characters'
import { useStore } from '../lib/store'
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
  const [goal, setGoal] = useState('')
  const [daily, setDaily] = useState(20)
  const [target, setTarget] = useState(7)

  const finish = () => {
    update((s) => ({ ...s, onboarded: true, name: name.trim(), goal, dailyGoalXp: daily, streakTarget: target }))
    nav('/lesson/a1s1l1', { replace: true })
  }

  return (
    <div className="screen" style={{ minHeight: '100dvh' }}>
      <div className="progress" style={{ flex: 'none' }}><div style={{ width: `${((step + 1) / 5) * 100}%` }} /></div>

      {step === 0 && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 18, textAlign: 'center' }}>
          <Character id="orato" mood="cheer" size={200} className="bounce" />
          <h1 className="display" style={{ fontSize: 44 }}>Welcome to the Podium</h1>
          <p style={{ margin: 0, color: 'var(--text-2)', fontSize: 16, lineHeight: 1.5 }}>I’m Ọ́ratọ̀. A few minutes a day and you’ll think faster, speak clearer and stand taller. Ready to take the stage?</p>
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
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="kemi" size={90} /><div className="bubble"><strong>What brings you to the Podium?</strong></div></div>
          {GOALS.map((g) => <button key={g} className={`option ${goal === g ? 'selected' : ''}`} onClick={() => setGoal(g)}>{g}</button>)}
        </div>
      )}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="compere" size={90} /><div className="bubble"><strong>Pick a daily goal</strong></div></div>
          {DAILY.map((d) => (
            <button key={d.xp} className={`option ${daily === d.xp ? 'selected' : ''}`} onClick={() => setDaily(d.xp)} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{d.label}</span><span className="muted">{d.mins}</span>
            </button>
          ))}
        </div>
      )}
      {step === 4 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><Character id="adaeze" size={90} /><div className="bubble"><strong>Commit to a streak.</strong> People who set one are far more likely to keep going.</div></div>
          {[7, 14, 30].map((t) => (
            <button key={t} className={`option ${target === t ? 'selected' : ''}`} onClick={() => setTarget(t)} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{t} day spotlight</span><span className="muted">{t === 7 ? 'Good start' : t === 14 ? 'Committed' : 'Unstoppable'}</span>
            </button>
          ))}
          <p className="small muted" style={{ margin: '6px 0 0' }}>Your first lesson starts right away. It takes about 4 minutes and uses your microphone.</p>
        </div>
      )}

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button className="btn" disabled={(step === 1 && !name.trim()) || (step === 2 && !goal)} onClick={() => { if (step < 4) { setStep(step + 1) } else { unlock(); finish() } }}>
          {step === 0 ? 'Get started' : step === 4 ? 'Take the stage' : 'Continue'}
        </button>
      </div>
    </div>
  )
}
