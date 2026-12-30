export interface Profile {
  id: string
  username: string
  full_name: string
  avatar_url: string
  location: string
  bio: string
  preferred_sports?: string[]
}

export interface Venue {
  id: string
  name: string
  description: string
  sport_type: string
  address: string
  city: string
  department: string
  country: string
  latitude: number | null
  longitude: number | null
  funmeter_score: number
  rating_count: number
  image_url: string
  distance_km?: number
}

export interface PostAuthor {
  username: string
  full_name: string
  avatar_url: string
}

export interface PostVenue {
  id: string
  name: string
  city: string
}

export interface Post {
  id: string
  author_id: string | null
  content: string
  sport_type: string
  venue_id: string | null
  image_url: string
  like_count: number
  comment_count: number
  created_at: string
  author: PostAuthor | null
  venue: PostVenue | null
}

export interface PostComment {
  id: string
  post_id: string
  author_id: string
  content: string
  created_at: string
  author: PostAuthor | null
}

export const SPORT_TYPES = [
  'Accrobranches',
  'Arts martiaux',
  'Bowling',
  'Combat',
  'Cyclisme',
  'Danse',
  'Equitation',
  'Escalade',
  'Fitness',
  'Foot US',
  'Football',
  'Golf',
  'Handball',
  'Judo',
  'Karaté',
  'Karting',
  'KiteSurf',
  'Natation',
  'Padel',
  'Paintball',
  'Parapente',
  'Piscine',
  'Plongée',
  'Rugby',
  'Running',
  'Ski',
  'Ski alpin',
  'Ski de fond',
  'Ski nautique',
  'Sports aquatiques',
  'Surf',
  'Tennis',
  'Volley-ball',
  'VTT',
  'Windsurf',
]

/** Sports mis en avant sur l'accueil (raccourcis de recherche). */
export const QUICK_SPORTS = ['Surf', 'KiteSurf', 'Golf', 'Escalade', 'Parapente', 'Windsurf', 'Running', 'Tennis']
