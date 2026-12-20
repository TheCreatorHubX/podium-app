import { useRef, useState } from 'react'
import { Character } from '../components/Characters'
import { useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import { extractBook, ExtractError } from './extract'
import { saveText } from './storage'
import { addBook, placeFor, uid } from './actions'
import { isSkipped, minutesFor, prepare, planSittings } from './plan'
import { PACES, type Extracted } from './types'
import BookCover from './BookCover'

export const ACCEPT = '.pdf,.epub,.docx,.txt,.md,application/pdf,application/epub+zip,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain'

/** Upload a book, see how it was understood, choose a pace, start. */
export default function AddBook({ onClose, onAdded }: { onClose: () => void; onAdded: (id: string) => void }) {
  const { state, update } = useStore()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState<number | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [x, setX] = useState<Extracted | null>(null)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [pace, setPace] = useState(state.reading.pace)
  const place = placeFor(state.reading)

  const pick = async (f: File | undefined) => {
    if (!f) return
    setErr(null); setBusy(0)
    try {
      const out = await extractBook(f, (p) => setBusy(p))
      setX(out); setTitle(out.title); setAuthor(out.author)
      sfx.pageTurn()
    } catch (e) {
      const why = e instanceof Error ? e.message : String(e)
      setErr(e instanceof ExtractError ? e.message : /password/i.test(why) ? 'This PDF is locked with a password. Unlock it and try again.' : `We could not open that file. (${why.slice(0, 120)})`)
      sfx.wrong()
      track('book_import_failed', { type: f.name.split('.').pop()?.toLowerCase(), reason: e instanceof Error ? e.message.slice(0, 80) : 'unknown' })
    } finally { setBusy(null) }
  }

  const start = async () => {
    if (!x || !place) return
    const id = uid()
    const book = { ...x, title: title.trim() || x.title, author: author.trim() }
    setBusy(1)
    try { await saveText(id, x.blocks) } catch { setErr('Your phone did not let us save the book. Free some space and try again.'); setBusy(null); return }
    update((s) => { const n = addBook(s, id, book, place); return { ...n, reading: { ...n.reading, pace } } })
    track('book_added', { bookId: id, format: x.format, words: x.words, chapters: x.chapters.filter((c) => !isSkipped(c)).length, title: book.title.slice(0, 80), author: book.author.slice(0, 60), status: place, pace })
    sfx.unlock()
    onAdded(id)
  }

  const chapters = x ? x.chapters.filter((c) => !isSkipped(c)) : []
  const sittings = x ? planSittings({ chapters: x.chapters, readUpTo: 0 }, prepare(x.blocks), pace).length : 0

  return (
    <div className="modal-bg" onClick={busy === null ? onClose : undefined}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '92dvh', overflow: 'auto' }}>
        {!x && (
          <>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id="adaeze" size={84} />
              <div>
                <div className="eyebrow">Add a book</div>
                <h2 className="display" style={{ fontSize: 26 }}>Which book will you finish?</h2>
              </div>
            </div>
            {!place ? (
              <p className="small" style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.5 }}>Your shelf is full: every open slot has a book and Up Next has two waiting. Finish a book (or put one down) to make room. That is the deal that gets books finished.</p>
            ) : (
              <>
                <p className="small" style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.5 }}>PDF, EPUB, Word or a text file. Your book is read and arranged on this phone and never leaves it. Books bought on Kindle or Apple Books are locked by the store and can’t be opened here.</p>
                {place === 'next' && <p className="small" style={{ margin: 0, color: 'var(--amber)', fontWeight: 700 }}>Your open slot is taken, so this one goes Up Next and opens when you finish your current book.</p>}
                <input ref={input} type="file" accept={ACCEPT} hidden onChange={(e) => void pick(e.target.files?.[0])} />
                {busy !== null
                  ? <div className="card" style={{ textAlign: 'center' }}><div style={{ fontWeight: 800 }}>Reading your book… {Math.round(busy * 100)}%</div><div className="bar" style={{ marginTop: 10 }}><div style={{ width: `${busy * 100}%` }} /></div></div>
                  : <button className="btn" onClick={() => input.current?.click()}>Choose a file</button>}
              </>
            )}
            {err && <p className="small" style={{ color: '#ff8a8c', margin: 0 }}>{err}</p>}
            <button className="btn ghost" onClick={onClose} disabled={busy !== null}>Not now</button>
          </>
        )}
        {x && (
          <>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <BookCover title={title || x.title} author={author} size={86} />
              <div style={{ minWidth: 0 }}>
                <div className="eyebrow">Ready to read</div>
                <div className="small muted">{x.words.toLocaleString()} words · {chapters.length} chapters · about {x.words / 230 < 90 ? `${Math.round(x.words / 230)} minutes` : `${Math.round(x.words / 230 / 60)} hours`} of reading</div>
              </div>
            </div>
            <label className="small" style={{ fontWeight: 700 }}>Title<input type="text" value={title} onChange={(e) => setTitle(e.target.value)} style={{ marginTop: 6 }} /></label>
            <label className="small" style={{ fontWeight: 700 }}>Author<input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Optional" style={{ marginTop: 6 }} /></label>
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>How long a day?</div>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${PACES.length}, minmax(0, 1fr))`, gap: 6 }} role="radiogroup" aria-label="Minutes a day">
                {PACES.map((p) => <button key={p} role="radio" aria-checked={pace === p} className={`option ${pace === p ? 'selected' : ''}`} style={{ textAlign: 'center', padding: '10px 4px' }} onClick={() => setPace(p)}>{p}m</button>)}
              </div>
              <p className="small" style={{ margin: '8px 0 0', color: 'var(--text-2)' }}>That makes <b style={{ color: 'var(--amber)' }}>{sittings} Sittings</b>, so about {sittings} days if you read one a day. You can always read more.</p>
            </div>
            <details className="card" style={{ padding: 12 }}>
              <summary style={{ fontWeight: 700, cursor: 'pointer' }}>Chapters we found ({chapters.length})</summary>
              <ol className="small" style={{ margin: '8px 0 0', paddingLeft: 20, lineHeight: 1.6, color: 'var(--text-2)' }}>
                {chapters.map((c) => <li key={c.start}>{c.title} <span className="muted">· {minutesFor(c.words)} min</span></li>)}
              </ol>
            </details>
            {err && <p className="small" style={{ color: '#ff8a8c', margin: 0 }}>{err}</p>}
            <button className="btn" onClick={() => void start()} disabled={busy !== null}>{place === 'next' ? 'Put it Up Next' : 'Start reading'}</button>
            <button className="btn ghost" onClick={() => { setX(null); setErr(null) }}>Choose another file</button>
          </>
        )}
      </div>
    </div>
  )
}
