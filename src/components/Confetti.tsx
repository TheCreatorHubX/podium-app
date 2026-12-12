import { useMemo } from 'react'

export default function Confetti({ count = 40 }: { count?: number }) {
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 1.2,
    dur: 2.4 + Math.random() * 2,
    color: ['#FBB000', '#FFF6E8', '#E3262A', '#2EC4B6', '#FBB000'][i % 5],
    star: i % 3 === 0,
  })), [count])
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }}>
      {bits.map((b, i) => (
        <div key={i} className="confetti" style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, background: b.star ? 'none' : b.color, borderRadius: 2 }}>
          {b.star && <svg width="14" height="14" viewBox="0 0 24 24"><polygon points="12,2 15,9 22,9.5 16.5,14 18.5,21 12,17 5.5,21 7.5,14 2,9.5 9,9" fill={b.color} /></svg>}
        </div>
      ))}
    </div>
  )
}
