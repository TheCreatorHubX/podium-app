import { Fragment, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import InstallCard from '../components/InstallCard'
import { ACTS, ACT_TITLES } from '../content'
import { useStore } from '../lib/store'
import { isAdmin } from '../lib/admin'
import { Character } from '../components/Characters'
import { CheckIcon, LockIcon, MirrorIcon, PillarIcon, StarIcon } from '../components/Icons'

const OFFSETS = [0, 56, 84, 56, 0, -56, -84, -56]

export default function Home() {
  const { state, update } = useStore()
  const nav = useNavigate()
  const admin = isAdmin()
  useEffect(() => { if (state.focus !== 'stage') update((s) => ({ ...s, focus: 'stage' })) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const all = ACTS.flatMap((act) => act.scenes.flatMap((sc) => sc.lessons.map((l) => ({ act, scene: sc, lesson: l }))))
  const firstOpen = all.findIndex(({ lesson }) => !state.lessons[lesson.id])
  const currentIdx = firstOpen === -1 ? all.length : firstOpen
  const current = all[Math.min(currentIdx, all.length - 1)]
  const rehearsed = (actId: string) => state.takes.some((t) => t.rehearsal === actId || (actId === 'act1' && t.prompt.startsWith('Rehearsal: introduce')))

  let idx = -1
  return (
    <>
      <TopBar />
      <div className="screen" style={{ paddingTop: 6 }}>
        <InstallCard dismissible />
        {admin && <button className="btn ghost" onClick={() => nav('/admin')} style={{ padding: '8px 12px', fontSize: 13 }}>Backstage: course inspector</button>}
        <div className="unit-banner" style={{ position: 'sticky', top: 8, zIndex: 4 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#FFD98A' }}>Act {current.act.number} · Scene {current.scene.number}</div>
            <div className="display" style={{ fontSize: 24 }}>{current.scene.title}</div>
          </div>
          <Character id="orato" size={58} />
        </div>

        {ACTS.map((act) => {
          const actLessons = act.scenes.flatMap((s) => s.lessons)
          const actDone = actLessons.every((l) => state.lessons[l.id])
          const actStarted = actLessons.some((l) => state.lessons[l.id]) || all.findIndex((x) => x.act.id === act.id) <= currentIdx
          const done = rehearsed(act.id)
          return (
            <Fragment key={act.id}>
              <div style={{ textAlign: 'center', marginTop: 8, opacity: actStarted ? 1 : 0.55 }}>
                <div className="eyebrow">Act {act.number}</div>
                <div className="display" style={{ fontSize: 30 }}>{act.title}</div>
                <div className="muted small">{act.source}</div>
              </div>
              <div className="path">
                {act.scenes.map((sc) => (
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
                          <button className={`node ${status}`} disabled={status === 'locked' && !admin} onClick={() => nav(status === 'locked' ? `/lesson/${l.id}?preview=1` : `/lesson/${l.id}`)} aria-label={`${l.title}${status === 'locked' ? ' (locked)' : ''}`}>
                            {status === 'current' ? <PillarIcon size={38} /> : status === 'locked' ? <LockIcon /> : status === 'gold' ? <StarIcon size={30} color="#6C0000" /> : <CheckIcon />}
                          </button>
                          <span className="node-label">{l.title}</span>
                        </div>
                      )
                    })}
                  </Fragment>
                ))}
                {act.rehearsal && (
                  <div className="node-wrap">
                    {actDone && !done && <div className="spot" />}
                    <button className={`node rehearsal ${done ? 'done' : actDone ? 'current' : 'locked'}`} disabled={!actDone && !admin}
                      onClick={() => nav(`/mirror?rehearsal=${act.id}`)} aria-label={`Act ${act.number} Rehearsal: a recorded speech`}>
                      {actDone ? <MirrorIcon color={done ? '#0b2b28' : '#6C0000'} /> : <LockIcon />}
                    </button>
                    <span className="node-label">Act {act.number} Rehearsal</span>
                  </div>
                )}
              </div>
            </Fragment>
          )
        })}

        {ACT_TITLES.slice(ACTS.length).map((t, i) => (
          <div key={t} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: 0.6 }}>
            <div>
              <div className="eyebrow" style={{ color: 'var(--text-4)' }}>Act {i + ACTS.length + 1}</div>
              <div className="display" style={{ fontSize: 20 }}>{t}</div>
            </div>
            <LockIcon />
          </div>
        ))}
        {ACTS.length < ACT_TITLES.length && <p className="muted small" style={{ textAlign: 'center' }}>More Acts open as the course is written.</p>}
        {ACTS.length >= ACT_TITLES.length && <p className="muted small" style={{ textAlign: 'center' }}>Opening Night is the final curtain. Finish it to graduate from the Podium.</p>}
      </div>
    </>
  )
}
