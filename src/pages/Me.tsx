import { Link } from 'react-router-dom'
import TopBar from '../components/TopBar'
import { Character, CHARACTER_NAMES, type CharacterId } from '../components/Characters'
import { addDays, dayKey, useStore } from '../lib/store'
import { fmtTime } from '../lib/recorder'
import { useState } from 'react'
import InstallCard from '../components/InstallCard'
import Account from '../components/Account'
import { isAdmin } from '../lib/admin'
import { setSoundOn, soundOn, unlock } from '../lib/sound'

export default function Me() {
  const { state, update, reset } = useStore()
  const [sound, setSound] = useState(soundOn())
  const today = dayKey()
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const maxXp = Math.max(state.dailyGoalXp, ...last7.map((d) => state.xpByDay[d] ?? 0))
  const spoken = state.takes.reduce((a, t) => a + t.seconds, 0)
  return (
    <>
      <TopBar />
      <div className="screen">
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: 'var(--maroon)', border: '3px solid var(--amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--display)', fontSize: 30, color: '#FFF6E8' }}>{(state.name || 'P')[0].toUpperCase()}</div>
          <div>
            <h1 className="display" style={{ fontSize: 30 }}>{state.name || 'Orator'}</h1>
            <div className="muted small">Goal: {state.goal || 'Speak with clarity'}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
          <div className="metric"><b style={{ color: 'var(--amber)' }}>{state.streak}</b><span>day spotlight</span></div>
          <div className="metric"><b>{state.xp}</b><span>total XP</span></div>
          <div className="metric"><b>{fmtTime(spoken)}</b><span>spoken in the Mirror</span></div>
          <div className="metric"><b style={{ color: 'var(--teal)' }}>{state.understudies}</b><span>Understudies ready</span></div>
        </div>

        <div className="card">
          <div className="eyebrow">XP this week</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 110, marginTop: 12 }}>
            {last7.map((d) => {
              const v = state.xpByDay[d] ?? 0
              return (
                <div key={d} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                  <span className="small" style={{ fontWeight: 700 }}>{v || ''}</span>
                  <div style={{ width: '100%', height: `${(v / maxXp) * 70}%`, minHeight: 3, borderRadius: 6, background: d === today ? 'var(--amber)' : 'var(--stage-4)' }} />
                  <span className="muted" style={{ fontSize: 11 }}>{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][new Date(d + 'T12:00').getDay()]}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="card">
          <div className="eyebrow">Personal bests</div>
          <p style={{ margin: '8px 0 0' }}>Fewest fillers a minute (30s+ take): <strong>{state.personalBests.fewestFillersPerMin === null ? '–' : state.personalBests.fewestFillersPerMin.toFixed(1)}</strong></p>
          <p style={{ margin: '6px 0 0' }}>Longest take: <strong>{fmtTime(state.personalBests.longestTakeSecs)}</strong></p>
        </div>

        <div className="card">
          <div className="eyebrow">Halls</div>
          <p style={{ margin: '8px 0 0' }} className="small">Weekly Halls (Town Hall up to the Podium) open when student accounts launch, so you compete with real classmates.</p>
        </div>

        <div className="card">
          <div className="eyebrow">The company</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, marginTop: 10 }}>
            {(Object.keys(CHARACTER_NAMES) as CharacterId[]).map((id) => (
              <div key={id} style={{ textAlign: 'center' }}><Character id={id} size={70} /><div style={{ fontSize: 10, fontWeight: 700 }}>{CHARACTER_NAMES[id]}</div></div>
            ))}
          </div>
        </div>

        <Account />
        <InstallCard />

        <label className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600 }}>
          Sound effects and vibration
          <input type="checkbox" checked={sound} onChange={(e) => { setSoundOn(e.target.checked); setSound(e.target.checked); if (e.target.checked) unlock() }} style={{ width: 24, height: 24, accentColor: '#FBB000' }} />
        </label>
        <label className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600 }}>
          Light mode
          <input type="checkbox" checked={state.theme === 'light'} onChange={(e) => update((s) => ({ ...s, theme: e.target.checked ? 'light' : 'dark' }))} style={{ width: 24, height: 24, accentColor: '#FBB000' }} />
        </label>
        <button className="link-btn" onClick={() => { if (confirm('Erase all progress on this device?')) reset() }}>Reset my progress</button>
        {isAdmin() && <Link to="/video" className="link-btn" style={{ textAlign: 'center' }}>Video Room (test)</Link>}
        <Link to="/admin" className="link-btn" style={{ textAlign: 'center', opacity: 0.6 }}>Backstage (admin)</Link>
      </div>
    </>
  )
}
