import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { isAdmin } from '../lib/admin'
import { track } from '../lib/cloud'
import { findLesson, isChessLesson } from '../content'
import type { Exercise } from '../content/types'
import { useStore } from '../lib/store'
import { BreatheEx, CameraEx, SpeakPaceEx, ChoiceEx, LearnEx, MatchEx, OrderEx, SpeakLineEx, SpeakOpenEx, WriteEx, type ExResult } from '../components/Exercises'
import { BreathIcon, CloseIcon } from '../components/Icons'
import { Character } from '../components/Characters'
import * as sfx from '../lib/sound'
import { CChoiceEx, CLearnEx, CMoveEx, CTapEx } from '../chess/ChessExercises'

const COSTS_BREATH: Exercise['type'][] = ['choice', 'match', 'order', 'write', 'c-choice', 'c-tap', 'c-move']
const PRAISE = ['Nicely done!', 'Brilliant!', 'That landed!', 'Spot on!', 'The room is with you!']
const CHESS_PRAISE = ['Grandmaster move!', 'Exactly the plan!', 'Brilliant!', 'You saw it!', 'Strong move!']

export default function LessonPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, spendBreath, refundBreath, finishLesson } = useStore()
  const [params] = useSearchParams()
  const preview = params.get('preview') === '1' && isAdmin()
  const lesson = useMemo(() => findLesson(id ?? '')?.lesson, [id])
  const chess = isChessLesson(id ?? '')
  const home = chess ? '/chess' : '/'

  const [queue, setQueue] = useState<number[]>(() => lesson?.exercises.map((_, i) => i) ?? [])
  const [pos, setPos] = useState(0)
  const [result, setResult] = useState<ExResult | null>(null)
  const [check, setCheckFn] = useState<(() => void) | null>(null)
  const [noBreath, setNoBreath] = useState(false)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const stats = useRef({ graded: 0, firstTryCorrect: 0, speakSeconds: 0, speaking: 0, run: 0, seen: new Set<number>(), started: Date.now() })

  const setCheck = useCallback((fn: (() => void) | null) => setCheckFn(() => fn), [])

  const exIndex = queue[pos]
  const ex = lesson?.exercises[exIndex]

  useEffect(() => { setCheckFn(null) }, [pos])
  useEffect(() => { sfx.micTap(); if (!preview && lesson) track('lesson_start', { lessonId: lesson.id }) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const onResult = useCallback((r: ExResult) => {
    if (!ex) return
    if (!preview && r.correct !== null && COSTS_BREATH.includes(ex.type)) {
      if (!spendBreath()) { setNoBreath(true); sfx.deflate(); return }
    }
    const st = stats.current
    const firstTime = !st.seen.has(exIndex)
    st.seen.add(exIndex)
    if (r.speakSeconds) { st.speakSeconds += r.speakSeconds; st.speaking++ }
    if (!preview) track('exercise_result', { lessonId: lesson?.id, index: exIndex, type: ex.type, correct: r.correct, firstTry: firstTime })
    if (r.correct !== null && firstTime) { st.graded++; if (r.correct) st.firstTryCorrect++ }
    if (r.correct === true) {
      st.run++
      if (!preview && st.run % 5 === 0) { refundBreath(1); setTimeout(() => { sfx.combo(); sfx.breathIn() }, 500); setToast('5 in a row! +1 Breath') ; setTimeout(() => setToast(null), 1800) }
    } else if (r.correct === false) {
      st.run = 0
      if (!preview) setQueue((q) => [...q, exIndex]) // try it again at the end
    }
    if (r.correct === false) sfx.wrong(); else if (r.title !== 'Skipped for now') sfx.correct()
    setResult(r)
  }, [ex, exIndex, spendBreath, refundBreath, preview, lesson])

  if (!lesson || !ex) return <div className="screen"><p>Lesson not found.</p><button className="btn" onClick={() => nav(home)}>Back</button></div>

  const next = () => {
    setResult(null)
    if (pos + 1 >= queue.length) {
      if (preview) { sfx.fanfare(); nav(chess ? '/chess' : '/admin', { replace: true }); return }
      const st = stats.current
      const accuracy = st.graded ? Math.round((st.firstTryCorrect / st.graded) * 100) : 100
      const prev = state.lessons[lesson.id]
      const r = finishLesson({
        lessonId: lesson.id,
        xp: 10 + (accuracy === 100 ? 5 : 0) + st.speaking * 2,
        accuracy,
        seconds: Math.round((Date.now() - st.started) / 1000),
        correct: st.firstTryCorrect,
        total: st.graded,
        speakSeconds: st.speakSeconds,
        gold: !!prev && accuracy === 100,
      })
      nav('/curtain-call', { replace: true, state: { ...r, title: lesson.title, wing: chess ? 'chess' : 'stage' } })
      return
    }
    sfx.swoosh()
    setPos(pos + 1)
  }

  const progress = (pos / queue.length) * 100
  const footerNeeded = !result && (['learn', 'choice', 'order', 'write', 'c-learn', 'c-choice', 'c-tap'] as Exercise['type'][]).includes(ex.type)

  return (
    <div className="screen" style={{ paddingBottom: result || footerNeeded ? 0 : 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => { if (preview) { nav(chess ? '/chess' : '/admin'); return } setConfirmQuit(true); sfx.deflate() }} aria-label="Quit lesson" style={{ background: 'none', border: 'none', width: 44, height: 44 }}><CloseIcon /></button>
        <div className="progress"><div style={{ width: `${progress}%` }} /></div>
        {preview
          ? <button className="chip" onClick={() => { setResult(null); next() }} style={{ fontSize: 12, padding: '6px 10px' }}>Skip ›</button>
          : <div className="stat" style={{ color: 'var(--teal)' }}><BreathIcon />{state.breath}</div>}
      </div>
      {preview && <div className="small" style={{ alignSelf: 'center', fontWeight: 800, letterSpacing: 2, color: 'var(--amber)' }}>ADMIN PREVIEW · {pos + 1}/{queue.length} · {ex.type}</div>}
      {toast && <div className="pop" style={{ alignSelf: 'center', padding: '6px 14px', borderRadius: 12, background: 'var(--teal)', color: '#0b2b28', fontWeight: 800, fontSize: 13 }}>{toast}</div>}

      <div key={`${pos}-${exIndex}`} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {ex.type === 'learn' && <LearnEx ex={ex} onResult={onResult} locked={!!result} />}
        {ex.type === 'choice' && <ChoiceEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
        {ex.type === 'match' && <MatchEx ex={ex} onResult={onResult} locked={!!result} />}
        {ex.type === 'order' && <OrderEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
        {ex.type === 'speak-line' && <SpeakLineEx ex={ex} onResult={onResult} locked={!!result} />}
        {ex.type === 'speak-open' && <SpeakOpenEx ex={ex} onResult={onResult} locked={!!result} />}
        {ex.type === 'write' && <WriteEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
        {ex.type === 'breathe' && <BreatheEx ex={ex} onResult={onResult} locked={!!result} />}
        {ex.type === 'camera' && <CameraEx ex={ex} onResult={onResult} locked={!!result} />}
        {ex.type === 'speak-pace' && <SpeakPaceEx ex={ex} onResult={onResult} locked={!!result} />}
        {ex.type === 'c-learn' && <CLearnEx ex={ex} onResult={onResult} locked={!!result} />}
        {ex.type === 'c-tap' && <CTapEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
        {ex.type === 'c-choice' && <CChoiceEx ex={ex} onResult={onResult} locked={!!result} setCheck={setCheck} />}
        {ex.type === 'c-move' && <CMoveEx ex={ex} onResult={onResult} locked={!!result} />}
      </div>

      {footerNeeded && (
        <div className="feedback" style={{ background: 'transparent', borderTop: '1px solid var(--line)' }}>
          {ex.type === 'learn' || ex.type === 'c-learn'
            ? <button className="btn" onClick={next}>Continue</button>
            : <button className="btn" disabled={!check} onClick={() => check?.()}>Check</button>}
        </div>
      )}

      {result && (
        <div className={`feedback ${result.correct === false ? 'bad' : 'good'}`}>
          <div className="display" style={{ fontSize: 24, color: result.correct === false ? '#ff8a8c' : 'var(--teal)' }}>
            {result.title ?? (result.correct === false ? 'Not quite' : (chess ? CHESS_PRAISE : PRAISE)[pos % PRAISE.length])}
          </div>
          {result.detail && <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-line', color: 'var(--text-2)' }}>{result.detail}</p>}
          {result.correct === false && <p className="small muted" style={{ margin: 0 }}>You’ll see this one again before the curtain falls.</p>}
          <button className={`btn ${result.correct === false ? 'red' : 'teal'}`} onClick={next}>Continue</button>
        </div>
      )}

      {noBreath && (
        <div className="modal-bg">
          <div className="modal">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id={chess ? 'ayo' : 'echo'} size={84} />
              <div>
                <h2 className="display" style={{ fontSize: 26 }}>Out of Breath</h2>
                <p className="muted small" style={{ margin: '4px 0 0' }}>{chess ? 'Breath refills by one every 20 minutes. The Structure Spotter never costs Breath, so you can keep training.' : 'Breath refills by one every 20 minutes. Speaking never costs Breath, so the Mirror is always open.'}</p>
              </div>
            </div>
            <button className="btn" onClick={() => nav(chess ? '/chess/lab' : '/mirror')}>{chess ? 'Play the Structure Spotter' : 'Practise in the Mirror'}</button>
            <button className="btn ghost" onClick={() => nav(home)}>{chess ? 'Back to the board' : 'Back to the stage'}</button>
          </div>
        </div>
      )}
      {confirmQuit && (
        <div className="modal-bg">
          <div className="modal">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Character id="orato" mood="sad" size={84} />
              <h2 className="display" style={{ fontSize: 24 }}>Leave the stage now? You’ll lose this lesson’s progress.</h2>
            </div>
            <button className="btn" onClick={() => setConfirmQuit(false)}>Keep going</button>
            <button className="btn ghost" onClick={() => { track('lesson_quit', { lessonId: lesson.id, at: pos, of: queue.length }); nav(home) }}>Leave</button>
          </div>
        </div>
      )}
    </div>
  )
}
