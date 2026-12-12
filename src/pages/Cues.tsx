import TopBar from '../components/TopBar'
import { Character } from '../components/Characters'
import { ChestIcon } from '../components/Icons'
import { dailyCues, useStore } from '../lib/store'
import { chestOpen } from '../lib/sound'

export default function Cues() {
  const { state, claimCues } = useStore()
  const cues = dailyCues(state)
  const all = cues.every((c) => c.value >= c.target)
  const now = new Date()
  const hoursLeft = 23 - now.getHours()
  return (
    <>
      <TopBar />
      <div className="screen">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Character id="compere" size={96} />
          <div>
            <div className="eyebrow">Resets in {hoursLeft}h {59 - now.getMinutes()}m</div>
            <h1 className="display" style={{ fontSize: 32 }}>Daily Cues</h1>
          </div>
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
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <ChestIcon size={52} open={state.cues.claimed} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800 }}>Prop box</div>
            <div className="muted small">{state.cues.claimed ? 'Opened today. +25 Stars' : 'Finish all three cues to open it'}</div>
          </div>
          {all && !state.cues.claimed && <button className="btn teal" style={{ width: 'auto', height: 46 }} onClick={() => { claimCues(); chestOpen() }}>Open</button>}
        </div>
        <div className="card" style={{ opacity: 0.65 }}>
          <div className="eyebrow" style={{ color: 'var(--text-4)' }}>Monthly Medal · coming soon</div>
          <div style={{ fontWeight: 700, marginTop: 4 }}>Festive December: give a 60-second toast in the Mirror</div>
        </div>
      </div>
    </>
  )
}
