<script setup lang="ts">
import { computed } from 'vue'
import type { Venue } from '../types'
import { sportTheme } from '../utils/sports'
import { formatDistance } from '../utils/format'

const props = defineProps<{ venue: Venue; distanceKm?: number | null }>()
const theme = computed(() => sportTheme(props.venue.sport_type))
</script>

<template>
  <router-link :to="`/lieu/${venue.id}`" class="card venue-card">
    <span class="venue-icon" :style="{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }">
      <i :class="`bi bi-${theme.icon}`"></i>
    </span>
    <span class="venue-info">
      <strong>{{ venue.name }}</strong>
      <small>{{ venue.sport_type }} · {{ venue.city }}</small>
    </span>
    <span v-if="distanceKm != null" class="distance">{{ formatDistance(distanceKm) }}</span>
    <i v-else class="bi bi-chevron-right" style="color: var(--muted)"></i>
  </router-link>
</template>
