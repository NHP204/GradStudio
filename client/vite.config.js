import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// /api được chuyển tiếp tới server Express (PORT=3001 trong server/.env.example) ở cả `npm run dev`
// và `npx vite preview` — cùng origin nên không cần CORS (CORS_ORIGIN để trống).
const apiProxy = {
  '/api': 'http://localhost:3001',
}

export default defineConfig({
  plugins: [react()],
  server: { proxy: apiProxy },
  // VNP_RETURN_URL = http://localhost:4173/thanh-toan/ket-qua: preview phải đúng cổng 4173, cổng bận thì dừng
  // thay vì tự nhảy sang cổng khác (kết quả VNPay sẽ về nhầm chỗ).
  preview: { port: 4173, strictPort: true, proxy: apiProxy },
})
