import { useNavigate } from 'react-router-dom'

const ROOMS = [
  { id: 'books', label: 'Books', to: '/reading' },
  { id: 'study', label: 'Study', to: '/study' },
  { id: 'lessons', label: 'Lessons', to: '/lessons' },
] as const

/** Books (read for pleasure), Study (course materials for exams) or Lessons (HTML lessons added as files). */
export default function RoomSwitch({ on }: { on: 'books' | 'study' | 'lessons' }) {
  const nav = useNavigate()
  return (
    <div className="tabs" role="tablist" aria-label="Reading Room" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
      {ROOMS.map((r) => <button key={r.id} role="tab" aria-selected={on === r.id} onClick={() => on !== r.id && nav(r.to)}>{r.label}</button>)}
    </div>
  )
}
