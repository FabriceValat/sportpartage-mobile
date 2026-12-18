import { ref } from 'vue'
import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'

export interface Position {
  lat: number
  lon: number
}

/** Position mémorisée pour la session : évite de redemander la permission à chaque écran. */
const position = ref<Position | null>(null)
const locating = ref(false)
const error = ref('')

export function useGeolocation() {
  async function locate(): Promise<Position | null> {
    locating.value = true
    error.value = ''
    try {
      if (Capacitor.isNativePlatform()) {
        const perm = await Geolocation.requestPermissions()
        if (perm.location === 'denied') throw new Error('Autorise la localisation pour trouver les lieux près de toi.')
        const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 10000 })
        position.value = { lat: p.coords.latitude, lon: p.coords.longitude }
      } else {
        position.value = await new Promise<Position>((resolve, reject) => {
          if (!navigator.geolocation) return reject(new Error('Localisation indisponible sur cet appareil.'))
          navigator.geolocation.getCurrentPosition(
            p => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
            () => reject(new Error('Impossible de te localiser. Vérifie les autorisations.')),
            { timeout: 10000 },
          )
        })
      }
      return position.value
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Localisation impossible.'
      return null
    } finally {
      locating.value = false
    }
  }

  return { position, locating, error, locate }
}
