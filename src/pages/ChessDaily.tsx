import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { CMoveEx } from '../chess/ChessExercises'
import { dailyPuzzle } from '../chess/daily'
import type { ExResult } from '../components/Exercises'
import Confetti from '../components/Confetti'
import { dayKey, useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'

export default function ChessDaily() {
  const nav = useNavigate()
  const { state, practice } = useStore()
  const today = dayKey()
  const p = dailyPuzzle(today)
  const [result, setResult] = useState<ExResult | null>(null)
  const [round, setRound] = useState(0)
  const solved = !!state.chess.daily[today]

  if (!p) return null
  const onResult = (r: ExResult) => {
    setResult(r)
    track('daily_position', { day: today, correct: r.correct })
    if (r.correct && !solved) {
      practice(10, (s) => ({ ...s, stars: s.stars + 5, chess: { ...s.chess, daily: { ...s.chess.daily, [today]: true } } }))
      setTimeout(sfx.fanfare, 300)
    } else if (r.correct) sfx.correct()
  }

  return (
    <div className="screen">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => nav('/chess')} aria-label="Close" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <div>
          <div className="eyebrow">Today’s Position</div>
          <div className="small muted">From the {p.structure} lessons</div>
        </div>
      </div>
      <div key={round} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <CMoveEx ex={p.ex} onResult={onResult} locked={!!result} />
      </div>
      {result && (
        <div className={`feedback ${result.correct ? 'good' : 'bad'}`}>
          {result.correct && !solved && <Confetti count={40} />}
          <div className="display" style={{ fontSize: 24, color: result.correct ? 'var(--teal)' : '#ff8a8c' }}>{result.correct ? (solved ? 'Solved' : 'Solved! +10 XP, +5 Stars') : 'Here is the move'}</div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--text-2)' }}>{result.detail}</p>
          {result.correct
            ? <button className="btn teal" onClick={() => nav('/chess')}>Back to the board</button>
            : <><button className="btn red" onClick={() => { setResult(null); setRound((r) => r + 1) }}>Try it again</button><button className="btn ghost" onClick={() => nav('/chess')}>Back to the board</button></>}
        </div>
      )}
    </div>
  )
}
