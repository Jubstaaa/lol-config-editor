import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// @ts-expect-error process is a nodejs global
const host = process.env.TAURI_DEV_HOST

export default defineConfig(async () => ({
    clearScreen: false,

    plugins: [react(), tailwindcss()],

    server: {
        hmr: host
            ? {
                  host,
                  port: 1421,
                  protocol: 'ws',
              }
            : undefined,
        host: host || false,
        port: 1420,
        strictPort: true,
        watch: {
            ignored: ['**/src-tauri/**'],
        },
    },
}))
