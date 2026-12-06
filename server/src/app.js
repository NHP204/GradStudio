// Tạo app Express (không listen ở đây — index.js listen, test dùng app trực tiếp).
// Mặc định không CORS: front end gọi /api qua proxy của Vite / máy chủ tĩnh cùng origin.
// Có corsOrigin (CORS_ORIGIN) thì chỉ đúng origin đó được phép (S3); không dùng gói cors.
import express from 'express';
import api from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

// Giới hạn body JSON; body lớn hơn → 400 VALIDATION (middleware/error.js).
const JSON_LIMIT = '100kb';

const CORS_METHODS = 'GET, POST, PUT, PATCH, OPTIONS';
const CORS_HEADERS = 'Content-Type, Authorization';
const CORS_MAX_AGE_SECONDS = '600';

/**
 * CORS cho đúng một origin. Origin khác (hoặc không có Origin): không thêm header CORS nào, không phản chiếu origin.
 * Token đi trong header Authorization nên không cần Access-Control-Allow-Credentials.
 * @param {string} allowedOrigin
 */
function corsFor(allowedOrigin) {
  return (req, res, next) => {
    // Câu trả lời đổi theo Origin: bộ nhớ đệm phải phân biệt theo Origin.
    res.vary('Origin');
    if (req.get('Origin') !== allowedOrigin) {
      next();
      return;
    }
    res.set('Access-Control-Allow-Origin', allowedOrigin);
    if (req.method === 'OPTIONS') {
      // Preflight của trình duyệt: trả lời ngay, không đi tới route.
      res.set('Access-Control-Allow-Methods', CORS_METHODS);
      res.set('Access-Control-Allow-Headers', CORS_HEADERS);
      res.set('Access-Control-Max-Age', CORS_MAX_AGE_SECONDS);
      res.status(204).end();
      return;
    }
    next();
  };
}

/**
 * @param {{logger?: (line: string) => void, corsOrigin?: string | null}} [options]
 *   logger: nếu có, ghi một dòng cho mỗi request (method, path, status) khi trả lời xong.
 *   corsOrigin: origin duy nhất được phép gọi từ trình duyệt (config.corsOrigin, từ CORS_ORIGIN); không có → không CORS.
 */
export function createApp({ logger, corsOrigin = null } = {}) {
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

  if (corsOrigin) app.use(corsFor(corsOrigin));

  app.use(express.json({ limit: JSON_LIMIT }));
  app.use('/api', api);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

export default createApp;
