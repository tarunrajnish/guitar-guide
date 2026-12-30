import { defineConfig } from 'vite'

export default defineConfig({
  base: '/guitar-guide/',
  build: {
    rollupOptions: {
      input: ['index.html', 'getting-started.html', 'warmup.html', 'scales-chords.html'],
    },
  },
})
