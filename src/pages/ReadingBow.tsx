import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Character } from '../components/Characters'
import Confetti from '../components/Confetti'
import { useStore } from '../lib/store'
import { applause, fanfare } from '../lib/sound'
import BookCover from '../reading/BookCover'
import { upNext } from '../reading/actions'

/** Draws the "I finished this" card as an image the reader can share. */
async function shareCard(title: string, author: string, days: number, minutes: number, line: string, name: string) {
  const W = 1080, H = 1350
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')!
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#6C0000'); bg.addColorStop(0.55, '#2a0606'); bg.addColorStop(1, '#1a0707')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  // stars
  g.fillStyle = 'rgba(251,176,0,.18)'
  for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 263) % W, (i * 397) % H, 2 + (i % 4), 0, Math.PI * 2); g.fill() }
  await document.fonts?.ready
  const wrap = (text: string, x: number, y: number, max: number, lh: number, lines = 4) => {
    const words = text.split(' '); let line = ''; let n = 0
    for (const w of words) {
      const test = line ? line + ' ' + w : w
      if (g.measureText(test).width > max && line) { g.fillText(line, x, y); y += lh; line = w; if (++n >= lines - 1) { line = words.slice(words.indexOf(w)).join(' '); if (g.measureText(line).width > max) { while (g.measureText(line + '…').width > max) line = line.slice(0, -1); line += '…' } break } }
      else line = test
    }
    g.fillText(line, x, y); return y + lh
  }
  g.textAlign = 'center'
  g.fillStyle = '#FBB000'; g.font = '700 40px Oswald, sans-serif'; g.fillText('I FINISHED A BOOK', W / 2, 170)
  g.fillStyle = '#FFF6E8'; g.font = '700 84px Oswald, sans-serif'
  let y = wrap(title.toUpperCase(), W / 2, 300, W - 160, 96, 3)
  if (author) { g.font = '600 40px Montserrat, sans-serif'; g.fillStyle = '#E9D9C4'; g.fillText(author, W / 2, y + 10); y += 60 }
  g.font = '700 120px Oswald, sans-serif'; g.fillStyle = '#FBB000'; g.fillText(`${days}`, W / 2 - 220, y + 190); g.fillText(`${minutes}`, W / 2 + 220, y + 190)
  g.font = '700 34px Montserrat, sans-serif'; g.fillStyle = '#E9D9C4'; g.fillText(days === 1 ? 'DAY' : 'DAYS', W / 2 - 220, y + 245); g.fillText('MINUTES', W / 2 + 220, y + 245)
  if (line) { g.font = 'italic 44px Literata, Georgia, serif'; g.fillStyle = '#FFF6E8'; wrap(`“${line}”`, W / 2, y + 380, W - 200, 62, 4) }
  g.font = '700 36px Oswald, sans-serif'; g.fillStyle = '#FBB000'; g.fillText(`${name ? name.toUpperCase() + ' · ' : ''}THE READING ROOM · PODIUM`, W / 2, H - 90)
  const blob: Blob = await new Promise((res) => c.toBlob((b) => res(b!), 'image/png'))
  const file = new File([blob], 'finished.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: `I finished ${title}` }).catch(() => undefined); return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'finished.png'; a.click()
}

/** The Final Bow: the whole book, in your highlights and your own words. */
export default function ReadingBow() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state } = useStore()
  const book = state.reading.books.find((b) => b.id === id)
  const [sharing, setSharing] = useState(false)
  useEffect(() => { fanfare(); applause(3) }, [])
  if (!book) return <div className="screen"><button className="btn" onClick={() => nav('/reading')}>Back</button></div>
  const days = new Set(book.sittings.map((s) => s.day)).size
  const minutes = Math.round(book.sittings.reduce((n, s) => n + s.seconds, 0) / 60)
  const best = book.takeaways.filter((t) => t.text).slice(-1)[0]?.text ?? book.highlights.filter((h) => h.text)[0]?.text ?? ''
  const next = upNext(state.reading)[0]
  const tried = book.tries.filter((t) => t.done).length

  return (
    <div className="screen" style={{ position: 'relative', overflow: 'hidden' }}>
      <Confetti count={70} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <div className="eyebrow">Final Bow</div>
        <div className="pop" style={{ transform: 'rotate(-3deg)' }}><BookCover title={book.title} author={book.author} size={130} done /></div>
        <h1 className="display pop" style={{ fontSize: 40, color: 'var(--amber)', animationDelay: '.15s' }}>You finished it!</h1>
        <p style={{ margin: 0, color: 'var(--text-2)' }}>{book.title}{book.author ? ` by ${book.author}` : ''}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, width: '100%' }}>
          <div className="statbox pop" style={{ borderColor: 'var(--amber)', animationDelay: '.3s' }}><div className="h" style={{ background: 'var(--amber)', color: 'var(--ink)' }}>DAYS</div><div className="v">{days}</div></div>
          <div className="statbox pop" style={{ borderColor: 'var(--teal)', animationDelay: '.45s' }}><div className="h" style={{ background: 'var(--teal)', color: '#0b2b28' }}>MINUTES</div><div className="v">{minutes}</div></div>
          <div className="statbox pop" style={{ borderColor: 'var(--cream)', animationDelay: '.6s' }}><div className="h" style={{ background: 'var(--cream)', color: 'var(--stage)' }}>HIGHLIGHTS</div><div className="v">{book.highlights.length}</div></div>
        </div>
        {tried > 0 && <p className="small" style={{ margin: 0, color: 'var(--teal)', fontWeight: 700 }}>And you put {tried} idea{tried === 1 ? '' : 's'} from it into practice.</p>}
        <button className="btn" disabled={sharing} onClick={async () => { setSharing(true); await shareCard(book.title, book.author, days, minutes, best, state.name).finally(() => setSharing(false)) }}>{sharing ? 'Making your card…' : 'Share your finish'}</button>
      </div>

      {book.takeaways.some((t) => t.text) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, position: 'relative', zIndex: 2 }}>
          <div className="eyebrow" style={{ marginTop: 10 }}>The book, in your words</div>
          {book.takeaways.filter((t) => t.text).map((t, i) => <div key={i} className="card" style={{ padding: 12, lineHeight: 1.5 }}><span style={{ color: 'var(--amber)', fontWeight: 800, marginRight: 8 }}>{i + 1}</span>{t.text}</div>)}
        </div>
      )}
      {book.highlights.some((h) => h.text) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, position: 'relative', zIndex: 2 }}>
          <div className="eyebrow" style={{ marginTop: 10 }}>Your highlights</div>
          {[...book.highlights].filter((h) => h.text).sort((a, b) => a.block - b.block).map((h) => <div key={h.id} className="quote-card">{h.text}{h.note && <div className="small" style={{ marginTop: 6, fontStyle: 'italic', fontFamily: 'var(--body)', color: 'var(--text-3)' }}>{h.note}</div>}</div>)}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', position: 'relative', zIndex: 2, marginTop: 10 }}>
        <Character id="adaeze" size={80} />
        <div className="bubble small">{next ? <>“{next.title}” is waiting Up Next and is open now.</> : 'Rest a day if you like. When you are ready, bring the next one.'}</div>
      </div>
      <button className="btn" style={{ position: 'relative', zIndex: 2 }} onClick={() => nav('/reading', { replace: true })}>{next ? 'Start the next book' : 'Back to the Reading Room'}</button>
    </div>
  )
}
