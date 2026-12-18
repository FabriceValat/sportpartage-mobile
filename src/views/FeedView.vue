<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { authState } from '../store/auth'
import { ui, openAuth, showToast } from '../store/ui'
import { fetchLikedIds, fetchPosts, PAGE_SIZE } from '../composables/usePosts'
import { useGeolocation } from '../composables/useGeolocation'
import { QUICK_SPORTS } from '../types'
import type { Post } from '../types'
import PostCard from '../components/PostCard.vue'
import Avatar from '../components/Avatar.vue'
import { sportTheme } from '../utils/sports'
import { displayName } from '../store/auth'

const router = useRouter()
const { locate, locating } = useGeolocation()

const query = ref('')
const venueCount = ref<number | null>(null)

const posts = ref<Post[]>([])
const liked = ref<Set<string>>(new Set())
const loading = ref(true)
const loadingMore = ref(false)
const done = ref(false)
const failed = ref(false)
const sportFilter = ref('')

const sentinel = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

async function loadFirst() {
  loading.value = true
  failed.value = false
  done.value = false
  try {
    const rows = await fetchPosts({ sport: sportFilter.value }, 0)
    posts.value = rows
    liked.value = await fetchLikedIds(rows.map(r => r.id))
    done.value = rows.length < PAGE_SIZE
  } catch {
    failed.value = true
    posts.value = []
  } finally {
    loading.value = false
  }
}

async function loadMore() {
  if (loading.value || loadingMore.value || done.value) return
  loadingMore.value = true
  try {
    const rows = await fetchPosts({ sport: sportFilter.value }, posts.value.length)
    const known = new Set(posts.value.map(p => p.id))
    const fresh = rows.filter(r => !known.has(r.id))
    posts.value.push(...fresh)
    const likedNow = await fetchLikedIds(fresh.map(r => r.id))
    likedNow.forEach(id => liked.value.add(id))
    done.value = rows.length < PAGE_SIZE
  } catch {
    showToast('Chargement impossible.')
  } finally {
    loadingMore.value = false
  }
}

function search() {
  router.push({ path: '/lieux', query: query.value.trim() ? { q: query.value.trim() } : {} })
}

async function nearMe() {
  const p = await locate()
  if (p) router.push({ path: '/lieux', query: { near: '1' } })
  else showToast('Active la localisation pour trouver les lieux près de toi.')
}

function goSport(s: string) {
  router.push({ path: '/lieux', query: { sport: s } })
}

function onDeleted(id: string) {
  posts.value = posts.value.filter(p => p.id !== id)
}

// Pull-to-refresh
let startY = 0
let pulling = false
const pull = ref(0)
function onTouchStart(e: TouchEvent) {
  if (window.scrollY <= 0) {
    startY = e.touches[0].clientY
    pulling = true
  }
}
function onTouchMove(e: TouchEvent) {
  if (!pulling) return
  const dy = e.touches[0].clientY - startY
  pull.value = dy > 0 ? Math.min(dy * 0.5, 90) : 0
}
async function onTouchEnd() {
  if (!pulling) return
  pulling = false
  const go = pull.value >= 60
  pull.value = 0
  if (go) await loadFirst()
}

watch(sportFilter, loadFirst)
watch(() => ui.postsVersion, loadFirst)
watch(() => authState.user?.id, loadFirst)

onMounted(async () => {
  const { count } = await supabase.from('venues').select('id', { count: 'exact', head: true })
  venueCount.value = count
  await loadFirst()
  observer = new IntersectionObserver(entries => entries[0].isIntersecting && loadMore(), { rootMargin: '400px' })
  if (sentinel.value) observer.observe(sentinel.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <main class="page" @touchstart.passive="onTouchStart" @touchmove.passive="onTouchMove" @touchend="onTouchEnd">
    <header class="topbar">
      <span class="logo"><span class="slash"></span>Sport<b>Partage</b></span>
      <button v-if="!authState.user" class="icon-btn" aria-label="Connexion" @click="openAuth"><i class="bi bi-person"></i></button>
      <router-link v-else to="/profil" aria-label="Mon profil">
        <Avatar :name="displayName(authState.profile)" :url="authState.profile?.avatar_url" :size="40" />
      </router-link>
    </header>

    <div v-if="pull" class="loader-more" :style="{ height: pull + 'px', padding: 0, display: 'grid', placeItems: 'center' }">
      <i class="bi bi-arrow-down-circle" :style="{ transform: `rotate(${pull * 2}deg)`, color: 'var(--lime)', fontSize: '1.4rem' }"></i>
    </div>

    <section class="hero-search" aria-label="Recherche de lieux">
      <h2>Où tu <em>pratiques</em> ?</h2>
      <form class="search-pill" role="search" @submit.prevent="search">
        <i class="bi bi-search"></i>
        <input v-model="query" type="search" enterkeyhint="search" placeholder="Spot, golf, club, ville…" aria-label="Rechercher un lieu de pratique" />
        <button class="search-go" type="submit" aria-label="Lancer la recherche"><i class="bi bi-arrow-right"></i></button>
      </form>
      <button class="near-btn" :disabled="locating" @click="nearMe">
        <i class="bi bi-crosshair2"></i>{{ locating ? 'Localisation…' : 'Autour de moi' }}
        <span v-if="venueCount" style="color: var(--muted); font-weight: 500">· {{ venueCount }} lieux en France</span>
      </button>
      <div class="chips hero-chips">
        <button v-for="s in QUICK_SPORTS" :key="s" class="chip" @click="goSport(s)">
          <i :class="`bi bi-${sportTheme(s).icon}`" style="color: var(--lime)"></i>{{ s }}
        </button>
      </div>
    </section>

    <div class="section-title"><h2>Le fil</h2></div>
    <div class="chips" role="tablist" aria-label="Filtrer le fil par sport">
      <button class="chip" :class="{ active: !sportFilter }" @click="sportFilter = ''">Tout</button>
      <button v-for="s in QUICK_SPORTS" :key="s" class="chip" :class="{ active: sportFilter === s }" @click="sportFilter = sportFilter === s ? '' : s">
        {{ s }}
      </button>
    </div>

    <div v-if="loading">
      <div v-for="n in 4" :key="n" class="post">
        <div class="skeleton" style="width: 44px; height: 44px; border-radius: 50%"></div>
        <div style="flex: 1">
          <div class="skeleton" style="height: 14px; width: 45%; margin-bottom: 10px"></div>
          <div class="skeleton" style="height: 14px; width: 95%; margin-bottom: 6px"></div>
          <div class="skeleton" style="height: 14px; width: 70%"></div>
        </div>
      </div>
    </div>

    <div v-else-if="failed" class="empty">
      <i class="bi bi-wifi-off"></i>
      Impossible de charger le fil.<br />
      <button class="btn btn-ghost" style="margin-top: 14px" @click="loadFirst">Réessayer</button>
    </div>

    <div v-else-if="!posts.length" class="empty">
      <i class="bi bi-chat-square-heart"></i>
      Rien pour l’instant{{ sportFilter ? ` en ${sportFilter}` : '' }}.<br />Sois le premier à partager ta session !
    </div>

    <template v-else>
      <PostCard
        v-for="p in posts"
        :key="p.id"
        :post="p"
        :liked="liked.has(p.id)"
        @deleted="onDeleted"
      />
    </template>

    <div ref="sentinel" class="loader-more">
      <template v-if="loadingMore">Chargement…</template>
      <template v-else-if="done && posts.length">Tu as tout vu 💪</template>
    </div>
  </main>
</template>
