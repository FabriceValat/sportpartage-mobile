<script setup lang="ts">
import { ref } from 'vue'
import Sheet from './Sheet.vue'
import { signIn, signUp } from '../store/auth'
import { ui, showToast } from '../store/ui'

const mode = ref<'login' | 'signup'>('login')
const email = ref('')
const password = ref('')
const username = ref('')
const fullName = ref('')
const loading = ref(false)
const error = ref('')
const info = ref('')

function close() {
  ui.authOpen = false
}

function friendly(message: string): string {
  if (/invalid login/i.test(message)) return 'E-mail ou mot de passe incorrect.'
  if (/already registered/i.test(message)) return 'Un compte existe déjà avec cet e-mail.'
  if (/password/i.test(message) && /6/.test(message)) return 'Le mot de passe doit faire au moins 6 caractères.'
  if (/duplicate|unique/i.test(message)) return 'Ce pseudo est déjà pris.'
  return message
}

async function submit() {
  error.value = ''
  info.value = ''
  if (!email.value || !password.value) return (error.value = 'Renseigne ton e-mail et ton mot de passe.')
  if (mode.value === 'signup' && !/^[a-z0-9_]{3,20}$/i.test(username.value)) {
    return (error.value = 'Pseudo : 3 à 20 caractères (lettres, chiffres, _).')
  }
  loading.value = true
  try {
    if (mode.value === 'login') {
      await signIn(email.value.trim(), password.value)
      showToast('Content de te revoir !')
      close()
    } else {
      const active = await signUp(email.value.trim(), password.value, username.value.trim().toLowerCase(), fullName.value.trim())
      if (active) {
        showToast('Bienvenue sur SportPartage !')
        close()
      } else {
        info.value = 'Compte créé ! Confirme ton adresse e-mail puis connecte-toi.'
        mode.value = 'login'
      }
    }
  } catch (e) {
    error.value = friendly(e instanceof Error ? e.message : 'Une erreur est survenue.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Sheet :title="mode === 'login' ? 'Connexion' : 'Rejoins-nous'" @close="close">
    <div class="segmented" style="margin: 0 0 14px">
      <button :class="{ active: mode === 'login' }" @click="mode = 'login'">Connexion</button>
      <button :class="{ active: mode === 'signup' }" @click="mode = 'signup'">Inscription</button>
    </div>
    <form @submit.prevent="submit">
      <div v-if="mode === 'signup'" class="field">
        <label for="a-username">Pseudo</label>
        <input id="a-username" v-model="username" class="input" autocapitalize="none" autocomplete="username" placeholder="ex. kitedu34" />
      </div>
      <div v-if="mode === 'signup'" class="field">
        <label for="a-name">Nom affiché (facultatif)</label>
        <input id="a-name" v-model="fullName" class="input" autocomplete="name" placeholder="Prénom Nom" />
      </div>
      <div class="field">
        <label for="a-email">E-mail</label>
        <input id="a-email" v-model="email" class="input" type="email" autocomplete="email" inputmode="email" autocapitalize="none" />
      </div>
      <div class="field">
        <label for="a-pass">Mot de passe</label>
        <input
          id="a-pass"
          v-model="password"
          class="input"
          type="password"
          :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
        />
      </div>
      <p v-if="error" class="error-msg" role="alert">{{ error }}</p>
      <p v-if="info" class="ok-msg">{{ info }}</p>
      <button class="btn btn-lime btn-block" :disabled="loading" type="submit">
        {{ loading ? 'Patiente…' : mode === 'login' ? 'Me connecter' : 'Créer mon compte' }}
      </button>
    </form>
  </Sheet>
</template>
