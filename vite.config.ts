import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  server: {
    host: true
  },
  plugins: [
    {
      name: 'reload-translation-dictionaries',
      handleHotUpdate({ file, server }) {
        const dictionaryDir = path.resolve(__dirname, 'src', 'i18n')
        if (path.dirname(path.resolve(file)) === dictionaryDir && ['pt.ts', 'en.ts'].includes(path.basename(file))) {
          server.ws.send({ type: 'full-reload' })
          return []
        }
      },
    },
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
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
