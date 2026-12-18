import { supabase } from '../lib/supabase'
import { authState } from '../store/auth'
import type { Post, PostComment } from '../types'

export const POST_SELECT =
  '*, author:profiles(username, full_name, avatar_url), venue:venues(id, name, city)'

export const PAGE_SIZE = 15

export interface PostFilter {
  sport?: string
  venueId?: string
  authorId?: string
}

export async function fetchPosts(filter: PostFilter, offset: number): Promise<Post[]> {
  let q = supabase
    .from('posts')
    .select(POST_SELECT)
    .order('created_at', { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)
  if (filter.sport) q = q.eq('sport_type', filter.sport)
  if (filter.venueId) q = q.eq('venue_id', filter.venueId)
  if (filter.authorId) q = q.eq('author_id', filter.authorId)
  const { data, error } = await q
  if (error) throw error
  return (data ?? []) as unknown as Post[]
}

export async function fetchPost(id: string): Promise<Post | null> {
  const { data, error } = await supabase.from('posts').select(POST_SELECT).eq('id', id).maybeSingle()
  if (error) throw error
  return data as unknown as Post | null
}

/** Parmi ces publications, lesquelles le membre connecté a-t-il aimées ? */
export async function fetchLikedIds(postIds: string[]): Promise<Set<string>> {
  if (!authState.user || !postIds.length) return new Set()
  const { data } = await supabase
    .from('post_likes')
    .select('post_id')
    .eq('user_id', authState.user.id)
    .in('post_id', postIds)
  return new Set((data ?? []).map(r => r.post_id as string))
}

export async function setLike(postId: string, liked: boolean) {
  if (!authState.user) throw new Error('auth')
  if (liked) {
    const { error } = await supabase.from('post_likes').insert({ post_id: postId, user_id: authState.user.id })
    if (error && error.code !== '23505') throw error
  } else {
    const { error } = await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', authState.user.id)
    if (error) throw error
  }
}

export async function publishPost(input: { content: string; sport_type: string; venue_id: string | null }) {
  if (!authState.user) throw new Error('auth')
  const { error } = await supabase.from('posts').insert({
    author_id: authState.user.id,
    content: input.content,
    sport_type: input.sport_type,
    venue_id: input.venue_id,
  })
  if (error) throw error
}

export async function deletePost(postId: string) {
  const { error } = await supabase.from('posts').delete().eq('id', postId)
  if (error) throw error
}

export async function fetchComments(postId: string): Promise<PostComment[]> {
  const { data, error } = await supabase
    .from('post_comments')
    .select('*, author:profiles(username, full_name, avatar_url)')
    .eq('post_id', postId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data ?? []) as unknown as PostComment[]
}

export async function addComment(postId: string, content: string) {
  if (!authState.user) throw new Error('auth')
  const { error } = await supabase
    .from('post_comments')
    .insert({ post_id: postId, author_id: authState.user.id, content })
  if (error) throw error
}
