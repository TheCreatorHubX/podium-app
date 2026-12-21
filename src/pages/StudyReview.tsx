import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Character } from '../components/Characters'
import { ChoiceEx, type ExResult } from '../components/Exercises'
import { CloseIcon } from '../components/Icons'
import { useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import { blank, dueStudyCards, gradeCard } from '../study/logic'
import type { StudyCard } from '../study/types'

/** Flashcards: terms, missed points, highlights and the student's own cards, spaced until the exam. */
export default function StudyReview() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const courseId = params.get('c')
  const { state, practice } = useStore()
  const st = state.study
  const [cards] = useState<StudyCard[]>(() => dueStudyCards(st, courseId).sort((a, b) => a.due.localeCompare(b.due) || a.step - b.step).slice(0, 20))
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(false)
  const [result, setResult] = useState<ExResult | null>(null)
  const [check, setCheckFn] = useState<(() => void) | null>(null)
  const setCheck = useCallback((fn: (() => void) | null) => setCheckFn(() => fn), [])
  const [outcome, setOutcome] = useState<Record<string, boolean>>({})
  const [done, setDone] = useState(false)
  const card = cards[i]
  const course = card && st.courses.find((c) => c.id === card.courseId)
  const topic = card && course?.materials.find((m) => m.id === card.materialId)?.chapters[card.topic ?? -1]?.title
  // term cards alternate: term → meaning, then meaning → term
  const flip = card?.kind === 'term' && card.step % 2 === 1

  const ex = useMemo(() => (card && card.answer && card.options ? { type: 'choice' as const, prompt: 'Fill the gap', options: card.options, answer: card.options.indexOf(card.answer), explain: card.front } : null), [card])

  const grade = (ok: boolean) => {
    if (ok) sfx.correct(); else sfx.tap()
    const o = { ...outcome, [card.id]: ok }
    setOutcome(o)
    if (i + 1 < cards.length) { setI(i + 1); setShown(false); setResult(null); setCheckFn(null); sfx.swoosh(); return }
    const right = Object.values(o).filter(Boolean).length
    practice(5 + right, (s) => ({
      ...s,
      study: {
        ...s.study,
        cards: s.study.cards.map((c) => (c.id in o ? gradeCard(c, o[c.id], s.study.courses.find((x) => x.id === c.courseId)?.examDate ?? null) : c)),
      },
    }))
    track('study_cards_done', { cards: cards.length, right, courseId })
    sfx.fanfare()
    setDone(true)
  }

  if (!cards.length || done) {
    const right = Object.values(outcome).filter(Boolean).length
    return (
      <div className="screen" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', minHeight: '100dvh' }}>
        <Character id="lawrence" size={130} className="bounce" />
        <h1 className="display" style={{ fontSize: 28 }}>{done ? `${right} of ${cards.length} remembered` : 'No cards due'}</h1>
        <p className="muted" style={{ margin: 0 }}>{done ? 'The ones you knew move further out. The rest come back tomorrow.' : 'Finish a Study Block and your terms and missed points will start coming back here.'}</p>
        <button className="btn" onClick={() => nav('/study')}>Back to the Study Desk</button>
      </div>
    )
  }

  const half = (t: string) => { const w = t.split(' '); return w.slice(0, Math.max(3, Math.ceil(w.length * 0.45))).join(' ') + ' …' }

  return (
    <div className="screen" style={{ paddingBottom: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => nav('/study')} aria-label="Close" style={{ background: 'none', border: 'none', width: 40, height: 40 }}><CloseIcon /></button>
        <div className="progress"><div style={{ width: `${(i / cards.length) * 100}%` }} /></div>
        <span className="small muted">{i + 1}/{cards.length}</span>
      </div>
      <div className="small muted">{course?.code || course?.name}{topic ? ` · ${topic}` : ''}</div>

      <div key={card.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {card.kind === 'term' && (
          <>
            <div className="eyebrow">{flip ? 'Which term is this?' : 'What does it mean?'}</div>
            <div className="card" style={{ padding: 20, minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
              {flip ? <div style={{ lineHeight: 1.5 }}>{card.back.replace(new RegExp(card.front.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '_____')}</div> : <div className="display" style={{ fontSize: 26 }}>{card.front}</div>}
            </div>
            {shown && <div className="quote-card">{flip ? <b>{card.front}</b> : card.back}</div>}
          </>
        )}
        {card.kind === 'own' && (
          <>
            <div className="eyebrow">Your card</div>
            <div className="card" style={{ padding: 20, minHeight: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontWeight: 700, lineHeight: 1.5 }}>{card.front}</div>
            {shown && <div className="quote-card">{card.back}</div>}
          </>
        )}
        {ex && card.kind !== 'term' && card.kind !== 'own' && (
          <>
            <div className="eyebrow">Fill the gap</div>
            <div className="gap-q">{blank(card.front, card.answer!).split('_____').map((part, k, arr) => <span key={k}>{part}{k < arr.length - 1 && <span style={{ display: 'inline-block', minWidth: 70, borderBottom: '3px solid var(--amber)', margin: '0 2px' }}>&nbsp;</span>}</span>)}</div>
            <ChoiceEx ex={ex} onResult={(r) => { setResult(r); if (r.correct) sfx.correct(); else sfx.wrong() }} locked={!!result} setCheck={setCheck} />
          </>
        )}
        {!ex && card.kind === 'point' && (
          <>
            <div className="eyebrow">Finish the point</div>
            <div className="card" style={{ padding: 18, lineHeight: 1.55 }}>{shown ? card.front : half(card.front)}</div>
            {!shown && <p className="small muted" style={{ margin: 0 }}>Say the rest in your head, then check.</p>}
          </>
        )}
      </div>

      {ex && card.kind !== 'term' && card.kind !== 'own' ? (
        !result
          ? <div className="feedback" style={{ background: 'transparent', borderTop: '1px solid var(--line)' }}><button className="btn" disabled={!check} onClick={() => check?.()}>Check</button></div>
          : <div className={`feedback ${result.correct ? 'good' : 'bad'}`}>
              <div className="display" style={{ fontSize: 22, color: result.correct ? 'var(--teal)' : '#ff8a8c' }}>{result.correct ? 'Remembered' : `It was “${card.answer}”`}</div>
              <button className={`btn ${result.correct ? 'teal' : 'red'}`} onClick={() => grade(!!result.correct)}>Continue</button>
            </div>
      ) : !shown ? (
        <div className="feedback" style={{ background: 'transparent', borderTop: '1px solid var(--line)' }}><button className="btn" onClick={() => { setShown(true); sfx.pageTurn() }}>Show answer</button></div>
      ) : (
        <div className="feedback" style={{ background: 'transparent', borderTop: '1px solid var(--line)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className="btn ghost" onClick={() => grade(false)}>Forgot</button>
          <button className="btn teal" onClick={() => grade(true)}>Knew it</button>
        </div>
      )}
    </div>
  )
}
