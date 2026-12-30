import { reactive } from 'vue'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile } from '../types'

interface AuthState {
  user: User | null
  profile: Profile | null
  loading: boolean
}

export const authState = reactive<AuthState>({ user: null, profile: null, loading: true })

async function loadProfile() {
  if (!authState.user) return
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, avatar_url, location, bio, preferred_sports')
    .eq('id', authState.user.id)
    .maybeSingle()
  if (error) console.error('Chargement du profil impossible :', error.message)
  authState.profile = data as Profile | null
}

export async function initAuth() {
  const { data } = await supabase.auth.getSession()
  authState.user = data.session?.user ?? null
  if (authState.user) await loadProfile()
  authState.loading = false

  supabase.auth.onAuthStateChange((_event, session) => {
    // Le callback ne doit pas attendre d'appel Supabase : on décale le chargement.
    setTimeout(async () => {
      authState.user = session?.user ?? null
      if (authState.user) await loadProfile()
      else authState.profile = null
    }, 0)
  })
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

/** Retourne true si le compte est déjà actif, false si une confirmation par e-mail est attendue. */
export async function signUp(email: string, password: string, username: string, fullName: string) {
  // username / full_name partent en métadonnées : le trigger SQL handle_new_user crée le profil.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username, full_name: fullName } },
  })
  if (error) throw error
  return !!data.session
}

export async function signOut() {
  await supabase.auth.signOut()
}

export function displayName(author: { username: string; full_name: string } | null | undefined): string {
  if (!author) return 'SportPartage'
  return author.full_name || author.username
}

/** Enregistre les sports favoris du profil (ils servent de filtre par défaut dans « Lieux »). */
export async function saveFavoriteSports(sports: string[]) {
  if (!authState.user) return
  const { error } = await supabase.from('profiles').update({ preferred_sports: sports }).eq('id', authState.user.id)
  if (error) throw error
  if (authState.profile) authState.profile.preferred_sports = [...sports]
}
