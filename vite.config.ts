import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: ['index.html', 'getting-started.html', 'warmup.html'],
    },
  },
})
