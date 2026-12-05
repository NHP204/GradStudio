// Tạo app Express (không listen ở đây — index.js listen, test dùng app trực tiếp).
// Không dùng CORS: front end gọi /api qua proxy của Vite / máy chủ tĩnh cùng origin.
import express from 'express';
import api from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

// Giới hạn body JSON; body lớn hơn → 400 VALIDATION (middleware/error.js).
const JSON_LIMIT = '100kb';

/**
 * @param {{logger?: (line: string) => void}} [options]
 *   logger: nếu có, ghi một dòng cho mỗi request (method, path, status) khi trả lời xong.
 */
export function createApp({ logger } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // Đường dẫn phân biệt hoa thường, "/a" khác "/a/": đúng từng path trong bảng endpoint.
  app.set('case sensitive routing', true);
  app.set('strict routing', true);

  if (logger) {
    app.use((req, res, next) => {
      res.on('finish', () => {
        logger(`${req.method} ${req.originalUrl.split('?')[0]} ${res.statusCode}`);
      });
      next();
    });
  }

  app.use(express.json({ limit: JSON_LIMIT }));
  app.use('/api', api);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

export default createApp;
