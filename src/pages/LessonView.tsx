import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { dayKey, useStore } from '../lib/store'
import { track } from '../lib/cloud'
import * as sfx from '../lib/sound'
import { addLessonSeconds, patchLesson } from '../shelf/actions'
import { prepareLesson, withFrameScript } from '../shelf/prepare'
import { loadHtml, loadSaves, saveHtml, storeSaves } from '../shelf/storage'
import { COUNTS_AFTER, LESSON_XP } from '../shelf/types'
import { LESSON_ACCEPT } from './LessonsHome'

/** Reading stops counting after this long with no scroll, tap or key inside the lesson. */
const IDLE_MS = 3 * 60 * 1000
/** Seconds are saved to the app this often, so closing the app mid-lesson loses little. */
const FLUSH_EVERY = 15

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/**
 * One lesson, full screen, exactly as the file draws itself. It runs in a sealed frame: its scripts work,
 * but it can't see or change the rest of the app. Time spent actually reading counts toward the streak.
 */
export default function LessonView() {
  const { id = '' } = useParams()
  const { state, update, practice } = useStore()
  const nav = useNavigate()
  const f = state.shelf.files.find((x) => x.id === id)
  const frame = useRef<HTMLIFrameElement>(null)
  const [doc, setDoc] = useState<string | null | undefined>(undefined)
  const [secs, setSecs] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const today = dayKey()
  const [countedAtOpen] = useState(() => !!f?.sittings.some((x) => x.day === today))
  const [lit, setLit] = useState(countedAtOpen)
  const counted = useRef(countedAtOpen)
  const pending = useRef(0)
  const total = useRef(0)
  const lastAct = useRef(0)
  const practiceRef = useRef(practice)
  useEffect(() => { practiceRef.current = practice })

  // Load the file and what the lesson saved for itself last time.
  useEffect(() => {
    let live = true
    void Promise.all([loadHtml(id), loadSaves(id)]).then(([html, saves]) => {
      if (!live) return
      setDoc(html ? withFrameScript(html, saves) : null)
    })
    if (f) update((s) => patchLesson(s, id, (x) => ({ ...x, lastOpenedAt: Date.now() })))
    lastAct.current = Date.now()
    track('lesson_file_opened', { counted: countedAtOpen })
    return () => { live = false }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Messages from the lesson: "still reading", and its own saved data.
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return
      const m = e.data as { podium?: number; t?: string; kv?: Record<string, string> }
      if (!m || m.podium !== 1) return
      if (m.t === 'act') lastAct.current = Date.now()
      if (m.t === 'away') { setToast('That link points to another file, which isn’t part of this lesson.'); setTimeout(() => setToast(null), 3500) }
      if (m.t === 'saves' && m.kv && typeof m.kv === 'object') void storeSaves(id, m.kv)
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [id])

  // The reading clock.
  useEffect(() => {
    if (!doc) return
    const flush = () => {
      if (!pending.current) return
      const n = pending.current
      pending.current = 0
      update((s) => addLessonSeconds(s, id, n, counted.current))
    }
    const t = setInterval(() => {
      if (document.visibilityState !== 'visible' || Date.now() - lastAct.current > IDLE_MS) return
      pending.current++
      total.current++
      setSecs(total.current)
      if (!counted.current && total.current >= COUNTS_AFTER) {
        counted.current = true
        setLit(true)
        const n = pending.current
        pending.current = 0
        // one call: practice() works from the state it last saw, so it carries these seconds itself
        const res = practiceRef.current(LESSON_XP, (s) => addLessonSeconds(s, id, n, true, total.current))
        setToast(res.streakExtended ? `Day ${res.newStreak} lit. This lesson counts toward your streak.` : `+${LESSON_XP} XP · counts toward today’s reading`)
        if (res.streakExtended) sfx.spotlightOn(); else sfx.chime()
        track('lesson_file_counted', { streakExtended: res.streakExtended })
        setTimeout(() => setToast(null), 4200)
      } else if (total.current % FLUSH_EVERY === 0) flush()
    }, 1000)
    const hide = () => { if (document.visibilityState === 'hidden') flush() }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', flush)
    return () => { clearInterval(t); flush(); document.removeEventListener('visibilitychange', hide); window.removeEventListener('pagehide', flush) }
  }, [doc, id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!f) return <Navigate to="/lessons" replace />

  const close = () => { if (secs > 0) track('lesson_file_closed', { seconds: secs, counted: lit }); nav('/lessons') }
  const left = Math.max(0, COUNTS_AFTER - secs)

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', background: 'var(--stage)' }}>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: 'calc(6px + env(safe-area-inset-top)) 8px 6px', borderBottom: '1px solid var(--line)', background: 'var(--stage-2)' }}>
        <button onClick={close} aria-label="Close lesson" style={{ flex: 'none', background: 'none', border: 'none', width: 40, height: 40 }}><CloseIcon /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.title}</div>
          {f.group && <div className="small muted" style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.group}</div>}
        </div>
        <div className="chip" role="status" aria-live="polite" style={{ flex: 'none', fontSize: 12, padding: '6px 10px', boxShadow: 'none', borderColor: lit ? 'var(--teal)' : undefined, color: lit ? 'var(--teal)' : 'var(--text-2)', fontVariantNumeric: 'tabular-nums' }}>
          {lit ? `✓ ${clock(secs)}` : `${clock(left)} to count`}
        </div>
        <button className="chip" onClick={() => { update((s) => patchLesson(s, id, (x) => ({ ...x, done: !x.done }))); if (!f.done) sfx.correct() }} aria-pressed={f.done}
          style={{ flex: 'none', fontSize: 12, padding: '6px 10px', boxShadow: 'none', borderColor: f.done ? 'var(--teal)' : undefined, background: f.done ? 'rgba(46,196,182,.16)' : undefined }}>
          {f.done ? 'Finished ✓' : 'Finish'}
        </button>
      </div>
      {doc === undefined && <div className="muted" style={{ flex: 1, display: 'grid', placeItems: 'center' }}>Opening your lesson…</div>}
      {doc === null && <Reattach id={id} name={f.fileName} onDone={(html) => setDoc(withFrameScript(html, {}))} />}
      {doc && (
        <iframe
          ref={frame}
          title={f.title}
          srcDoc={doc}
          // Scripts, forms, pop-ups and downloads work; the lesson can't reach the app or its data.
          sandbox="allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads"
          allow="fullscreen; clipboard-write; autoplay"
          style={{ flex: 1, width: '100%', border: 0, background: '#fff', display: 'block' }}
        />
      )}
      {toast && (
        <div role="status" style={{ position: 'absolute', left: 12, right: 12, bottom: 'calc(16px + env(safe-area-inset-bottom))', padding: '12px 16px', borderRadius: 16, background: 'var(--stage-2)', border: '1px solid var(--amber)', color: 'var(--cream)', fontWeight: 700, fontSize: 14, textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,.45)', animation: 'rise .2s ease-out' }}>
          {toast.startsWith('That link') ? '' : '🔥 '}{toast}
        </div>
      )}
    </div>
  )
}

/** The file isn't on this device (new phone, cleared browser): add it again to carry on. */
function Reattach({ id, name, onDone }: { id: string; name: string; onDone: (html: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const pick = async (file?: File) => {
    if (!file) return
    setMsg('Saving…')
    try {
      const p = await prepareLesson(file)
      await saveHtml(id, p.html)
      onDone(p.html)
    } catch { setMsg('We could not open that file. Pick the .html file for this lesson.') }
  }
  return (
    <div className="screen" style={{ justifyContent: 'center' }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderColor: 'rgba(251,176,0,.45)' }}>
        <div style={{ fontWeight: 800 }}>This lesson isn’t on this device</div>
        <div className="small muted">Lessons stay on the phone they were added on. Add {name} again and your reading time carries on.</div>
        <input ref={input} type="file" accept={LESSON_ACCEPT} hidden onChange={(e) => void pick(e.target.files?.[0])} />
        <button className="btn" onClick={() => input.current?.click()}>Add the file again</button>
        {msg && <div className="small" style={{ color: 'var(--amber)' }}>{msg}</div>}
      </div>
    </div>
  )
}
