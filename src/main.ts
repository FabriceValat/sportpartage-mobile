import { createApp } from 'vue'
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { SplashScreen } from '@capacitor/splash-screen'
import './style.css'
import App from './App.vue'
import { router } from './router'
import { initAuth } from './store/auth'

createApp(App).use(router).mount('#app')
initAuth()

if (Capacitor.isNativePlatform()) {
  StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined)
  SplashScreen.hide().catch(() => undefined)
}
