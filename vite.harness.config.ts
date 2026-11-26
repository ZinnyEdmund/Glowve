import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      {
        find: '../context/OrderContext',
        replacement: path.resolve(__dirname, 'dev/OrderContextStub.tsx'),
      },
    ],
  },
})
