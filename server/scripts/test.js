// npm test: chọn MỘT file env rồi chạy node --test với nó. Test xoá và tạo lại CSDL trong DATABASE_URL.
//   có server/.env.test → chỉ dùng file đó (máy nhóm: CSDL gradstudio_test, không đụng CSDL app);
//   không có → server/.env (máy chấm và CI: chỉ có file này).
// Không đọc hay in nội dung file env; node tự nạp qua --env-file.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const SERVER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const envFile = ['.env.test', '.env'].find((name) => existsSync(path.join(SERVER, name)));

if (!envFile) {
  console.error('npm test: không thấy server/.env.test lẫn server/.env. Chép server/.env.example thành một trong hai.');
  process.exit(1);
}

console.log(`npm test: dùng ${envFile}`);

const result = spawnSync(
  process.execPath,
  [`--env-file=${envFile}`, '--test', '--test-concurrency=1', 'test/*.test.js'],
  { cwd: SERVER, stdio: 'inherit' },
);

if (result.error) console.error(`npm test: không chạy được node --test (${result.error.message})`);
process.exit(result.status ?? 1);
