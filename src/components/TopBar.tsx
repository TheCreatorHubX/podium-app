import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BREATH_MAX, useStore } from '../lib/store'
import { BreathIcon, SpotlightIcon, StarIcon } from './Icons'
import { Character } from './Characters'

export default function TopBar() {
  const { state } = useStore()
  const nav = useNavigate()
  const [info, setInfo] = useState<null | 'breath' | 'stars'>(null)
  const today = new Date()
  const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const litToday = state.lastStreakDay === key
  return (
    <>
      <div className="topbar">
        <button className="stat" onClick={() => nav('/me')} aria-label={`${state.streak} day streak`} style={{ color: litToday ? 'var(--amber)' : 'var(--text-4)' }}>
          <SpotlightIcon lit={litToday} />{state.streak}
        </button>
        <button className="stat" onClick={() => setInfo('stars')} aria-label={`${state.stars} stars`}><StarIcon />{state.stars}</button>
        <button className="stat" onClick={() => setInfo('breath')} aria-label={`${state.breath} breath`}><BreathIcon />{state.breath}</button>
      </div>
      {info && (
        <div className="modal-bg" onClick={() => setInfo(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id={info === 'breath' ? 'echo' : 'orato'} size={80} />
              <div>
                <h2 className="display" style={{ fontSize: 26 }}>{info === 'breath' ? `Breath ${state.breath}/${BREATH_MAX}` : `${state.stars} Stars`}</h2>
                <p className="muted small" style={{ margin: '4px 0 0' }}>
                  {info === 'breath'
                    ? 'Each tap exercise uses one Breath. Five right in a row gives one back. Breath refills by one every 20 minutes. Speaking and the Mirror never cost Breath.'
                    : 'Earn Stars from streak milestones and Daily Cues. The Box Office, where you spend them on Understudies and outfits, opens soon.'}
                </p>
              </div>
            </div>
            <button className="btn" onClick={() => setInfo(null)}>Got it</button>
          </div>
        </div>
      )}
    </>
  )
}
