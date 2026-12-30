<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import L from 'leaflet'
import { supabase } from '../lib/supabase'
import { useGeolocation } from '../composables/useGeolocation'
import { authState } from '../store/auth'
import { haversineKm } from '../utils/format'
import { sportTheme } from '../utils/sports'
import { QUICK_SPORTS, SPORT_TYPES } from '../types'
import type { Venue } from '../types'
import VenueCard from '../components/VenueCard.vue'

const route = useRoute()
const router = useRouter()
const { position, locate, locateIfGranted, locating } = useGeolocation()

const query = ref(String(route.query.q ?? ''))
const sport = ref(String(route.query.sport ?? ''))
const near = ref(route.query.near === '1')
// « Mes sports » : sports favoris du profil, appliqués par défaut tant qu'aucun sport n'est choisi.
const useMine = ref(true)
const mySports = computed(() => (authState.profile?.preferred_sports ?? []).filter(s => SPORT_TYPES.includes(s)))
const activeSports = computed<string[] | null>(() => {
  if (sport.value) return [sport.value]
  return useMine.value && mySports.value.length ? mySports.value : null
})
const view = ref<'list' | 'map'>('list')
const venues = ref<Venue[]>([])
const loading = ref(true)
const failed = ref(false)

const mapEl = ref<HTMLElement | null>(null)
let map: L.Map | null = null
let layer: L.LayerGroup | null = null

const allSports = computed(() => [...QUICK_SPORTS, ...SPORT_TYPES.filter(s => !QUICK_SPORTS.includes(s))])

async function load() {
  loading.value = true
  failed.value = false
  try {
    const sports = activeSports.value
    const term = query.value.trim().replace(/[%,()]/g, ' ')
    if (near.value && position.value && !term) {
      // Proximité : tri par distance côté serveur (fonction SQL venues_nearby).
      const { data, error } = await supabase.rpc('venues_nearby', {
        p_lat: position.value.lat,
        p_lon: position.value.lon,
        p_sports: sports,
        p_country: null,
        p_limit: 300,
      })
      if (error) throw error
      venues.value = (data ?? []) as Venue[]
    } else {
      let q = supabase.from('venues').select('*')
      if (sports) q = q.in('sport_type', sports)
      if (term) q = q.or(`name.ilike.%${term}%,city.ilike.%${term}%,department.ilike.%${term}%`)
      const { data, error } = await q.order('funmeter_score', { ascending: false }).limit(near.value ? 500 : 60)
      if (error) throw error
      venues.value = (data ?? []) as Venue[]
    }
  } catch {
    failed.value = true
    venues.value = []
  } finally {
    loading.value = false
  }
}

function distanceOf(v: Venue): number | null {
  if (!position.value || v.latitude == null || v.longitude == null) return null
  return haversineKm(position.value.lat, position.value.lon, v.latitude, v.longitude)
}

const shown = computed(() => {
  if (!near.value || !position.value) return venues.value
  return venues.value
    .map(v => ({ v, d: distanceOf(v) }))
    .filter(x => x.d != null)
    .sort((a, b) => (a.d as number) - (b.d as number))
    .slice(0, 100)
    .map(x => x.v)
})

async function toggleNear() {
  if (near.value) {
    near.value = false
    return
  }
  const p = position.value ?? (await locate())
  if (p) near.value = true
}

function drawMap() {
  if (!mapEl.value) return
  if (!map) {
    map = L.map(mapEl.value, { zoomControl: false }).setView([46.6, 2.5], 5)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
      maxZoom: 18,
    }).addTo(map)
    layer = L.layerGroup().addTo(map)
  }
  layer!.clearLayers()
  const pts: L.LatLngExpression[] = []
  for (const v of shown.value) {
    if (v.latitude == null || v.longitude == null) continue
    const t = sportTheme(v.sport_type)
    const icon = L.divIcon({
      className: '',
      html: `<span class="map-pin" style="background:${t.from}"><i class="bi bi-${t.icon}"></i></span>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    })
    const m = L.marker([v.latitude, v.longitude], { icon }).addTo(layer!)
    const el = document.createElement('div')
    el.innerHTML = `<strong>${v.name.replace(/</g, '&lt;')}</strong><br><small>${v.city.replace(/</g, '&lt;')}</small>`
    el.style.cursor = 'pointer'
    el.onclick = () => router.push(`/lieu/${v.id}`)
    m.bindPopup(el)
    pts.push([v.latitude, v.longitude])
  }
  if (position.value) pts.push([position.value.lat, position.value.lon])
  if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 12 })
  else if (pts.length === 1) map.setView(pts[0], 11)
  setTimeout(() => map?.invalidateSize(), 50)
}

watch([sport, near, useMine, () => mySports.value.join('|')], load)
let t: ReturnType<typeof setTimeout> | undefined
watch(query, () => {
  clearTimeout(t)
  t = setTimeout(load, 300)
})
watch(view, async v => {
  if (v === 'map') {
    await nextTick()
    drawMap()
  }
})
watch(shown, () => view.value === 'map' && drawMap())

onMounted(async () => {
  if (near.value && !position.value) {
    const p = await locate()
    if (!p) near.value = false
  } else if (!near.value && !route.query.q && !route.query.sport) {
    // Affichage par défaut : autour de moi si la localisation est déjà autorisée.
    const p = await locateIfGranted()
    if (p) near.value = true
  }
  await load()
})
onBeforeUnmount(() => map?.remove())
</script>

<template>
  <main class="page">
    <header class="topbar"><span class="logo"><span class="slash"></span>Lieux</span></header>

    <div style="padding: 0 16px 10px">
      <form class="search-pill" role="search" @submit.prevent="load">
        <i class="bi bi-search"></i>
        <input v-model="query" type="search" enterkeyhint="search" placeholder="Spot, club, ville, département…" aria-label="Rechercher" />
        <button class="search-go" type="submit" aria-label="Rechercher"><i class="bi bi-arrow-right"></i></button>
      </form>
    </div>

    <div class="chips">
      <button class="chip" :class="{ active: near }" :disabled="locating" @click="toggleNear">
        <i class="bi bi-crosshair2"></i>{{ locating ? 'Localisation…' : 'Autour de moi' }}
      </button>
      <button v-if="mySports.length" class="chip" :class="{ active: !sport && useMine }" @click="((sport = ''), (useMine = true))">
        <i class="bi bi-heart-fill"></i>Mes sports
      </button>
      <button class="chip" :class="{ active: !sport && !(useMine && mySports.length) }" @click="((sport = ''), (useMine = false))">Tous</button>
      <button v-for="s in allSports" :key="s" class="chip" :class="{ active: sport === s }" @click="sport = sport === s ? '' : s">{{ s }}</button>
    </div>

    <div class="segmented">
      <button :class="{ active: view === 'list' }" @click="view = 'list'"><i class="bi bi-list-ul"></i> Liste</button>
      <button :class="{ active: view === 'map' }" @click="view = 'map'"><i class="bi bi-map"></i> Carte</button>
    </div>

    <div v-show="view === 'map'" ref="mapEl" class="map-box"></div>

    <template v-if="view === 'list'">
      <div v-if="loading">
        <div v-for="n in 6" :key="n" class="skeleton" style="height: 68px; margin: 0 16px 10px"></div>
      </div>
      <div v-else-if="failed" class="empty">
        <i class="bi bi-wifi-off"></i>Chargement impossible.<br />
        <button class="btn btn-ghost" style="margin-top: 14px" @click="load">Réessayer</button>
      </div>
      <div v-else-if="!shown.length" class="empty"><i class="bi bi-search"></i>Aucun lieu trouvé.<br />Essaie un autre mot ou un autre sport.</div>
      <div v-else style="padding: 0 16px">
        <VenueCard v-for="v in shown" :key="v.id" :venue="v" :distance-km="distanceOf(v)" />
        <div class="loader-more">{{ shown.length }} lieu{{ shown.length > 1 ? 'x' : '' }}</div>
      </div>
    </template>
  </main>
</template>
