import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Les variables VITE_SUPABASE_* sont lues dans le fichier .env placé à côté de package.json.
export default defineConfig({
  plugins: [vue()],
  server: { host: true, port: 5174 },
})
