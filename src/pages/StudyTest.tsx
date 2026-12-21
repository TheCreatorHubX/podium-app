import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Character } from '../components/Characters'
import { ChoiceEx, type ExResult } from '../components/Exercises'
import { CloseIcon } from '../components/Icons'
import { dayKey, useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import { chapterOf } from '../reading/plan'
import { uid } from '../reading/actions'
import { addStudyCards, coursePlan, patchCourse, testQuestions, type StudyQ } from '../study/logic'
import { useTexts } from '../study/useTexts'
import type { StudyCard } from '../study/types'

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** Practice test: ten mixed questions from everything studied so far, timed, with a topic breakdown. */
export default function StudyTest() {
  const { courseId } = useParams()
  const nav = useNavigate()
  const { state, practice } = useStore()
  const course = state.study.courses.find((c) => c.id === courseId)
  const studied = course?.materials.filter((m) => m.sessions.length) ?? []
  const texts = useTexts(studied.map((m) => m.id))
  const [seed] = useState(() => Math.floor(Math.random() * 1e6))
  const [phase, setPhase] = useState<'intro' | 'test' | 'done'>('intro')
  const [secs, setSecs] = useState(0)

  const items = useMemo(() => {
    if (!course || !texts) return []
    const spans: Parameters<typeof testQuestions>[0] = []
    const seen = new Set<string>()
    for (const m of studied) {
      const t = texts.get(m.id)
      if (!t) continue
      for (const s of m.sessions) {
        const key = `${m.id}:${s.start}`
        if (seen.has(key)) continue
        seen.add(key)
        const ci = chapterOf(m.chapters, s.start)
        spans.push({ blocks: t.blocks, idx: t.index, start: s.start, end: s.end, topic: `${m.id}|${ci}|${m.chapters[ci]?.title ?? m.title}` })
      }
    }
    const terms = state.study.cards.filter((c) => c.courseId === course.id && c.kind === 'term').map((c) => ({ term: c.front, def: c.back }))
    return testQuestions(spans, terms, 10, seed)
  }, [texts]) // eslint-disable-line react-hooks/exhaustive-deps

  const [qi, setQi] = useState(0)
  const [result, setResult] = useState<ExResult | null>(null)
  const [check, setCheckFn] = useState<(() => void) | null>(null)
  const setCheck = useCallback((fn: (() => void) | null) => setCheckFn(() => fn), [])
  const marks = useRef<{ topic: string; ok: boolean; q: StudyQ }[]>([])

  useEffect(() => {
    if (phase !== 'test') return
    const t = setInterval(() => { if (document.visibilityState === 'visible') setSecs((s) => s + 1) }, 1000)
    return () => clearInterval(t)
  }, [phase])

  const item = items[qi]
  const q = item?.q
  const ex = useMemo(() => {
    if (!q) return null
    if (q.kind === 'term') return { type: 'choice' as const, prompt: 'Which term is this?', options: q.options, answer: q.options.indexOf(q.answer), explain: q.answer }
    if (q.kind === 'gap') return { type: 'choice' as const, prompt: 'Fill the gap', options: q.options, answer: q.options.indexOf(q.answer), explain: '' }
    if (q.kind === 'said') return { type: 'choice' as const, prompt: 'Which line is really from your notes on this topic?', options: q.options, answer: q.answer, explain: '' }
    return null
  }, [q])

  const onResult = useCallback((res: ExResult) => {
    if (!item) return
    marks.current.push({ topic: item.topic, ok: !!res.correct, q: item.q })
    if (res.correct) sfx.correct(); else sfx.wrong()
    if (item.q.kind === 'gap') res = { ...res, detail: item.q.sentence.replace('_____', item.q.answer.toUpperCase()), title: res.correct ? undefined : `It was “${item.q.answer}”` }
    if (item.q.kind === 'term') res = { ...res, title: res.correct ? undefined : `It was “${item.q.answer}”` }
    setResult(res)
  }, [item])

  if (!course) return <Navigate to="/study" replace />
  const close = <button onClick={() => nav('/study')} aria-label="Close" style={{ background: 'none', border: 'none', width: 40, height: 40 }}><CloseIcon /></button>

  if (phase === 'intro') {
    const plan = coursePlan(course)
    return (
      <div className="screen">
        <div>{close}</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <Character id="lawrence" size={96} />
          <div className="bubble"><strong>Practice test.</strong> Up to ten questions mixed from every topic you have studied, the way an exam mixes them. Testing yourself is the best revision there is.</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          <div className="metric"><b>{studied.length}</b><span>materials</span></div>
          <div className="metric"><b>{course.tests.length}</b><span>tests taken</span></div>
          <div className="metric"><b>{plan.daysLeft !== null && plan.daysLeft >= 0 ? plan.daysLeft : '—'}</b><span>days to exam</span></div>
        </div>
        {!studied.length && <p className="small muted">Finish your first Study Block and the practice test opens.</p>}
        {texts && studied.length > 0 && items.length < 3 && <p className="small muted">Not enough studied yet to make a test. Do another block first.</p>}
        <div style={{ flex: 1 }} />
        <button className="btn" disabled={!texts || items.length < 3} onClick={() => { setPhase('test'); sfx.swoosh() }}>{texts ? `Start · ${items.length} questions` : 'Getting your notes…'}</button>
      </div>
    )
  }

  if (phase === 'done') {
    const right = marks.current.filter((m) => m.ok).length
    const byTopic = new Map<string, { ok: number; n: number }>()
    marks.current.forEach((m) => { const v = byTopic.get(m.topic) ?? { ok: 0, n: 0 }; byTopic.set(m.topic, { ok: v.ok + (m.ok ? 1 : 0), n: v.n + 1 }) })
    return (
      <div className="screen">
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <Character id="lawrence" size={110} className="bounce" />
          <h1 className="display" style={{ fontSize: 30 }}>{right} / {marks.current.length}</h1>
          <div className="muted small">{Math.round((right / Math.max(1, marks.current.length)) * 100)}% in {fmt(secs)}</div>
        </div>
        <div className="eyebrow">By topic</div>
        {[...byTopic.entries()].map(([t, v]) => {
          const name = t.split('|').slice(2).join('|')
          const pct = v.ok / v.n
          return (
            <div key={t} className="card" style={{ padding: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
              <span>{pct >= 0.75 ? '🟢' : pct >= 0.5 ? '🟠' : '🔴'}</span>
              <div style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
              <b>{v.ok}/{v.n}</b>
            </div>
          )
        })}
        <p className="small muted" style={{ margin: 0 }}>Topics where you got less than half are marked shaky so they come back. Every miss is now a flashcard.</p>
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={() => nav('/study')}>Done</button>
      </div>
    )
  }

  const finish = () => {
    const today = dayKey()
    const right = marks.current.filter((m) => m.ok).length
    const total = marks.current.length
    const byTopic = new Map<string, { ok: number; n: number }>()
    marks.current.forEach((m) => { const v = byTopic.get(m.topic) ?? { ok: 0, n: 0 }; byTopic.set(m.topic, { ok: v.ok + (m.ok ? 1 : 0), n: v.n + 1 }) })
    const cards: StudyCard[] = marks.current.filter((m) => !m.ok && m.q.kind === 'gap').map((m) => {
      const [mid, ci] = m.topic.split('|')
      const g = m.q as Extract<StudyQ, { kind: 'gap' }>
      return { id: uid(), courseId: course.id, materialId: mid, topic: Number(ci), kind: 'gap', front: g.sentence.replace('_____', g.answer), back: '', answer: g.answer, options: g.options, due: today, step: 0 }
    })
    practice(10 + right * 2, (s) => {
      const n = patchCourse(s, course.id, (c) => ({
        ...c,
        tests: [...c.tests, { day: today, correct: right, total }],
        materials: c.materials.map((m) => {
          const conf = { ...m.confidence }
          byTopic.forEach((v, t) => { const [mid, ci] = t.split('|'); if (mid && mid === m.id && v.n >= 1 && v.ok / v.n < 0.5) conf[Number(ci)] = 1 })
          return { ...m, confidence: conf }
        }),
      }))
      return { ...n, study: { ...addStudyCards(n.study, cards), secondsByDay: { ...n.study.secondsByDay, [today]: (n.study.secondsByDay[today] ?? 0) + secs } } }
    })
    track('study_test_done', { courseId: course.id, right, total, seconds: secs })
    sfx.fanfare()
    setPhase('done')
  }

  const nextQ = () => { setResult(null); setCheckFn(null); if (qi + 1 < items.length) { setQi(qi + 1); sfx.swoosh() } else finish() }

  return (
    <div className="screen" style={{ paddingBottom: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {close}
        <div className="progress"><div style={{ width: `${(qi / items.length) * 100}%` }} /></div>
        <span className="small muted" style={{ fontVariantNumeric: 'tabular-nums' }}>⏱ {fmt(secs)}</span>
      </div>
      <div className="small muted">{item?.topic.split('|').slice(2).join('|')}</div>
      <div key={qi} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {q?.kind === 'term' && <div className="gap-q">{q.def}</div>}
        {q?.kind === 'gap' && <div className="gap-q">{q.sentence.split('_____').map((part, i, arr) => <span key={i}>{part}{i < arr.length - 1 && <span style={{ display: 'inline-block', minWidth: 70, borderBottom: '3px solid var(--amber)', margin: '0 2px' }}>&nbsp;</span>}</span>)}</div>}
        {ex && <ChoiceEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
      </div>
      {!result && <div className="feedback" style={{ background: 'transparent', borderTop: '1px solid var(--line)' }}><button className="btn" disabled={!check} onClick={() => check?.()}>Check</button></div>}
      {result && (
        <div className={`feedback ${result.correct === false ? 'bad' : 'good'}`}>
          <div className="display" style={{ fontSize: 22, color: result.correct === false ? '#ff8a8c' : 'var(--teal)' }}>{result.title ?? (result.correct === false ? 'Not quite' : 'Correct')}</div>
          {result.detail && <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--text-2)' }}>{result.detail}</p>}
          <button className={`btn ${result.correct === false ? 'red' : 'teal'}`} onClick={nextQ}>{qi + 1 < items.length ? 'Continue' : 'See my score'}</button>
        </div>
      )}
    </div>
  )
}
