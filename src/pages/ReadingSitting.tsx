import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Character } from '../components/Characters'
import { ChoiceEx, OrderEx, type ExResult } from '../components/Exercises'
import { CloseIcon } from '../components/Icons'
import { dayKey, useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import { useBookText } from '../reading/useBook'
import { chapterOf, planSittings, minutesFor, type Sitting } from '../reading/plan'
import { buildRecall, cardFromHighlight, sentencesOf, type RecallQ } from '../reading/recall'
import { addCards, addSeconds, isFinished, patchBook, promote, uid } from '../reading/actions'
import type { Block, BookMeta, Highlight, ReviewCard } from '../reading/types'
import type { CurtainCallState } from './CurtainCall'

type Phase = 'read' | 'recall' | 'takeaway' | 'try'

/** The reading page: the book's own words, with tap-to-highlight, size controls and listen mode. */
export function Page({ blocks, start, end, highlights, onToggle, font, serif, speakingAt }: {
  blocks: Block[]; start: number; end: number; highlights: Highlight[]; onToggle?: (h: Highlight) => void; font: number; serif: boolean; speakingAt: number | null
}) {
  const marked = useMemo(() => new Set(highlights.map((h) => h.id)), [highlights])
  const out = []
  for (let i = start; i < end; i++) {
    const b = blocks[i]
    if (b.k === 'h') { out.push(<h2 key={i} className={speakingAt === i ? 'speaking' : ''}>{b.t}</h2>); continue }
    const ss = sentencesOf(b.t)
    out.push(
      <p key={i} data-block={i} className={speakingAt === i ? 'speaking' : ''}>
        {ss.map((s, j) => {
          const id = `${i}:${j}`
          return (
            <span key={j}>
              <span className={`sent ${marked.has(id) ? 'marked' : ''}`} data-silent
                onClick={onToggle ? () => onToggle({ id, block: i, text: s, at: Date.now() }) : undefined}>{s}</span>
              {j < ss.length - 1 ? ' ' : ''}
            </span>
          )
        })}
      </p>,
    )
  }
  return <article className={`page ${serif ? '' : 'sans'}`} style={{ fontSize: font }}>{out}</article>
}

export default function ReadingSitting() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { state, update, practice } = useStore()
  const r = state.reading
  const book = r.books.find((b) => b.id === id)
  const { book: text, missing } = useBookText(id)

  // re-reading an earlier Sitting: ?re=start-end (no recall, no credit)
  const re = params.get('re')?.split('-').map(Number)
  const sitting: Sitting | null = useMemo(() => {
    if (!book || !text) return null
    if (re && re.length === 2) return { start: re[0], end: re[1], words: 0, chapter: chapterOf(book.chapters, re[0]), closesChapter: false }
    return planSittings(book, text.prep, r.pace)[0] ?? null
  }, [book?.readUpTo, text, r.pace]) // eslint-disable-line react-hooks/exhaustive-deps

  const [phase, setPhase] = useState<Phase>('read')
  const [atEnd, setAtEnd] = useState(false)
  const [scrollPct, setScrollPct] = useState(0)
  const [aa, setAa] = useState(false)
  const [speakingAt, setSpeakingAt] = useState<number | null>(null)
  const [quit, setQuit] = useState(false)
  // once a Sitting is saved the plan moves on; show nothing while we leave for the Curtain Call
  const [leaving, setLeaving] = useState(false)
  const secs = useRef(0)
  const savedSecs = useRef(0)
  const sentinel = useRef<HTMLDivElement>(null)
  const startedAt = useRef(Date.now())

  // seconds actually spent on the page (paused when the app is in the background)
  useEffect(() => {
    if (phase !== 'read') return
    const t = setInterval(() => { if (document.visibilityState === 'visible') secs.current++ }, 1000)
    return () => clearInterval(t)
  }, [phase])
  // time spent counts toward today's minutes even if they leave early
  useEffect(() => () => { const extra = secs.current - savedSecs.current; if (extra > 0) update((s) => addSeconds(s, extra)) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setAtEnd(true) }, { rootMargin: '0px 0px 80px 0px' })
    io.observe(el)
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight
      setScrollPct(h > 0 ? Math.min(100, (scrollY / h) * 100) : 100)
    }
    addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { io.disconnect(); removeEventListener('scroll', onScroll) }
  }, [sitting, phase])

  useEffect(() => { sfx.pageTurn(); scrollTo(0, 0) }, [])
  useEffect(() => () => speechSynthesis?.cancel(), [])

  const toggle = useCallback((h: Highlight) => {
    if (!book) return
    const has = book.highlights.some((x) => x.id === h.id)
    if (!has) sfx.highlight(); else sfx.tap()
    update((s) => patchBook(s, book.id, (b) => ({ ...b, highlights: has ? b.highlights.filter((x) => x.id !== h.id) : [...b.highlights, h] })))
  }, [book, update])

  /* ---------- listen mode: the phone reads the Sitting aloud ---------- */
  const listen = () => {
    if (!sitting || !text) return
    if (speakingAt !== null) { speechSynthesis.cancel(); setSpeakingAt(null); return }
    const say = (i: number) => {
      if (i >= sitting.end) { setSpeakingAt(null); setAtEnd(true); return }
      const u = new SpeechSynthesisUtterance(text.blocks[i].t)
      u.rate = 0.98
      u.onend = () => say(i + 1)
      u.onerror = () => setSpeakingAt(null)
      setSpeakingAt(i)
      document.querySelector(`[data-block="${i}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      speechSynthesis.speak(u)
    }
    speechSynthesis.cancel()
    say(sitting.start)
  }

  /* ---------- recall ---------- */
  const qs: RecallQ[] = useMemo(() => (sitting && text && !re ? buildRecall(text.blocks, sitting.start, sitting.end, text.index, sitting.start * 7 + 13) : []), [sitting, text]) // eslint-disable-line react-hooks/exhaustive-deps
  const [qi, setQi] = useState(0)
  const [result, setResult] = useState<ExResult | null>(null)
  const [check, setCheckFn] = useState<(() => void) | null>(null)
  const setCheck = useCallback((fn: (() => void) | null) => setCheckFn(() => fn), [])
  const score = useRef({ correct: 0, total: 0, missed: [] as ReviewCard[] })
  const [takeaway, setTakeaway] = useState('')
  const [tryThis, setTryThis] = useState('')

  const q = qs[qi]
  const ex = useMemo(() => {
    if (!q) return null
    if (q.kind === 'gap') return { type: 'choice' as const, prompt: 'Fill the gap', options: q.options, answer: q.options.indexOf(q.answer), explain: q.sentence.replace('_____', q.answer) }
    if (q.kind === 'said') return { type: 'choice' as const, prompt: 'Which line is from today’s reading?', options: q.options, answer: q.answer, explain: 'The other two are from elsewhere in the book.' }
    return { type: 'order' as const, prompt: 'Put these in the order the author made them', items: q.items, explain: 'That is how the argument built today.' }
  }, [q])

  const onResult = useCallback((res: ExResult) => {
    if (!q || !book) return
    score.current.total++
    if (res.correct) { score.current.correct++; sfx.correct() }
    else {
      sfx.wrong()
      if (q.kind === 'gap') score.current.missed.push({ id: uid(), bookId: book.id, kind: 'gap', text: q.sentence.replace('_____', q.answer), answer: q.answer, options: q.options, due: dayKey(), step: 0 })
    }
    if (q.kind === 'gap') res = { ...res, detail: q.sentence.replace('_____', q.answer.toUpperCase()), title: res.correct ? undefined : `It was “${q.answer}”` }
    setResult(res)
  }, [q, book])

  if (leaving) return null
  if (!book) return <div className="screen"><p>That book is not on your shelf.</p><button className="btn" onClick={() => nav('/reading')}>Back</button></div>
  if (missing) return <div className="screen"><p>This book’s text is not on this device yet. Open the Reading Room and re-add the file to carry on.</p><button className="btn" onClick={() => nav('/reading')}>Back</button></div>
  if (!text) return <div className="screen" style={{ alignItems: 'center', justifyContent: 'center' }}><Character id="adaeze" size={90} className="bounce" /><p className="muted">Opening your book…</p></div>
  if (!sitting) return <Navigate to={isFinished(book) ? `/reading/bow/${book.id}` : '/reading'} replace />

  const ch = book.chapters[sitting.chapter]
  const sittingNo = book.sittings.length + 1

  const finish = () => {
    if (re) { nav('/reading'); return }
    setLeaving(true)
    const today = dayKey()
    const extra = secs.current - savedSecs.current
    savedSecs.current = secs.current
    const { correct, total, missed } = score.current
    const xp = 10 + correct * 2 + (sitting.closesChapter ? 5 : 0)
    const newHl = book.highlights.filter((h) => h.block >= sitting.start && h.block < sitting.end && h.at >= startedAt.current)
    const cards = [...missed, ...newHl.map((h) => cardFromHighlight(book.id, `h-${book.id}-${h.id}`, h.text, text.blocks, text.index, today))]
    let finishedBook = false
    const res = practice(xp, (s) => {
      let n = addSeconds(s, extra)
      n = patchBook(n, book.id, (b) => {
        const nb: BookMeta = {
          ...b,
          readUpTo: Math.max(b.readUpTo, sitting.end),
          sittings: [...b.sittings, { day: today, start: sitting.start, end: sitting.end, words: sitting.words, seconds: secs.current, correct, total }],
          takeaways: takeaway.trim() ? [...b.takeaways, { block: sitting.start, text: takeaway.trim(), day: today }] : b.takeaways,
          tries: tryThis.trim() ? [...b.tries, { chapter: sitting.chapter, text: tryThis.trim(), day: today, done: null }] : b.tries,
        }
        if (isFinished(nb)) { finishedBook = true; return { ...nb, status: 'done', finishedAt: Date.now() } }
        return nb
      })
      n = { ...n, reading: { ...addCards(n.reading, cards), wordsByDay: { ...n.reading.wordsByDay, [today]: (n.reading.wordsByDay[today] ?? 0) + sitting.words } } }
      if (finishedBook) n = { ...n, reading: promote(n.reading) }
      return n
    })
    track('sitting_complete', { bookId: book.id, sitting: sittingNo, words: sitting.words, seconds: secs.current, correct, total, chapterDone: sitting.closesChapter, highlights: newHl.length, takeaway: !!takeaway.trim(), pace: r.pace })
    if (finishedBook) track('book_finished', { bookId: book.id, title: book.title.slice(0, 80), days: new Set([...book.sittings.map((x) => x.day), today]).size, sittings: sittingNo })
    if (sitting.closesChapter) sfx.chapterBell()
    const cc: CurtainCallState & { next?: string; chapterDone?: string } = {
      kind: 'lesson', wing: 'reading', title: finishedBook ? book.title : `Sitting ${sittingNo}`, xp, accuracy: total ? Math.round((correct / total) * 100) : 100,
      seconds: secs.current, ...res, next: finishedBook ? `/reading/bow/${book.id}` : '/reading', chapterDone: sitting.closesChapter ? ch.title : undefined,
    }
    nav('/curtain-call', { replace: true, state: cc })
  }

  const nextQ = () => {
    setResult(null); setCheckFn(null)
    if (qi + 1 < qs.length) { setQi(qi + 1); sfx.swoosh() } else { setPhase('takeaway'); sfx.swoosh() }
  }

  /* ---------- screens ---------- */
  if (phase === 'read') {
    return (
      <div className="screen" style={{ paddingBottom: 0, gap: 10 }}>
        <div style={{ position: 'sticky', top: 0, zIndex: 6, margin: '-18px -18px 0', padding: 'calc(10px + env(safe-area-inset-top)) 12px 10px', background: 'color-mix(in srgb, var(--stage) 94%, transparent)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => (re || secs.current < 15 ? nav('/reading') : setQuit(true))} aria-label="Close" style={{ background: 'none', border: 'none', width: 40, height: 40 }}><CloseIcon /></button>
          <div className="progress" style={{ height: 10 }}><div style={{ width: `${scrollPct}%` }} /></div>
          <button className="chip" onClick={listen} aria-pressed={speakingAt !== null} style={{ fontSize: 12, padding: '6px 10px', boxShadow: 'none', borderColor: speakingAt !== null ? 'var(--teal)' : undefined }}>{speakingAt !== null ? 'Stop' : 'Listen'}</button>
          <button className="chip" onClick={() => setAa(!aa)} aria-expanded={aa} style={{ fontSize: 13, padding: '6px 10px', boxShadow: 'none', fontFamily: 'Literata, Georgia, serif' }}>Aa</button>
        </div>
        {aa && (
          <div className="card" style={{ display: 'flex', gap: 8, alignItems: 'center', padding: 10 }}>
            <button className="chip" onClick={() => update((s) => ({ ...s, reading: { ...s.reading, font: Math.max(15, s.reading.font - 1) } }))} aria-label="Smaller text">A−</button>
            <button className="chip" onClick={() => update((s) => ({ ...s, reading: { ...s.reading, font: Math.min(28, s.reading.font + 1) } }))} aria-label="Bigger text" style={{ fontSize: 19 }}>A+</button>
            <button className="chip" onClick={() => update((s) => ({ ...s, reading: { ...s.reading, serif: !s.reading.serif } }))} style={{ fontFamily: r.serif ? 'var(--body)' : 'Literata, Georgia, serif' }}>{r.serif ? 'Sans' : 'Serif'}</button>
            <button className="chip" onClick={() => update((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))}>{state.theme === 'dark' ? 'Cream page' : 'Dark page'}</button>
          </div>
        )}
        <div>
          <div className="eyebrow">{re ? 'Reading again' : `Sitting ${sittingNo} · about ${minutesFor(sitting.words)} min`}</div>
          <div className="muted small" style={{ marginTop: 2 }}>{book.title} · {ch?.title}</div>
        </div>
        {!re && book.sittings.length < 2 && <div className="small" style={{ padding: '8px 12px', borderRadius: 12, background: 'rgba(251,176,0,.1)', color: 'var(--text-2)' }}>Tip: tap any sentence that matters to highlight it. Your highlights come back in your Daily Review so they stick.</div>}
        <Page blocks={text.blocks} start={sitting.start} end={sitting.end} highlights={book.highlights} onToggle={toggle} font={r.font} serif={r.serif} speakingAt={speakingAt} />
        <div ref={sentinel} />
        <div className="feedback" style={{ background: 'color-mix(in srgb, var(--stage) 94%, transparent)', borderTop: '1px solid var(--line)' }}>
          <button className="btn" disabled={!atEnd} onClick={() => { speechSynthesis?.cancel(); setSpeakingAt(null); if (re) { finish(); return } if (qs.length) { setPhase('recall'); sfx.swoosh(); scrollTo(0, 0) } else setPhase('takeaway') }}>
            {atEnd ? (re ? 'Done' : 'I’ve read it') : 'Read to the end'}
          </button>
        </div>
        {quit && (
          <div className="modal-bg">
            <div className="modal">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <Character id="adaeze" size={84} />
                <h2 className="display" style={{ fontSize: 22 }}>Stop here? Today’s Sitting only counts when you finish it.</h2>
              </div>
              <button className="btn" onClick={() => setQuit(false)}>Keep reading</button>
              <button className="btn ghost" onClick={() => { track('sitting_quit', { bookId: book.id, seconds: secs.current, at: Math.round(scrollPct) }); nav('/reading') }}>Stop for now</button>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (phase === 'recall' && ex) {
    return (
      <div className="screen" style={{ paddingBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="eyebrow" style={{ flex: 'none' }}>Recall</div>
          <div className="progress"><div style={{ width: `${(qi / qs.length) * 100}%` }} /></div>
          <span className="small muted">{qi + 1}/{qs.length}</span>
        </div>
        <div key={qi} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {q?.kind === 'gap' && <div className="gap-q">{q.sentence.split('_____').map((part, i, arr) => <span key={i}>{part}{i < arr.length - 1 && <span style={{ display: 'inline-block', minWidth: 70, borderBottom: '3px solid var(--amber)', margin: '0 2px' }}>&nbsp;</span>}</span>)}</div>}
          {ex.type === 'choice' && <ChoiceEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
          {ex.type === 'order' && <OrderEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
        </div>
        {!result && <div className="feedback" style={{ background: 'transparent', borderTop: '1px solid var(--line)' }}><button className="btn" disabled={!check} onClick={() => check?.()}>Check</button></div>}
        {result && (
          <div className={`feedback ${result.correct === false ? 'bad' : 'good'}`}>
            <div className="display" style={{ fontSize: 24, color: result.correct === false ? '#ff8a8c' : 'var(--teal)' }}>{result.title ?? (result.correct === false ? 'Not quite' : ['You remembered!', 'Sharp!', 'It stuck!', 'Exactly!'][qi % 4])}</div>
            {result.detail && <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-line', color: 'var(--text-2)' }}>{result.detail}</p>}
            {result.correct === false && q?.kind === 'gap' && <p className="small muted" style={{ margin: 0 }}>This line goes into your Daily Review.</p>}
            <button className={`btn ${result.correct === false ? 'red' : 'teal'}`} onClick={nextQ}>Continue</button>
          </div>
        )}
      </div>
    )
  }

  if (phase === 'takeaway') {
    const ok = takeaway.trim().split(/\s+/).filter(Boolean).length >= 3
    return (
      <div className="screen">
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <Character id="adaeze" size={90} />
          <div className="bubble"><strong>In one line, in your own words: what will you keep from this?</strong></div>
        </div>
        <textarea rows={4} value={takeaway} onChange={(e) => setTakeaway(e.target.value)} placeholder="The idea I want to keep is…" autoFocus />
        <p className="small muted" style={{ margin: 0 }}>Putting it in your own words is what makes it stick. Tap the mic on your keyboard to say it instead.</p>
        <div style={{ flex: 1 }} />
        <button className="btn" disabled={!ok} onClick={() => { sfx.correct(); if (sitting.closesChapter) setPhase('try'); else finish() }}>Save my takeaway</button>
        <button className="link-btn" onClick={() => { setTakeaway(''); if (sitting.closesChapter) setPhase('try'); else finish() }}>Skip today</button>
      </div>
    )
  }

  // phase === 'try': a chapter just ended
  return (
    <div className="screen">
      <div className="eyebrow" style={{ color: 'var(--teal)' }}>Chapter complete</div>
      <h1 className="display" style={{ fontSize: 28 }}>{ch.title}</h1>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <Character id="adaeze" size={90} />
        <div className="bubble"><strong>Try this today.</strong> One small thing from this chapter you will actually do. Tomorrow I’ll ask how it went.</div>
      </div>
      <textarea rows={3} value={tryThis} onChange={(e) => setTryThis(e.target.value)} placeholder="Today I will…" />
      <div style={{ flex: 1 }} />
      <button className="btn" disabled={tryThis.trim().length < 4} onClick={finish}>Commit to it</button>
      <button className="link-btn" onClick={() => { setTryThis(''); finish() }}>Nothing to try from this one</button>
    </div>
  )
}
