<script setup lang="ts">
import { computed } from 'vue'
import { avatarColor, initials } from '../utils/format'

const props = defineProps<{ name: string; url?: string; official?: boolean; size?: number }>()

const style = computed(() => {
  const s = props.size ?? 44
  return { width: `${s}px`, height: `${s}px`, fontSize: `${Math.round(s * 0.36)}px`, background: props.official ? undefined : avatarColor(props.name) }
})
</script>

<template>
  <span class="avatar" :class="{ official }" :style="style">
    <img v-if="url" :src="url" :alt="name" />
    <template v-else>{{ official ? 'SP' : initials(name) }}</template>
  </span>
</template>
