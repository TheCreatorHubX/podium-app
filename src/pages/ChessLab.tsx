import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { Character } from '../components/Characters'
import Confetti from '../components/Confetti'
import Board from '../chess/Board'
import { SPOTTER_POOL } from '../chess/daily'
import { useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'

const SECONDS = 60

function shuffle<T>(a: T[]): T[] {
  const x = [...a]
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] }
  return x
}

function makeRound(prevId?: string) {
  const pool = SPOTTER_POOL.filter((s) => s.id !== prevId)
  const target = pool[Math.floor(Math.random() * pool.length)]
  const others = shuffle(SPOTTER_POOL.filter((s) => s.id !== target.id)).slice(0, 3)
  return { target, options: shuffle([target, ...others]) }
}

export default function ChessLab() {
  const nav = useNavigate()
  const { state, practice, update } = useStore()
  const live = useRef({ practice, update, best: state.chess.spotterBest })
  live.current = { practice, update, best: state.chess.spotterBest }
  const [phase, setPhase] = useState<'idle' | 'play' | 'done'>('idle')
  const [round, setRound] = useState(() => makeRound())
  const [score, setScore] = useState(0)
  const [misses, setMisses] = useState(0)
  const [run, setRun] = useState(0)
  const [left, setLeft] = useState(SECONDS)
  const [flash, setFlash] = useState<{ id: string; ok: boolean } | null>(null)
  const [earned, setEarned] = useState(0)
  const [newBest, setNewBest] = useState(false)
  const timer = useRef<number | null>(null)
  const scoreRef = useRef(0)
  scoreRef.current = score

  const best = state.chess.spotterBest

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current) }, [])

  const start = () => {
    setScore(0); setMisses(0); setRun(0); setLeft(SECONDS); setRound(makeRound()); setFlash(null); setPhase('play')
    sfx.spotlightOn()
    const t0 = Date.now()
    timer.current = window.setInterval(() => {
      const l = Math.max(0, SECONDS - Math.floor((Date.now() - t0) / 1000))
      setLeft(l)
      if (l <= 5 && l > 0) sfx.clockTick()
      if (l === 0) finish()
    }, 250)
  }

  const finish = () => {
    if (timer.current) { window.clearInterval(timer.current); timer.current = null }
    const sc = scoreRef.current
    const xp = Math.min(20, sc * 2)
    const isBest = sc > live.current.best
    setEarned(xp); setNewBest(isBest); setPhase('done')
    track('spotter_run', { score: sc })
    const change = (s: typeof state) => ({ ...s, chess: { ...s.chess, spotterBest: Math.max(s.chess.spotterBest, sc), spotterRuns: s.chess.spotterRuns + 1 } })
    if (xp > 0) live.current.practice(xp, change)
    else live.current.update(change)
    setTimeout(() => { sfx.fanfare(); if (isBest) sfx.applause(1.6) }, 200)
  }

  const answer = (id: string) => {
    if (flash || phase !== 'play') return
    const ok = id === round.target.id
    setFlash({ id, ok })
    if (ok) {
      setScore((s) => s + 1)
      setRun((r) => { const n = r + 1; if (n % 5 === 0) sfx.combo(); else sfx.correct(); return n })
    } else { setMisses((m) => m + 1); setRun(0); sfx.wrong() }
    setTimeout(() => { setFlash(null); setRound((r) => makeRound(r.target.id)) }, ok ? 380 : 1100)
  }

  const fen = useMemo(() => `${round.target.skeleton} w - - 0 1`, [round])

  return (
    <div className="screen">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => { if (timer.current) window.clearInterval(timer.current); nav('/chess') }} aria-label="Close" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <div style={{ flex: 1 }}>
          <div className="eyebrow">Structure Spotter</div>
          {phase === 'play' && <div className="progress" style={{ marginTop: 6 }}><div style={{ width: `${(left / SECONDS) * 100}%`, transition: 'width .25s linear' }} /></div>}
        </div>
        {phase === 'play' && <div className="display" style={{ fontSize: 26, color: 'var(--amber)', minWidth: 40, textAlign: 'right' }}>{score}</div>}
      </div>

      {phase === 'idle' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', textAlign: 'center', marginTop: 10 }}>
          <Character id="ayo" size={140} className="bounce" />
          <h1 className="display" style={{ fontSize: 34 }}>Name that structure</h1>
          <p className="muted" style={{ margin: 0, lineHeight: 1.55 }}>You see only the pawns. Name the structure as fast as you can. 60 seconds. Grandmasters recognise these at a glance, and soon so will you.</p>
          <div className="card" style={{ width: '100%', display: 'flex', justifyContent: 'space-around' }}>
            <div><div className="display" style={{ fontSize: 28, color: 'var(--amber)' }}>{best}</div><div className="small muted">Best score</div></div>
            <div><div className="display" style={{ fontSize: 28 }}>{state.chess.spotterRuns}</div><div className="small muted">Runs</div></div>
            <div><div className="display" style={{ fontSize: 28, color: 'var(--teal)' }}>Free</div><div className="small muted">No Breath</div></div>
          </div>
          <button className="btn" onClick={start}>Start</button>
        </div>
      )}

      {phase === 'play' && (
        <>
          <Board fen={fen} />
          {run >= 3 && <div className="pop small" style={{ alignSelf: 'center', fontWeight: 800, color: 'var(--teal)' }}>{run} in a row</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {round.options.map((o) => {
              const cls = flash ? (o.id === round.target.id ? 'right' : o.id === flash.id ? 'wrong' : '') : ''
              return <button key={o.id} className={`option ${cls}`} style={{ textAlign: 'center', minHeight: 64, padding: '10px 8px' }} onClick={() => answer(o.id)}>{o.title}</button>
            })}
          </div>
        </>
      )}

      {phase === 'done' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', textAlign: 'center', position: 'relative' }}>
          {newBest && <Confetti count={60} />}
          <Character id="ayo" size={130} className="pop" />
          <h1 className="display" style={{ fontSize: 40, color: 'var(--amber)' }}>{newBest ? 'New best!' : 'Time!'}</h1>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10, width: '100%' }}>
            <div className="statbox pop" style={{ borderColor: 'var(--amber)' }}><div className="h" style={{ background: 'var(--amber)', color: 'var(--ink)' }}>SPOTTED</div><div className="v">{score}</div></div>
            <div className="statbox pop" style={{ borderColor: 'var(--teal)', animationDelay: '.15s' }}><div className="h" style={{ background: 'var(--teal)', color: '#0b2b28' }}>ACCURACY</div><div className="v">{score + misses ? Math.round((score / (score + misses)) * 100) : 0}%</div></div>
            <div className="statbox pop" style={{ borderColor: 'var(--cream)', animationDelay: '.3s' }}><div className="h" style={{ background: 'var(--cream)', color: 'var(--stage)' }}>XP</div><div className="v">+{earned}</div></div>
          </div>
          <button className="btn" onClick={start}>Play again</button>
          <button className="btn ghost" onClick={() => nav('/chess')}>Back to the board</button>
        </div>
      )}
    </div>
  )
}
