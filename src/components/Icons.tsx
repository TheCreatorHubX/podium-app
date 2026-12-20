const s = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const MicIcon = ({ size = 42, color = '#FFF6E8' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={2.2} {...s} aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" fill={color} /><path d="M5 11a7 7 0 0014 0M12 18v4M8 22h8" /></svg>
)
export const StopIcon = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="#FFF6E8" /></svg>
)
export const CloseIcon = ({ color = 'var(--text-4)' }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" stroke={color} strokeWidth={3} {...s} aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
)
export const CheckIcon = ({ size = 28, color = '#0b2b28' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={3.2} {...s} aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
)
export const LockIcon = ({ color = '#8a6a6a' }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" stroke={color} strokeWidth={2} {...s} aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 018 0v3" /></svg>
)
export const StarIcon = ({ size = 22, color = '#FBB000' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 15,9 22,9.5 16.5,14 18.5,21 12,17 5.5,21 7.5,14 2,9.5 9,9" fill={color} /></svg>
)
export const BreathIcon = ({ size = 22, color = '#2EC4B6' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v7M12 10c-3-2-8 0-8 6 0 3 1 5 4 5 2 0 4-1 4-4zM12 10c3-2 8 0 8 6 0 3-1 5-4 5-2 0-4-1-4-4z" fill={color} stroke={color} strokeWidth={1.5} strokeLinejoin="round" /></svg>
)
export const SpotlightIcon = ({ size = 24, lit = true }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true"><path d="M8 2h10l-2 7h-6z" fill={lit ? '#FBB000' : '#6b5a4a'} /><path d="M4 25 L10 9 h6 l6 16 z" fill={lit ? '#FBB000' : '#6b5a4a'} opacity="0.35" /></svg>
)
export const PillarIcon = ({ size = 40, color = '#6C0000' }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 150 190" aria-hidden="true"><polygon points="75,4 85,30 112,31 91,48 98,74 75,59 52,74 59,48 38,31 65,30" fill={color} /><path d="M18 86 H132 L124 104 H26 Z" fill={color} /><rect x="34" y="110" width="20" height="76" fill={color} /><rect x="65" y="110" width="20" height="76" fill={color} /><rect x="96" y="110" width="20" height="76" fill={color} /></svg>
)
export const MirrorIcon = ({ color = 'currentColor' }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" stroke={color} strokeWidth={2} {...s} aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="7" /><path d="M9 8l3-2M9 12l6-4" /></svg>
)
export const StageIcon = ({ color = 'currentColor' }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" stroke={color} strokeWidth={2} {...s} aria-hidden="true"><path d="M4 9h16l-2 3H6zM7 12v9M12 12v9M17 12v9" /></svg>
)
export const CuesIcon = ({ color = 'currentColor' }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" stroke={color} strokeWidth={2} {...s} aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg>
)
export const MeIcon = ({ color = 'currentColor' }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" stroke={color} strokeWidth={2} {...s} aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
)
export const ChestIcon = ({ size = 40, open = false }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y={open ? 18 : 16} width="30" height="18" rx="3" fill="#6C0000" stroke="#FBB000" strokeWidth="2" /><path d={open ? 'M5 16 L9 6 H31 L35 16Z' : 'M5 16 Q20 4 35 16Z'} fill="#C41E22" stroke="#FBB000" strokeWidth="2" /><rect x="17" y="20" width="6" height="7" rx="1" fill="#FBB000" /></svg>
)
export const KnightIcon = ({ color = 'currentColor' }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M7 21h11M8.5 18.5h8c0-3-.6-5.4-1.6-7.6-.9-2-1-3.6-.4-5.2-2.4.2-4.6 1.6-6 3.7L6 10.2c-.6.4-.8 1.1-.5 1.7l.4.8c.3.6 1 .8 1.6.5l1.8-.9c.2 1.6-.4 3.2-.8 6.2Z" stroke={color} strokeWidth="2" strokeLinejoin="round" /><circle cx="11.4" cy="8.6" r="1" fill={color} /></svg>
)
export const BookIcon = ({ color = 'currentColor' }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z" /><path d="M12 6v13.5" /></svg>
)
