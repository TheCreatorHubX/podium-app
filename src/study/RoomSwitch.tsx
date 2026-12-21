import { useNavigate } from 'react-router-dom'

/** Books (novels and non-fiction, read for pleasure) or Study (course materials, read for exams). */
export default function RoomSwitch({ on }: { on: 'books' | 'study' }) {
  const nav = useNavigate()
  return (
    <div className="tabs" role="tablist" aria-label="Reading Room" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <button role="tab" aria-selected={on === 'books'} onClick={() => on !== 'books' && nav('/reading')}>Books</button>
      <button role="tab" aria-selected={on === 'study'} onClick={() => on !== 'study' && nav('/study')}>Study</button>
    </div>
  )
}
