import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Character } from '../components/Characters'
import { ChoiceEx, type ExResult } from '../components/Exercises'
import { CloseIcon } from '../components/Icons'
import { addDays, dayKey, useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import { dueCards } from '../reading/actions'
import { REVIEW_STEPS } from '../reading/recall'
import type { ReviewCard } from '../reading/types'

/** Daily Review: highlights and missed lines come back 1, 3, 7, 21 and 60 days later. */
export default function ReadingReview() {
  const nav = useNavigate()
  const { state, practice } = useStore()
  const r = state.reading
  const [cards] = useState<ReviewCard[]>(() => dueCards(r).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 12))
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(false)
  const [result, setResult] = useState<ExResult | null>(null)
  const [check, setCheckFn] = useState<(() => void) | null>(null)
  const setCheck = useCallback((fn: (() => void) | null) => setCheckFn(() => fn), [])
  const [outcome, setOutcome] = useState<Record<string, boolean>>({})
  const [done, setDone] = useState(false)
  const card = cards[i]
  const book = card && r.books.find((b) => b.id === card.bookId)

  const ex = useMemo(() => card?.kind === 'gap' && card.options && card.answer ? { type: 'choice' as const, prompt: 'Fill the gap', options: card.options, answer: card.options.indexOf(card.answer), explain: card.text } : null, [card])

  const grade = (ok: boolean) => {
    const o = { ...outcome, [card.id]: ok }
    setOutcome(o)
    if (i + 1 < cards.length) { setI(i + 1); setShown(false); setResult(null); setCheckFn(null); sfx.swoosh(); return }
    // save: right moves a card one step further out; wrong brings it back tomorrow
    const today = dayKey()
    const right = Object.values(o).filter(Boolean).length
    practice(5 + right, (s) => ({
      ...s,
      reading: {
        ...s.reading,
        reviewedDay: today,
        review: s.reading.review.flatMap((c) => {
          if (!(c.id in o)) return [c]
          if (!o[c.id]) return [{ ...c, step: 0, due: addDays(today, 1) }]
          const step = c.step + 1
          if (step >= REVIEW_STEPS.length) return [] // remembered for good
          return [{ ...c, step, due: addDays(today, REVIEW_STEPS[step]) }]
        }),
      },
    }))
    track('review_done', { cards: cards.length, right })
    sfx.fanfare()
    setDone(true)
  }

  if (!cards.length || done) {
    const right = Object.values(outcome).filter(Boolean).length
    return (
      <div className="screen" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', minHeight: '100dvh' }}>
        <Character id="adaeze" size={150} className={done ? 'pop' : 'bounce'} />
        <h1 className="display" style={{ fontSize: 34, color: 'var(--amber)' }}>{done ? 'Review done!' : 'Nothing to review'}</h1>
        <p className="muted" style={{ margin: 0 }}>{done ? `${right} of ${cards.length} remembered. +${5 + right} XP. The ones you missed come back tomorrow.` : 'Highlight lines as you read and they come back here, spaced out so they stick.'}</p>
        <button className="btn" onClick={() => nav('/reading', { replace: true })}>Back to the Reading Room</button>
      </div>
    )
  }

  return (
    <div className="screen" style={{ paddingBottom: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => nav('/reading')} aria-label="Close" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <div className="progress"><div style={{ width: `${(i / cards.length) * 100}%` }} /></div>
        <span className="small muted">{i + 1}/{cards.length}</span>
      </div>
      <div className="eyebrow">Daily Review · {book?.title ?? ''}</div>
      <div key={card.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {ex ? (
          <>
            <div className="gap-q">{card.text.replace(new RegExp(`\\b${card.answer!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), '_____').split('_____').map((p, k, a) => <span key={k}>{p}{k < a.length - 1 && <span style={{ display: 'inline-block', minWidth: 70, borderBottom: '3px solid var(--amber)' }}>&nbsp;</span>}</span>)}</div>
            <ChoiceEx ex={ex} onResult={(res) => { if (res.correct) sfx.correct(); else sfx.wrong(); setResult(res) }} locked={!!result} setCheck={setCheck} />
          </>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <Character id="adaeze" size={80} />
              <div className="bubble"><strong>You highlighted this.</strong> Can you finish the line? Say it in your head, then reveal.</div>
            </div>
            <div className="quote-card">
              {card.text.split(' ').slice(0, 5).join(' ')}{' '}
              <span style={{ filter: shown ? 'none' : 'blur(6px)', transition: 'filter .3s' }}>{card.text.split(' ').slice(5).join(' ')}</span>
            </div>
          </>
        )}
      </div>
      {ex && !result && <div className="feedback" style={{ background: 'transparent', borderTop: '1px solid var(--line)' }}><button className="btn" disabled={!check} onClick={() => check?.()}>Check</button></div>}
      {ex && result && (
        <div className={`feedback ${result.correct ? 'good' : 'bad'}`}>
          <div className="display" style={{ fontSize: 24, color: result.correct ? 'var(--teal)' : '#ff8a8c' }}>{result.correct ? 'It stuck!' : `It was “${card.answer}”`}</div>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--text-2)' }}>{card.text}</p>
          <button className={`btn ${result.correct ? 'teal' : 'red'}`} onClick={() => grade(!!result.correct)}>Continue</button>
        </div>
      )}
      {!ex && (
        <div className="feedback" style={{ background: 'transparent', borderTop: '1px solid var(--line)' }}>
          {!shown ? <button className="btn" onClick={() => { setShown(true); sfx.pageTurn() }}>Reveal</button> : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button className="btn ghost" onClick={() => { sfx.tap(); grade(false) }}>Hazy</button>
              <button className="btn teal" onClick={() => { sfx.correct(); grade(true) }}>I remembered</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
