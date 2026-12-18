<script setup lang="ts">
import { computed } from 'vue'
import { sportTheme } from '../utils/sports'

const props = defineProps<{ sport: string }>()
const theme = computed(() => sportTheme(props.sport))
</script>

<template>
  <span v-if="sport" class="sport-badge" :style="{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }">
    <i :class="`bi bi-${theme.icon}`"></i><span>{{ sport }}</span>
  </span>
</template>
