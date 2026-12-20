import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Character } from '../components/Characters'
import { CloseIcon } from '../components/Icons'
import { useStore } from '../lib/store'
import { track } from '../lib/cloud'
import BookCover from '../reading/BookCover'
import { patchBook, removeBook, setStatus, placeFor } from '../reading/actions'
import { isSkipped, minutesFor, niceDate, percent } from '../reading/plan'
import { deleteText } from '../reading/storage'
import { forgetBook } from '../reading/useBook'

/** One book: highlights, takeaways, things tried, chapters, and shelf actions. */
export default function ReadingBook() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, update } = useStore()
  const book = state.reading.books.find((b) => b.id === id)
  const [tab, setTab] = useState<'highlights' | 'takeaways' | 'chapters'>('highlights')
  const [confirm, setConfirm] = useState<null | 'down' | 'delete'>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [note, setNote] = useState('')
  if (!book) return <div className="screen"><p>That book is not on your shelf.</p><button className="btn" onClick={() => nav('/reading')}>Back</button></div>

  const minutes = Math.round(book.sittings.reduce((n, s) => n + s.seconds, 0) / 60)
  const q = book.sittings.reduce((a, s) => ({ c: a.c + s.correct, t: a.t + s.total }), { c: 0, t: 0 })
  const days = new Set(book.sittings.map((s) => s.day)).size
  const canOpen = book.status === 'shelved' || book.status === 'next' ? placeFor({ ...state.reading, books: state.reading.books.filter((b) => b.id !== book.id) }) === 'reading' : false

  return (
    <div className="screen">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => nav('/reading')} aria-label="Back" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <div className="eyebrow">{book.status === 'reading' ? 'Reading now' : book.status === 'next' ? 'Up next' : book.status === 'done' ? 'Finished' : 'Put down'}</div>
        <span style={{ width: 44 }} />
      </div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <BookCover title={book.title} author={book.author} size={92} done={book.status === 'done'} />
        <div style={{ minWidth: 0 }}>
          <h1 className="display" style={{ fontSize: 24 }}>{book.title}</h1>
          {book.author && <div className="muted small">{book.author}</div>}
          <div className="small" style={{ marginTop: 6, color: 'var(--text-2)' }}>{percent(book)}% · {book.words.toLocaleString()} words · added {new Date(book.addedAt).toLocaleDateString()}</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
        <div className="metric"><b>{book.sittings.length}</b><span>Sittings</span></div>
        <div className="metric"><b>{days}</b><span>days</span></div>
        <div className="metric"><b>{minutes}</b><span>minutes</span></div>
        <div className="metric"><b style={{ color: 'var(--teal)' }}>{q.t ? Math.round((q.c / q.t) * 100) : 0}%</b><span>recall</span></div>
      </div>

      <div className="tabs" role="tablist">
        {(['highlights', 'takeaways', 'chapters'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>{t}{t === 'highlights' ? ` ${book.highlights.length}` : t === 'takeaways' ? ` ${book.takeaways.length + book.tries.length}` : ''}</button>)}
      </div>

      {tab === 'highlights' && (book.highlights.length === 0
        ? <p className="small muted">Tap a sentence while you read to highlight it. Highlights come back in your Daily Review.</p>
        : [...book.highlights].sort((a, b) => a.block - b.block).map((h) => (
          <div key={h.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="quote-card">{h.text || <span className="muted">(text kept on the phone it was made on)</span>}</div>
            {editing === h.id ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why this matters to me…" autoFocus />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="chip" onClick={() => { update((s) => patchBook(s, book.id, (b) => ({ ...b, highlights: b.highlights.map((x) => (x.id === h.id ? { ...x, note: note.trim() || undefined } : x)) }))); setEditing(null) }}>Save note</button>
                  <button className="chip" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
                <span className="small" style={{ color: 'var(--text-2)', fontStyle: h.note ? 'italic' : 'normal' }}>{h.note ?? ''}</span>
                <span style={{ display: 'flex', gap: 4, flex: 'none' }}>
                  <button className="link-btn" style={{ padding: 4 }} onClick={() => { setEditing(h.id); setNote(h.note ?? '') }}>{h.note ? 'Edit note' : 'Add note'}</button>
                  <button className="link-btn" style={{ padding: 4 }} onClick={() => update((s) => { const n = patchBook(s, book.id, (b) => ({ ...b, highlights: b.highlights.filter((x) => x.id !== h.id) })); return { ...n, reading: { ...n.reading, review: n.reading.review.filter((c) => c.id !== `h-${book.id}-${h.id}`) } } })}>Remove</button>
                </span>
              </div>
            )}
          </div>
        )))}

      {tab === 'takeaways' && (
        <>
          {book.takeaways.length === 0 && book.tries.length === 0 && <p className="small muted">After each Sitting you can write one line in your own words. They collect here, and on your Final Bow.</p>}
          {book.takeaways.map((t, k) => <div key={k} className="card" style={{ padding: 12 }}><div className="small muted">{niceDate(t.day)}</div><div style={{ marginTop: 4, lineHeight: 1.5 }}>{t.text || '(kept on the phone it was written on)'}</div></div>)}
          {book.tries.length > 0 && <div className="eyebrow" style={{ marginTop: 6 }}>Things you tried</div>}
          {book.tries.map((t, k) => (
            <div key={`t${k}`} className="card" style={{ padding: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 20 }}>{t.done ? '✅' : t.done === false ? '◻️' : '⏳'}</span>
              <div style={{ flex: 1 }}><div style={{ lineHeight: 1.4 }}>{t.text}</div><div className="small muted">{book.chapters[t.chapter]?.title}</div></div>
            </div>
          ))}
        </>
      )}

      {tab === 'chapters' && book.chapters.map((c, i) => isSkipped(c) ? null : (
        <div key={i} className="card" style={{ padding: 12, display: 'flex', gap: 10, alignItems: 'center', borderColor: book.readUpTo >= c.end ? 'rgba(46,196,182,.45)' : 'var(--line)' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700 }}>{c.title || `Chapter ${i + 1}`}</div>
            <div className="small muted">{minutesFor(c.words)} min{book.taught.includes(i) ? ' · taught back ✓' : ''}</div>
          </div>
          {book.readUpTo >= c.end && !book.taught.includes(i) && (
            <button className="chip" style={{ fontSize: 12, flex: 'none' }} onClick={() => nav(`/mirror?teach=${book.id}:${i}&prompt=${encodeURIComponent(`Teach back “${c.title}” in 60 seconds: the main idea, why it matters, and one example.`)}`)}>Teach it</button>
          )}
        </div>
      ))}

      <div style={{ flex: 1 }} />
      {book.status === 'reading' && <button className="btn ghost" onClick={() => setConfirm('down')}>Put this book down</button>}
      {(book.status === 'shelved' || book.status === 'next') && (
        canOpen ? <button className="btn" onClick={() => { update((s) => setStatus(s, book.id, 'reading')); nav('/reading') }}>Start reading this now</button>
          : <p className="small muted" style={{ textAlign: 'center', margin: 0 }}>Your open slots are full. Finish your current book to open this one.</p>
      )}
      <button className="link-btn" onClick={() => setConfirm('delete')}>Remove from this phone</button>

      {confirm && (
        <div className="modal-bg" onClick={() => setConfirm(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id="adaeze" mood="sad" size={80} />
              <h2 className="display" style={{ fontSize: 22 }}>{confirm === 'down' ? 'Put this book down?' : 'Remove this book?'}</h2>
            </div>
            <p className="small muted" style={{ margin: 0 }}>{confirm === 'down'
              ? 'It is fine to stop a book that is not serving you. It moves off your desk, keeps your place, and your next book opens. You can pick it up again later.'
              : 'This deletes the book, its highlights and its notes from this phone. Your streak and XP stay.'}</p>
            <button className="btn" onClick={() => setConfirm(null)}>Keep it</button>
            <button className="btn ghost" onClick={async () => {
              if (confirm === 'down') { update((s) => setStatus(s, book.id, 'shelved')); track('book_put_down', { bookId: book.id, pct: percent(book) }) }
              else { await deleteText(book.id); forgetBook(book.id); update((s) => removeBook(s, book.id)); track('book_removed', { bookId: book.id }) }
              nav('/reading', { replace: true })
            }}>{confirm === 'down' ? 'Put it down' : 'Remove it'}</button>
          </div>
        </div>
      )}
    </div>
  )
}
