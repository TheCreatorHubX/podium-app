import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import { Character } from '../components/Characters'
import { useStore } from '../lib/store'

/** Placeholder for The Reading Room until the reading wing ships. */
export default function ReadingSoon() {
  const nav = useNavigate()
  const { state, update } = useStore()
  useEffect(() => { if (state.focus !== 'reading') update((s) => ({ ...s, focus: 'reading' })) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <TopBar />
      <div className="screen" style={{ paddingTop: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Character id="adaeze" size={84} />
          <div>
            <div className="eyebrow">Podium Reading</div>
            <h1 className="display" style={{ fontSize: 32 }}>The Reading Room</h1>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="eyebrow">Opening soon</div>
          <p style={{ margin: 0, lineHeight: 1.55, color: 'var(--text-2)' }}>Bring a book you keep meaning to finish. We break it into short daily Sittings, keep your streak going, and help you remember what you read. Your book stays on your phone.</p>
          <p style={{ margin: 0, lineHeight: 1.55, color: 'var(--text-2)' }}>Your streak is already running. While the doors open, keep it alive in one of the other wings.</p>
        </div>
        <button className="btn" onClick={() => nav('/chess')}>Visit the Board Room (chess)</button>
        <button className="btn ghost" onClick={() => nav('/')}>Visit the Stage (public speaking)</button>
      </div>
    </>
  )
}
