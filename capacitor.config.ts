import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.sportpartage.app',
  appName: 'SportPartage',
  webDir: 'dist',
  backgroundColor: '#0B0F14',
  plugins: {
    SplashScreen: {
      launchShowDuration: 900,
      backgroundColor: '#0B0F14',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0B0F14',
    },
  },
}

export default config
