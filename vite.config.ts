import { protoIslands } from '@proto-labs-inc/islands/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// assetsInlineLimit 0: the omni-boilerplate UI masks SVG icons with CSS url(), which breaks when SVGs are inlined as data URIs.
export default defineConfig({ plugins: [protoIslands(), react()], build: { assetsInlineLimit: 0, rollupOptions: { input: { main: 'index.html', firstTime: 'first-time.html', migration1: 'migration-1.html', migration2: 'migration-2.html' } } } })
