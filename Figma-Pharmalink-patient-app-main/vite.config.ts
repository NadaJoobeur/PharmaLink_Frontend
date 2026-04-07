import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
    // Prevent multiple copies of React across all packages (react-router, etc.)
    dedupe: ['react', 'react-dom', 'react-router'],
  },

  optimizeDeps: {
    // Force Vite to pre-bundle react, react-dom, and react-router together
    // in the same ESM chunk so they all share one React instance at runtime.
    // This prevents the "Invalid hook call" error in the Figma Make preview.
    include: ['react', 'react-dom', 'react-router'],
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})