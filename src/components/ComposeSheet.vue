<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import Sheet from './Sheet.vue'
import { supabase } from '../lib/supabase'
import { publishPost } from '../composables/usePosts'
import { ui, showToast } from '../store/ui'
import { SPORT_TYPES } from '../types'
import type { PostVenue } from '../types'

const MAX = 500
const content = ref('')
const sport = ref(ui.composeSport)
const venue = ref<PostVenue | null>(ui.composeVenue)
const venueQuery = ref('')
const venueResults = ref<PostVenue[]>([])
const sending = ref(false)
const error = ref('')
const area = ref<HTMLTextAreaElement | null>(null)

onMounted(() => setTimeout(() => area.value?.focus(), 250))

let timer: ReturnType<typeof setTimeout> | undefined
watch(venueQuery, q => {
  clearTimeout(timer)
  if (q.trim().length < 2) {
    venueResults.value = []
    return
  }
  timer = setTimeout(async () => {
    let query = supabase.from('venues').select('id, name, city').ilike('name', `%${q.trim()}%`).limit(6)
    if (sport.value) query = query.eq('sport_type', sport.value)
    const { data } = await query
    venueResults.value = (data ?? []) as PostVenue[]
  }, 250)
})

function pick(v: PostVenue) {
  venue.value = v
  venueQuery.value = ''
  venueResults.value = []
}

async function send() {
  error.value = ''
  const text = content.value.trim()
  if (!text) return (error.value = 'Écris quelque chose avant de publier.')
  sending.value = true
  try {
    await publishPost({ content: text, sport_type: sport.value, venue_id: venue.value?.id ?? null })
    ui.postsVersion++
    ui.composeOpen = false
    showToast('C’est publié ! 🔥')
  } catch {
    error.value = 'Publication impossible. Vérifie ta connexion et réessaie.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <Sheet title="Nouvelle publication" @close="ui.composeOpen = false">
    <div class="field">
      <textarea
        ref="area"
        v-model="content"
        class="input"
        :maxlength="MAX"
        placeholder="Ta session, ton spot du jour, un conseil…"
        aria-label="Texte de la publication"
      ></textarea>
      <small :style="{ color: content.length > MAX - 40 ? 'var(--danger)' : 'var(--muted)' }">{{ content.length }}/{{ MAX }}</small>
    </div>

    <div class="field">
      <label>Sport</label>
      <div class="chips" style="padding: 0; margin: 0 -16px; padding: 0 16px">
        <button v-for="s in SPORT_TYPES" :key="s" class="chip" :class="{ active: sport === s }" @click="sport = sport === s ? '' : s">
          {{ s }}
        </button>
      </div>
    </div>

    <div class="field">
      <label>Lieu (facultatif)</label>
      <div v-if="venue" class="venue-pill">
        <i class="bi bi-geo-alt-fill"></i><span>{{ venue.name }} · {{ venue.city }}</span>
        <button aria-label="Retirer le lieu" @click="venue = null"><i class="bi bi-x-lg" style="color: var(--muted)"></i></button>
      </div>
      <template v-else>
        <input v-model="venueQuery" class="input" placeholder="Rechercher un lieu…" aria-label="Rechercher un lieu" />
        <div v-for="v in venueResults" :key="v.id" style="margin-top: 6px">
          <button class="chip" style="width: 100%; height: 44px; justify-content: flex-start" @click="pick(v)">
            <i class="bi bi-geo-alt" style="color: var(--lime)"></i>{{ v.name }} · {{ v.city }}
          </button>
        </div>
      </template>
    </div>

    <p v-if="error" class="error-msg" role="alert">{{ error }}</p>
    <button class="btn btn-lime btn-block" :disabled="sending || !content.trim()" @click="send">
      {{ sending ? 'Envoi…' : 'Publier' }}
    </button>
  </Sheet>
</template>
