import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import { Character } from '../components/Characters'
import { CheckIcon } from '../components/Icons'
import { addDays, dayKey, useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import RoomSwitch from '../study/RoomSwitch'
import { uid } from '../reading/actions'
import { niceDate } from '../reading/plan'
import { addLessons, lessonDays, patchLesson, removeLesson } from '../shelf/actions'
import { prepareLesson } from '../shelf/prepare'
import { deleteLesson, saveHtml } from '../shelf/storage'
import { COUNTS_AFTER, type LessonFile } from '../shelf/types'

export const LESSON_ACCEPT = '.html,.htm,text/html'

const mins = (secs: number) => (secs < 60 ? (secs ? '<1 min' : '') : `${Math.round(secs / 60)} min`)

export default function LessonsHome() {
  const { state, update } = useStore()
  const nav = useNavigate()
  const sh = state.shelf
  const [modal, setModal] = useState<null | 'add' | LessonFile>(null)
  const [group, setGroup] = useState<string | null>(null)
  const today = dayKey()

  useEffect(() => { if (state.focus !== 'reading') update((s) => ({ ...s, focus: 'reading' })) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const days = lessonDays(sh)
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const weekMins = Math.round(Object.entries(sh.secondsByDay).filter(([d]) => d >= week[0]).reduce((n, [, v]) => n + v, 0) / 60)
  const countedToday = sh.files.some((f) => f.sittings.some((x) => x.day === today))
  const shown = group === null ? sh.files : sh.files.filter((f) => f.group === group)
  const groups = [...sh.groups, ...(sh.files.some((f) => !f.group) ? [''] : [])]
  const cont = [...sh.files].filter((f) => !f.done && f.lastOpenedAt).sort((a, b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0))[0]
    ?? sh.files.find((f) => !f.done)

  return (
    <>
      <TopBar />
      <div className="screen" style={{ paddingTop: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Character id="adaeze" size={74} />
          <div style={{ flex: 1 }}>
            <div className="eyebrow">Podium Reading</div>
            <h1 className="display" style={{ fontSize: 32 }}>Your Lessons</h1>
            <div className="muted small">{sh.files.length ? `${sh.files.length} ${sh.files.length === 1 ? 'lesson' : 'lessons'} · ${weekMins} min read this week` : 'Your HTML lessons, right here in the app'}</div>
          </div>
        </div>
        <RoomSwitch on="lessons" />

        {!sh.files.length && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 22, borderColor: 'rgba(251,176,0,.4)', background: 'linear-gradient(160deg, rgba(108,0,0,.45), rgba(26,7,7,.1))' }}>
            <div className="display" style={{ fontSize: 24, textAlign: 'center' }}>All your lessons in one place</div>
            <p className="small" style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.55, textAlign: 'center' }}>Add the HTML lessons you made for your courses and books. Each one opens here exactly as it does on its own: same look, same buttons, same quizzes.</p>
            <ol className="small" style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7, color: 'var(--text-2)' }}>
              <li><b>Add</b> your .html files and say which course or book they belong to</li>
              <li><b>Open</b> one any time, even with no internet</li>
              <li><b>Read</b> for 2 minutes and it counts toward your streak and today’s reading</li>
            </ol>
            <button className="btn" onClick={() => setModal('add')}>Add HTML files</button>
            <div className="small muted" style={{ textAlign: 'center' }}>The files stay on this phone.</div>
          </div>
        )}

        {sh.files.length > 0 && cont && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, borderColor: 'rgba(251,176,0,.4)', background: 'linear-gradient(160deg, rgba(108,0,0,.5), rgba(26,7,7,.15))' }}>
            <div>
              <div className="eyebrow">{cont.lastOpenedAt ? 'Carry on' : 'Start here'}{cont.group ? ` · ${cont.group}` : ''}</div>
              <div className="display" style={{ fontSize: 22, lineHeight: 1.15, marginTop: 4 }}>{cont.title}</div>
              {cont.seconds > 0 && <div className="small muted" style={{ marginTop: 4 }}>{mins(cont.seconds)} read so far</div>}
            </div>
            <button className={`btn ${countedToday ? 'teal' : ''}`} onClick={() => nav(`/lessons/${cont.id}`)}>{countedToday ? 'Open lesson' : `Open lesson · counts after ${COUNTS_AFTER / 60} min`}</button>
          </div>
        )}

        {sh.files.length > 0 && (
          <>
            <div className="shelf" style={{ gap: 8, paddingBottom: 2 }}>
              {[null, ...groups].map((g) => (
                <button key={g ?? '*all'} className="chip" onClick={() => setGroup(g)}
                  style={{ flex: 'none', fontSize: 13, padding: '8px 12px', boxShadow: 'none', borderColor: g === group ? 'var(--amber)' : undefined, background: g === group ? 'rgba(251,176,0,.14)' : undefined }}>
                  {g === null ? 'All' : g || 'Other'}
                </button>
              ))}
              <button className="chip" onClick={() => setModal('add')} style={{ flex: 'none', fontSize: 13, padding: '8px 12px', boxShadow: 'none', color: 'var(--amber)' }}>+ Add files</button>
            </div>

            {(group === null ? groups : [group]).map((g) => {
              const list = shown.filter((f) => f.group === g)
              if (!list.length) return null
              const done = list.filter((f) => f.done).length
              return (
                <div key={g || '*none'} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <div className="eyebrow" style={{ color: 'var(--text-2)' }}>{g || 'Other lessons'}</div>
                    <div className="small muted">{done}/{list.length} finished</div>
                  </div>
                  {list.map((f) => <LessonRow key={f.id} f={f} onOpen={() => nav(`/lessons/${f.id}`)} onEdit={() => setModal(f)} />)}
                </div>
              )
            })}

            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="eyebrow">Lesson week</div>
              <div className="week">{week.map((d) => <div key={d} className={`day ${days.has(d) ? 'done' : ''}`} style={{ width: 26, height: 26 }} title={d} />)}</div>
              <div className="small muted">{countedToday ? 'A lesson counted today. Your streak is safe.' : `Read any lesson for ${COUNTS_AFTER / 60} minutes to keep your streak alive.`}</div>
            </div>
          </>
        )}
      </div>
      {modal === 'add' && <AddLessons onClose={() => setModal(null)} initialGroup={group ?? ''} />}
      {modal && modal !== 'add' && <EditLesson f={modal} onClose={() => setModal(null)} />}
    </>
  )
}

function LessonRow({ f, onOpen, onEdit }: { f: LessonFile; onOpen: () => void; onEdit: () => void }) {
  const meta = [f.seconds ? `${mins(f.seconds)} read` : 'New', f.lastOpenedAt ? `opened ${niceDate(dayKey(new Date(f.lastOpenedAt))).replace(/^\w+, /, '')}` : '', f.online ? 'needs internet for some parts' : ''].filter(Boolean).join(' · ')
  return (
    <div className="option" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px 10px 14px', boxShadow: 'none', opacity: f.done ? 0.75 : 1 }}>
      <button onClick={onOpen} style={{ flex: 1, minWidth: 0, background: 'none', border: 'none', padding: 0, color: 'var(--cream)', textAlign: 'left', display: 'flex', gap: 10, alignItems: 'center' }}>
        <span aria-hidden style={{ flex: 'none', width: 28, height: 28, borderRadius: 9, display: 'grid', placeItems: 'center', background: f.done ? 'var(--teal)' : 'var(--stage-4)', fontSize: 13, fontWeight: 800, color: 'var(--amber)' }}>
          {f.done ? <CheckIcon size={16} /> : '</>'}
        </span>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.title}</span>
          <span className="small muted" style={{ display: 'block', fontWeight: 500 }}>{meta}</span>
        </span>
      </button>
      <button onClick={onEdit} aria-label={`Edit ${f.title}`} style={{ flex: 'none', background: 'none', border: 'none', color: 'var(--text-3)', fontSize: 20, width: 36, height: 36 }}>⋯</button>
    </div>
  )
}

function GroupPicker({ value, onChange }: { value: string; onChange: (g: string) => void }) {
  const { state } = useStore()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {state.shelf.groups.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {state.shelf.groups.map((g) => (
            <button key={g} className="chip" onClick={() => onChange(g === value ? '' : g)} aria-pressed={g === value}
              style={{ fontSize: 13, padding: '7px 11px', boxShadow: 'none', borderColor: g === value ? 'var(--amber)' : undefined, background: g === value ? 'rgba(251,176,0,.14)' : undefined }}>{g}</button>
          ))}
        </div>
      )}
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="e.g. The Podium Effect, LAW 201" aria-label="Course or book" />
    </div>
  )
}

function AddLessons({ onClose, initialGroup }: { onClose: () => void; initialGroup: string }) {
  const { state, update } = useStore()
  const input = useRef<HTMLInputElement>(null)
  const [group, setGroup] = useState(initialGroup)
  const [busy, setBusy] = useState<string | null>(null)
  const [report, setReport] = useState<{ added: number; offline: number; online: number; skipped: string[]; failed: string[] } | null>(null)

  const pick = async (list: FileList | null) => {
    const picked = [...(list ?? [])]
    if (!picked.length) return
    const g = group.trim()
    const out: LessonFile[] = []
    const rep = { added: 0, offline: 0, online: 0, skipped: [] as string[], failed: [] as string[] }
    for (const [i, file] of picked.entries()) {
      setBusy(`Saving ${i + 1} of ${picked.length}: ${file.name}`)
      if (state.shelf.files.some((f) => f.fileName === file.name && f.bytes === file.size)) { rep.skipped.push(file.name); continue }
      try {
        const p = await prepareLesson(file)
        const id = uid()
        await saveHtml(id, p.html)
        out.push({ id, title: p.title, group: g, fileName: file.name, bytes: file.size, addedAt: Date.now(), lastOpenedAt: null, seconds: 0, sittings: [], done: false, online: p.online })
        rep.added++
        if (p.online) rep.online++; else rep.offline++
        track('lesson_file_added', { bytes: file.size, saved: p.saved, online: p.online, grouped: !!g })
      } catch (e) {
        rep.failed.push(`${file.name}${e instanceof Error && /HTML/.test(e.message) ? ' (not an HTML page)' : ''}`)
      }
    }
    if (out.length) update((s) => addLessons(s, out))
    setBusy(null)
    setReport(rep)
    if (rep.added) sfx.unlock(); else sfx.wrong()
  }

  return (
    <div className="modal-bg" onClick={busy === null ? onClose : undefined}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '92dvh', overflow: 'auto' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Character id="adaeze" size={76} />
          <div>
            <div className="eyebrow">Add lessons</div>
            <h2 className="display" style={{ fontSize: 24 }}>{report ? (report.added ? `${report.added} ${report.added === 1 ? 'lesson' : 'lessons'} added` : 'Nothing added') : 'Bring your HTML lessons in'}</h2>
          </div>
        </div>
        {!report && (
          <>
            <label className="small" style={{ fontWeight: 700, display: 'flex', flexDirection: 'column', gap: 8 }}>Which course or book are they from? <span className="muted" style={{ fontWeight: 500 }}>Optional. It keeps them together.</span></label>
            <GroupPicker value={group} onChange={setGroup} />
            <p className="small" style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.5 }}>Pick one file or many at once. Anything a lesson loads from the internet (fonts, scripts) is saved into it now, so it opens offline later.</p>
            <input ref={input} type="file" accept={LESSON_ACCEPT} multiple hidden onChange={(e) => { void pick(e.target.files); e.target.value = '' }} />
            {busy ? <div className="card small" style={{ textAlign: 'center', fontWeight: 700, overflowWrap: 'anywhere' }}>{busy}</div>
              : <button className="btn" onClick={() => input.current?.click()}>Choose HTML files</button>}
            <button className="btn ghost" onClick={onClose} disabled={!!busy}>Not now</button>
          </>
        )}
        {report && (
          <>
            {report.added > 0 && <p className="small" style={{ margin: 0, color: 'var(--text-2)', lineHeight: 1.5 }}>
              {report.online === 0 ? 'All of them open fully offline.' : `${report.offline} open fully offline. ${report.online} still need the internet for some parts (they open offline, but a font or picture may be missing).`}
            </p>}
            {report.skipped.length > 0 && <p className="small muted" style={{ margin: 0 }}>Already here, so skipped: {report.skipped.join(', ')}</p>}
            {report.failed.length > 0 && <p className="small" style={{ margin: 0, color: '#ff8a8c' }}>Could not add: {report.failed.join(', ')}</p>}
            <button className="btn" onClick={onClose}>Done</button>
            <button className="btn ghost" onClick={() => setReport(null)}>Add more</button>
          </>
        )}
      </div>
    </div>
  )
}

function EditLesson({ f, onClose }: { f: LessonFile; onClose: () => void }) {
  const { update } = useStore()
  const [title, setTitle] = useState(f.title)
  const [group, setGroup] = useState(f.group)
  const [sure, setSure] = useState(false)
  const save = () => { update((s) => patchLesson(s, f.id, (x) => ({ ...x, title: title.trim() || x.title, group: group.trim() }))); onClose() }
  const del = async () => {
    await deleteLesson(f.id)
    update((s) => removeLesson(s, f.id))
    track('lesson_file_deleted', { seconds: f.seconds })
    onClose()
  }
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '92dvh', overflow: 'auto' }}>
        <div className="eyebrow">Lesson</div>
        <label className="small" style={{ fontWeight: 700 }}>Title<input type="text" value={title} onChange={(e) => setTitle(e.target.value)} style={{ marginTop: 6 }} /></label>
        <div className="small" style={{ fontWeight: 700 }}>Course or book</div>
        <GroupPicker value={group} onChange={setGroup} />
        <div className="small muted">{f.fileName} · {(f.bytes / 1024).toFixed(0)} KB · {f.seconds ? `${mins(f.seconds)} read` : 'not opened yet'}</div>
        <button className="btn" onClick={save}>Save</button>
        <button className="btn ghost" onClick={() => { update((s) => patchLesson(s, f.id, (x) => ({ ...x, done: !x.done }))); onClose() }}>{f.done ? 'Mark as not finished' : 'Mark as finished'}</button>
        {!sure ? <button className="link-btn" style={{ color: '#ff8a8c' }} onClick={() => setSure(true)}>Remove from the app</button>
          : <button className="btn" style={{ background: '#a3151a' }} onClick={() => void del()}>Yes, remove “{f.title.slice(0, 40)}”</button>}
      </div>
    </div>
  )
}
