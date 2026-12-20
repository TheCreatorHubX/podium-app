import { useEffect, useMemo, useState } from 'react'
import { cloudEnabled, supabase } from '../lib/cloud'

type Ev = { user_id: string; name: string; props: Record<string, unknown>; created_at: string }
type Prof = { id: string; name: string; email: string | null }

const NAMES = ['sitting_complete', 'sitting_quit', 'book_added', 'book_finished', 'review_done', 'try_checkin', 'book_import_failed', 'book_put_down']
const lagosDay = (iso: string) => new Date(new Date(iso).getTime() + 60 * 60 * 1000).toISOString().slice(0, 10)

function Tile({ k, v, sub }: { k: string; v: string | number; sub?: string }) {
  return <div className="card" style={{ padding: 12 }}><div className="muted" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{k}</div><div className="display" style={{ fontSize: 28 }}>{v}</div>{sub && <div className="muted" style={{ fontSize: 11 }}>{sub}</div>}</div>
}

/** Backstage > Reading: who reads, how much, and which books get finished. Reads only progress events, never book text. */
export default function AdminReading() {
  const [ev, setEv] = useState<Ev[] | null>(null)
  const [profiles, setProfiles] = useState<Map<string, Prof>>(new Map())
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    if (!cloudEnabled || !supabase) return
    const since = new Date(Date.now() - 30 * 86400000).toISOString()
    void supabase.from('events').select('user_id,name,props,created_at').in('name', NAMES).gte('created_at', since).order('created_at', { ascending: false }).limit(1000)
      .then(({ data, error }) => { if (error) setErr(error.message); else setEv((data as Ev[]) ?? []) })
    void supabase.from('profiles').select('id,name,email').then(({ data }) => setProfiles(new Map(((data as Prof[]) ?? []).map((p) => [p.id, p]))))
  }, [])

  const m = useMemo(() => {
    if (!ev) return null
    const week = Date.now() - 7 * 86400000
    const sit = ev.filter((e) => e.name === 'sitting_complete')
    const sit7 = sit.filter((e) => new Date(e.created_at).getTime() > week)
    const n = (e: Ev, k: string) => Number(e.props[k] ?? 0)
    const correct = sit.reduce((a, e) => a + n(e, 'correct'), 0)
    const total = sit.reduce((a, e) => a + n(e, 'total'), 0)
    const quits = ev.filter((e) => e.name === 'sitting_quit').length
    const days = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 86400000).toISOString().slice(0, 10))
    const perDay = days.map((d) => sit.filter((e) => lagosDay(e.created_at) === d).length)
    // books: title from book_added, progress from sittings
    const books = new Map<string, { title: string; author: string; user: string; added: string; sittings: number; minutes: number; finished: boolean; last: string }>()
    ev.filter((e) => e.name === 'book_added').forEach((e) => {
      const id = String(e.props.bookId ?? '')
      if (!id) return
      books.set(id, { title: String(e.props.title ?? 'Untitled'), author: String(e.props.author ?? ''), user: e.user_id, added: e.created_at, sittings: 0, minutes: 0, finished: false, last: e.created_at })
    })
    sit.forEach((e) => {
      const id = String(e.props.bookId); const b = books.get(id) ?? { title: '(added before this month)', author: '', user: e.user_id, added: '', sittings: 0, minutes: 0, finished: false, last: e.created_at }
      b.sittings++; b.minutes += n(e, 'seconds') / 60; if (e.created_at > b.last) b.last = e.created_at; books.set(id, b)
    })
    ev.filter((e) => e.name === 'book_finished').forEach((e) => { const b = books.get(String(e.props.bookId)); if (b) b.finished = true })
    const readers = new Map<string, { sittings: number; minutes: number; last: string; days: Set<string> }>()
    sit.forEach((e) => { const r = readers.get(e.user_id) ?? { sittings: 0, minutes: 0, last: e.created_at, days: new Set() }; r.sittings++; r.minutes += n(e, 'seconds') / 60; r.days.add(lagosDay(e.created_at)); if (e.created_at > r.last) r.last = e.created_at; readers.set(e.user_id, r) })
    return {
      readers7: new Set(sit7.map((e) => e.user_id)).size,
      sittings7: sit7.length,
      minutes7: Math.round(sit7.reduce((a, e) => a + n(e, 'seconds'), 0) / 60),
      added: ev.filter((e) => e.name === 'book_added').length,
      finished: ev.filter((e) => e.name === 'book_finished').length,
      recall: total ? Math.round((correct / total) * 100) : null,
      quitRate: sit.length + quits ? Math.round((quits / (sit.length + quits)) * 100) : 0,
      reviews: ev.filter((e) => e.name === 'review_done').length,
      tries: ev.filter((e) => e.name === 'try_checkin'),
      failed: ev.filter((e) => e.name === 'book_import_failed'),
      days, perDay, books: [...books.entries()].sort((a, b) => b[1].last.localeCompare(a[1].last)),
      readers: [...readers.entries()].sort((a, b) => b[1].last.localeCompare(a[1].last)),
    }
  }, [ev])

  if (!cloudEnabled) return <p className="muted small">The cloud is off, so there is nothing to show.</p>
  if (err) return <p className="small" style={{ color: '#ff8a8c' }}>Could not load reading data: {err}</p>
  if (!m) return <p className="muted small">Loading…</p>
  const max = Math.max(1, ...m.perDay)
  const name = (id: string) => profiles.get(id)?.name || profiles.get(id)?.email || 'Guest'
  const ago = (iso: string) => { const d = Math.round((Date.now() - new Date(iso).getTime()) / 86400000); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d}d ago` }
  const triedYes = m.tries.filter((e) => e.props.done === true).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
        <Tile k="Readers" v={m.readers7} sub="last 7 days" />
        <Tile k="Sittings" v={m.sittings7} sub="last 7 days" />
        <Tile k="Minutes" v={m.minutes7} sub="last 7 days" />
        <Tile k="Books added" v={m.added} sub="30 days" />
        <Tile k="Finished" v={m.finished} sub="30 days" />
        <Tile k="Recall" v={m.recall === null ? '–' : `${m.recall}%`} sub="first try right" />
        <Tile k="Stopped early" v={`${m.quitRate}%`} sub="of Sittings started" />
        <Tile k="Reviews" v={m.reviews} sub="30 days" />
        <Tile k="Tried it" v={m.tries.length ? `${triedYes}/${m.tries.length}` : '–'} sub="Try This check-ins" />
      </div>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><div style={{ fontWeight: 700 }}>Sittings finished per day</div><div className="muted small">last 30 days</div></div>
        <svg viewBox="0 0 300 64" width="100%" height="80" preserveAspectRatio="none" role="img" aria-label="Sittings per day">
          {m.perDay.map((v, i) => { const h = v ? Math.max(2, (v / max) * 60) : 0; return <rect key={i} x={i * 10 + 1.5} y={63 - h} width="7" height={h} rx="1.5" fill="var(--amber)"><title>{`${m.days[i]}: ${v}`}</title></rect> })}
          <line x1="0" x2="300" y1="63.5" y2="63.5" stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="eyebrow">Readers</div>
      {m.readers.length === 0 ? <p className="muted small">No Sittings finished in the last 30 days.</p> : (
        <table className="small" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr className="muted" style={{ textAlign: 'left' }}><th>Reader</th><th>Sittings</th><th>Days</th><th>Min</th><th>Last</th></tr></thead>
          <tbody>{m.readers.map(([id, r]) => <tr key={id} style={{ borderTop: '1px solid var(--line)' }}><td style={{ padding: '6px 0' }}>{name(id)}</td><td>{r.sittings}</td><td>{r.days.size}</td><td>{Math.round(r.minutes)}</td><td>{ago(r.last)}</td></tr>)}</tbody>
        </table>
      )}
      <div className="eyebrow">Books</div>
      {m.books.length === 0 ? <p className="muted small">No books yet.</p> : m.books.map(([id, b]) => (
        <div key={id} className="card" style={{ padding: 10, display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ minWidth: 0 }}><div style={{ fontWeight: 700 }}>{b.title}{b.finished ? ' ✓' : ''}</div><div className="muted small">{b.author ? `${b.author} · ` : ''}{name(b.user)}</div></div>
          <div className="small" style={{ textAlign: 'right', flex: 'none' }}><div>{b.sittings} Sittings · {Math.round(b.minutes)} min</div><div className="muted">{ago(b.last)}</div></div>
        </div>
      ))}
      {m.failed.length > 0 && (
        <>
          <div className="eyebrow">Files that would not open ({m.failed.length})</div>
          {m.failed.slice(0, 8).map((e, i) => <div key={i} className="small muted">{name(e.user_id)} · .{String(e.props.type)} · {String(e.props.reason)}</div>)}
        </>
      )}
      <p className="muted small" style={{ margin: 0 }}>Book text never leaves the reader’s phone. This page shows titles and progress only.</p>
    </div>
  )
}
