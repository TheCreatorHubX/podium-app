import { useEffect, useMemo, useState } from 'react'
import { ACTS } from '../content'
import { amIAdmin, cloudEnabled, getUser, supabase } from '../lib/cloud'

type Summary = { users: number; signed_up: number; active_today: number; active_7d: number; active_30d: number; lessons: number; speeches: number; speak_minutes: number; avg_streak: number | null; avg_wpm: number | null; avg_fillers_per_min: number | null }
type Daily = { day: string; active_users: number; new_users: number; lessons: number; speeches: number; speak_minutes: number }
type LessonRow = { lesson_id: string; starts: number; completions: number; learners: number; avg_accuracy: number | null; avg_seconds: number | null }
type ExRow = { lesson_id: string; ex_index: number; ex_type: string; attempts: number; first_try_correct: number }
type Profile = { id: string; name: string; goal: string; email: string | null; xp: number; streak: number; stars: number; lessons_done: number; takes_count: number; speak_seconds: number; current_lesson: string | null; created_at: string; last_seen_at: string }
type Ev = { id: number; name: string; props: Record<string, unknown>; created_at: string }

const LESSON_META = Object.fromEntries(ACTS.flatMap((a) => a.scenes.flatMap((s) => s.lessons.map((l) => [l.id, { act: a.number, scene: s.number, title: s.title, lesson: l }]))))
const ago = (iso: string) => { const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago` }
const label = (id: string | null) => !id ? '–' : id === 'finished' ? 'Finished' : LESSON_META[id] ? `A${LESSON_META[id].act} S${LESSON_META[id].scene}` : id

function Tile({ k, v, sub }: { k: string; v: string | number; sub?: string }) {
  return <div className="card" style={{ padding: 12 }}><div className="muted" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{k}</div><div className="display" style={{ fontSize: 28 }}>{v}</div>{sub && <div className="muted" style={{ fontSize: 11 }}>{sub}</div>}</div>
}

/** One-series daily bar chart with hover readout. */
function Bars({ data, field, title, unit }: { data: Daily[]; field: keyof Daily; title: string; unit: string }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...data.map((d) => Number(d[field])))
  const total = data.reduce((n, d) => n + Number(d[field]), 0)
  const h = hover !== null ? data[hover] : null
  return (
    <div className="card" style={{ padding: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div style={{ fontWeight: 700 }}>{title}</div>
        <div className="muted small">{h ? `${new Date(h.day).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}: ${h[field]} ${unit}` : field === 'active_users' ? `about ${Math.round(total / Math.max(1, data.length))} a day, last ${data.length} days` : `${Math.round(total * 10) / 10} ${unit}, last ${data.length} days`}</div>
      </div>
      <svg viewBox={`0 0 ${data.length * 10} 64`} width="100%" height="80" preserveAspectRatio="none" role="img" aria-label={`${title} per day`} onMouseLeave={() => setHover(null)}>
        <line x1="0" x2={data.length * 10} y1="63.5" y2="63.5" stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {data.map((d, i) => {
          const v = Number(d[field]); const bh = v ? Math.max(2, (v / max) * 60) : 0
          return (
            <g key={d.day} onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)}>
              <rect x={i * 10} y="0" width="10" height="64" fill="transparent" />
              <rect x={i * 10 + 1.5} y={63 - bh} width="7" height={bh} rx="1.5" fill={hover === i ? '#FFD27A' : 'var(--amber)'} />
            </g>
          )
        })}
      </svg>
      <div className="muted" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
        <span>{data[0] && new Date(data[0].day).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span><span>Today</span>
      </div>
    </div>
  )
}

function UserDetail({ p, onClose }: { p: Profile; onClose: () => void }) {
  const [events, setEvents] = useState<Ev[] | null>(null)
  useEffect(() => {
    void supabase!.from('events').select('id,name,props,created_at').eq('user_id', p.id).order('created_at', { ascending: false }).limit(200).then(({ data }) => setEvents((data as Ev[]) ?? []))
  }, [p.id])
  const takes = (events ?? []).filter((e) => e.name === 'take_saved')
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '85vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div><div className="display" style={{ fontSize: 24 }}>{p.name || 'Unnamed'}</div><div className="muted small">{p.email ?? 'Guest'} · joined {new Date(p.created_at).toLocaleDateString()} · seen {ago(p.last_seen_at)}</div></div>
          <button className="link-btn" onClick={onClose}>Close</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          <Tile k="XP" v={p.xp} /><Tile k="Streak" v={p.streak} /><Tile k="Lessons" v={p.lessons_done} />
          <Tile k="Speeches" v={p.takes_count} /><Tile k="Spoken" v={`${Math.round(p.speak_seconds / 60)}m`} /><Tile k="Now on" v={label(p.current_lesson)} />
        </div>
        {p.goal && <div className="small"><b>Goal:</b> {p.goal}</div>}
        {takes.length > 0 && (
          <div>
            <div className="eyebrow">Speech metrics</div>
            <table className="small" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr className="muted" style={{ textAlign: 'left' }}><th>When</th><th>Secs</th><th>WPM</th><th>Fillers</th><th>Clarity</th><th>Delivery</th></tr></thead>
              <tbody>{takes.slice(0, 12).map((t) => <tr key={t.id}><td>{ago(t.created_at)}</td><td>{String(t.props.seconds)}</td><td>{String(t.props.wpm ?? '–')}</td><td>{String(t.props.fillers ?? '–')}</td><td>{String(t.props.clarity ?? '–')}</td><td>{String(t.props.delivery ?? '–')}</td></tr>)}</tbody>
            </table>
          </div>
        )}
        <div>
          <div className="eyebrow">Recent activity</div>
          {events === null ? <div className="muted small">Loading…</div> : events.length === 0 ? <div className="muted small">No activity yet.</div> :
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {events.filter((e) => e.name !== 'exercise_result').slice(0, 40).map((e) => (
                <div key={e.id} className="small" style={{ display: 'flex', justifyContent: 'space-between', gap: 8, borderBottom: '1px solid var(--line)', padding: '4px 0' }}>
                  <span><b>{e.name.replace(/_/g, ' ')}</b> {typeof e.props.lessonId === 'string' ? `· ${label(e.props.lessonId)} ${LESSON_META[e.props.lessonId]?.title ?? ''}` : ''}{e.props.accuracy !== undefined ? ` · ${e.props.accuracy}%` : ''}</span>
                  <span className="muted">{ago(e.created_at)}</span>
                </div>
              ))}
            </div>}
        </div>
      </div>
    </div>
  )
}

export default function AdminData({ tab }: { tab: 'analytics' | 'users' }) {
  const [access, setAccess] = useState<'checking' | 'yes' | 'no'>('checking')
  const [email, setEmail] = useState<string | null>(null)
  const [summary, setSummary] = useState<Summary | null>(null)
  const [daily, setDaily] = useState<Daily[]>([])
  const [lessons, setLessons] = useState<LessonRow[]>([])
  const [exercises, setExercises] = useState<ExRow[]>([])
  const [users, setUsers] = useState<Profile[]>([])
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'last_seen_at' | 'xp' | 'streak' | 'created_at'>('last_seen_at')
  const [open, setOpen] = useState<Profile | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    if (!cloudEnabled) return
    void (async () => {
      const u = await getUser(); setEmail(u?.email ?? null)
      setAccess((await amIAdmin()) ? 'yes' : 'no')
    })()
  }, [])

  useEffect(() => {
    if (access !== 'yes' || !supabase) return
    void (async () => {
      const [s, d, l, x, p] = await Promise.all([
        supabase.rpc('admin_summary'), supabase.rpc('admin_daily', { days: 30 }), supabase.rpc('admin_lessons'), supabase.rpc('admin_exercises'),
        supabase.from('profiles').select('id,name,goal,email,xp,streak,stars,lessons_done,takes_count,speak_seconds,current_lesson,created_at,last_seen_at').order('last_seen_at', { ascending: false }).limit(1000),
      ])
      const e = s.error || d.error || l.error || x.error || p.error
      if (e) setErr(e.message)
      setSummary((s.data as Summary[] | null)?.[0] ?? null); setDaily((d.data as Daily[]) ?? []); setLessons((l.data as LessonRow[]) ?? [])
      setExercises((x.data as ExRow[]) ?? []); setUsers((p.data as Profile[]) ?? [])
    })()
  }, [access])

  const shownUsers = useMemo(() => {
    const t = q.trim().toLowerCase()
    return users.filter((u) => !t || u.name.toLowerCase().includes(t) || (u.email ?? '').toLowerCase().includes(t))
      .sort((a, b) => sort === 'xp' || sort === 'streak' ? b[sort] - a[sort] : b[sort].localeCompare(a[sort]))
  }, [users, q, sort])

  if (!cloudEnabled) return <div className="card small">The database is not connected yet. Once the Supabase project is linked, users and analytics appear here.</div>
  if (access === 'checking') return <div className="muted small">Checking your access…</div>
  if (access === 'no') return (
    <div className="card small" style={{ lineHeight: 1.5 }}>
      {email ? <>You are signed in as <b>{email}</b>, which is not an admin account.</> : <>You are browsing as a guest.</>} To see user data, sign in with the admin account on the <b>Me</b> page.
      Admin rights are granted in the database, so they can’t be switched on from the app.
    </div>
  )
  if (err) return <div className="card small" style={{ color: '#ff8a8c' }}>Could not load data: {err}</div>

  if (tab === 'users') return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        <input aria-label="Search users" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, padding: 10, borderRadius: 12, border: '2px solid var(--line)', background: 'var(--stage-3)', color: 'var(--cream)' }} />
        <select aria-label="Sort users" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} style={{ borderRadius: 12, background: 'var(--stage-3)', color: 'var(--cream)', border: '2px solid var(--line)' }}>
          <option value="last_seen_at">Recent</option><option value="created_at">Newest</option><option value="xp">XP</option><option value="streak">Streak</option>
        </select>
      </div>
      <div className="muted small">{shownUsers.length} of {users.length} users. Tap one for their activity and speech metrics.</div>
      {shownUsers.map((u) => (
        <button key={u.id} className="card" onClick={() => setOpen(u)} style={{ textAlign: 'left', color: 'inherit', display: 'flex', justifyContent: 'space-between', gap: 8, padding: 12 }}>
          <span style={{ minWidth: 0 }}>
            <span style={{ fontWeight: 700, display: 'block' }}>{u.name || 'Unnamed'} {!u.email && <span className="muted" style={{ fontSize: 11 }}>guest</span>}</span>
            <span className="muted" style={{ fontSize: 12 }}>{u.email ?? 'no email'} · seen {ago(u.last_seen_at)}</span>
          </span>
          <span style={{ textAlign: 'right', fontSize: 12, whiteSpace: 'nowrap' }}>{u.xp} XP · 🔥{u.streak}<br /><span className="muted">{u.lessons_done} lessons · {label(u.current_lesson)}</span></span>
        </button>
      ))}
      {open && <UserDetail p={open} onClose={() => setOpen(null)} />}
    </>
  )

  const hardest = exercises.filter((x) => x.attempts >= 3).sort((a, b) => a.first_try_correct - b.first_try_correct).slice(0, 8)
  const lessonRows = ACTS.flatMap((a) => a.scenes.flatMap((s) => s.lessons.map((l) => ({ id: l.id, act: a.number, scene: s.number, title: s.title, row: lessons.find((r) => r.lesson_id === l.id) }))))
  const maxLearners = Math.max(1, ...lessonRows.map((r) => r.row?.learners ?? 0))

  return (
    <>
      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          <Tile k="Users" v={summary.users} sub={`${summary.signed_up} with email`} />
          <Tile k="Active today" v={summary.active_today} sub={`${summary.active_7d} this week · ${summary.active_30d} this month`} />
          <Tile k="Lessons completed" v={summary.lessons} />
          <Tile k="Speeches recorded" v={summary.speeches} sub={`${summary.speak_minutes} minutes spoken`} />
          <Tile k="Average streak" v={summary.avg_streak ?? '–'} sub="among active streaks" />
          <Tile k="Speaking pace" v={summary.avg_wpm ? `${summary.avg_wpm} wpm` : '–'} sub={summary.avg_fillers_per_min !== null ? `${summary.avg_fillers_per_min} fillers per minute` : undefined} />
        </div>
      )}
      {daily.length > 0 && <>
        <Bars data={daily} field="active_users" title="Daily active learners" unit="learners" />
        <Bars data={daily} field="new_users" title="New learners" unit="new" />
        <Bars data={daily} field="lessons" title="Lessons completed" unit="lessons" />
        <Bars data={daily} field="speak_minutes" title="Minutes spoken in the Mirror" unit="min" />
      </>}
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 700 }}>Course funnel</div>
        <div className="muted small" style={{ marginBottom: 8 }}>Learners who finished each lesson, with completion rate (finishes ÷ starts) and average first-try accuracy.</div>
        {lessonRows.map((r) => (
          <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '46px 1fr 74px', gap: 6, alignItems: 'center', fontSize: 11, padding: '2px 0' }} title={`${r.title}: ${r.row?.learners ?? 0} learners, ${r.row?.starts ?? 0} starts`}>
            <span className="muted">A{r.act} S{r.scene}</span>
            <span style={{ position: 'relative', height: 14 }}>
              <span style={{ position: 'absolute', inset: 0, width: `${((r.row?.learners ?? 0) / maxLearners) * 100}%`, background: 'var(--amber)', borderRadius: '0 4px 4px 0', minWidth: r.row?.learners ? 2 : 0 }} />
              <span style={{ position: 'relative', paddingLeft: 4, fontWeight: 700, color: 'var(--cream)', mixBlendMode: 'normal' }}>{r.row?.learners ?? 0}</span>
            </span>
            <span className="muted" style={{ textAlign: 'right' }}>{r.row?.starts ? `${Math.round((r.row.completions / r.row.starts) * 100)}%` : '–'} · {r.row?.avg_accuracy ?? '–'}{r.row?.avg_accuracy != null ? '%' : ''}</span>
          </div>
        ))}
      </div>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 700 }}>Hardest exercises</div>
        <div className="muted small" style={{ marginBottom: 8 }}>Lowest first-try success, with at least 3 attempts. Good candidates for rewording.</div>
        {hardest.length === 0 ? <div className="muted small">Not enough attempts yet.</div> : hardest.map((x) => {
          const m = LESSON_META[x.lesson_id]; const ex = m?.lesson.exercises[x.ex_index] as { prompt?: string; title?: string } | undefined
          return <div key={`${x.lesson_id}-${x.ex_index}`} className="small" style={{ borderTop: '1px solid var(--line)', padding: '6px 0' }}><b>{x.first_try_correct}%</b> · {label(x.lesson_id)} · {x.ex_type} · {x.attempts} tries<br /><span className="muted">{ex?.prompt ?? ex?.title ?? ''}</span></div>
        })}
      </div>
    </>
  )
}
