import { reactive } from 'vue'
import type { PostVenue } from '../types'

interface UiState {
  composeOpen: boolean
  composeVenue: PostVenue | null
  composeSport: string
  authOpen: boolean
  toast: string
  /** Incrémenté après une publication pour que le fil se recharge. */
  postsVersion: number
}

export const ui = reactive<UiState>({
  composeOpen: false,
  composeVenue: null,
  composeSport: '',
  authOpen: false,
  toast: '',
  postsVersion: 0,
})

let toastTimer: ReturnType<typeof setTimeout> | undefined

export function showToast(message: string) {
  ui.toast = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (ui.toast = ''), 2400)
}

export function openCompose(venue: PostVenue | null = null, sport = '') {
  ui.composeVenue = venue
  ui.composeSport = sport
  ui.composeOpen = true
}

export function openAuth() {
  ui.authOpen = true
}
