<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { authState } from '../store/auth'
import { openAuth, openCompose, ui } from '../store/ui'
import { fetchLikedIds, fetchPosts } from '../composables/usePosts'
import type { Post, Venue } from '../types'
import { sportTheme } from '../utils/sports'
import PostCard from '../components/PostCard.vue'

const route = useRoute()
const router = useRouter()
const venue = ref<Venue | null>(null)
const posts = ref<Post[]>([])
const liked = ref<Set<string>>(new Set())
const loading = ref(true)
const missing = ref(false)

async function load() {
  loading.value = true
  const id = String(route.params.id)
  const { data } = await supabase.from('venues').select('*').eq('id', id).maybeSingle()
  venue.value = data as Venue | null
  missing.value = !data
  if (data) {
    try {
      posts.value = await fetchPosts({ venueId: id }, 0)
      liked.value = await fetchLikedIds(posts.value.map(p => p.id))
    } catch {
      posts.value = []
    }
  }
  loading.value = false
}

function post() {
  if (!venue.value) return
  if (!authState.user) return openAuth()
  openCompose({ id: venue.value.id, name: venue.value.name, city: venue.value.city }, venue.value.sport_type)
}

function itinerary() {
  const v = venue.value
  if (!v) return
  const dest = v.latitude != null && v.longitude != null ? `${v.latitude},${v.longitude}` : encodeURIComponent(`${v.name} ${v.city}`)
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest}`, '_blank')
}

watch(() => ui.postsVersion, load)
onMounted(load)
</script>

<template>
  <main class="page">
    <header class="topbar">
      <button class="icon-btn" aria-label="Retour" @click="router.back()"><i class="bi bi-arrow-left"></i></button>
      <span class="logo" style="font-size: 1rem">Fiche lieu</span>
      <span style="width: 40px"></span>
    </header>

    <div v-if="loading" style="padding: 16px">
      <div class="skeleton" style="height: 140px; margin-bottom: 14px"></div>
      <div class="skeleton" style="height: 18px; width: 70%"></div>
    </div>
    <div v-else-if="missing || !venue" class="empty"><i class="bi bi-question-circle"></i>Ce lieu n’existe plus.</div>

    <template v-else>
      <section
        class="hero-search"
        :style="{ background: `linear-gradient(135deg, ${sportTheme(venue.sport_type).from}, ${sportTheme(venue.sport_type).to})` }"
      >
        <h2 style="color: #fff">{{ venue.name }}</h2>
        <p style="margin: 6px 0 0; color: rgba(255,255,255,.9)">
          <i :class="`bi bi-${sportTheme(venue.sport_type).icon}`"></i> {{ venue.sport_type }} · {{ venue.city }}
          <template v-if="venue.department"> ({{ venue.department }})</template>
        </p>
      </section>

      <div style="padding: 0 16px">
        <p v-if="venue.address" style="color: var(--muted)"><i class="bi bi-geo-alt"></i> {{ venue.address }}</p>
        <p v-if="venue.description">{{ venue.description }}</p>
        <div style="display: flex; gap: 10px; margin: 14px 0">
          <button class="btn btn-lime" style="flex: 1" @click="itinerary"><i class="bi bi-signpost-2"></i> Itinéraire</button>
          <button class="btn btn-ghost" style="flex: 1" @click="post"><i class="bi bi-pencil-square"></i> Poster ici</button>
        </div>
      </div>

      <div class="section-title"><h2>Publications</h2></div>
      <div v-if="!posts.length" class="empty"><i class="bi bi-chat-square-heart"></i>Personne n’a encore posté ici.</div>
      <PostCard v-for="p in posts" :key="p.id" :post="p" :liked="liked.has(p.id)" @deleted="posts = posts.filter(x => x.id !== $event)" />
    </template>
  </main>
</template>
