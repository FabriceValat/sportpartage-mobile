<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authState, displayName } from '../store/auth'
import { openAuth, showToast } from '../store/ui'
import { addComment, fetchComments, fetchLikedIds, fetchPost } from '../composables/usePosts'
import type { Post, PostComment } from '../types'
import { timeAgo } from '../utils/format'
import PostCard from '../components/PostCard.vue'
import Avatar from '../components/Avatar.vue'

const route = useRoute()
const router = useRouter()
const post = ref<Post | null>(null)
const liked = ref(false)
const comments = ref<PostComment[]>([])
const loading = ref(true)
const text = ref('')
const sending = ref(false)

async function load() {
  const id = String(route.params.id)
  try {
    post.value = await fetchPost(id)
    if (post.value) {
      liked.value = (await fetchLikedIds([id])).has(id)
      comments.value = await fetchComments(id)
    }
  } finally {
    loading.value = false
  }
}

async function send() {
  const content = text.value.trim()
  if (!content || !post.value) return
  if (!authState.user) return openAuth()
  sending.value = true
  try {
    await addComment(post.value.id, content)
    text.value = ''
    comments.value = await fetchComments(post.value.id)
    post.value.comment_count = comments.value.length
  } catch {
    showToast('Commentaire impossible.')
  } finally {
    sending.value = false
  }
}

onMounted(load)
</script>

<template>
  <main class="page">
    <header class="topbar">
      <button class="icon-btn" aria-label="Retour" @click="router.back()"><i class="bi bi-arrow-left"></i></button>
      <span class="logo" style="font-size: 1rem">Publication</span>
      <span style="width: 40px"></span>
    </header>

    <div v-if="loading" class="loader-more">Chargement…</div>
    <div v-else-if="!post" class="empty"><i class="bi bi-question-circle"></i>Publication introuvable.</div>
    <template v-else>
      <PostCard :post="post" :liked="liked" detail @deleted="router.replace('/')" />
      <div class="section-title"><h2>Commentaires</h2></div>
      <div v-if="!comments.length" class="empty" style="padding: 20px">Aucun commentaire pour l’instant.</div>
      <article v-for="c in comments" :key="c.id" class="post">
        <Avatar :name="displayName(c.author)" :url="c.author?.avatar_url" :size="36" />
        <div class="post-body">
          <div class="post-head">
            <span class="post-name">{{ displayName(c.author) }}</span>
            <span class="post-meta">· {{ timeAgo(c.created_at) }}</span>
          </div>
          <p class="post-text">{{ c.content }}</p>
        </div>
      </article>

      <form style="display: flex; gap: 8px; padding: 14px 16px" @submit.prevent="send">
        <input v-model="text" class="input" maxlength="300" placeholder="Ajouter un commentaire…" aria-label="Commentaire" />
        <button class="btn btn-lime" :disabled="sending || !text.trim()" type="submit" aria-label="Envoyer"><i class="bi bi-send-fill"></i></button>
      </form>
    </template>
  </main>
</template>
