import { useNavigate } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { addDays, dayKey, useStore } from '../lib/store'
import { readingDays } from '../reading/actions'

/** Reading numbers: minutes per day, runs, books, recall. */
export default function ReadingStats() {
  const nav = useNavigate()
  const { state } = useStore()
  const r = state.reading
  const today = dayKey()
  const span = Array.from({ length: 28 }, (_, i) => addDays(today, i - 27))
  const mins = span.map((d) => Math.round((r.secondsByDay[d] ?? 0) / 60))
  const max = Math.max(r.pace, ...mins)
  const days = readingDays(r)
  // longest run of consecutive reading days, and the current one
  const sorted = [...days].sort()
  let best = 0, run = 0, prev = ''
  for (const d of sorted) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d }
  let current = 0
  for (let d = days.has(today) ? today : addDays(today, -1); days.has(d); d = addDays(d, -1)) current++
  const words = Object.values(r.wordsByDay).reduce((a, b) => a + b, 0)
  const totalMin = Math.round(Object.values(r.secondsByDay).reduce((a, b) => a + b, 0) / 60)
  const all = r.books.flatMap((b) => b.sittings)
  const q = all.reduce((a, s) => ({ c: a.c + s.correct, t: a.t + s.total }), { c: 0, t: 0 })
  const year = String(new Date().getFullYear())
  const finishedYear = r.books.filter((b) => b.status === 'done' && b.finishedAt && new Date(b.finishedAt).getFullYear() === Number(year)).length

  return (
    <div className="screen">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={() => nav('/reading')} aria-label="Back" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <h1 className="display" style={{ fontSize: 28 }}>Your reading</h1>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
        <div className="metric"><b style={{ color: 'var(--amber)' }}>{current}</b><span>reading days in a row</span></div>
        <div className="metric"><b>{best}</b><span>longest run</span></div>
        <div className="metric"><b>{finishedYear}</b><span>books in {year}</span></div>
        <div className="metric"><b>{totalMin}</b><span>minutes read</span></div>
        <div className="metric"><b>{words >= 10000 ? `${Math.round(words / 1000)}k` : words}</b><span>words read</span></div>
        <div className="metric"><b style={{ color: 'var(--teal)' }}>{q.t ? Math.round((q.c / q.t) * 100) : 0}%</b><span>recall</span></div>
      </div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div className="eyebrow">Minutes a day</div>
          <div className="small muted">last 4 weeks · goal {r.pace} min</div>
        </div>
        <svg viewBox={`0 0 ${span.length * 10} 70`} width="100%" height="110" preserveAspectRatio="none" role="img" aria-label="Minutes read per day, last 4 weeks" style={{ marginTop: 10 }}>
          <line x1="0" x2={span.length * 10} y1={66 - (r.pace / max) * 62} y2={66 - (r.pace / max) * 62} stroke="#2EC4B6" strokeDasharray="3 3" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          {mins.map((m, i) => { const h = m ? Math.max(2, (m / max) * 62) : 0; return <rect key={i} x={i * 10 + 1.5} y={66 - h} width="7" height={h} rx="1.5" fill={span[i] === today ? '#FBB000' : m >= r.pace ? '#C98A00' : 'var(--stage-4)'}><title>{`${span[i]}: ${m} min`}</title></rect> })}
          <line x1="0" x2={span.length * 10} y1="66.5" y2="66.5" stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="muted" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}><span>4 weeks ago</span><span>Today</span></div>
      </div>
      <p className="small muted" style={{ margin: 0 }}>Your Spotlight streak counts any day you practise in Podium, including reading. Reading days in a row counts only days with a finished Sitting.</p>
    </div>
  )
}
