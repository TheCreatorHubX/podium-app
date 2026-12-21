import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Character } from '../components/Characters'
import { ChoiceEx, OrderEx, type ExResult } from '../components/Exercises'
import { CloseIcon } from '../components/Icons'
import { dayKey, useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import { useBookText } from '../reading/useBook'
import { chapterOf, type Sitting } from '../reading/plan'
import { uid } from '../reading/actions'
import type { Highlight } from '../reading/types'
import { Page } from './ReadingSitting'
import type { CurtainCallState } from './CurtainCall'
import { addStudyCards, blockQuestions, coursePlan, findTerms, keyPoints, nextMaterial, patchMaterial, planBlock, sentenceCard, studyMinutesFor, termCard, type KeyPoint, type StudyQ } from '../study/logic'
import type { Confidence, StudyCard } from '../study/types'

type Phase = 'preview' | 'read' | 'blurt' | 'check' | 'quiz' | 'rate'
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** One Study Block: preview, read, blurt, check, quiz, rate. */
export default function StudySession() {
  const { courseId } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { state, update, practice } = useStore()
  const course = state.study.courses.find((c) => c.id === courseId)
  const re = params.get('re')?.split('-').map(Number)
  const mat = course ? (params.get('m') ? course.materials.find((m) => m.id === params.get('m')) : nextMaterial(course)) : undefined
  const { book: text, missing } = useBookText(mat?.id)
  const plan = course ? coursePlan(course) : null

  const block: Sitting | null = useMemo(() => {
    if (!mat || !text || !plan) return null
    if (re && re.length === 2) return { start: re[0], end: re[1], words: 0, chapter: chapterOf(mat.chapters, re[0]), closesChapter: false }
    return planBlock(mat, text.prep, plan.minutes)
  }, [mat?.id, text]) // eslint-disable-line react-hooks/exhaustive-deps

  const [phase, setPhase] = useState<Phase>(re ? 'read' : 'preview')
  const [question, setQuestion] = useState('')
  const [blurt, setBlurt] = useState('')
  const [points, setPoints] = useState<(KeyPoint & { had: boolean })[]>([])
  const [atEnd, setAtEnd] = useState(false)
  const [scrollPct, setScrollPct] = useState(0)
  const [quit, setQuit] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [, tick] = useState(0)
  const [highlights, setHighlights] = useState<Highlight[]>([])
  const secs = useRef(0)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === 'visible') { secs.current++; tick((n) => n + 1) } }, 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => { sfx.pageTurn(); scrollTo(0, 0) }, [])
  useEffect(() => { if (mat) setHighlights(mat.highlights) }, [mat?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'read') return
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setAtEnd(true) }, { rootMargin: '0px 0px 80px 0px' })
    io.observe(el)
    const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; setScrollPct(h > 0 ? Math.min(100, (scrollY / h) * 100) : 100) }
    addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { io.disconnect(); removeEventListener('scroll', onScroll) }
  }, [phase, block])

  const terms = useMemo(() => (block && text ? findTerms(text.blocks, block.start, block.end) : []), [block, text])
  const heads = useMemo(() => (block && text ? text.blocks.slice(block.start, block.end).filter((b) => b.k === 'h').map((b) => b.t).slice(0, 8) : []), [block, text])
  const courseTerms = useMemo(() => state.study.cards.filter((c) => c.courseId === courseId && c.kind === 'term').map((c) => c.front), []) // eslint-disable-line react-hooks/exhaustive-deps
  const qs: StudyQ[] = useMemo(() => (block && text && !re ? blockQuestions(text.blocks, block.start, block.end, text.index, terms, courseTerms, block.start * 7 + 11) : []), [block, text, terms]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- quiz ---------- */
  const [qi, setQi] = useState(0)
  const [result, setResult] = useState<ExResult | null>(null)
  const [check, setCheckFn] = useState<(() => void) | null>(null)
  const setCheck = useCallback((fn: (() => void) | null) => setCheckFn(() => fn), [])
  const score = useRef({ correct: 0, total: 0, missed: [] as StudyCard[] })
  const q = qs[qi]
  const ex = useMemo(() => {
    if (!q) return null
    if (q.kind === 'term') return { type: 'choice' as const, prompt: 'Which term is this?', options: q.options, answer: q.options.indexOf(q.answer), explain: q.answer }
    if (q.kind === 'gap') return { type: 'choice' as const, prompt: 'Fill the gap', options: q.options, answer: q.options.indexOf(q.answer), explain: q.sentence.replace('_____', q.answer) }
    if (q.kind === 'said') return { type: 'choice' as const, prompt: 'Which line is from today’s block?', options: q.options, answer: q.answer, explain: 'The others are from elsewhere in the material.' }
    return { type: 'order' as const, prompt: 'Put these in the order they came', items: q.items, explain: 'That is how the argument built.' }
  }, [q])

  const onResult = useCallback((res: ExResult) => {
    if (!q || !course || !mat || !block) return
    score.current.total++
    if (res.correct) { score.current.correct++; sfx.correct() }
    else {
      sfx.wrong()
      if (q.kind === 'gap') score.current.missed.push({ id: uid(), courseId: course.id, materialId: mat.id, topic: block.chapter, kind: 'gap', front: q.sentence.replace('_____', q.answer), back: '', answer: q.answer, options: q.options, due: dayKey(), step: 0 })
    }
    if (q.kind === 'gap') res = { ...res, detail: q.sentence.replace('_____', q.answer.toUpperCase()), title: res.correct ? undefined : `It was “${q.answer}”` }
    if (q.kind === 'term') res = { ...res, detail: `${q.answer}: ${q.def.replace(/_____/g, q.answer)}`, title: res.correct ? undefined : `It was “${q.answer}”` }
    setResult(res)
  }, [q, course, mat, block])

  if (leaving) return null
  if (!course) return <Navigate to="/study" replace />
  if (!mat) return <Navigate to={`/study/test/${course.id}`} replace />
  if (missing) return <div className="screen"><p>This material’s text is not on this device. Open the course and add the same file again to carry on.</p><button className="btn" onClick={() => nav(`/study/course/${course.id}`)}>Open course</button></div>
  if (!text || !block) return <div className="screen" style={{ alignItems: 'center', justifyContent: 'center' }}><Character id="lawrence" size={90} className="bounce" /><p className="muted">Opening your material…</p></div>

  // a block can span a few short topics (slides especially): name the first, rate them all
  const covered = mat.chapters.map((c, i) => ({ c, i })).filter(({ c, i }) => c.words > 0 && (i === chapterOf(mat.chapters, block.start) || (c.start >= block.start && c.start < block.end)))
  const topic = covered.length ? { ...covered[0].c, title: covered[0].c.title + (covered.length > 1 ? ` + ${covered.length - 1} more` : '') } : mat.chapters[block.chapter]
  const target = (re ? studyMinutesFor(text.prep.words.slice(block.start, block.end).reduce((a, b) => a + b, 0)) : plan!.minutes) * 60
  const blockNo = mat.sessions.length + 1

  const toggle = (h: Highlight) => {
    const has = highlights.some((x) => x.id === h.id)
    if (!has) sfx.highlight(); else sfx.tap()
    const next = has ? highlights.filter((x) => x.id !== h.id) : [...highlights, h]
    setHighlights(next)
    update((s) => patchMaterial(s, course.id, mat.id, (m) => ({ ...m, highlights: next })))
  }

  const toCheck = () => {
    setPoints(keyPoints(text.blocks, block.start, block.end, text.index, blurt).map((p) => ({ ...p, had: p.auto })))
    setPhase('check'); sfx.swoosh(); scrollTo(0, 0)
  }

  const finish = (conf: Confidence) => {
    setLeaving(true)
    const today = dayKey()
    const { correct, total, missed } = score.current
    const recalled = points.filter((p) => p.had).length
    const xp = (re ? 8 : 12) + recalled * 2 + correct * 2 + (block.closesChapter ? 5 : 0)
    const newHl = highlights.filter((h) => h.block >= block.start && h.block < block.end && !mat.highlights.some((x) => x.id === h.id))
    const cards: StudyCard[] = [
      ...missed,
      ...points.filter((p) => !p.had).map((p) => sentenceCard(`p-${mat.id}-${p.block}-${p.text.length}`, course.id, mat.id, block.chapter, p.text, text.blocks, text.index, today, 'point')),
      ...newHl.map((h) => sentenceCard(`h-${mat.id}-${h.id}`, course.id, mat.id, block.chapter, h.text, text.blocks, text.index, today)),
      ...terms.slice(0, 6).map((t) => termCard(course.id, mat.id, block.chapter, t)),
    ]
    const res = practice(xp, (s) => {
      let n = patchMaterial(s, course.id, mat.id, (m) => ({
        ...m,
        readUpTo: re ? m.readUpTo : Math.max(m.readUpTo, block.end),
        sessions: [...m.sessions, { day: today, start: block.start, end: block.end, words: re ? 0 : block.words, seconds: secs.current, recalled, points: points.length, correct, total }],
        confidence: { ...m.confidence, ...Object.fromEntries((covered.length ? covered.map((x) => x.i) : [block.chapter]).map((i) => [i, conf])) },
      }))
      n = { ...n, study: { ...addStudyCards(n.study, cards), secondsByDay: { ...n.study.secondsByDay, [today]: (n.study.secondsByDay[today] ?? 0) + secs.current } } }
      return n
    })
    track('study_block_complete', { courseId: course.id, materialId: mat.id, revisit: !!re, words: block.words, seconds: secs.current, recalled, points: points.length, correct, total, confidence: conf, terms: terms.length, blurtWords: blurt.trim().split(/\s+/).filter(Boolean).length })
    if (block.closesChapter) sfx.chapterBell()
    const cc: CurtainCallState = {
      kind: 'lesson', wing: 'reading', title: re ? `Revisited: ${topic?.title ?? mat.title}` : `Study Block ${blockNo}`, xp,
      accuracy: total + points.length ? Math.round(((correct + recalled) / (total + points.length)) * 100) : 100,
      seconds: secs.current, ...res, next: '/study', chapterDone: block.closesChapter ? topic?.title : undefined,
    }
    nav('/curtain-call', { replace: true, state: cc })
  }

  const leave = () => (secs.current < 20 ? nav('/study') : setQuit(true))
  const header = (label: string, pct: number) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <button onClick={leave} aria-label="Close" style={{ background: 'none', border: 'none', width: 40, height: 40 }}><CloseIcon /></button>
      <div className="eyebrow" style={{ flex: 'none' }}>{label}</div>
      <div className="progress"><div style={{ width: `${pct}%` }} /></div>
    </div>
  )
  const steps: Phase[] = re ? ['read', 'blurt', 'check', 'rate'] : ['preview', 'read', 'blurt', 'check', 'quiz', 'rate']
  const stepPct = (steps.indexOf(phase) / steps.length) * 100

  const quitModal = quit && (
    <div className="modal-bg">
      <div className="modal">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Character id="lawrence" size={84} />
          <h2 className="display" style={{ fontSize: 22 }}>Stop here? The block only counts when you finish it.</h2>
        </div>
        <button className="btn" onClick={() => setQuit(false)}>Keep studying</button>
        <button className="btn ghost" onClick={() => { track('study_block_quit', { courseId: course.id, phase, seconds: secs.current }); update((s) => ({ ...s, study: { ...s.study, secondsByDay: { ...s.study.secondsByDay, [dayKey()]: (s.study.secondsByDay[dayKey()] ?? 0) + secs.current } } })); nav('/study') }}>Stop for now</button>
      </div>
    </div>
  )

  /* ---------- preview ---------- */
  if (phase === 'preview') {
    return (
      <div className="screen">
        {header('Preview', stepPct)}
        <div>
          <div className="eyebrow">{course.code || course.name} · Block {blockNo} · about {studyMinutesFor(block.words)} min</div>
          <h1 className="display" style={{ fontSize: 26, marginTop: 4 }}>{topic?.title ?? mat.title}</h1>
          <div className="small muted">{mat.title}</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <Character id="lawrence" size={84} />
          <div className="bubble"><strong>Look before you read.</strong> A quick look at the shape of it gives your memory hooks to hang things on.</div>
        </div>
        {heads.length > 0 && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="eyebrow">What this block covers</div>
            <ol className="small" style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6, color: 'var(--text-2)' }}>{heads.map((h, k) => <li key={k}>{h}</li>)}</ol>
          </div>
        )}
        {terms.length > 0 && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="eyebrow">Watch for these terms</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{terms.slice(0, 10).map((t) => <span key={t.term} className="chip" style={{ fontSize: 13, padding: '6px 10px', boxShadow: 'none' }}>{t.term}</span>)}</div>
            <div className="small muted">They become flashcards when you finish.</div>
          </div>
        )}
        <label className="small" style={{ fontWeight: 700 }}>One question you want this block to answer<textarea rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. What makes a contract valid?" style={{ marginTop: 6 }} /></label>
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={() => { setPhase('read'); sfx.pageTurn(); scrollTo(0, 0) }}>Start reading</button>
        {quitModal}
      </div>
    )
  }

  /* ---------- read ---------- */
  if (phase === 'read') {
    const over = secs.current >= target
    return (
      <div className="screen" style={{ paddingBottom: 0, gap: 10 }}>
        <div style={{ position: 'sticky', top: 0, zIndex: 6, margin: '-18px -18px 0', padding: 'calc(10px + env(safe-area-inset-top)) 12px 10px', background: 'color-mix(in srgb, var(--stage) 94%, transparent)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={leave} aria-label="Close" style={{ background: 'none', border: 'none', width: 40, height: 40 }}><CloseIcon /></button>
          <div className="progress" style={{ height: 10 }}><div style={{ width: `${scrollPct}%` }} /></div>
          <span className="chip" style={{ fontSize: 12, padding: '6px 10px', boxShadow: 'none', fontVariantNumeric: 'tabular-nums', borderColor: over ? 'var(--teal)' : undefined }} title="Focus timer">⏱ {fmt(secs.current)}</span>
        </div>
        <div>
          <div className="eyebrow">{re ? 'Revisiting' : `Block ${blockNo}`} · {topic?.title}</div>
          {question.trim() && <div className="small" style={{ marginTop: 4, color: 'var(--text-2)' }}>Your question: <i>{question.trim()}</i></div>}
        </div>
        {mat.sessions.length < 1 && <div className="small" style={{ padding: '8px 12px', borderRadius: 12, background: 'rgba(251,176,0,.1)', color: 'var(--text-2)' }}>Tap any sentence that matters to highlight it. Highlights become flashcards. Next, you’ll close the page and write what you remember, so read to understand.</div>}
        <Page blocks={text.blocks} start={block.start} end={block.end} highlights={highlights} onToggle={toggle} font={state.reading.font} serif={state.reading.serif} speakingAt={null} />
        <div ref={sentinel} />
        <div className="feedback" style={{ background: 'color-mix(in srgb, var(--stage) 94%, transparent)', borderTop: '1px solid var(--line)' }}>
          <button className="btn" disabled={!atEnd} onClick={() => { setPhase('blurt'); sfx.swoosh(); scrollTo(0, 0) }}>{atEnd ? 'Close the page' : 'Read to the end'}</button>
        </div>
        {quitModal}
      </div>
    )
  }

  /* ---------- blurt ---------- */
  if (phase === 'blurt') {
    const n = blurt.trim().split(/\s+/).filter(Boolean).length
    return (
      <div className="screen">
        {header('Blurt', stepPct)}
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <Character id="lawrence" size={90} />
          <div className="bubble"><strong>Page closed. Write down everything you remember.</strong> Points, names, cases, formulas, in any order. Messy is fine. Pulling it out of your head is what makes it stay.</div>
        </div>
        <textarea rows={9} value={blurt} onChange={(e) => setBlurt(e.target.value)} placeholder="Everything I remember…" autoFocus />
        <div className="small muted">{n} words · tap the mic on your keyboard to say it instead</div>
        <div style={{ flex: 1 }} />
        <button className="btn" disabled={n < 5} onClick={toCheck}>Check what I got</button>
        <button className="link-btn" onClick={toCheck}>I said it out loud instead</button>
        {quitModal}
      </div>
    )
  }

  /* ---------- check ---------- */
  if (phase === 'check') {
    const had = points.filter((p) => p.had).length
    return (
      <div className="screen">
        {header('Check', stepPct)}
        <h1 className="display" style={{ fontSize: 24 }}>The key points of this block</h1>
        <p className="small muted" style={{ margin: 0 }}>Tick the ones you got (we ticked the ones your notes seem to cover). The ones you missed become flashcards.</p>
        {points.map((p, k) => (
          <button key={k} className={`option ${p.had ? 'right' : ''}`} onClick={() => setPoints((ps) => ps.map((x, i) => (i === k ? { ...x, had: !x.had } : x)))} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontWeight: 500 }} aria-pressed={p.had}>
            <span style={{ flex: 'none', fontSize: 18 }}>{p.had ? '✅' : '⬜'}</span><span>{p.text}</span>
          </button>
        ))}
        {!points.length && <p className="small muted">This block is short on full sentences (slides often are), so there is nothing to check. Carry on.</p>}
        {question.trim() && <div className="card" style={{ padding: 12 }}><div className="small muted">Your question</div><div style={{ marginTop: 4 }}><i>{question.trim()}</i></div><div className="small muted" style={{ marginTop: 6 }}>Can you answer it now? If not, that is a good one to ask your lecturer.</div></div>}
        <div style={{ flex: 1 }} />
        <div className="small" style={{ textAlign: 'center', color: 'var(--teal)', fontWeight: 700 }}>{points.length ? `You recalled ${had} of ${points.length}` : ''}</div>
        <button className="btn" onClick={() => { sfx.swoosh(); setPhase(qs.length ? 'quiz' : 'rate'); scrollTo(0, 0) }}>Continue</button>
        {quitModal}
      </div>
    )
  }

  /* ---------- quiz ---------- */
  if (phase === 'quiz' && ex) {
    const nextQ = () => { setResult(null); setCheckFn(null); if (qi + 1 < qs.length) { setQi(qi + 1); sfx.swoosh() } else { setPhase('rate'); sfx.swoosh() } }
    return (
      <div className="screen" style={{ paddingBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="eyebrow" style={{ flex: 'none' }}>Quiz</div>
          <div className="progress"><div style={{ width: `${(qi / qs.length) * 100}%` }} /></div>
          <span className="small muted">{qi + 1}/{qs.length}</span>
        </div>
        <div key={qi} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {q?.kind === 'term' && <div className="gap-q">{q.def}</div>}
          {q?.kind === 'gap' && <div className="gap-q">{q.sentence.split('_____').map((part, i, arr) => <span key={i}>{part}{i < arr.length - 1 && <span style={{ display: 'inline-block', minWidth: 70, borderBottom: '3px solid var(--amber)', margin: '0 2px' }}>&nbsp;</span>}</span>)}</div>}
          {ex.type === 'choice' && <ChoiceEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
          {ex.type === 'order' && <OrderEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
        </div>
        {!result && <div className="feedback" style={{ background: 'transparent', borderTop: '1px solid var(--line)' }}><button className="btn" disabled={!check} onClick={() => check?.()}>Check</button></div>}
        {result && (
          <div className={`feedback ${result.correct === false ? 'bad' : 'good'}`}>
            <div className="display" style={{ fontSize: 24, color: result.correct === false ? '#ff8a8c' : 'var(--teal)' }}>{result.title ?? (result.correct === false ? 'Not quite' : ['Correct!', 'Sharp!', 'Exactly!', 'You know this'][qi % 4])}</div>
            {result.detail && <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--text-2)' }}>{result.detail}</p>}
            <button className={`btn ${result.correct === false ? 'red' : 'teal'}`} onClick={nextQ}>Continue</button>
          </div>
        )}
      </div>
    )
  }

  /* ---------- rate ---------- */
  return (
    <div className="screen">
      {header('How sure?', stepPct)}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <Character id="lawrence" size={90} />
        <div className="bubble"><strong>Be honest: how sure are you about “{topic?.title}”?</strong> Shaky topics come back for a second look before the exam.</div>
      </div>
      <div style={{ flex: 1 }} />
      <button className="option" onClick={() => finish(1)} style={{ borderColor: 'rgba(227,38,42,.6)' }}>🔴 Shaky: I need to see it again</button>
      <button className="option" onClick={() => finish(2)} style={{ borderColor: 'rgba(251,176,0,.6)' }}>🟠 Getting there</button>
      <button className="option" onClick={() => finish(3)} style={{ borderColor: 'rgba(46,196,182,.6)' }}>🟢 Solid: I could explain it</button>
    </div>
  )
}
