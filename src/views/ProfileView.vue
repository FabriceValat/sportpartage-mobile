<script setup lang="ts">
import { ref, watch } from 'vue'
import { authState, displayName, saveFavoriteSports, signOut } from '../store/auth'
import { openAuth, showToast, ui } from '../store/ui'
import { fetchLikedIds, fetchPosts } from '../composables/usePosts'
import { SPORT_TYPES } from '../types'
import type { Post } from '../types'
import Avatar from '../components/Avatar.vue'
import PostCard from '../components/PostCard.vue'

const posts = ref<Post[]>([])
const liked = ref<Set<string>>(new Set())
const loading = ref(false)

async function load() {
  if (!authState.user) {
    posts.value = []
    return
  }
  loading.value = true
  try {
    posts.value = await fetchPosts({ authorId: authState.user.id }, 0)
    liked.value = await fetchLikedIds(posts.value.map(p => p.id))
  } catch {
    posts.value = []
  } finally {
    loading.value = false
  }
}

const editingSports = ref(false)
const draftSports = ref<string[]>([])
const savingSports = ref(false)

function startEditSports() {
  draftSports.value = [...(authState.profile?.preferred_sports ?? [])]
  editingSports.value = true
}

function toggleDraft(s: string) {
  draftSports.value = draftSports.value.includes(s) ? draftSports.value.filter(x => x !== s) : [...draftSports.value, s]
}

async function saveSports() {
  savingSports.value = true
  try {
    await saveFavoriteSports(draftSports.value)
    editingSports.value = false
    showToast('Sports favoris enregistrés')
  } catch {
    showToast('Enregistrement impossible, réessaie.')
  } finally {
    savingSports.value = false
  }
}

async function logout() {
  await signOut()
  showToast('À bientôt !')
}

watch(() => [authState.user?.id, ui.postsVersion], load, { immediate: true })
</script>

<template>
  <main class="page">
    <header class="topbar"><span class="logo"><span class="slash"></span>Profil</span></header>

    <div v-if="!authState.user" class="empty">
      <i class="bi bi-person-circle"></i>
      Connecte-toi pour publier, aimer et commenter.<br />
      <button class="btn btn-lime" style="margin-top: 16px" @click="openAuth">Connexion / Inscription</button>
    </div>

    <template v-else>
      <section class="hero-search" style="text-align: center">
        <div style="display: flex; justify-content: center">
          <Avatar :name="displayName(authState.profile)" :url="authState.profile?.avatar_url" :size="72" />
        </div>
        <h2 style="margin-top: 10px">{{ displayName(authState.profile) }}</h2>
        <p v-if="authState.profile" style="color: var(--muted); margin: 4px 0">@{{ authState.profile.username }}</p>
        <p v-if="authState.profile?.bio" style="margin: 8px 0">{{ authState.profile.bio }}</p>
        <button class="btn btn-ghost" style="margin-top: 8px" @click="logout"><i class="bi bi-box-arrow-right"></i> Se déconnecter</button>
      </section>

      <div class="section-title"><h2>Mes sports</h2></div>
      <div style="padding: 0 16px 12px">
        <template v-if="!editingSports">
          <p v-if="!authState.profile?.preferred_sports?.length" style="color: var(--muted); margin: 0 0 10px">
            Choisis 3 sports ou plus : ils s’affichent en premier dans « Lieux ».
          </p>
          <div v-else style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px">
            <span v-for="s in authState.profile.preferred_sports" :key="s" class="chip active">{{ s }}</span>
          </div>
          <button class="btn btn-ghost" @click="startEditSports"><i class="bi bi-sliders"></i> Choisir mes sports</button>
        </template>
        <template v-else>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px">
            <button v-for="s in SPORT_TYPES" :key="s" class="chip" :class="{ active: draftSports.includes(s) }" @click="toggleDraft(s)">{{ s }}</button>
          </div>
          <button class="btn btn-lime" :disabled="savingSports" @click="saveSports">Enregistrer</button>
          <button class="btn btn-ghost" style="margin-left: 8px" @click="editingSports = false">Annuler</button>
        </template>
      </div>

      <div class="section-title"><h2>Mes publications</h2></div>
      <div v-if="loading" class="loader-more">Chargement…</div>
      <div v-else-if="!posts.length" class="empty"><i class="bi bi-chat-square-heart"></i>Tu n’as encore rien publié.</div>
      <PostCard v-for="p in posts" :key="p.id" :post="p" :liked="liked.has(p.id)" @deleted="posts = posts.filter(x => x.id !== $event)" />
    </template>
  </main>
</template>
