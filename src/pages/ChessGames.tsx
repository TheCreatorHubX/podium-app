import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { Character } from '../components/Characters'
import Board from '../chess/Board'
import { listGames, positions } from '../chess/games'
import { LEVELS } from '../chess/stockfish'

const RESULT = { won: { label: 'Won', tone: 'var(--teal)' }, lost: { label: 'Lost', tone: '#ff8a8c' }, drawn: { label: 'Draw', tone: 'var(--amber)' } }

export default function ChessGames() {
  const nav = useNavigate()
  const games = useMemo(() => listGames(), [])
  return (
    <div className="screen">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => nav('/chess')} aria-label="Close" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <div>
          <div className="eyebrow">Your games</div>
          <div className="small muted">Replay any game and let Ayọ̀ show you what to do better</div>
        </div>
      </div>
      {!games.length && (
        <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Character id="ayo" size={70} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800 }}>No games yet</div>
            <div className="small muted">Finish a game against Ayọ̀ and it will be saved here for review.</div>
          </div>
        </div>
      )}
      {games.map((g) => {
        const r = RESULT[g.result]
        const fen = positions(g.moves).fens.at(-1)!
        return (
          <button key={g.id} className="card" onClick={() => nav(`/chess/games/${g.id}`)} style={{ display: 'flex', gap: 14, alignItems: 'center', textAlign: 'left', color: 'var(--cream)' }}>
            <Board fen={fen} flip={g.color === 'b'} mini style={{ width: 84, flex: 'none' }} />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                <span style={{ fontWeight: 900, color: r.tone }}>{r.label}</span>
                <span style={{ fontWeight: 700 }}>vs Ayọ̀ · {LEVELS[g.level]?.name}</span>
              </div>
              <div className="small muted">{new Date(g.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {Math.ceil(g.moves.length / 2)} moves · {g.color === 'w' ? 'White' : 'Black'}{g.mode === 'wheels' ? ' · training wheels' : ''}</div>
              <div className="small muted">{g.why}{g.structure ? ` · ${g.structure}` : ''}</div>
              <div className="small" style={{ fontWeight: 800, color: g.review ? 'var(--amber)' : 'var(--text-4)' }}>{g.review ? `Accuracy ${g.review.accuracy}%` : 'Not reviewed yet'}</div>
            </div>
          </button>
        )
      })}
    </div>
  )
}
