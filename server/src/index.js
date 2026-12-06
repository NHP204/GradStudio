// Điểm khởi động: npm start → node --env-file=.env src/index.js
import config from './config.js';
import { createApp } from './app.js';
import { closePool } from './db/pool.js';

const app = createApp({ logger: (line) => console.log(line), corsOrigin: config.corsOrigin });

const server = app.listen(config.port, () => {
  console.log(`GradStudio API lắng nghe cổng ${config.port}`);
});

server.on('error', (err) => {
  console.error(`Không mở được cổng ${config.port}: ${err.message}`);
  process.exit(1);
});

function shutdown(signal) {
  console.log(`Nhận ${signal}, đang dừng…`);
  server.close(() => {
    closePool().finally(() => process.exit(0));
  });
  // Kết nối giữ lâu không chặn việc dừng quá 5 giây.
  setTimeout(() => process.exit(0), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
