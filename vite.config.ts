import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        // Main process entry
        entry: 'electron/main.ts',
        vite: {
          build: {
            rollupOptions: {
              output: { entryFileNames: 'main.mjs' },
            },
          },
        },
      },
      {
        // Preload script — must keep the .mjs extension so Electron loads
        // it as an ES module (with sandbox disabled in the main process).
        entry: 'electron/preload.ts',
        onstart(args) {
          args.reload()
        },
        vite: {
          build: {
            rollupOptions: {
              output: { entryFileNames: 'preload.mjs' },
            },
          },
        },
      },
    ]),
    renderer(),
  ],
  build: {
    outDir: 'dist',
  },
})
