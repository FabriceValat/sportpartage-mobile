<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Capacitor } from '@capacitor/core'
import { Share } from '@capacitor/share'
import type { Post } from '../types'
import { authState, displayName } from '../store/auth'
import { openAuth, showToast } from '../store/ui'
import { deletePost, setLike } from '../composables/usePosts'
import { timeAgo } from '../utils/format'
import Avatar from './Avatar.vue'
import SportBadge from './SportBadge.vue'

const props = defineProps<{ post: Post; liked: boolean; detail?: boolean }>()
const emit = defineEmits<{ deleted: [id: string]; 'liked-change': [id: string, liked: boolean] }>()

const router = useRouter()
const likeCount = ref(props.post.like_count)
const isLiked = ref(props.liked)
const busy = ref(false)

const name = computed(() => displayName(props.post.author))
const official = computed(() => !props.post.author)
const mine = computed(() => !!authState.user && authState.user.id === props.post.author_id)

async function toggleLike() {
  if (!authState.user) return openAuth()
  if (busy.value) return
  busy.value = true
  const next = !isLiked.value
  // Mise à jour immédiate de l'écran, annulée si le serveur refuse.
  isLiked.value = next
  likeCount.value += next ? 1 : -1
  try {
    await setLike(props.post.id, next)
    emit('liked-change', props.post.id, next)
  } catch {
    isLiked.value = !next
    likeCount.value += next ? -1 : 1
    showToast('Action impossible, réessaie.')
  } finally {
    busy.value = false
  }
}

async function share() {
  const text = `${name.value} sur SportPartage : ${props.post.content}`
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title: 'SportPartage', text })
    } else if (navigator.share) {
      await navigator.share({ title: 'SportPartage', text })
    } else {
      await navigator.clipboard.writeText(text)
      showToast('Texte copié')
    }
  } catch {
    /* partage annulé par le membre : rien à faire */
  }
}

async function remove() {
  if (!confirm('Supprimer cette publication ?')) return
  try {
    await deletePost(props.post.id)
    emit('deleted', props.post.id)
    showToast('Publication supprimée')
  } catch {
    showToast('Suppression impossible.')
  }
}

function open() {
  if (!props.detail) router.push(`/post/${props.post.id}`)
}
</script>

<template>
  <article class="post">
    <Avatar :name="name" :url="post.author?.avatar_url" :official="official" />
    <div class="post-body">
      <div class="post-head">
        <span class="post-name">{{ name }}</span>
        <i v-if="official" class="bi bi-patch-check-fill" style="color: var(--lime)" aria-label="Compte officiel"></i>
        <span v-else class="post-meta">@{{ post.author?.username }}</span>
        <span class="post-meta">· {{ timeAgo(post.created_at) }}</span>
        <SportBadge :sport="post.sport_type" style="margin-left: auto" />
      </div>
      <p class="post-text" @click="open">{{ post.content }}</p>
      <img v-if="post.image_url" class="post-image" :src="post.image_url" alt="" loading="lazy" />
      <router-link v-if="post.venue" :to="`/lieu/${post.venue.id}`" class="venue-pill">
        <i class="bi bi-geo-alt-fill"></i><span>{{ post.venue.name }} · {{ post.venue.city }}</span>
      </router-link>
      <div class="post-actions">
        <button class="action" :class="{ liked: isLiked }" :aria-label="isLiked ? 'Retirer mon j’aime' : 'J’aime'" @click="toggleLike">
          <i class="bi" :class="isLiked ? 'bi-heart-fill' : 'bi-heart'"></i>{{ likeCount }}
        </button>
        <button class="action" aria-label="Commentaires" @click="open">
          <i class="bi bi-chat"></i>{{ post.comment_count }}
        </button>
        <button class="action" aria-label="Partager" @click="share"><i class="bi bi-box-arrow-up"></i></button>
        <button v-if="mine" class="action" aria-label="Supprimer" @click="remove"><i class="bi bi-trash3"></i></button>
      </div>
    </div>
  </article>
</template>
