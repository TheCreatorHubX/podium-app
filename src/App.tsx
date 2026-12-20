import { useEffect } from 'react'
import { press, tap } from './lib/sound'
import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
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
import CloudSync from './components/CloudSync'
import { CuesIcon, KnightIcon, MeIcon, MirrorIcon, StageIcon } from './components/Icons'

function TabBar() {
  return (
    <nav className="tabbar five" aria-label="Main">
      <NavLink to="/" end><StageIcon />Stage</NavLink>
      <NavLink to="/chess" end><KnightIcon />Board</NavLink>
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
  if (!state.onboarded && loc.pathname !== '/welcome' && loc.pathname !== '/admin') return <Navigate to="/welcome" replace />
  const showTabs = ['/', '/chess', '/mirror', '/cues', '/me'].includes(loc.pathname)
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
