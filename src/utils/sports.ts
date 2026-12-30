export interface SportTheme {
  icon: string // nom d'icône Bootstrap Icons (sans le préfixe "bi-")
  from: string
  to: string
}

const WATER: SportTheme = { icon: 'water', from: '#1565C0', to: '#0277BD' }
const AIR: SportTheme = { icon: 'wind', from: '#0277BD', to: '#00ACC1' }
const RUN: SportTheme = { icon: 'person-walking', from: '#00897B', to: '#00695C' }
const BIKE: SportTheme = { icon: 'bicycle', from: '#2E7D32', to: '#00897B' }
const BALL: SportTheme = { icon: 'dribbble', from: '#1B5E20', to: '#00A844' }
const COMBAT: SportTheme = { icon: 'shield-fill', from: '#37474F', to: '#1a1a2e' }
const SNOW: SportTheme = { icon: 'snow', from: '#5C6BC0', to: '#1565C0' }
const FIT: SportTheme = { icon: 'heart-pulse', from: '#00695C', to: '#00B060' }
const DEFAULT: SportTheme = { icon: 'trophy', from: '#1565C0', to: '#0D47A1' }

const THEMES: Record<string, SportTheme> = {
  Surf: WATER,
  Natation: WATER,
  'Plongée': WATER,
  'Sports aquatiques': WATER,
  KiteSurf: AIR,
  Windsurf: AIR,
  Parapente: AIR,
  Running: RUN,
  Cyclisme: BIKE,
  VTT: BIKE,
  'Vélos': BIKE,
  Football: BALL,
  Rugby: BALL,
  Handball: BALL,
  'Volley-ball': BALL,
  'Foot US': BALL,
  Tennis: { ...BALL, icon: 'trophy' },
  'Sports de raquettes': { ...BALL, icon: 'trophy' },
  Combat: COMBAT,
  Judo: COMBAT,
  'Arts martiaux': COMBAT,
  'Karaté': COMBAT,
  'Ski alpin': SNOW,
  'Ski de fond': SNOW,
  Fitness: FIT,
  Golf: { icon: 'flag-fill', from: '#2E7D32', to: '#1B5E20' },
  Escalade: { icon: 'chevron-double-up', from: '#455A64', to: '#00695C' },
  Equitation: { icon: 'stars', from: '#6D4C41', to: '#2E7D32' },
  Karting: { icon: 'speedometer2', from: '#37474F', to: '#C62828' },
  Danse: { icon: 'music-note-beamed', from: '#5E35B1', to: '#1565C0' },
  Accrobranches: { icon: 'tree-fill', from: '#2E7D32', to: '#00897B' },
}

export function sportTheme(name: string | null | undefined): SportTheme {
  return (name && THEMES[name]) || DEFAULT
}

export function sportCoverStyle(name: string | null | undefined): Record<string, string> {
  const t = sportTheme(name)
  return { background: `linear-gradient(135deg, ${t.from} 0%, ${t.to} 100%)` }
}
