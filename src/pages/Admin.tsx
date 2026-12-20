import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ACTS } from '../content'
import { CHESS_FAMILIES } from '../chess/course'
import type { Exercise } from '../content/types'
import { ADMIN_CODE, isAdmin, setAdmin } from '../lib/admin'
import { useStore } from '../lib/store'
import { CloseIcon } from '../components/Icons'
import AdminReading from '../components/AdminReading'
import AdminData from '../components/AdminData'

const TYPE_LABEL: Record<Exercise['type'], string> = {
  learn: 'Learn', choice: 'Choice', match: 'Match', order: 'Order', 'speak-line': 'Say a line', 'speak-open': 'Speak',
  write: 'Write', breathe: 'Breathe', camera: 'Camera', 'speak-pace': 'Pace',
  'c-learn': 'Board idea', 'c-tap': 'Tap the board', 'c-choice': 'Board question', 'c-move': 'Find the move',
}

export default function Admin() {
  const nav = useNavigate()
  const { state } = useStore()
  const [ok, setOk] = useState(isAdmin())
  const [code, setCode] = useState('')
  const [err, setErr] = useState(false)
  const [open, setOpen] = useState<string | null>(ACTS[0].id)
  const [tab, setTab] = useState<'course' | 'analytics' | 'users' | 'reading'>('course')

  if (!ok) {
    return (
      <div className="screen" style={{ justifyContent: 'center' }}>
        <div className="eyebrow">Backstage</div>
        <h1 className="display" style={{ fontSize: 32, margin: 0 }}>Admin access</h1>
        <form onSubmit={(e) => { e.preventDefault(); if (code.trim() === ADMIN_CODE) { setAdmin(true); setOk(true) } else setErr(true) }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input aria-label="Admin code" type="password" value={code} onChange={(e) => { setCode(e.target.value); setErr(false) }} placeholder="Admin code"
            style={{ padding: 14, borderRadius: 14, border: '2px solid var(--line)', background: 'var(--stage-3)', color: 'var(--cream)', fontSize: 16 }} />
          {err && <p className="small" style={{ color: '#ff8a8c', margin: 0 }}>That code is not right.</p>}
          <button className="btn" type="submit">Enter backstage</button>
          <button className="btn ghost" type="button" onClick={() => nav('/')}>Back to the stage</button>
        </form>
      </div>
    )
  }

  const totals = ACTS.reduce((t, a) => {
    const ls = a.scenes.flatMap((s) => s.lessons)
    return { scenes: t.scenes + a.scenes.length, lessons: t.lessons + ls.length, ex: t.ex + ls.reduce((n, l) => n + l.exercises.length, 0) }
  }, { scenes: 0, lessons: 0, ex: 0 })

  return (
    <div className="screen">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div className="eyebrow">Backstage</div>
          <h1 className="display" style={{ fontSize: 30, margin: 0 }}>Course inspector</h1>
        </div>
        <button onClick={() => nav('/')} aria-label="Close admin" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
      </div>
      <div className="tabs" role="tablist" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
        {(['course', 'analytics', 'users', 'reading'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t === 'course' ? 'Course' : t === 'analytics' ? 'Analytics' : t === 'users' ? 'Users' : 'Reading'}</button>)}
      </div>
      {(tab === 'analytics' || tab === 'users') && <AdminData tab={tab} />}
      {tab === 'reading' && <AdminReading />}
      {tab === 'course' && <>
      <p className="muted small" style={{ margin: 0 }}>
        {ACTS.length} Acts · {totals.scenes} Scenes · {totals.lessons} lessons · {totals.ex} exercises. Previews don’t spend Breath or save progress,
        and you can skip any exercise. While admin mode is on, every node on the Stage is also open.
      </p>

      {[...ACTS, ...CHESS_FAMILIES].map((act) => (
        <div key={act.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button onClick={() => setOpen(open === act.id ? null : act.id)} style={{ background: 'none', border: 'none', color: 'inherit', textAlign: 'left', padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>
              <span className="eyebrow">{act.id.startsWith('cf') ? `Chess · Family ${act.number}` : `Act ${act.number}`}</span>
              <span className="display" style={{ display: 'block', fontSize: 22 }}>{act.title}</span>
            </span>
            <span className="muted small">{act.scenes.length} scenes {open === act.id ? '▴' : '▾'}</span>
          </button>
          {open === act.id && (
            <>
              {act.scenes.map((sc) => sc.lessons.map((l) => {
                const rec = state.lessons[l.id]
                return (
                  <div key={l.id} style={{ display: 'flex', gap: 10, alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700 }}>Scene {sc.number}: {sc.title}</div>
                      <div className="muted small">{l.title}{rec ? ` · done, best ${rec.bestAccuracy}%` : ''}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                        {l.exercises.map((e, i) => <span key={i} style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 6, background: 'var(--stage-3)', border: '1px solid var(--line)' }}>{TYPE_LABEL[e.type]}</span>)}
                      </div>
                    </div>
                    <Link className="btn" to={`/lesson/${l.id}?preview=1`} style={{ width: 'auto', padding: '10px 14px', fontSize: 14, textDecoration: 'none' }}>Preview</Link>
                  </div>
                )
              }))}
              {act.rehearsal && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 10 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>Act {act.number} Rehearsal</div>
                    <div className="muted small">{act.rehearsal.seconds}s recorded speech</div>
                  </div>
                  <Link className="btn ghost" to={`/mirror?rehearsal=${act.id}`} style={{ width: 'auto', padding: '10px 14px', fontSize: 14, textDecoration: 'none' }}>Open</Link>
                </div>
              )}
            </>
          )}
        </div>
      ))}

      </>}

      <button className="link-btn" onClick={() => { setAdmin(false); nav('/') }}>Turn off admin mode on this device</button>
    </div>
  )
}
