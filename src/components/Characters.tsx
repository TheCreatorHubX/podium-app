// Original Podium cast. Concept art v0.1: simple SVG so they can be animated later.
import type { CSSProperties } from 'react'

export type CharacterId = 'orato' | 'echo' | 'adaeze' | 'compere' | 'kemi' | 'lawrence' | 'zara' | 'heckle' | 'ayo'

export const CHARACTER_NAMES: Record<CharacterId, string> = {
  orato: 'Ọ́ratọ̀',
  echo: 'Echo',
  adaeze: 'Mrs Adaeze',
  compere: 'The Compère',
  kemi: 'Kemi',
  lawrence: 'Mr. Lawrence Esq.',
  zara: 'Zara',
  heckle: 'Uncle Heckle',
  ayo: 'Ayọ̀ the Knight',
}

const ART: Record<CharacterId, string> = {
  orato: `<path d="M44 88 L22 60 M156 88 L178 60" stroke="#FBB000" stroke-width="10" stroke-linecap="round"/>
<polygon points="100,18 122,74 182,76 134,112 152,172 100,136 48,172 66,112 18,76 78,74" fill="#FBB000" stroke="#A86A00" stroke-width="6" stroke-linejoin="round"/>
<circle cx="86" cy="96" r="8" fill="#3a0000"/><circle cx="114" cy="96" r="8" fill="#3a0000"/><circle cx="89" cy="93" r="2.5" fill="#fff"/><circle cx="117" cy="93" r="2.5" fill="#fff"/>
<path d="M84 114 q16 16 32 0" stroke="#3a0000" stroke-width="6" fill="none" stroke-linecap="round"/>
<circle cx="72" cy="112" r="6" fill="#E3262A" opacity="0.45"/><circle cx="128" cy="112" r="6" fill="#E3262A" opacity="0.45"/>`,
  echo: `<rect x="62" y="20" width="76" height="110" rx="38" fill="#C9B79C" stroke="#6b5a45" stroke-width="5"/>
<g stroke="#8c7a62" stroke-width="3"><path d="M70 40h60M66 52h68M66 112h68M70 122h60"/></g>
<rect x="66" y="60" width="68" height="46" rx="10" fill="#FFF6E8"/>
<circle cx="86" cy="82" r="9" fill="#1A0707"/><circle cx="114" cy="82" r="9" fill="#1A0707"/><circle cx="89" cy="79" r="3" fill="#fff"/><circle cx="117" cy="79" r="3" fill="#fff"/>
<ellipse cx="100" cy="99" rx="7" ry="5" fill="#E3262A"/>
<path d="M50 80 q-14 24 6 46 M150 80 q14 24 -6 46" stroke="#FBB000" stroke-width="4" fill="none" stroke-linecap="round"/>
<rect x="94" y="130" width="12" height="40" fill="#6b5a45"/><rect x="66" y="168" width="68" height="12" rx="6" fill="#6C0000"/>`,
  adaeze: `<path d="M42 70 C34 24 74 6 100 10 C136 6 172 26 160 70 C150 54 128 46 100 46 C72 46 52 54 42 70Z" fill="#6C0000"/>
<path d="M124 18 C150 2 178 18 164 42 C156 30 140 22 124 18Z" fill="#FBB000"/>
<ellipse cx="100" cy="88" rx="40" ry="44" fill="#7a4a2e"/>
<circle cx="84" cy="86" r="12" fill="none" stroke="#FBB000" stroke-width="4"/><circle cx="116" cy="86" r="12" fill="none" stroke="#FBB000" stroke-width="4"/><path d="M96 86h8" stroke="#FBB000" stroke-width="4"/>
<circle cx="84" cy="88" r="4" fill="#1A0707"/><circle cx="116" cy="88" r="4" fill="#1A0707"/>
<path d="M76 70 l14 4 M124 70 l-14 4" stroke="#3a1a0e" stroke-width="4" stroke-linecap="round"/>
<path d="M88 112 q12 -4 24 0" stroke="#3a0000" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M44 200 C46 158 70 140 100 140 C130 140 154 158 156 200Z" fill="#E3262A"/>
<g fill="#FFF6E8"><circle cx="88" cy="150" r="4"/><circle cx="100" cy="153" r="4"/><circle cx="112" cy="150" r="4"/></g>
<path d="M170 120 v80" stroke="#3a1414" stroke-width="7" stroke-linecap="round"/><circle cx="170" cy="116" r="8" fill="#FBB000"/>`,
  compere: `<path d="M20 200 C24 150 58 130 100 130 C142 130 176 150 180 200Z" fill="#FFF6E8"/>
<path d="M76 134 L100 176 L124 134" fill="none" stroke="#FBB000" stroke-width="6"/><path d="M60 160 q40 20 80 0" stroke="#FBB000" stroke-width="3" fill="none" stroke-dasharray="6 5"/>
<ellipse cx="100" cy="80" rx="40" ry="46" fill="#5c3620"/>
<path d="M60 64 C62 34 138 34 140 64 C130 50 70 50 60 64Z" fill="#1A0707"/>
<path d="M78 76 q6 -6 12 0 M110 76 q6 -6 12 0" stroke="#1A0707" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M78 96 q22 26 44 0 Z" fill="#fff" stroke="#3a0000" stroke-width="3"/>
<g transform="rotate(-25 156 110)"><rect x="148" y="96" width="16" height="44" rx="4" fill="#1A0707"/><circle cx="156" cy="94" r="12" fill="#3a1414" stroke="#FBB000" stroke-width="3"/></g>
<circle cx="146" cy="128" r="10" fill="#5c3620"/>`,
  kemi: `<circle cx="62" cy="40" r="20" fill="#1A0707"/><circle cx="138" cy="40" r="20" fill="#1A0707"/>
<ellipse cx="100" cy="86" rx="40" ry="44" fill="#8d5a3b"/>
<path d="M60 76 C58 44 142 44 140 76 C128 60 72 60 60 76Z" fill="#1A0707"/>
<ellipse cx="84" cy="88" rx="7" ry="9" fill="#fff"/><ellipse cx="116" cy="88" rx="7" ry="9" fill="#fff"/><circle cx="85" cy="90" r="4" fill="#1A0707"/><circle cx="117" cy="90" r="4" fill="#1A0707"/>
<path d="M88 114 q6 -5 12 0 q6 5 12 0" stroke="#3a0000" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<path d="M146 62 q6 10 0 14 q-6 -4 0 -14Z" fill="#2EC4B6"/>
<path d="M44 200 C46 160 70 140 100 140 C130 140 154 160 156 200Z" fill="#2EC4B6"/>
<rect x="72" y="148" width="56" height="40" rx="4" fill="#FFF6E8" transform="rotate(-6 100 168)"/><g stroke="#BFA98F" stroke-width="3"><path d="M80 160h36M80 170h40M80 180h28"/></g>
<circle cx="74" cy="176" r="9" fill="#8d5a3b"/><circle cx="126" cy="172" r="9" fill="#8d5a3b"/>`,
  lawrence: `<path d="M40 200 C42 156 68 138 100 138 C132 138 158 156 160 200Z" fill="#1A0707" stroke="#3a1414" stroke-width="3"/>
<path d="M92 140 h16 v26 h-16z" fill="#FFF6E8"/><path d="M92 166 h7 v14 h-7z M101 166 h7 v14 h-7z" fill="#FFF6E8"/>
<ellipse cx="100" cy="86" rx="38" ry="44" fill="#4a2a18"/>
<g fill="#EDE6DA" stroke="#BFB3A0" stroke-width="2"><path d="M58 78 C54 34 146 34 142 78 C134 60 66 60 58 78Z"/><circle cx="58" cy="86" r="9"/><circle cx="56" cy="104" r="9"/><circle cx="142" cy="86" r="9"/><circle cx="144" cy="104" r="9"/><path d="M70 50 h60 M66 60 h68" fill="none"/></g>
<path d="M80 86 h12 M108 86 h12" stroke="#1A0707" stroke-width="5" stroke-linecap="round"/>
<path d="M88 112 q12 6 24 0" stroke="#FFF6E8" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  zara: `<circle cx="100" cy="40" r="32" fill="#1A0707"/>
<ellipse cx="100" cy="90" rx="38" ry="42" fill="#7a4a2e"/>
<path d="M62 80 C60 56 140 56 138 80 C128 68 72 68 62 80Z" fill="#1A0707"/>
<path d="M78 90 h14 M108 90 h14" stroke="#1A0707" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="90" r="3" fill="#fff"/><circle cx="120" cy="90" r="3" fill="#fff"/>
<path d="M88 112 q14 6 24 -4" stroke="#3a0000" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M60 128 q40 24 80 0" stroke="#E3262A" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="60" cy="128" r="10" fill="#E3262A"/><circle cx="140" cy="128" r="10" fill="#E3262A"/>
<path d="M44 200 C46 160 70 142 100 142 C130 142 154 160 156 200Z" fill="#FBB000"/>
<rect x="120" y="150" width="30" height="48" rx="6" fill="#1A0707" stroke="#FFF6E8" stroke-width="3"/><circle cx="134" cy="178" r="9" fill="#7a4a2e"/>`,
  heckle: `<path d="M70 40 C56 14 40 16 34 30 C48 28 58 38 64 52Z M130 40 C144 14 160 16 166 30 C152 28 142 38 136 52Z" fill="#BFA98F" stroke="#6b5a45" stroke-width="3"/>
<path d="M58 70 L22 62 L40 84Z M142 70 L178 62 L160 84Z" fill="#E9D9C4" stroke="#6b5a45" stroke-width="3"/>
<path d="M60 60 C60 34 140 34 140 60 L130 130 C124 150 76 150 70 130Z" fill="#E9D9C4" stroke="#6b5a45" stroke-width="4"/>
<path d="M76 86 h18 M106 86 h18" stroke="#3a1414" stroke-width="5" stroke-linecap="round"/><path d="M76 80 h18 M106 80 h18" stroke="#6b5a45" stroke-width="3"/>
<ellipse cx="100" cy="122" rx="16" ry="9" fill="#C9A98F"/><path d="M92 124 h16" stroke="#3a1414" stroke-width="3"/>
<path d="M86 140 L100 186 L114 140Z" fill="#BFA98F" stroke="#6b5a45" stroke-width="3"/>
<rect x="138" y="140" width="28" height="44" rx="6" fill="#1A0707" stroke="#2EC4B6" stroke-width="3"/>`,
  ayo: `<path d="M106 32 L112 10 L122 36Z" fill="#F3E4C8" stroke="#A86A00" stroke-width="5" stroke-linejoin="round"/>
<path d="M80 166 C80 142 86 130 92 120 C78 124 60 124 49 114 C40 105 44 92 55 84 L86 54 C90 42 98 32 108 26 L116 40 C136 46 150 72 148 106 C146 134 142 152 140 166 Z" fill="#F3E4C8" stroke="#A86A00" stroke-width="5" stroke-linejoin="round"/>
<path d="M116 40 C136 46 150 72 148 106 C146 134 142 152 140 166 L128 166 C132 142 136 112 132 86 C128 66 120 52 110 46Z" fill="#9b3b32"/>
<path d="M90 50 C94 32 118 26 128 40 L124 52 C114 44 102 46 92 56Z" fill="#6C0000" stroke="#FBB000" stroke-width="3" stroke-linejoin="round"/>
<path d="M98 44 L120 38" stroke="#FBB000" stroke-width="3" stroke-linecap="round"/>
<circle cx="93" cy="76" r="10" fill="#2a0606"/><circle cx="96.5" cy="72.5" r="3.5" fill="#fff"/>
<path d="M82 62 q10 -6 20 0" stroke="#6b2a10" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="56" cy="98" r="4" fill="#9b3b32"/>
<path d="M58 108 q12 8 26 1" stroke="#6C0000" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="106" cy="96" r="8" fill="#E3262A" opacity="0.32"/>
<rect x="50" y="164" width="104" height="24" rx="9" fill="#6C0000" stroke="#FBB000" stroke-width="4"/>
<path d="M64 176 h76" stroke="#FBB000" stroke-width="3" stroke-dasharray="6 6"/>`,
}

export function Character({ id, size = 120, mood, style, className }: { id: CharacterId; size?: number; mood?: 'cheer' | 'sad'; style?: CSSProperties; className?: string }) {
  const art = id === 'orato' && mood === 'cheer' ? CHEER : id === 'orato' && mood === 'sad' ? SAD : ART[id]
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={CHARACTER_NAMES[id]} style={style} className={className}
      dangerouslySetInnerHTML={{ __html: art }} />
  )
}

const STAR = '<polygon points="100,18 122,74 182,76 134,112 152,172 100,136 48,172 66,112 18,76 78,74" fill="#FBB000" stroke="#A86A00" stroke-width="6" stroke-linejoin="round"/>'
const CHEER = '<path d="M44 88 L18 40 M156 88 L182 40" stroke="#FBB000" stroke-width="10" stroke-linecap="round"/>' + STAR +
  '<path d="M80 96 q6 -9 12 0 M108 96 q6 -9 12 0" stroke="#3a0000" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M80 110 q20 26 40 0 Z" fill="#6C0000"/><circle cx="70" cy="110" r="7" fill="#E3262A" opacity="0.5"/><circle cx="130" cy="110" r="7" fill="#E3262A" opacity="0.5"/>'
const SAD = '<path d="M44 96 L26 120 M156 96 L174 120" stroke="#C99A2E" stroke-width="10" stroke-linecap="round"/>' + STAR.replace('#FBB000', '#C99A2E') +
  '<circle cx="86" cy="100" r="7" fill="#3a0000"/><circle cx="114" cy="100" r="7" fill="#3a0000"/><path d="M86 122 q14 -10 28 0" stroke="#3a0000" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M122 104 q5 9 0 13 q-5 -4 0 -13Z" fill="#2EC4B6"/>'
