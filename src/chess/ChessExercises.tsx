import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Exercise } from '../content/types'
import type { ExResult } from '../components/Exercises'
import { Character } from '../components/Characters'
import Board from './Board'
import { arrowsOf, Chess, fenOf, marksOf, strip, turnOf } from './engine'
import * as sfx from '../lib/sound'

interface Props<T extends Exercise['type']> {
  ex: Extract<Exercise, { type: T }>
  onResult: (r: ExResult) => void
  locked: boolean
  setCheck?: (fn: (() => void) | null) => void
}

export function Coach({ text, character = 'ayo' }: { text: string; character?: Parameters<typeof Character>[0]['id'] }) {
  return (
    <div className="coach">
      <Character id={character} size={72} />
      <div className="bubble"><strong>{text}</strong></div>
    </div>
  )
}

function sideLabel(fen: string) {
  return turnOf(fen) === 'w' ? 'White to move' : 'Black to move'
}

/* ---------- Learn: an idea with a diagram ---------- */
export function CLearnEx({ ex }: Props<'c-learn'>) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {!ex.pos && <div style={{ display: 'flex', justifyContent: 'center' }}><Character id={ex.character ?? 'ayo'} size={130} className="bounce" /></div>}
      <p className="eyebrow" style={{ margin: 0 }}>New idea</p>
      <h2 className="display" style={{ fontSize: 28 }}>{ex.title}</h2>
      {ex.pos && <Board fen={fenOf(ex.pos)} flip={ex.pos.flip} highlights={marksOf(ex.pos)} arrows={arrowsOf(ex.pos)} />}
      <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, whiteSpace: 'pre-line', color: 'var(--text-2)' }}>{ex.body}</p>
    </div>
  )
}

/* ---------- Tap: find squares or pieces on the board ---------- */
export function CTapEx({ ex, onResult, locked, setCheck }: Props<'c-tap'>) {
  const [picked, setPicked] = useState<string[]>([])
  const [marks, setMarks] = useState<Record<string, 'right' | 'wrong'>>({})
  const fen = useMemo(() => fenOf(ex.pos), [ex])
  const many = ex.answer.length > 1 && !ex.any
  useEffect(() => {
    setCheck?.(picked.length === 0 ? null : () => {
      const want = new Set(ex.answer)
      const ok = ex.any ? want.has(picked[0]) : picked.length === want.size && picked.every((s) => want.has(s))
      const m: Record<string, 'right' | 'wrong'> = {}
      if (!ex.any || !ok) ex.answer.forEach((s) => { m[s] = 'right' })
      picked.forEach((s) => { m[s] = want.has(s) ? 'right' : 'wrong' })
      setMarks(m)
      setPicked([])
      onResult({ correct: ok, detail: ex.explain, title: ok ? undefined : 'The glowing squares were the answer' })
    })
  }, [picked, ex, onResult, setCheck])
  const tap = (sq: string) => {
    if (locked) return
    sfx.tap()
    setPicked((p) => (p.includes(sq) ? p.filter((s) => s !== sq) : many ? [...p, sq] : [sq]))
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Coach text={ex.prompt} character={ex.character} />
      {many && <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>Tap {ex.answer.length} squares, then Check.</p>}
      <Board fen={fen} flip={ex.pos.flip} highlights={locked ? [] : marksOf(ex.pos)} arrows={arrowsOf(ex.pos)} onTap={tap} selected={picked} marks={marks} />
    </div>
  )
}

/* ---------- Choice: a question about a position ---------- */
const OPT_TONES = ['key', 'good', 'soft'] as const
const OPT_COLORS = ['#FBB000', '#2EC4B6', '#FFF6E8']

export function CChoiceEx({ ex, onResult, locked, setCheck }: Props<'c-choice'>) {
  const [sel, setSel] = useState<number | null>(null)
  const optArrows = ex.optionArrows?.map((a, i) => ({ from: a.slice(0, 2), to: a.slice(2, 4), tone: OPT_TONES[i % 3] }))
  const shownArrows = optArrows ? (locked ? [optArrows[ex.answer]] : optArrows) : arrowsOf(ex.pos)
  useEffect(() => {
    setCheck?.(sel === null ? null : () => onResult({ correct: sel === ex.answer, detail: ex.explain, title: sel === ex.answer ? undefined : `Answer: ${ex.options[ex.answer]}` }))
  }, [sel, ex, onResult, setCheck])
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Coach text={ex.prompt} character={ex.character} />
      {ex.pos && <Board fen={fenOf(ex.pos)} flip={ex.pos.flip} highlights={marksOf(ex.pos)} arrows={shownArrows} />}
      {ex.options.map((o, i) => {
        const cls = locked ? (i === ex.answer ? 'right' : i === sel ? 'wrong' : '') : sel === i ? 'selected' : ''
        return (
          <button key={i} className={`option ${cls}`} disabled={locked && i !== ex.answer && i !== sel} onClick={() => !locked && setSel(i)} style={optArrows ? { display: 'flex', alignItems: 'center', gap: 12 } : undefined}>
            {optArrows && <span aria-hidden style={{ flex: 'none', width: 26, height: 26, borderRadius: 8, background: OPT_COLORS[i % 3], color: '#2a0606', fontWeight: 900, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ABC'[i]}</span>}
            <span>{o}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Move: find the move (and keep going if the line continues) ---------- */
export function CMoveEx({ ex, onResult, locked }: Props<'c-move'>) {
  const start = useMemo(() => fenOf(ex.pos), [ex])
  const game = useRef(new Chess(start))
  const [fen, setFen] = useState(start)
  const [step, setStep] = useState(0)
  const [last, setLast] = useState<[string, string] | null>(null)
  const [misses, setMisses] = useState(0)
  const [hint, setHint] = useState<string | null>(null)
  const [shake, setShake] = useState(0)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const [shown, setShown] = useState<{ from: string; to: string } | null>(null)
  const done = useRef(false)
  const [over, setOver] = useState(false)
  const user = turnOf(start)

  const legalFor = useCallback((sq: string) => {
    if (busy || locked || done.current) return []
    return game.current.moves({ square: sq as never, verbose: true }).map((m) => m.to)
  }, [busy, locked])

  const sound = (m: { captured?: string; san: string }) => {
    if (m.captured) sfx.pieceCapture(); else sfx.pieceMove()
    if (m.san.includes('+') || m.san.includes('#')) setTimeout(sfx.check, 120)
  }

  const finish = (clean: boolean, revealed = false) => {
    done.current = true
    setOver(true)
    const title = clean ? undefined : revealed ? 'Here is the move' : 'Found it, with a hint'
    setTimeout(() => onResult({ correct: clean, detail: ex.explain, title }), 450)
  }

  const onMove = (from: string, to: string) => {
    const c = game.current
    let m
    try { m = c.move({ from, to, promotion: 'q' }) } catch { return }
    sound(m)
    setFen(c.fen())
    setLast([m.from, m.to])
    setHint(null)
    setNote(null)
    const expected = ex.solution[step]
    const ok = strip(m.san) === strip(expected) || (step === 0 && (ex.alts ?? []).some((a) => strip(a) === strip(m.san)))
    if (ok) {
      const altTaken = strip(m.san) !== strip(expected)
      const next = step + 1
      if (altTaken || next >= ex.solution.length) { finish(misses === 0); return }
      setBusy(true)
      setTimeout(() => {
        const r = c.move(ex.solution[next])
        sound(r)
        setFen(c.fen())
        setLast([r.from, r.to])
        setBusy(false)
        if (next + 1 >= ex.solution.length) finish(misses === 0)
        else { setStep(next + 1); setNote('Good. Keep going.') }
      }, 650)
      return
    }
    // wrong: take it back
    setBusy(true)
    sfx.wrong()
    setShake((s) => s + 1)
    setTimeout(() => {
      c.undo()
      setFen(c.fen())
      setLast(null)
      const n = misses + 1
      setMisses(n)
      const probe = new Chess(c.fen())
      const right = probe.move(expected)
      if (n >= 2) {
        const r = c.move(expected)
        sound(r)
        setFen(c.fen())
        setLast([r.from, r.to])
        setShown({ from: r.from, to: r.to })
        finish(false, true)
      } else {
        setHint(right.from)
        setNote('Not that one. The glowing piece is the one to move.')
      }
      setBusy(false)
    }, 650)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Coach text={ex.prompt} character={ex.character} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 40 }}>
        <span className="chip" style={{ flex: 'none', whiteSpace: 'nowrap', padding: '6px 10px', fontSize: 12, boxShadow: 'none', background: user === 'w' ? '#f3e4c8' : '#2a0c08', color: user === 'w' ? '#2a0606' : '#f3e4c8' }}>{sideLabel(start)}</span>
        {note && <span className="small" style={{ flex: 1, minWidth: 0, textAlign: 'right', lineHeight: 1.3, color: misses ? '#ff8a8c' : 'var(--teal)', fontWeight: 700 }}>{note}</span>}
      </div>
      <Board
        fen={fen}
        flip={ex.pos.flip ?? user === 'b'}
        highlights={fen === start ? marksOf(ex.pos) : []}
        arrows={shown ? [{ ...shown, tone: 'good' }] : fen === start ? arrowsOf(ex.pos).map((a) => ({ ...a, faint: true })) : []}
        lastMove={last}
        movable={over || locked ? null : user}
        legalFor={legalFor}
        onMove={onMove}
        hint={hint}
        shake={shake}
      />
      <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>Tap a piece, then tap where it goes. Or drag it.</p>
    </div>
  )
}
