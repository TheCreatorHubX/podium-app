import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import InstallCard from '../components/InstallCard'
import { Character } from '../components/Characters'
import { CheckIcon, LockIcon, StarIcon } from '../components/Icons'
import Board from '../chess/Board'
import { CHESS_FAMILIES } from '../chess/course'
import { dailyPuzzle } from '../chess/daily'
import { fenOf } from '../chess/engine'
import { savedGame } from './ChessPlay'
import { dayKey, useStore } from '../lib/store'
import { isAdmin } from '../lib/admin'
import * as sfx from '../lib/sound'

function Sparkline({ points, goal }: { points: number[]; goal: number }) {
  if (points.length < 2) return null
  const lo = Math.min(...points, goal) - 15
  const hi = Math.max(...points, goal) + 15
  const w = 120, h = 40
  const xy = points.map((p, i) => [(i / (points.length - 1)) * w, h - ((p - lo) / (hi - lo)) * h])
  const gy = h - ((goal - lo) / (hi - lo)) * h
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden style={{ overflow: 'visible' }}>
      <line x1="0" x2={w} y1={gy} y2={gy} stroke="#2EC4B6" strokeDasharray="3 4" strokeWidth="1.5" />
      <polyline points={xy.map((p) => p.join(',')).join(' ')} fill="none" stroke="#FBB000" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={xy[xy.length - 1][0]} cy={xy[xy.length - 1][1]} r="4" fill="#FBB000" />
    </svg>
  )
}

function RatingModal({ initial, title, onSave, onClose }: { initial: number | null; title: string; onSave: (n: number) => void; onClose: () => void }) {
  const [v, setV] = useState(initial ? String(initial) : '')
  const n = Number(v)
  const ok = Number.isFinite(n) && n >= 100 && n <= 3000
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Character id="ayo" size={76} />
          <div>
            <h2 className="display" style={{ fontSize: 24 }}>{title}</h2>
            <p className="muted small" style={{ margin: '4px 0 0' }}>Your rating from the app you play on. Log it after your games each day and watch the line climb.</p>
          </div>
        </div>
        <input inputMode="numeric" pattern="[0-9]*" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ''))}
          style={{ height: 60, borderRadius: 16, border: '2px solid var(--line)', background: 'var(--stage-3)', color: 'var(--cream)', fontSize: 30, fontWeight: 800, textAlign: 'center', fontFamily: 'var(--display)' }} aria-label="Rating" placeholder="e.g. 800" autoFocus />
        <button className="btn" disabled={!ok} onClick={() => onSave(n)}>Save</button>
      </div>
    </div>
  )
}

export default function ChessHome() {
  const { state, update } = useStore()
  const nav = useNavigate()
  const admin = isAdmin()
  const c = state.chess
  const [modal, setModal] = useState<null | 'intro' | 'log' | 'jump'>(c.introSeen ? null : 'intro')
  const [jump, setJump] = useState<string | null>(null)
  const today = dayKey()

  useEffect(() => { if (state.focus !== 'chess') update((s) => ({ ...s, focus: 'chess' })) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const all = useMemo(() => CHESS_FAMILIES.flatMap((f) => f.scenes.flatMap((s) => s.lessons.map((l) => ({ f, s, l })))), [])
  const firstOpen = all.findIndex(({ l }) => !state.lessons[l.id])
  const currentIdx = firstOpen === -1 ? all.length : firstOpen
  const done = all.filter(({ l }) => state.lessons[l.id]).length

  const latest = c.ratings.length ? c.ratings[c.ratings.length - 1].rating : c.startRating
  const start = c.startRating ?? latest ?? 0
  /** The next milestone: their own goal if still ahead, otherwise the next round hundred. */
  const goal = latest ? (c.goal > latest ? c.goal : Math.ceil((latest + 50) / 100) * 100) : 0
  const pct = latest && goal > start ? Math.max(0, Math.min(100, ((latest - start) / (goal - start)) * 100)) : 0
  const daily = dailyPuzzle(today)
  const game = useMemo(() => savedGame(), [])
  const solvedToday = !!c.daily[today]

  const saveRating = (n: number) => {
    update((s) => {
      const ratings = [...s.chess.ratings.filter((r) => r.day !== today), { day: today, rating: n }].sort((a, b) => a.day.localeCompare(b.day))
      return { ...s, chess: { ...s.chess, introSeen: true, startRating: s.chess.startRating ?? n, ratings } }
    })
    sfx.unlock()
    setModal(null)
  }

  const openLesson = (id: string, idx: number) => {
    if (idx <= currentIdx || state.lessons[id]) { nav(`/lesson/${id}`); return }
    if (admin) { nav(`/lesson/${id}?preview=1`); return }
    setJump(id); setModal('jump')
  }

  let idx = -1
  return (
    <>
      <TopBar />
      <div className="screen" style={{ paddingTop: 6 }}>
        <InstallCard dismissible />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Character id="ayo" size={74} />
          <div style={{ flex: 1 }}>
            <div className="eyebrow">Podium Chess</div>
            <h1 className="display" style={{ fontSize: 32 }}>The Board Room</h1>
            <div className="muted small">{done} of {all.length} lessons · from Chess Structures</div>
          </div>
        </div>

        <button className="card play-card" onClick={() => nav('/chess/play')}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="eyebrow">{game ? 'Game in progress' : 'Play a game'}</div>
            <div className="display" style={{ fontSize: 24, lineHeight: 1.1 }}>{game ? 'Pick up where you left off' : 'Play against Ayọ̀'}</div>
            <div className="small muted" style={{ marginTop: 4 }}>{c.games.played ? `${c.games.won} won · ${c.games.drawn} drawn · ${c.games.lost} lost` : 'On your own, guided, or with training wheels.'}</div>
            {c.elo !== null && <div style={{ marginTop: 6, fontWeight: 800 }}>Podium rating <span style={{ color: 'var(--amber)' }}>{c.elo}</span>{c.eloGames < 20 && <span className="small muted" style={{ fontWeight: 600 }}> · settling in</span>}</div>}
          </div>
          <Board fen={game?.fen ?? 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'} mini style={{ width: 92, flex: 'none' }} />
        </button>
        {c.games.played > 0 && (
          <button className="chip" style={{ alignSelf: 'flex-start', marginTop: -6, fontSize: 13, padding: '8px 12px' }} onClick={() => nav('/chess/games')}>Your games · replay and review</button>
        )}

        {latest ? (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="eyebrow">Road to {goal}</div>
                <div className="display" style={{ fontSize: 40, lineHeight: 1 }}>{latest}<span className="muted" style={{ fontSize: 16, marginLeft: 8 }}>{latest - start >= 0 ? '+' : ''}{latest - start} since day one</span></div>
              </div>
              <Sparkline points={c.ratings.map((r) => r.rating)} goal={goal} />
            </div>
            <div className="ladder"><div style={{ width: `${pct}%` }} /></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span className="small muted">{goal - latest} points to go</span>
              <button className="chip" style={{ flex: 'none', fontSize: 13, padding: '8px 12px' }} onClick={() => setModal('log')}>{c.ratings.some((r) => r.day === today) ? 'Update today' : 'Log rating'}</button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div className="eyebrow">Your rating</div>
              <div className="small muted" style={{ marginTop: 4 }}>Play online somewhere with a rating? Log it here and watch it climb. No rating yet is fine too.</div>
            </div>
            <button className="chip" style={{ flex: 'none', fontSize: 13, padding: '8px 12px' }} onClick={() => setModal('log')}>Add rating</button>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <button className="card" onClick={() => nav('/chess/daily')} style={{ textAlign: 'left', color: 'var(--cream)', display: 'flex', flexDirection: 'column', gap: 8, borderColor: solvedToday ? 'var(--teal)' : 'var(--line)' }}>
            <div className="eyebrow" style={{ color: solvedToday ? 'var(--teal)' : 'var(--amber)' }}>{solvedToday ? 'Solved ✓' : 'Today’s Position'}</div>
            {daily && <Board fen={fenOf(daily.ex.pos)} flip={daily.ex.pos.flip ?? fenOf(daily.ex.pos).split(' ')[1] === 'b'} mini />}
            <div style={{ fontWeight: 800, fontSize: 14 }}>{solvedToday ? 'Back tomorrow' : 'One move. +10 XP'}</div>
          </button>
          <button className="card" onClick={() => nav('/chess/lab')} style={{ textAlign: 'left', color: 'var(--cream)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="eyebrow">Structure Spotter</div>
            <Board fen={`${CHESS_FAMILIES[1].scenes[4].skeleton} w - - 0 1`} mini />
            <div style={{ fontWeight: 800, fontSize: 14 }}>60-second drill · best {c.spotterBest}</div>
          </button>
        </div>

        {admin && <button className="btn ghost" onClick={() => nav('/admin')} style={{ padding: '8px 12px', fontSize: 13, height: 44 }}>Backstage</button>}

        {CHESS_FAMILIES.map((fam) => (
          <div key={fam.id} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="fam-banner">
              <div className="eyebrow" style={{ color: '#FFD98A' }}>{fam.number === 0 ? 'Start here' : fam.number === 6 ? 'Miscellaneous' : `Family ${['', 'One', 'Two', 'Three', 'Four', 'Five'][fam.number]}`}</div>
              <div className="display" style={{ fontSize: 26 }}>{fam.title}</div>
              <div className="small" style={{ opacity: 0.8, marginTop: 2 }}>{fam.source}</div>
            </div>
            {fam.scenes.map((sc) => {
              const firstIdx = idx + 1
              const lessons = sc.lessons.map((l) => { idx++; return { l, i: idx } })
              const isCurrent = lessons.some(({ i }) => i === currentIdx)
              const locked = firstIdx > currentIdx
              const scDone = lessons.every(({ l }) => state.lessons[l.id])
              return (
                <div key={sc.id} className="struct-card" style={{ borderColor: isCurrent ? 'var(--amber)' : scDone ? 'rgba(46,196,182,.5)' : 'var(--line)', boxShadow: isCurrent ? '0 0 0 3px rgba(251,176,0,.18)' : undefined, opacity: locked && !admin ? 0.78 : 1 }}>
                  {sc.skeleton && sc.skeleton !== '8/8/8/8/8/8/8/8'
                    ? <Board fen={`${sc.skeleton} w - - 0 1`} mini />
                    : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Character id="ayo" size={70} /></div>}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                    <div>
                      <div className="display" style={{ fontSize: 19 }}>{sc.title}</div>
                      <div className="small muted">{sc.summary}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', paddingLeft: 6 }}>
                      {lessons.map(({ l, i }) => {
                        const rec = state.lessons[l.id]
                        const st = rec?.gold ? 'gold' : rec ? 'done' : i === currentIdx ? 'current' : 'locked'
                        return (
                          <button key={l.id} className={`chess-node ${st}`} style={st === 'current' ? { width: 52, height: 52 } : { width: 44, height: 44, borderRadius: 14 }}
                            onClick={() => openLesson(l.id, i)} aria-label={`${l.title}${st === 'locked' ? ' (locked)' : ''}`} title={l.title}>
                            {st === 'current' ? <span style={{ fontWeight: 900, color: '#6C0000', fontSize: 12 }}>GO</span> : st === 'locked' ? <LockIcon /> : st === 'gold' ? <StarIcon size={20} color="#6C0000" /> : <CheckIcon size={20} />}
                          </button>
                        )
                      })}
                    </div>
                    {isCurrent && <div className="small" style={{ color: 'var(--amber)', fontWeight: 700 }}>Next: {all[currentIdx]?.l.title}</div>}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
        {currentIdx >= all.length && <div className="card" style={{ textAlign: 'center' }}><div className="display" style={{ fontSize: 22 }}>You finished the book!</div><p className="muted small">Keep the streak alive with Today’s Position and the Spotter, and replay lessons for gold.</p></div>}
        <p className="muted small" style={{ textAlign: 'center' }}>Lessons are drawn from Chess Structures: A Grandmaster Guide by Mauricio Flores Rios. Puzzles were checked with Stockfish.</p>
      </div>

      {modal === 'intro' && (
        <div className="modal-bg">
          <div className="modal">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id="ayo" size={96} className="bounce" />
              <div>
                <div className="eyebrow">Meet Ayọ̀ the Knight</div>
                <h2 className="display" style={{ fontSize: 26 }}>Welcome to the Board Room</h2>
              </div>
            </div>
            <p style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.55 }}>This wing teaches the 28 pawn structures grandmasters play, from the book Chess Structures. No notation needed: you learn on the board, by tapping and moving pieces.</p>
            <p style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.55 }}>Have an online rating? Add it and we’ll track your climb. If not, just start. Everyone starts somewhere.</p>
            <RatingInline onSave={saveRating} />
            <button className="btn ghost" onClick={() => { update((s) => ({ ...s, chess: { ...s.chess, introSeen: true } })); setModal(null) }}>I don’t have one, let’s go</button>
          </div>
        </div>
      )}
      {modal === 'log' && <RatingModal initial={latest ?? null} title="Today’s rating" onSave={saveRating} onClose={() => setModal(null)} />}
      {modal === 'jump' && jump && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id="ayo" size={80} />
              <h2 className="display" style={{ fontSize: 22 }}>Jump ahead to “{all.find((x) => x.l.id === jump)?.l.title}”?</h2>
            </div>
            <p className="muted small" style={{ margin: 0 }}>The book is ordered so each structure builds on the last. You can jump, but the path stays in book order.</p>
            <button className="btn" onClick={() => nav(`/lesson/${jump}`)}>Jump in</button>
            <button className="btn ghost" onClick={() => setModal(null)}>Stay on the path</button>
          </div>
        </div>
      )}
    </>
  )
}

function RatingInline({ onSave }: { onSave: (n: number) => void }) {
  const [v, setV] = useState('')
  const n = Number(v)
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <input inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ''))} aria-label="Your rating" placeholder="Optional"
        style={{ flex: 1, minWidth: 0, height: 56, borderRadius: 16, border: '2px solid var(--line)', background: 'var(--stage-3)', color: 'var(--cream)', fontSize: 26, fontWeight: 800, textAlign: 'center', fontFamily: 'var(--display)' }} />
      <button className="btn" style={{ width: 'auto' }} disabled={!(n >= 100 && n <= 3000)} onClick={() => onSave(n)}>Start</button>
    </div>
  )
}
