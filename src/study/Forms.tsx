import { useRef, useState } from 'react'
import { Character } from '../components/Characters'
import { addDays, dayKey, useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import { extractBook, ExtractError } from '../reading/extract'
import { saveText } from '../reading/storage'
import { uid } from '../reading/actions'
import { isSkipped } from '../reading/plan'
import type { Extracted } from '../reading/types'
import { addCourse, coursePlan, patchCourse, studyMinutesFor } from './logic'
import { STUDY_MINUTES, type Course, type Material } from './types'

export const STUDY_ACCEPT = '.pdf,.pptx,.docx,.epub,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/epub+zip,text/plain'

/** New course, or edit one: name, code, exam date, minutes a day. */
export function CourseForm({ course, onClose, onSaved }: { course?: Course; onClose: () => void; onSaved: (id: string) => void }) {
  const { update } = useStore()
  const [name, setName] = useState(course?.name ?? '')
  const [code, setCode] = useState(course?.code ?? '')
  const [exam, setExam] = useState(course?.examDate ?? '')
  const [minutes, setMinutes] = useState(course?.minutes ?? 30)
  const today = dayKey()
  const ok = name.trim().length >= 2 && (!exam || exam > today)
  const save = () => {
    if (!ok) return
    if (course) {
      update((s) => patchCourse(s, course.id, (c) => ({ ...c, name: name.trim(), code: code.trim(), examDate: exam || null, minutes })))
      onSaved(course.id)
      return
    }
    const c: Course = { id: uid(), name: name.trim(), code: code.trim(), examDate: exam || null, minutes, createdAt: Date.now(), materials: [], tests: [] }
    update((s) => addCourse(s, c))
    track('course_added', { exam: !!exam, minutes })
    sfx.unlock()
    onSaved(c.id)
  }
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '92dvh', overflow: 'auto' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Character id="lawrence" size={78} />
          <div>
            <div className="eyebrow">{course ? 'Edit course' : 'New course'}</div>
            <h2 className="display" style={{ fontSize: 24 }}>{course ? course.name : 'What are you studying?'}</h2>
          </div>
        </div>
        <label className="small" style={{ fontWeight: 700 }}>Course name<input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Law of Contract" style={{ marginTop: 6 }} autoFocus={!course} /></label>
        <label className="small" style={{ fontWeight: 700 }}>Course code<input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Optional, e.g. LAW 201" style={{ marginTop: 6 }} /></label>
        <label className="small" style={{ fontWeight: 700 }}>Exam or test date<input type="date" value={exam} min={addDays(today, 1)} onChange={(e) => setExam(e.target.value)} style={{ marginTop: 6 }} /></label>
        <p className="small muted" style={{ margin: 0 }}>{exam ? 'Your daily Study Block is sized so you finish every material with time left to revise.' : 'No date yet? Pick how long a day, and add the date when your timetable is out.'}</p>
        {!exam && (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${STUDY_MINUTES.length}, minmax(0, 1fr))`, gap: 6 }} role="radiogroup" aria-label="Minutes a day">
            {STUDY_MINUTES.map((m) => <button key={m} role="radio" aria-checked={minutes === m} className={`option ${minutes === m ? 'selected' : ''}`} style={{ textAlign: 'center', padding: '10px 2px' }} onClick={() => setMinutes(m)}>{m}m</button>)}
          </div>
        )}
        <button className="btn" disabled={!ok} onClick={save}>{course ? 'Save' : 'Create course'}</button>
        <button className="btn ghost" onClick={onClose}>Cancel</button>
      </div>
    </div>
  )
}

interface Pending { file: string; x?: Extracted; err?: string }

/** Upload one or more course materials (PDF notes, lecture slides, Word handouts). */
export function AddMaterials({ course, onClose }: { course: Course; onClose: () => void }) {
  const { update } = useStore()
  const input = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<Pending[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const pick = async (files: FileList | null) => {
    if (!files?.length) return
    const list = Array.from(files)
    for (const f of list) {
      setBusy(`${f.name} · 0%`)
      try {
        const x = await extractBook(f, (p) => setBusy(`${f.name} · ${Math.round(p * 100)}%`))
        setItems((xs) => [...xs, { file: f.name, x }])
        sfx.pageTurn()
      } catch (e) {
        const why = e instanceof Error ? e.message : String(e)
        const err = e instanceof ExtractError ? e.message : /password/i.test(why) ? 'Locked with a password.' : 'We could not open this file.'
        setItems((xs) => [...xs, { file: f.name, err }])
        sfx.wrong()
        track('material_import_failed', { type: f.name.split('.').pop()?.toLowerCase() })
      }
    }
    setBusy(null)
    if (input.current) input.current.value = ''
  }

  const good = items.filter((i) => i.x)
  const save = async () => {
    setSaving(true)
    const mats: Material[] = []
    for (const it of good) {
      const id = uid()
      try { await saveText(id, it.x!.blocks) } catch { continue }
      mats.push({ id, title: it.x!.title, format: it.x!.format, words: it.x!.words, blocks: it.x!.blocks.length, chapters: it.x!.chapters, addedAt: Date.now(), readUpTo: 0, sessions: [], highlights: [], confidence: {} })
    }
    update((s) => patchCourse(s, course.id, (c) => ({ ...c, materials: [...c.materials, ...mats] })))
    mats.forEach((m) => track('material_added', { courseId: course.id, format: m.format, words: m.words, topics: m.chapters.filter((c) => !isSkipped(c)).length }))
    sfx.unlock()
    onClose()
  }

  const after = { ...course, materials: [...course.materials, ...good.map((g) => ({ chapters: g.x!.chapters, readUpTo: 0 } as Material))] }
  const plan = coursePlan(after)

  return (
    <div className="modal-bg" onClick={busy || saving ? undefined : onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '92dvh', overflow: 'auto' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Character id="lawrence" size={78} />
          <div>
            <div className="eyebrow">{course.code || course.name}</div>
            <h2 className="display" style={{ fontSize: 24 }}>Add course materials</h2>
          </div>
        </div>
        <p className="small" style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.5 }}>Lecture notes, handouts and slides: PDF, PowerPoint, Word. Pick several at once if you like. They are read on this phone and never leave it.</p>
        <input ref={input} type="file" accept={STUDY_ACCEPT} multiple hidden onChange={(e) => void pick(e.target.files)} />
        {items.map((it, k) => (
          <div key={k} className="card" style={{ padding: 12, display: 'flex', gap: 10, alignItems: 'center', borderColor: it.err ? 'rgba(227,38,42,.5)' : 'rgba(46,196,182,.45)' }}>
            <span style={{ fontSize: 20 }}>{it.err ? '⚠️' : '📄'}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{it.x?.title ?? it.file}</div>
              <div className="small muted">{it.err ?? `${it.x!.format.toUpperCase()} · ${it.x!.chapters.filter((c) => !isSkipped(c)).length} topics · about ${studyMinutesFor(it.x!.words)} min of study`}</div>
            </div>
            <button className="link-btn" style={{ padding: 4 }} onClick={() => setItems((xs) => xs.filter((_, i) => i !== k))} aria-label="Remove">✕</button>
          </div>
        ))}
        {busy
          ? <div className="card" style={{ textAlign: 'center' }}><div style={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis' }}>Reading {busy}</div></div>
          : <button className={`btn ${good.length ? 'ghost' : ''}`} onClick={() => input.current?.click()}>{items.length ? 'Add more files' : 'Choose files'}</button>}
        {good.length > 0 && !busy && (
          <>
            <p className="small" style={{ margin: 0, color: 'var(--text-2)' }}>
              {plan.daysLeft !== null && plan.daysLeft >= 0
                ? <>With {plan.daysLeft} days to the exam, that is <b style={{ color: 'var(--amber)' }}>{plan.minutes} minutes a day</b>{plan.readingDays ? ` for ${plan.readingDays} days, then ${plan.daysLeft - plan.readingDays} days of revision` : ''}.</>
                : <>At {course.minutes} minutes a day that is about <b style={{ color: 'var(--amber)' }}>{Math.max(1, Math.ceil(plan.remaining / 150 / course.minutes))} days</b> of study.</>}
            </p>
            <button className="btn" onClick={() => void save()} disabled={saving}>Add {good.length} {good.length === 1 ? 'material' : 'materials'}</button>
          </>
        )}
        <button className="btn ghost" onClick={onClose} disabled={!!busy || saving}>{good.length ? 'Cancel' : 'Not now'}</button>
      </div>
    </div>
  )
}
