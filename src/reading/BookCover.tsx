// A generated cover: we never need the book's own artwork.
const PALETTES = [
  ['#6C0000', '#C41E22'], ['#2a0e0e', '#9b3b32'], ['#0b3b37', '#1b7e75'], ['#3a1a4a', '#7a3b8c'],
  ['#1d2a4a', '#3b5998'], ['#4a3200', '#a86a00'], ['#3a1414', '#6C0000'],
]

function hash(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) }

export default function BookCover({ title, author, size = 96, done }: { title: string; author?: string; size?: number; done?: boolean }) {
  const [a, b] = PALETTES[hash(title) % PALETTES.length]
  const fs = Math.max(9, Math.min(15, size / (title.length > 40 ? 9 : title.length > 22 ? 7.5 : 6.2)))
  return (
    <div className="book-cover" style={{ width: size, height: size * 1.45, padding: `${size * 0.14}px ${size * 0.1}px ${size * 0.1}px ${size * 0.17}px`, gap: size * 0.06, background: `linear-gradient(160deg, ${b}, ${a} 70%)`, fontSize: fs }} aria-hidden>
      <div className="book-spine" />
      <svg width={size * 0.16} height={size * 0.16} viewBox="0 0 24 24" style={{ opacity: 0.9 }}><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" fill="#FBB000" /></svg>
      <div className="book-title">{title}</div>
      {author && size >= 70 && <div className="book-author">{author}</div>}
      {done && <div className="book-done">Finished</div>}
    </div>
  )
}
