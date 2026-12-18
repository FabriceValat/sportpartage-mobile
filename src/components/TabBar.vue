<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { openCompose, openAuth } from '../store/ui'
import { authState } from '../store/auth'

const route = useRoute()
const router = useRouter()

function isActive(prefix: string) {
  return prefix === '/' ? route.path === '/' : route.path.startsWith(prefix)
}

function compose() {
  if (!authState.user) return openAuth()
  openCompose()
}

function goHome() {
  if (route.path === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
  else router.push('/')
}
</script>

<template>
  <nav class="tabbar" aria-label="Navigation principale">
    <button class="tab" :class="{ active: isActive('/') }" @click="goHome">
      <i class="bi" :class="isActive('/') ? 'bi-lightning-charge-fill' : 'bi-lightning-charge'"></i>Fil
    </button>
    <router-link class="tab" :class="{ active: isActive('/lieux') || isActive('/lieu/') }" to="/lieux">
      <i class="bi" :class="isActive('/lieux') || isActive('/lieu/') ? 'bi-geo-alt-fill' : 'bi-geo-alt'"></i>Lieux
    </router-link>
    <button class="tab-fab" aria-label="Publier" @click="compose"><i class="bi bi-plus-lg"></i></button>
    <router-link class="tab" :class="{ active: isActive('/profil') }" to="/profil">
      <i class="bi" :class="isActive('/profil') ? 'bi-person-fill' : 'bi-person'"></i>Profil
    </router-link>
  </nav>
</template>
