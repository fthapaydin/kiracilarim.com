import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from "path"

// Server-side bundle of the public pages, used once during the build.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  ssr: { noExternal: true },
  build: { ssr: 'src/prerender.tsx', outDir: 'node_modules/.prerender', emptyOutDir: true, copyPublicDir: false },
})
