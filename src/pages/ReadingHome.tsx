import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import InstallCard from '../components/InstallCard'
import { Character } from '../components/Characters'
import { CheckIcon, LockIcon, StarIcon } from '../components/Icons'
import { addDays, dayKey, useStore } from '../lib/store'
import { isAdmin } from '../lib/admin'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import AddBook, { ACCEPT } from '../reading/AddBook'
import BookCover from '../reading/BookCover'
import { useBookText, forgetBook } from '../reading/useBook'
import { dueCards, finishedCount, patchBook, readingDays, removeBook, setStatus, upNext } from '../reading/actions'
import RoomSwitch from '../study/RoomSwitch'
import { chapterOf, finishDate, isSkipped, minutesFor, niceDate, openSlots, percent, planSittings, type Sitting } from '../reading/plan'
import { extractBook } from '../reading/extract'
import { deleteText, saveText } from '../reading/storage'
import { PACES, type BookMeta } from '../reading/types'

export function Ring({ pct, size = 64 }: { pct: number; size?: number }) {
  const r = size / 2 - 5
  const c = 2 * Math.PI * r
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--stage-4)" strokeWidth="7" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ringg)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        <defs><linearGradient id="ringg"><stop offset="0" stopColor="#E3262A" /><stop offset="1" stopColor="#FBB000" /></linearGradient></defs>
      </svg>
      <b>{pct}%</b>
    </div>
  )
}

/** The text is missing on this device (new phone, cleared browser): re-add the same file to continue. */
function Reattach({ book }: { book: BookMeta }) {
  const { update } = useStore()
  const input = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const pick = async (f?: File) => {
    if (!f) return
    setMsg('Reading the file…')
    try {
      const x = await extractBook(f)
      if (Math.abs(x.words - book.words) > Math.max(200, book.words * 0.03)) { setMsg('That looks like a different book or edition. Pick the same file you started with.'); return }
      await saveText(book.id, x.blocks)
      forgetBook(book.id)
      update((s) => patchBook(s, book.id, (b) => ({ ...b, chapters: x.chapters, blocks: x.blocks.length })))
      location.reload()
    } catch { setMsg('We could not open that file.') }
  }
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderColor: 'rgba(251,176,0,.45)' }}>
      <div style={{ fontWeight: 800 }}>Your progress is here, but the book isn’t on this device</div>
      <div className="small muted">Books stay on the phone they were added on. Add the same file again and you carry on from where you stopped.</div>
      <input ref={input} type="file" accept={ACCEPT} hidden onChange={(e) => void pick(e.target.files?.[0])} />
      <button className="btn" onClick={() => input.current?.click()}>Add the file again</button>
      {msg && <div className="small" style={{ color: 'var(--amber)' }}>{msg}</div>}
    </div>
  )
}

/** The chapter-by-chapter path: done Sittings, today's, and the ones ahead. */
function BookPath({ book, upcoming, onOpen }: { book: BookMeta; upcoming: Sitting[]; onOpen: (s: Sitting | null, done?: { start: number; end: number }) => void }) {
  const today = dayKey()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {book.chapters.map((ch, ci) => {
        if (isSkipped(ch)) return null
        const done = book.sittings.filter((x) => x.start >= ch.start && x.start < ch.end)
        const ahead = upcoming.filter((u) => chapterOf(book.chapters, u.start) === ci)
        const current = !!upcoming[0] && chapterOf(book.chapters, upcoming[0].start) === ci
        const complete = book.readUpTo >= ch.end
        if (!done.length && !ahead.length && !complete) {
          // a short chapter read in the same Sitting as the one before it
          return <div key={ci} className="chapter-card" style={{ padding: '10px 14px', opacity: 0.75 }}><div className="small muted">Also in that Sitting</div><div className="display" style={{ fontSize: 16 }}>{ch.title}</div></div>
        }
        const allNodes = [...done.map((d) => ({ d, u: null as Sitting | null })), ...ahead.map((u) => ({ d: null, u }))]
        return (
          <div key={ci} className="chapter-card" style={{ borderColor: current ? 'var(--amber)' : complete ? 'rgba(46,196,182,.5)' : 'var(--line)', boxShadow: current ? '0 0 0 3px rgba(251,176,0,.16)' : undefined, opacity: !current && !complete && ahead.length ? 0.82 : 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' }}>
              <div style={{ minWidth: 0 }}>
                <div className="eyebrow" style={{ color: complete ? 'var(--teal)' : current ? 'var(--amber)' : 'var(--text-4)' }}>{complete ? 'Chapter done' : current ? 'You are here' : `Chapter ${ci + 1}`}</div>
                <div className="display" style={{ fontSize: 18, marginTop: 2 }}>{ch.title}</div>
              </div>
              <div className="small muted" style={{ flex: 'none' }}>{minutesFor(ch.words)} min</div>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              {allNodes.map(({ d, u }, k) => {
                if (d) {
                  const perfect = d.total > 0 && d.correct === d.total
                  return <button key={`d${k}`} className={`read-node ${perfect ? 'gold' : 'done'}`} onClick={() => onOpen(null, d)} aria-label={`Read again: Sitting from ${d.day}`} title={d.day === today ? 'Read today' : `Read ${niceDate(d.day)}`}>{perfect ? <StarIcon size={20} color="#6C0000" /> : <CheckIcon size={20} />}</button>
                }
                const isNow = u === upcoming[0]
                const last = u === upcoming[upcoming.length - 1]
                return <button key={`u${k}`} className={`read-node ${isNow ? 'current' : 'locked'} ${last ? 'finale' : ''}`} onClick={() => onOpen(isNow ? u : null)} aria-label={isNow ? 'Start today’s Sitting' : 'Locked Sitting'} title={`${minutesFor(u!.words)} min`}>
                  {isNow ? <span style={{ fontWeight: 900, color: '#6C0000', fontSize: 12 }}>GO</span> : last ? <StarIcon size={18} color="#8a6a6a" /> : <LockIcon />}
                </button>
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function ReadingHome() {
  const { state, update } = useStore()
  const nav = useNavigate()
  const r = state.reading
  const today = dayKey()
  const admin = isAdmin()
  const open = r.books.filter((b) => b.status === 'reading')
  const [sel, setSel] = useState<string | null>(open[0]?.id ?? null)
  const book = open.find((b) => b.id === sel) ?? open[0]
  const [modal, setModal] = useState<null | 'add' | 'intro' | 'pace' | 'locked' | 'delete'>(r.introSeen || r.books.length ? null : 'intro')
  const { book: text, missing } = useBookText(book?.id)

  useEffect(() => { if (state.focus !== 'reading') update((s) => ({ ...s, focus: 'reading' })) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const upcoming = useMemo(() => (book && text ? planSittings(book, text.prep, r.pace) : []), [book, text, r.pace])
  const doneToday = !!book?.sittings.some((x) => x.day === today)
  const due = dueCards(r)
  const days = readingDays(r)
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const finished = r.books.filter((b) => b.status === 'done')
  const next = upNext(r)
  const slots = openSlots(finishedCount(r))
  // yesterday's (or older) "try this" still waiting for a check-in
  const pendingTry = r.books.flatMap((b) => b.tries.map((t, i) => ({ b, t, i }))).find(({ t }) => t.done === null && t.day < today)
  // a finished chapter not yet taught back
  const teach = book ? book.chapters.map((c, i) => ({ c, i })).filter(({ c, i }) => !isSkipped(c) && book.readUpTo >= c.end && !book.taught.includes(i)).pop() : undefined

  const openSitting = (s: Sitting | null, done?: { start: number; end: number }) => {
    if (!book) return
    if (done) { nav(`/reading/sit/${book.id}?re=${done.start}-${done.end}`); return }
    if (s) { sfx.pageTurn(); nav(`/reading/sit/${book.id}`); return }
    setModal('locked')
  }

  const answerTry = (done: boolean) => {
    if (!pendingTry) return
    if (done) sfx.correct(); else sfx.tap()
    track('try_checkin', { done })
    update((s) => patchBook(s, pendingTry.b.id, (b) => ({ ...b, tries: b.tries.map((t, i) => (i === pendingTry.i ? { ...t, done } : t)) })))
  }

  return (
    <>
      <TopBar />
      <div className="screen" style={{ paddingTop: 6 }}>
        <InstallCard dismissible />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Character id="adaeze" size={74} />
          <div style={{ flex: 1 }}>
            <div className="eyebrow">Podium Reading</div>
            <h1 className="display" style={{ fontSize: 32 }}>The Reading Room</h1>
            <div className="muted small">{finished.length} finished · {slots} open {slots === 1 ? 'slot' : 'slots'}{slots < 3 ? ` · finish ${slots === 1 ? 'a book' : `${3 - finished.length} more`} to unlock another` : ''}</div>
          </div>
        </div>

        <RoomSwitch on="books" />

        {open.length > 1 && (
          <div className="tabs" style={{ gridTemplateColumns: `repeat(${open.length}, minmax(0, 1fr))` }} role="tablist">
            {open.map((b) => <button key={b.id} role="tab" aria-selected={b.id === book?.id} onClick={() => setSel(b.id)} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', padding: '0 8px' }}>{b.title}</button>)}
          </div>
        )}

        {!book && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', textAlign: 'center', padding: 22, borderColor: 'rgba(251,176,0,.4)', background: 'linear-gradient(160deg, rgba(108,0,0,.45), rgba(26,7,7,.1))' }}>
            <div style={{ display: 'flex', gap: 10, transform: 'rotate(-4deg)' }}>
              <BookCover title="The book you keep meaning to finish" size={78} />
            </div>
            <div className="display" style={{ fontSize: 24 }}>{finished.length ? 'Ready for the next one?' : 'Bring a book you keep meaning to finish'}</div>
            <p className="small" style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.55 }}>We break it into short daily Sittings in the author’s own words, quiz you lightly so it sticks, and keep your streak alive. It all happens on your phone.</p>
            <button className="btn" onClick={() => setModal('add')}>Add a book</button>
            <div className="small muted">PDF · EPUB · Word · Text</div>
          </div>
        )}

        {book && (
          <>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, borderColor: 'rgba(251,176,0,.4)', background: 'linear-gradient(160deg, rgba(108,0,0,.5), rgba(26,7,7,.15))' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <button onClick={() => nav(`/reading/book/${book.id}`)} style={{ background: 'none', border: 'none', padding: 0 }} aria-label="Book details"><BookCover title={book.title} author={book.author} size={74} /></button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="display" style={{ fontSize: 20, lineHeight: 1.1 }}>{book.title}</div>
                  {book.author && <div className="small muted">{book.author}</div>}
                  <div className="small" style={{ marginTop: 6, color: 'var(--text-2)' }}>
                    {upcoming.length ? <>Finish by <b style={{ color: 'var(--amber)' }}>{niceDate(finishDate(upcoming.length, doneToday))}</b></> : 'Last pages done'}
                  </div>
                  <button className="link-btn" style={{ padding: '4px 0', color: 'var(--amber)' }} onClick={() => setModal('pace')}>{r.pace} min a day · change</button>
                </div>
                <Ring pct={percent(book)} />
              </div>
              {missing ? <Reattach book={book} /> : (
                <button className={`btn ${doneToday ? 'teal' : ''}`} onClick={() => openSitting(upcoming[0] ?? null)} disabled={!upcoming.length}>
                  {!text ? 'Opening…' : doneToday ? `Read one more · ${minutesFor(upcoming[0]?.words ?? 0)} min` : `Today’s Sitting · ${minutesFor(upcoming[0]?.words ?? 0)} min`}
                </button>
              )}
              {doneToday && <div className="small" style={{ textAlign: 'center', color: 'var(--teal)', fontWeight: 700, marginTop: -4 }}>Today’s reading is done. Your streak is safe.</div>}
              <button className="link-btn" style={{ padding: 0, marginTop: -6, fontSize: 12 }} onClick={() => setModal('delete')}>Not for me · delete this book</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <button className="card" onClick={() => nav('/reading/review')} style={{ textAlign: 'left', color: 'var(--cream)', display: 'flex', flexDirection: 'column', gap: 6, borderColor: due.length ? 'rgba(251,176,0,.5)' : 'var(--line)' }}>
                <div className="eyebrow" style={{ color: due.length ? 'var(--amber)' : 'var(--teal)' }}>{due.length ? 'Daily Review' : 'Review done ✓'}</div>
                <div className="display" style={{ fontSize: 30, lineHeight: 1 }}>{due.length}</div>
                <div className="small muted">{due.length ? `card${due.length === 1 ? '' : 's'} to remember · 2 min` : r.review.length ? 'Nothing due. Back tomorrow.' : 'Highlights you make come back here.'}</div>
              </button>
              <button className="card" onClick={() => nav('/reading/stats')} style={{ textAlign: 'left', color: 'var(--cream)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="eyebrow">Reading week</div>
                <div className="week" style={{ gap: 3 }}>
                  {week.map((d) => <div key={d} className={`day ${days.has(d) ? 'done' : ''}`} style={{ width: 16, height: 16 }} title={d} />)}
                </div>
                <div className="small muted">{Math.round(Object.entries(r.secondsByDay).filter(([d]) => d >= week[0]).reduce((n, [, v]) => n + v, 0) / 60)} min this week · stats</div>
              </button>
            </div>

            {pendingTry && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderColor: 'rgba(46,196,182,.5)' }}>
                <div className="eyebrow" style={{ color: 'var(--teal)' }}>You said you’d try this</div>
                <div className="quote-card" style={{ fontSize: 16 }}>{pendingTry.t.text}</div>
                <div className="small muted">From “{pendingTry.b.chapters[pendingTry.t.chapter]?.title ?? pendingTry.b.title}”. Did you?</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button className="btn teal" onClick={() => answerTry(true)}>I did it</button>
                  <button className="btn ghost" onClick={() => answerTry(false)}>Not this time</button>
                </div>
              </div>
            )}

            {teach && (
              <button className="card play-card" onClick={() => nav(`/mirror?teach=${book.id}:${teach.i}&prompt=${encodeURIComponent(`Teach back “${teach.c.title}” in 60 seconds: the main idea, why it matters, and one example.`)}`)}>
                <Character id="echo" size={56} />
                <div style={{ flex: 1 }}>
                  <div className="eyebrow">Teach-back</div>
                  <div style={{ fontWeight: 800 }}>Explain “{teach.c.title}” in 60 seconds</div>
                  <div className="small muted">Teaching it is the surest way to remember it. Counts as speaking practice too.</div>
                </div>
              </button>
            )}

            {text && <BookPath book={book} upcoming={upcoming} onOpen={openSitting} />}
          </>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
          <div className="eyebrow">Your shelf</div>
          <button className="link-btn" style={{ padding: 0, color: 'var(--amber)' }} onClick={() => setModal('add')}>+ Add a book</button>
        </div>
        <div className="shelf">
          {next.map((b) => (
            <button key={b.id} onClick={() => nav(`/reading/book/${b.id}`)} style={{ background: 'none', border: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', color: 'var(--cream)' }}>
              <BookCover title={b.title} author={b.author} size={70} /><span className="small" style={{ color: 'var(--amber)', fontWeight: 700 }}>Up next</span>
            </button>
          ))}
          {finished.map((b) => (
            <button key={b.id} onClick={() => nav(`/reading/bow/${b.id}`)} style={{ background: 'none', border: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', color: 'var(--cream)' }}>
              <BookCover title={b.title} author={b.author} size={70} done /><span className="small muted">{b.finishedAt ? new Date(b.finishedAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'Finished'}</span>
            </button>
          ))}
          {!next.length && !finished.length && <div className="small muted">Books you finish line up here. Up to two more can wait Up Next.</div>}
        </div>
        {admin && <button className="btn ghost" onClick={() => nav('/admin')} style={{ padding: '8px 12px', fontSize: 13, height: 44 }}>Backstage</button>}
      </div>

      {modal === 'add' && <AddBook onClose={() => setModal(null)} onAdded={(id) => { setModal(null); setSel(id) }} />}
      {modal === 'intro' && (
        <div className="modal-bg">
          <div className="modal">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id="adaeze" size={96} className="bounce" />
              <div>
                <div className="eyebrow">Mrs Adaeze welcomes you</div>
                <h2 className="display" style={{ fontSize: 26 }}>The Reading Room</h2>
              </div>
            </div>
            <p style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.55 }}>Bring one book. Each day you read a short Sitting, in the author’s own words, then play a one-minute recall game so it stays with you.</p>
            <p style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.55 }}>One book at a time to start. Finish it and you unlock a second slot; finish three and you unlock a third. Finishing is the whole point.</p>
            <button className="btn" onClick={() => { update((s) => ({ ...s, reading: { ...s.reading, introSeen: true } })); setModal('add') }}>Add my first book</button>
            <button className="btn ghost" onClick={() => { update((s) => ({ ...s, reading: { ...s.reading, introSeen: true } })); setModal(null) }}>Look around first</button>
          </div>
        </div>
      )}
      {modal === 'pace' && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="display" style={{ fontSize: 24 }}>Minutes a day</h2>
            <p className="small muted" style={{ margin: 0 }}>Sittings re-cut from where you are now. Reading more on a good day is always allowed.</p>
            {PACES.map((p) => {
              const n = book && text ? planSittings(book, text.prep, p).length : 0
              return (
                <button key={p} className={`option ${r.pace === p ? 'selected' : ''}`} onClick={() => { update((s) => ({ ...s, reading: { ...s.reading, pace: p } })); track('reading_pace', { pace: p }); setModal(null) }} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{p} minutes</span><span className="muted">{book && text ? `${n} Sittings · done ${niceDate(finishDate(n, doneToday)).replace(/^\w+, /, '')}` : ''}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
      {modal === 'delete' && book && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id="adaeze" mood="sad" size={80} />
              <h2 className="display" style={{ fontSize: 22 }}>Delete “{book.title}”?</h2>
            </div>
            <p className="small muted" style={{ margin: 0 }}>It is fine to stop a book that is not for you. Deleting removes it, its highlights and notes from this phone{next.length ? ', and your Up Next book opens' : ', and frees the slot for a new one'}. Your streak and XP stay.</p>
            <button className="btn" onClick={() => setModal(null)}>Keep reading it</button>
            <button className="btn ghost" onClick={async () => {
              const id = book.id
              await deleteText(id); forgetBook(id)
              update((s) => removeBook(s, id))
              track('book_removed', { bookId: id, pct: percent(book), from: 'home' })
              setSel(null); setModal(null)
            }}>Delete it</button>
            <button className="link-btn" onClick={() => { update((s) => setStatus(s, book.id, 'shelved')); track('book_put_down', { bookId: book.id, pct: percent(book) }); setSel(null); setModal(null) }}>Put it down instead (keeps my place)</button>
          </div>
        </div>
      )}
      {modal === 'locked' && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id="adaeze" size={80} />
              <h2 className="display" style={{ fontSize: 22 }}>One page at a time</h2>
            </div>
            <p className="small muted" style={{ margin: 0 }}>Sittings open in the book’s order, so nothing is skipped. Finish today’s and the next one lights up straight away.</p>
            <button className="btn" onClick={() => setModal(null)}>Got it</button>
          </div>
        </div>
      )}
    </>
  )
}
