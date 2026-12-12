import { Fragment } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import { act1, ACT_TITLES } from '../content/act1'
import { useStore } from '../lib/store'
import { Character } from '../components/Characters'
import { CheckIcon, LockIcon, MirrorIcon, PillarIcon, StarIcon } from '../components/Icons'

const OFFSETS = [0, 56, 84, 56, 0, -56, -84, -56]

export default function Home() {
  const { state } = useStore()
  const nav = useNavigate()

  const lessons = act1.scenes.flatMap((sc) => sc.lessons.map((l) => ({ scene: sc, lesson: l })))
  const firstOpen = lessons.findIndex(({ lesson }) => !state.lessons[lesson.id])
  const currentIdx = firstOpen === -1 ? lessons.length : firstOpen
  const current = lessons[Math.min(currentIdx, lessons.length - 1)]
  const rehearsalUnlocked = currentIdx >= lessons.length
  const rehearsalDone = state.takes.some((t) => t.prompt.startsWith('Rehearsal'))

  let idx = -1
  return (
    <>
      <TopBar />
      <div className="screen" style={{ paddingTop: 6 }}>
        <div className="unit-banner">
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#FFD98A' }}>Act {act1.number} · Scene {current.scene.number}</div>
            <div className="display" style={{ fontSize: 24 }}>{current.scene.title}</div>
          </div>
          <Character id="orato" size={58} />
        </div>

        <div className="path">
          {act1.scenes.map((sc) => (
            <Fragment key={sc.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', color: 'var(--text-4)', fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>
                <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />Scene {sc.number}: {sc.title}<div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              </div>
              {sc.lessons.map((l) => {
                idx++
                const rec = state.lessons[l.id]
                const status = rec?.gold ? 'gold' : rec ? 'done' : idx === currentIdx ? 'current' : 'locked'
                const x = OFFSETS[idx % OFFSETS.length]
                return (
                  <div key={l.id} className="node-wrap" style={{ transform: `translateX(${x}px)` }}>
                    {status === 'current' && <div className="spot" />}
                    {status === 'current' && <span className="start-tag">START</span>}
                    <button className={`node ${status}`} disabled={status === 'locked'} onClick={() => nav(`/lesson/${l.id}`)} aria-label={`${l.title}${status === 'locked' ? ' (locked)' : ''}`}>
                      {status === 'current' ? <PillarIcon size={38} /> : status === 'locked' ? <LockIcon /> : status === 'gold' ? <StarIcon size={30} color="#6C0000" /> : <CheckIcon />}
                    </button>
                    <span className="node-label">{l.title}</span>
                  </div>
                )
              })}
            </Fragment>
          ))}
          <div className="node-wrap">
            {rehearsalUnlocked && !rehearsalDone && <div className="spot" />}
            <button className={`node rehearsal ${rehearsalDone ? 'done' : rehearsalUnlocked ? 'current' : 'locked'}`} disabled={!rehearsalUnlocked}
              onClick={() => nav('/mirror?rehearsal=act1')} aria-label="Act 1 Rehearsal: a recorded speech">
              {rehearsalUnlocked ? <MirrorIcon color={rehearsalDone ? '#0b2b28' : '#6C0000'} /> : <LockIcon />}
            </button>
            <span className="node-label">Rehearsal: your first full take</span>
          </div>
        </div>

        {ACT_TITLES.slice(1).map((t, i) => (
          <div key={t} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: 0.6 }}>
            <div>
              <div className="eyebrow" style={{ color: 'var(--text-4)' }}>Act {i + 2}</div>
              <div className="display" style={{ fontSize: 20 }}>{t}</div>
            </div>
            <LockIcon />
          </div>
        ))}
        <p className="muted small" style={{ textAlign: 'center' }}>Acts 2 to 8 open as the course is written.</p>
      </div>
    </>
  )
}
