import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// /api được chuyển tiếp tới mock (PA#3) hoặc Express (PA#4) trên cổng 3001,
// ở cả `npm run dev` (server) và `npx vite preview` (preview).
const apiProxy = {
  '/api': 'http://localhost:3001',
}

export default defineConfig({
  plugins: [react()],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
})
