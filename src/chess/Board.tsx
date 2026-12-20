import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { FILES, placement, squareXY, type Color, type Placed } from './engine'

export type Tone = 'key' | 'good' | 'bad' | 'soft'
export interface Highlight { sq: string; tone?: Tone }
export interface Arrow { from: string; to: string; tone?: Tone; faint?: boolean }

interface Props {
  fen: string
  flip?: boolean
  highlights?: Highlight[]
  arrows?: Arrow[]
  lastMove?: [string, string] | null
  /** Side allowed to move. The parent owns the rules and passes the legal targets. */
  movable?: Color | null
  legalFor?: (sq: string) => string[]
  onMove?: (from: string, to: string) => void
  /** Tap mode: the board reports squares instead of moving pieces. */
  onTap?: (sq: string) => void
  selected?: string[]
  marks?: Record<string, 'right' | 'wrong'>
  hint?: string | null
  mini?: boolean
  coords?: boolean
  shake?: number
  style?: CSSProperties
  /** Told when the player picks up or puts down a piece. */
  onSelect?: (sq: string | null) => void
  /** Colour the move dots: how good each destination is. */
  targetTones?: Record<string, Tone>
}

const TONE: Record<Tone, string> = { key: '#FBB000', good: '#2EC4B6', bad: '#FF4D52', soft: '#FFF6E8' }

let uid = 0
/** Keep piece identities across positions so a moved piece glides instead of blinking. */
function reconcile(prev: Placed[], next: Placed[]): Placed[] {
  const left = [...prev]
  const out: (Placed | null)[] = next.map((n) => {
    const i = left.findIndex((p) => p.sq === n.sq && p.type === n.type && p.color === n.color)
    if (i >= 0) return { ...n, id: left.splice(i, 1)[0].id }
    return null
  })
  return next.map((n, k) => {
    if (out[k]) return out[k] as Placed
    // a piece that moved: nearest leftover of the same kind (a pawn may have promoted)
    let best = -1, bestD = 99
    left.forEach((p, i) => {
      if (p.color !== n.color || (p.type !== n.type && !(p.type === 'p' && n.type !== 'k'))) return
      const d = Math.abs(FILES.indexOf(p.sq[0]) - FILES.indexOf(n.sq[0])) + Math.abs(Number(p.sq[1]) - Number(n.sq[1]))
      if (d < bestD) { bestD = d; best = i }
    })
    if (best >= 0) return { ...n, id: left.splice(best, 1)[0].id }
    return { ...n, id: `p${++uid}` }
  })
}

export default function Board({ fen, flip = false, highlights = [], arrows = [], lastMove, movable, legalFor, onMove, onTap, selected = [], marks = {}, hint, mini, coords = !mini, shake = 0, style, onSelect, targetTones }: Props) {
  const [pieces, setPieces] = useState<Placed[]>(() => placement(fen).map((p) => ({ ...p, id: `p${++uid}` })))
  const [sel, setSel] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ sq: string; x: number; y: number } | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const down = useRef<{ sq: string; x: number; y: number; wasSelected: boolean } | null>(null)

  useEffect(() => { setPieces((prev) => reconcile(prev, placement(fen))); setSel(null) }, [fen])

  useEffect(() => { onSelect?.(sel) }, [sel]) // eslint-disable-line react-hooks/exhaustive-deps
  const targets = useMemo(() => (sel && legalFor ? legalFor(sel) : []), [sel, legalFor])
  const pieceAt = (sq: string) => pieces.find((p) => p.sq === sq)

  const sqFromPoint = (cx: number, cy: number): string | null => {
    const el = ref.current
    if (!el) return null
    const r = el.getBoundingClientRect()
    const fx = Math.floor(((cx - r.left) / r.width) * 8)
    const fy = Math.floor(((cy - r.top) / r.height) * 8)
    if (fx < 0 || fx > 7 || fy < 0 || fy > 7) return null
    return flip ? `${FILES[7 - fx]}${fy + 1}` : `${FILES[fx]}${8 - fy}`
  }

  const interactive = !mini && (!!onTap || (!!movable && !!onMove))

  const onDown = (e: React.PointerEvent) => {
    if (!interactive) return
    const sq = sqFromPoint(e.clientX, e.clientY)
    if (!sq) return
    if (onTap) { onTap(sq); return }
    const p = pieceAt(sq)
    if (p && p.color === movable) {
      down.current = { sq, x: e.clientX, y: e.clientY, wasSelected: sel === sq }
      setSel(sq)
      ref.current?.setPointerCapture(e.pointerId)
    } else {
      down.current = { sq, x: e.clientX, y: e.clientY, wasSelected: false }
    }
  }
  const onMoveP = (e: React.PointerEvent) => {
    const d = down.current
    if (!d || !sel || d.sq !== sel) return
    if (drag || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) {
      const r = ref.current!.getBoundingClientRect()
      setDrag({ sq: sel, x: e.clientX - r.left, y: e.clientY - r.top })
    }
  }
  const onUp = (e: React.PointerEvent) => {
    const d = down.current
    down.current = null
    const wasDrag = !!drag
    setDrag(null)
    if (!d || onTap) return
    const to = sqFromPoint(e.clientX, e.clientY)
    if (wasDrag) {
      if (to && sel && to !== sel && targets.includes(to)) { onMove?.(sel, to); setSel(null) }
      return
    }
    // a tap
    if (sel && d.sq !== sel && targets.includes(d.sq)) { onMove?.(sel, d.sq); setSel(null); return }
    if (d.wasSelected) { setSel(null); return }
    const p = pieceAt(d.sq)
    if (!p || p.color !== movable) setSel(null)
  }

  const cell = (sq: string): CSSProperties => {
    const [x, y] = squareXY(sq, flip)
    return { left: `${x * 12.5}%`, top: `${y * 12.5}%` }
  }

  const squares = []
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const sq = flip ? `${FILES[7 - x]}${y + 1}` : `${FILES[x]}${8 - y}`
    const light = (x + y) % 2 === 0
    squares.push(
      <div key={sq} className={`sq ${light ? 'l' : 'd'}`} style={{ left: `${x * 12.5}%`, top: `${y * 12.5}%` }}>
        {coords && x === 0 && <span className="co rk">{sq[1]}</span>}
        {coords && y === 7 && <span className="co fl">{sq[0]}</span>}
      </div>,
    )
  }

  return (
    <div className={`board ${mini ? 'mini' : ''} ${shake ? 'shake' : ''}`} key={shake ? `s${shake}` : undefined} style={style}>
      <div
        ref={ref}
        className="board-inner"
        onPointerDown={onDown}
        onPointerMove={onMoveP}
        onPointerUp={onUp}
        onPointerCancel={() => { down.current = null; setDrag(null) }}
        style={{ touchAction: interactive ? 'none' : 'auto', cursor: interactive ? 'pointer' : 'default' }}
        role="grid"
        aria-label="Chess board"
      >
        {squares}
        {lastMove && lastMove.map((sq) => <div key={`lm${sq}`} className="hl last" style={cell(sq)} />)}
        {highlights.map((h, i) => <div key={`h${i}`} className={`hl tone`} style={{ ...cell(h.sq), ['--t' as string]: TONE[h.tone ?? 'key'] }} />)}
        {selected.map((sq) => <div key={`s${sq}`} className="hl picked" style={cell(sq)} />)}
        {Object.entries(marks).map(([sq, m]) => <div key={`m${sq}`} className={`hl mark ${m}`} style={cell(sq)} />)}
        {sel && <div className="hl sel" style={cell(sel)} />}
        {hint && <div className="hl hint" style={cell(hint)} />}
        {pieces.map((p) => {
          const dragging = drag && drag.sq === p.sq
          const [x, y] = squareXY(p.sq, flip)
          const st: CSSProperties = dragging
            ? { transform: `translate(${drag.x}px, ${drag.y}px) translate(-50%, -50%) scale(1.18)`, transition: 'none', zIndex: 30, left: 0, top: 0 }
            : { transform: `translate(${x * 100}%, ${y * 100}%)` }
          return <img key={p.id} className="pc" src={`/pieces/${p.color}${p.type.toUpperCase()}.svg`} alt="" draggable={false} style={st} />
        })}
        {targets.map((sq) => <div key={`t${sq}`} className={`hl dot ${pieceAt(sq) ? 'cap' : ''} ${targetTones?.[sq] ? 'toned' : ''}`} style={{ ...cell(sq), ['--t' as string]: targetTones?.[sq] ? TONE[targetTones[sq]] : undefined }} />)}
        {arrows.length > 0 && (
          <svg className="arrows" viewBox="0 0 800 800" aria-hidden>
            <defs>
              {(['key', 'good', 'bad', 'soft'] as Tone[]).map((t) => (
                <marker key={t} id={`ah-${t}`} markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill={TONE[t]} /></marker>
              ))}
            </defs>
            {arrows.map((a, i) => {
              const [x1, y1] = squareXY(a.from, flip)
              const [x2, y2] = squareXY(a.to, flip)
              const cx1 = x1 * 100 + 50, cy1 = y1 * 100 + 50, cx2 = x2 * 100 + 50, cy2 = y2 * 100 + 50
              const len = Math.hypot(cx2 - cx1, cy2 - cy1)
              const k = (len - 34) / len
              return <line key={i} x1={cx1} y1={cy1} x2={cx1 + (cx2 - cx1) * k} y2={cy1 + (cy2 - cy1) * k} stroke={TONE[a.tone ?? 'key']} strokeWidth="17" strokeLinecap="round" opacity={a.faint ? 0.5 : 0.82} markerEnd={`url(#ah-${a.tone ?? 'key'})`} />
            })}
          </svg>
        )}
      </div>
    </div>
  )
}
