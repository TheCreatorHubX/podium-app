import { lazy, Suspense, useEffect, useRef } from 'react'
import { press, tap } from './lib/sound'
import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { StoreProvider, useStore } from './lib/store'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import LessonPage from './pages/Lesson'
import CurtainCall from './pages/CurtainCall'
import Mirror from './pages/Mirror'
import Cues from './pages/Cues'
import Me from './pages/Me'
import Admin from './pages/Admin'
import ChessHome from './pages/ChessHome'
import ChessDaily from './pages/ChessDaily'
import ChessLab from './pages/ChessLab'
import ChessPlay from './pages/ChessPlay'
import ChessGames from './pages/ChessGames'
import ChessReview from './pages/ChessReview'
import ReadingHome from './pages/ReadingHome'
import ReadingSitting from './pages/ReadingSitting'
import ReadingReview from './pages/ReadingReview'
import ReadingBook from './pages/ReadingBook'
import ReadingStats from './pages/ReadingStats'
import ReadingBow from './pages/ReadingBow'
import StudyHome from './pages/StudyHome'
import StudySession from './pages/StudySession'
import StudyReview from './pages/StudyReview'
import StudyTest from './pages/StudyTest'
import StudyCourse from './pages/StudyCourse'
import LessonsHome from './pages/LessonsHome'
import LessonView from './pages/LessonView'
import CloudSync from './components/CloudSync'
import { BookIcon, CuesIcon, KnightIcon, MeIcon, MirrorIcon, StageIcon } from './components/Icons'

// Loaded only when opened: the video tools are large and most people never need them.
const VideoRoom = lazy(() => import('./pages/VideoRoom'))

function TabBar() {
  const loc = useLocation()
  return (
    <nav className="tabbar five six" aria-label="Main">
      <NavLink to="/" end><StageIcon />Stage</NavLink>
      <NavLink to="/chess" end><KnightIcon />Board</NavLink>
      <NavLink to="/reading" end className={({ isActive }) => (isActive || loc.pathname === '/study' || loc.pathname === '/lessons' ? 'active' : '')}><BookIcon />Books</NavLink>
      <NavLink to="/mirror"><MirrorIcon />Mirror</NavLink>
      <NavLink to="/cues"><CuesIcon />Cues</NavLink>
      <NavLink to="/me"><MeIcon />Me</NavLink>
    </nav>
  )
}

function Shell() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest('button, a') as HTMLElement | null
      if (!el || (el as HTMLButtonElement).disabled || el.dataset.silent !== undefined) return
      if (el.classList.contains('btn') || el.classList.contains('mic')) press()
      else tap()
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])
  const { state } = useStore()
  const loc = useLocation()
  const nav = useNavigate()
  // Opening the app lands you in the wing you were last using.
  const landed = useRef(false)
  useEffect(() => {
    if (landed.current) return
    landed.current = true
    if (loc.pathname === '/' && state.onboarded && state.focus === 'chess') nav('/chess', { replace: true })
    if (loc.pathname === '/' && state.onboarded && state.focus === 'reading') nav('/reading', { replace: true })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!state.onboarded && loc.pathname !== '/welcome' && loc.pathname !== '/admin' && loc.pathname !== '/video') return <Navigate to="/welcome" replace />
  const showTabs = ['/', '/chess', '/reading', '/study', '/lessons', '/mirror', '/cues', '/me'].includes(loc.pathname)
  return (
    <div className="app">
      <Routes>
        <Route path="/welcome" element={<Onboarding />} />
        <Route path="/" element={<Home />} />
        <Route path="/lesson/:id" element={<LessonPage />} />
        <Route path="/curtain-call" element={<CurtainCall />} />
        <Route path="/mirror" element={<Mirror />} />
        <Route path="/cues" element={<Cues />} />
        <Route path="/me" element={<Me />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/chess" element={<ChessHome />} />
        <Route path="/chess/daily" element={<ChessDaily />} />
        <Route path="/chess/lab" element={<ChessLab />} />
        <Route path="/chess/play" element={<ChessPlay />} />
        <Route path="/chess/games" element={<ChessGames />} />
        <Route path="/chess/games/:id" element={<ChessReview />} />
        <Route path="/reading" element={<ReadingHome />} />
        <Route path="/reading/sit/:id" element={<ReadingSitting />} />
        <Route path="/reading/review" element={<ReadingReview />} />
        <Route path="/reading/book/:id" element={<ReadingBook />} />
        <Route path="/reading/stats" element={<ReadingStats />} />
        <Route path="/reading/bow/:id" element={<ReadingBow />} />
        <Route path="/study" element={<StudyHome />} />
        <Route path="/study/session/:courseId" element={<StudySession />} />
        <Route path="/study/review" element={<StudyReview />} />
        <Route path="/study/test/:courseId" element={<StudyTest />} />
        <Route path="/study/course/:id" element={<StudyCourse />} />
        <Route path="/lessons" element={<LessonsHome />} />
        <Route path="/lessons/:id" element={<LessonView />} />
        <Route path="/video" element={<Suspense fallback={<div className="screen muted">Opening the Video Room…</div>}><VideoRoom /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showTabs && <TabBar />}
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <CloudSync />
        <Shell />
      </BrowserRouter>
    </StoreProvider>
  )
}
