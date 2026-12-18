<script setup lang="ts">
defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <div class="sheet-backdrop" @click="emit('close')"></div>
  <section class="sheet" role="dialog" aria-modal="true" :aria-label="title">
    <div class="sheet-grip"></div>
    <header class="sheet-head">
      <h2>{{ title }}</h2>
      <button class="icon-btn" aria-label="Fermer" @click="emit('close')"><i class="bi bi-x-lg"></i></button>
    </header>
    <slot />
  </section>
</template>
