<script setup lang="ts">
import TabBar from './components/TabBar.vue'
import AuthSheet from './components/AuthSheet.vue'
import ComposeSheet from './components/ComposeSheet.vue'
import { ui } from './store/ui'
</script>

<template>
  <router-view v-slot="{ Component }">
    <component :is="Component" />
  </router-view>
  <TabBar />
  <AuthSheet v-if="ui.authOpen" />
  <ComposeSheet v-if="ui.composeOpen" />
  <div v-if="ui.toast" class="toast" role="status">{{ ui.toast }}</div>
</template>
