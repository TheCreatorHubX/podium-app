import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import { Character } from '../components/Characters'
import { addDays, dayKey, useStore } from '../lib/store'
import { isSkipped, niceDate } from '../reading/plan'
import { Ring } from './ReadingHome'
import RoomSwitch from '../study/RoomSwitch'
import { AddMaterials, CourseForm } from '../study/Forms'
import { coursePercent, coursePlan, dueStudyCards, nextMaterial } from '../study/logic'
import type { Course } from '../study/types'

const LIGHT = ['var(--stage-4)', '#e3262a', '#FBB000', '#2ec4b6']

/** Topic health for a course: how many topics are shaky, getting there, solid, not rated. */
export function topicHealth(c: Course) {
  const n = [0, 0, 0, 0]
  const weak: { m: string; i: number; title: string; start: number; end: number }[] = []
  for (const m of c.materials) m.chapters.forEach((ch, i) => {
    if (isSkipped(ch) || m.readUpTo < ch.end) { if (!isSkipped(ch)) n[0]++; return }
    const v = m.confidence[i] ?? 0
    n[v]++
    if (v === 1) weak.push({ m: m.id, i, title: ch.title, start: ch.start, end: ch.end })
  })
  return { n, weak }
}

export default function StudyHome() {
  const { state, update } = useStore()
  const st = state.study
  const course = st.courses.find((c) => c.id === st.current) ?? st.courses[0]
  const [modal, setModal] = useState<null | 'course' | 'add'>(null)
  const today = dayKey()

  useEffect(() => { if (state.focus !== 'reading') update((s) => ({ ...s, focus: 'reading' })) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const studyDays = new Set(st.courses.flatMap((c) => c.materials.flatMap((m) => m.sessions.map((x) => x.day))))
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const weekMins = Math.round(Object.entries(st.secondsByDay).filter(([d]) => d >= week[0]).reduce((n, [, v]) => n + v, 0) / 60)

  return (
    <>
      <TopBar />
      <div className="screen" style={{ paddingTop: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Character id="lawrence" size={74} />
          <div style={{ flex: 1 }}>
            <div className="eyebrow">Podium Reading</div>
            <h1 className="display" style={{ fontSize: 32 }}>The Study Desk</h1>
            <div className="muted small">{st.courses.length ? `${st.courses.length} ${st.courses.length === 1 ? 'course' : 'courses'} · ${weekMins} min studied this week` : 'Read your course materials a little every day'}</div>
          </div>
        </div>
        <RoomSwitch on="study" />

        {!course && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 22, borderColor: 'rgba(251,176,0,.4)', background: 'linear-gradient(160deg, rgba(108,0,0,.45), rgba(26,7,7,.1))' }}>
            <div className="display" style={{ fontSize: 24, textAlign: 'center' }}>Stop cramming the night before</div>
            <p className="small" style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.55, textAlign: 'center' }}>Upload your course materials and your exam date. Each day you get one Study Block, sized so you finish everything with a week left to revise.</p>
            <ol className="small" style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7, color: 'var(--text-2)' }}>
              <li><b>Preview</b> the headings and key terms first</li>
              <li><b>Read</b> the block, highlighting what matters</li>
              <li><b>Blurt</b>: close the page and write all you remember</li>
              <li><b>Check</b> it against the key points you missed</li>
              <li><b>Quiz</b> on the terms and ideas, then rate how sure you are</li>
            </ol>
            <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>Missed points and definitions come back as flashcards, spaced out until the exam.</p>
            <button className="btn" onClick={() => setModal('course')}>Add my first course</button>
            <div className="small muted" style={{ textAlign: 'center' }}>PDF · PowerPoint · Word · EPUB · Text</div>
          </div>
        )}

        {course && (
          <>
            <div className="shelf" style={{ gap: 8, paddingBottom: 2 }}>
              {st.courses.map((c) => (
                <button key={c.id} className="chip" onClick={() => update((s) => ({ ...s, study: { ...s.study, current: c.id } }))}
                  style={{ flex: 'none', fontSize: 13, padding: '8px 12px', boxShadow: 'none', borderColor: c.id === course.id ? 'var(--amber)' : undefined, background: c.id === course.id ? 'rgba(251,176,0,.14)' : undefined }}>
                  {c.code || c.name}{dueStudyCards(st, c.id).length ? ' •' : ''}
                </button>
              ))}
              <button className="chip" onClick={() => setModal('course')} style={{ flex: 'none', fontSize: 13, padding: '8px 12px', boxShadow: 'none', color: 'var(--amber)' }}>+ Course</button>
            </div>
            <CourseDash course={course} onAdd={() => setModal('add')} />
          </>
        )}

        {course && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="eyebrow">Study week</div>
            <div className="week">{week.map((d) => <div key={d} className={`day ${studyDays.has(d) ? 'done' : ''}`} style={{ width: 26, height: 26 }} title={d} />)}</div>
            <div className="small muted">{studyDays.has(today) ? 'You studied today. Your streak is safe.' : 'One Study Block today keeps your streak alive.'}</div>
          </div>
        )}
      </div>
      {modal === 'course' && <CourseForm onClose={() => setModal(null)} onSaved={() => setModal('add')} />}
      {modal === 'add' && course && <AddMaterials course={course} onClose={() => setModal(null)} />}
    </>
  )
}

function CourseDash({ course, onAdd }: { course: Course; onAdd: () => void }) {
  const { state } = useStore()
  const nav = useNavigate()
  const plan = coursePlan(course)
  const due = dueStudyCards(state.study, course.id)
  const today = dayKey()
  const studiedToday = course.materials.some((m) => m.sessions.some((x) => x.day === today))
  const mat = nextMaterial(course)
  const { n, weak } = topicHealth(course)
  const rated = n[1] + n[2] + n[3]
  const lastTest = course.tests[course.tests.length - 1]
  const studied = course.materials.some((m) => m.sessions.length)

  return (
    <>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, borderColor: 'rgba(251,176,0,.4)', background: 'linear-gradient(160deg, rgba(108,0,0,.5), rgba(26,7,7,.15))' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {course.code && <div className="eyebrow">{course.code}</div>}
            <button onClick={() => nav(`/study/course/${course.id}`)} style={{ background: 'none', border: 'none', padding: 0, color: 'var(--cream)', textAlign: 'left' }}>
              <div className="display" style={{ fontSize: 22, lineHeight: 1.1 }}>{course.name} ›</div>
            </button>
            <div className="small" style={{ marginTop: 6, color: 'var(--text-2)' }}>
              {plan.daysLeft === null ? <>No exam date yet · {course.minutes} min a day</>
                : plan.daysLeft < 0 ? <>Exam was {niceDate(course.examDate!)}</>
                : plan.daysLeft === 0 ? <b style={{ color: 'var(--amber)' }}>Exam today. You’ve got this.</b>
                : <><b style={{ color: 'var(--amber)' }}>Exam in {plan.daysLeft} {plan.daysLeft === 1 ? 'day' : 'days'}</b> · {niceDate(course.examDate!)}</>}
            </div>
            {course.materials.length > 0 && plan.daysLeft !== null && plan.daysLeft > 0 && (
              <div className="small muted" style={{ marginTop: 2 }}>{plan.revision ? 'Revision time: test yourself, review cards, revisit shaky topics' : `${plan.minutes} min a day · revision starts ${niceDate(addDays(today, plan.readingDays ?? 0)).replace(/^\w+, /, '')}`}</div>
            )}
          </div>
          <Ring pct={coursePercent(course)} />
        </div>
        {plan.tight && <div className="small" style={{ padding: '8px 12px', borderRadius: 12, background: 'rgba(227,38,42,.14)', color: 'var(--text-2)' }}>That is a lot of reading for the days left. Start today, and lean on the practice tests and flashcards.</div>}
        {!course.materials.length ? (
          <button className="btn" onClick={onAdd}>Add course materials</button>
        ) : plan.revision && !mat ? (
          <button className="btn" onClick={() => nav(`/study/test/${course.id}`)}>Revision · practice test</button>
        ) : mat ? (
          <button className={`btn ${studiedToday ? 'teal' : ''}`} onClick={() => nav(`/study/session/${course.id}`)}>
            {studiedToday ? 'Study one more block' : `Today’s block · ${plan.minutes} min`}
          </button>
        ) : (
          <button className="btn teal" onClick={() => nav(`/study/test/${course.id}`)}>All read · take a practice test</button>
        )}
        {mat && <div className="small muted" style={{ textAlign: 'center', marginTop: -4 }}>Next: {mat.title}</div>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <button className="card" onClick={() => nav(`/study/review?c=${course.id}`)} style={{ textAlign: 'left', color: 'var(--cream)', display: 'flex', flexDirection: 'column', gap: 6, borderColor: due.length ? 'rgba(251,176,0,.5)' : 'var(--line)' }}>
          <div className="eyebrow" style={{ color: due.length ? 'var(--amber)' : 'var(--teal)' }}>{due.length ? 'Flashcards' : 'Cards done ✓'}</div>
          <div className="display" style={{ fontSize: 30, lineHeight: 1 }}>{due.length}</div>
          <div className="small muted">{due.length ? `due today · about ${Math.max(1, Math.round(due.length / 4))} min` : 'Terms and missed points come back here.'}</div>
        </button>
        <button className="card" onClick={() => nav(`/study/test/${course.id}`)} disabled={!studied} style={{ textAlign: 'left', color: 'var(--cream)', display: 'flex', flexDirection: 'column', gap: 6, opacity: studied ? 1 : 0.6 }}>
          <div className="eyebrow">Practice test</div>
          <div className="display" style={{ fontSize: 30, lineHeight: 1 }}>{lastTest ? `${Math.round((lastTest.correct / lastTest.total) * 100)}%` : '—'}</div>
          <div className="small muted">{studied ? (lastTest ? 'last score · mixed topics' : '10 mixed questions') : 'Opens after your first block'}</div>
        </button>
      </div>

      {rated > 0 && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div className="eyebrow">How sure you are</div>
            <button className="link-btn" style={{ padding: 0, color: 'var(--amber)' }} onClick={() => nav(`/study/course/${course.id}?tab=topics`)}>All topics</button>
          </div>
          <div style={{ display: 'flex', height: 12, borderRadius: 8, overflow: 'hidden', background: 'var(--stage-4)' }}>
            {[1, 2, 3, 0].map((k) => n[k] ? <div key={k} style={{ flex: n[k], background: LIGHT[k] }} /> : null)}
          </div>
          <div className="small muted">{n[3]} solid · {n[2]} getting there · {n[1]} shaky · {n[0]} not studied yet</div>
          {weak.slice(0, 3).map((w) => (
            <button key={`${w.m}${w.i}`} className="option" style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '10px 14px' }} onClick={() => nav(`/study/session/${course.id}?m=${w.m}&re=${w.start}-${w.end}`)}>
              <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>🔴 {w.title}</span><span style={{ color: 'var(--amber)', flex: 'none' }}>Revisit</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}
