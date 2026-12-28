import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: ['index.html', 'all-videos.html', 'warmup.html'],
    },
  },
})
