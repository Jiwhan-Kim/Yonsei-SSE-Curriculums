import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/Yonsei-SSE-Curriculums/',
  build: {
    rollupOptions: { input: ['index.html', 'roadmap/index.html', 'system/index.html'] },
  },
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/yonsei-sse-handoff/**', '**/CODEX_HANDOFF.md', '**/*.{xlsx,zip}'] },
  },
})
