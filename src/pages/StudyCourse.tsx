import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Character } from '../components/Characters'
import { CloseIcon } from '../components/Icons'
import { addDays, dayKey, useStore } from '../lib/store'
import { track } from '../lib/cloud'
import { isSkipped } from '../reading/plan'
import { deleteText } from '../reading/storage'
import { forgetBook } from '../reading/useBook'
import { uid } from '../reading/actions'
import { AddMaterials, CourseForm } from '../study/Forms'
import { addStudyCards, coursePercent, patchMaterial, remainingWords, removeCourse, removeMaterial, studyMinutesFor, totalWords } from '../study/logic'
import type { Confidence, Material } from '../study/types'

type Tab = 'materials' | 'topics' | 'terms' | 'cards'
const DOT = ['⚪', '🔴', '🟠', '🟢']

/** One course: its materials, topics (with how sure you are), key terms and flashcards. */
export default function StudyCourse() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { state, update } = useStore()
  const course = state.study.courses.find((c) => c.id === id)
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) || 'materials')
  const [modal, setModal] = useState<null | 'edit' | 'add' | 'delete-course' | { mat: Material }>(null)
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [find, setFind] = useState('')
  if (!course) return <div className="screen"><p>That course is not on your desk.</p><button className="btn" onClick={() => nav('/study')}>Back</button></div>

  const cards = state.study.cards.filter((c) => c.courseId === course.id)
  const terms = cards.filter((c) => c.kind === 'term' && (!find || `${c.front} ${c.back}`.toLowerCase().includes(find.toLowerCase()))).sort((a, b) => a.front.localeCompare(b.front))
  const mins = Math.round(course.materials.reduce((n, m) => n + m.sessions.reduce((k, s) => k + s.seconds, 0), 0) / 60)

  const addOwn = () => {
    if (front.trim().length < 3 || back.trim().length < 1) return
    update((s) => ({ ...s, study: addStudyCards(s.study, [{ id: uid(), courseId: course.id, kind: 'own', front: front.trim(), back: back.trim(), due: addDays(dayKey(), 1), step: 0 }]) }))
    track('study_card_made', { courseId: course.id })
    setFront(''); setBack('')
  }
  const setConf = (m: Material, i: number, v: Confidence) => update((s) => patchMaterial(s, course.id, m.id, (x) => ({ ...x, confidence: { ...x.confidence, [i]: v } })))

  return (
    <div className="screen">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => nav('/study')} aria-label="Back" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <div className="eyebrow">{course.code || 'Course'}</div>
        <button className="link-btn" style={{ padding: 8, color: 'var(--amber)' }} onClick={() => setModal('edit')}>Edit</button>
      </div>
      <div>
        <h1 className="display" style={{ fontSize: 26 }}>{course.name}</h1>
        <div className="small muted">{course.examDate ? `Exam ${new Date(course.examDate + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' })}` : 'No exam date set'}</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
        <div className="metric"><b>{coursePercent(course)}%</b><span>read</span></div>
        <div className="metric"><b>{course.materials.reduce((n, m) => n + m.sessions.length, 0)}</b><span>blocks</span></div>
        <div className="metric"><b>{mins}</b><span>minutes</span></div>
        <div className="metric"><b>{cards.length}</b><span>cards</span></div>
      </div>

      <div className="tabs" role="tablist" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {(['materials', 'topics', 'terms', 'cards'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>{t}</button>)}
      </div>

      {tab === 'materials' && (
        <>
          {course.materials.map((m, k) => {
            const pct = totalWords(m) ? Math.round(((totalWords(m) - remainingWords(m)) / totalWords(m)) * 100) : 0
            return (
              <div key={m.id} className="card" style={{ padding: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
                <div style={{ width: 30, textAlign: 'center', fontWeight: 800, color: 'var(--text-4)' }}>{k + 1}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</div>
                  <div className="small muted">{m.format.toUpperCase()} · {m.chapters.filter((c) => !isSkipped(c)).length} topics · {pct}% read · {studyMinutesFor(totalWords(m))} min</div>
                  <div className="progress" style={{ height: 6, marginTop: 6 }}><div style={{ width: `${pct}%` }} /></div>
                </div>
                <button className="link-btn" style={{ padding: 6 }} onClick={() => setModal({ mat: m })} aria-label={`Delete ${m.title}`}>🗑</button>
              </div>
            )
          })}
          {course.materials.length > 1 && <p className="small muted" style={{ margin: 0 }}>Study Blocks go through these in order, top to bottom.</p>}
          <button className="btn ghost" onClick={() => setModal('add')}>+ Add materials</button>
        </>
      )}

      {tab === 'topics' && course.materials.map((m) => (
        <div key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="eyebrow" style={{ marginTop: 4 }}>{m.title}</div>
          {m.chapters.map((c, i) => {
            if (isSkipped(c)) return null
            const read = m.readUpTo >= c.end
            const v = m.confidence[i] ?? 0
            return (
              <div key={i} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                  <span>{read ? DOT[v] : '⚪'}</span>
                  <div style={{ flex: 1, minWidth: 0, fontWeight: 700 }}>{c.title}</div>
                  <span className="small muted" style={{ flex: 'none' }}>{studyMinutesFor(c.words)} min</span>
                </div>
                {read ? (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {([1, 2, 3] as const).map((x) => <button key={x} className="chip" onClick={() => setConf(m, i, x)} style={{ fontSize: 12, padding: '5px 9px', boxShadow: 'none', borderColor: v === x ? 'var(--amber)' : undefined }}>{DOT[x]} {['', 'Shaky', 'Getting there', 'Solid'][x]}</button>)}
                    <button className="chip" onClick={() => nav(`/study/session/${course.id}?m=${m.id}&re=${c.start}-${c.end}`)} style={{ fontSize: 12, padding: '5px 9px', boxShadow: 'none', color: 'var(--amber)' }}>Revisit</button>
                  </div>
                ) : <div className="small muted">Not studied yet</div>}
              </div>
            )
          })}
        </div>
      ))}

      {tab === 'terms' && (
        <>
          <input type="text" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search your terms" />
          {!terms.length && <p className="small muted">Definitions found in your materials collect here as you study (“X is defined as…”, “X refers to…”, “Term: meaning” on slides). Each one is also a flashcard.</p>}
          {terms.map((t) => (
            <div key={t.id} className="card" style={{ padding: 12 }}>
              <div style={{ fontWeight: 800 }}>{t.front}</div>
              <div className="small" style={{ marginTop: 4, color: 'var(--text-2)', lineHeight: 1.5 }}>{t.back || <span className="muted">(kept on the phone it was found on)</span>}</div>
            </div>
          ))}
        </>
      )}

      {tab === 'cards' && (
        <>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="eyebrow">Make a card</div>
            <textarea rows={2} value={front} onChange={(e) => setFront(e.target.value)} placeholder="Question, e.g. What are the elements of a valid contract?" />
            <textarea rows={2} value={back} onChange={(e) => setBack(e.target.value)} placeholder="Answer" />
            <button className="btn" disabled={front.trim().length < 3 || !back.trim()} onClick={addOwn}>Add card</button>
          </div>
          <div className="small muted">{cards.length} cards · {cards.filter((c) => c.step >= 3).length} well known · next due {cards.length ? [...cards].sort((a, b) => a.due.localeCompare(b.due))[0].due : '—'}</div>
          {[...cards].sort((a, b) => a.due.localeCompare(b.due)).slice(0, 60).map((c) => (
            <div key={c.id} className="card" style={{ padding: 12, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span className="small" style={{ flex: 'none', width: 46, color: 'var(--text-4)', fontWeight: 700, textTransform: 'uppercase' }}>{c.kind === 'own' ? 'Mine' : c.kind === 'term' ? 'Term' : c.kind === 'point' ? 'Point' : 'Gap'}</span>
              <div style={{ flex: 1, minWidth: 0, lineHeight: 1.45 }} className="small">{c.front}</div>
              <button className="link-btn" style={{ padding: 2 }} aria-label="Delete card" onClick={() => update((s) => ({ ...s, study: { ...s.study, cards: s.study.cards.filter((x) => x.id !== c.id) } }))}>✕</button>
            </div>
          ))}
        </>
      )}

      <div style={{ flex: 1 }} />
      <button className="link-btn" onClick={() => setModal('delete-course')}>Delete this course</button>

      {modal === 'edit' && <CourseForm course={course} onClose={() => setModal(null)} onSaved={() => setModal(null)} />}
      {modal === 'add' && <AddMaterials course={course} onClose={() => setModal(null)} />}
      {modal && typeof modal === 'object' && <ConfirmDelete title={`Delete “${modal.mat.title}”?`} body="This removes the material, its highlights and its flashcards from this phone. Your streak and XP stay." onCancel={() => setModal(null)} onDelete={async () => {
        await deleteText(modal.mat.id); forgetBook(modal.mat.id)
        update((s) => removeMaterial(s, course.id, modal.mat.id))
        track('material_removed', { courseId: course.id })
        setModal(null)
      }} />}
      {modal === 'delete-course' && <ConfirmDelete title={`Delete ${course.code || course.name}?`} body="This removes the course, all its materials and flashcards from this phone. Your streak and XP stay." onCancel={() => setModal(null)} onDelete={async () => {
        for (const m of course.materials) { await deleteText(m.id); forgetBook(m.id) }
        update((s) => removeCourse(s, course.id))
        track('course_removed', {})
        nav('/study', { replace: true })
      }} />}
    </div>
  )
}

function ConfirmDelete({ title, body, onCancel, onDelete }: { title: string; body: string; onCancel: () => void; onDelete: () => void }) {
  return (
    <div className="modal-bg" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Character id="lawrence" size={80} />
          <h2 className="display" style={{ fontSize: 22 }}>{title}</h2>
        </div>
        <p className="small muted" style={{ margin: 0 }}>{body}</p>
        <button className="btn" onClick={onCancel}>Keep it</button>
        <button className="btn ghost" onClick={onDelete}>Delete</button>
      </div>
    </div>
  )
}

