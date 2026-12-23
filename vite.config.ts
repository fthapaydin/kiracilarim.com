import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from "path"
import { sessionReplay } from "@session-replay/browser/build"


// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), sessionReplay({ projectKey: "pk_FZilCU5SFfeCSgvJZpKUWo7H" })],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  }
})