import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true
  },
  optimizeDeps: {
    // Mermaid lazily `import()`s a separate chunk per diagram type (flowchart, classDiagram,
    // sequenceDiagram, ...) at render time. Without eagerly pre-bundling it here, Vite only
    // discovers/optimizes each chunk the first time that diagram type is rendered, which can
    // fail with "Failed to fetch dynamically imported module" while the dep server catches up.
    include: ['mermaid']
  }
})
