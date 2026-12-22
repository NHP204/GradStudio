#!/usr/bin/env node
// check-each — chạy contract-check từng file một, mỗi file trên seed mới và server vừa khởi động,
// như cách chấm của docs/api/README.md mục 5 (rubric PA#4: "Before each contract file … we stop the
// server, seed again and start it").
//
//   node tools/check-each.mjs [--only <file>.md]      (chạy từ gốc repo)
//
// Với mỗi file (README.md trước, rồi docs/api/*.md theo chữ cái):
//   1. npm run seed trong server/ (phải thoát mã 0);
//   2. node --env-file=.env src/index.js (cwd server/), giữ PID; chờ GET /api/health 200 (≤ 15 s);
//   3. node tools/contract-check.mjs --only <file> --base http://localhost:<PORT>;
//   4. dừng đúng PID đó (Windows: taskkill /PID <pid> /T /F; máy khác: SIGTERM rồi SIGKILL), chờ cổng trống.
// Cổng lấy từ dòng PORT= của server/.env; không dòng nào khác của file đó được đọc ra hay in ra.
// Cổng đã bận trước khi bắt đầu → dừng, không đụng tới tiến trình đang giữ cổng.
// Ctrl+C → dừng server đang chạy rồi thoát.
// Mã thoát: 0 mọi file 0 FAIL; 1 có FAIL; 2 lỗi môi trường (thiếu file, seed lỗi, server không lên, cổng bận…).
//
// Chỉ dùng module có sẵn của Node; không cần npm install.

import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const SERVER = path.join(ROOT, 'server');
const DOCS = path.join(ROOT, 'docs', 'api');
const CHECK = path.join(ROOT, 'tools', 'contract-check.mjs');
const ENV_FILE = path.join(SERVER, '.env');
const IS_WIN = process.platform === 'win32';
const HEALTH_TIMEOUT_MS = 15000;
const PORT_FREE_TIMEOUT_MS = 15000;

class EnvError extends Error {}

let current = null; // { child, pid } của server đang chạy
let stopping = false;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tail = (text, n = 15) =>
  text
    .trimEnd()
    .split(/\r?\n/)
    .slice(-n)
    .map((l) => `    | ${l}`)
    .join('\n');

// ------------------------------------------------------------------ tham số

function parseArgs() {
  const argv = process.argv.slice(2);
  let only = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--only') {
      only = argv[++i];
      if (!only) throw new EnvError('--only cần tên file, ví dụ --only 07-payments.md');
    } else if (argv[i] === '-h' || argv[i] === '--help') {
      console.log('node tools/check-each.mjs [--only <file>.md]');
      process.exit(0);
    } else {
      throw new EnvError(`không hiểu tham số "${argv[i]}" (chỉ có --only <file>.md)`);
    }
  }
  return { only: only && path.basename(only) };
}

// ------------------------------------------------------------------ môi trường

function readPort() {
  if (!fs.existsSync(ENV_FILE)) throw new EnvError('không thấy server/.env (chép từ server/.env.example rồi điền)');
  // chỉ lấy đúng dòng PORT=; không in gì khác của file
  const line = fs
    .readFileSync(ENV_FILE, 'utf8')
    .split(/\r?\n/)
    .find((l) => /^\s*PORT\s*=/.test(l));
  const m = line && line.match(/^\s*PORT\s*=\s*["']?(\d{1,5})["']?\s*$/);
  if (!m) throw new EnvError('server/.env không có dòng PORT=<số>');
  const port = Number(m[1]);
  if (port < 1 || port > 65535) throw new EnvError('PORT trong server/.env không hợp lệ');
  return port;
}

function listFiles(only) {
  if (!fs.existsSync(DOCS)) throw new EnvError('không thấy docs/api/ — chạy script từ gốc repo');
  if (!fs.existsSync(CHECK)) throw new EnvError('không thấy tools/contract-check.mjs');
  if (!fs.existsSync(path.join(SERVER, 'package.json'))) throw new EnvError('không thấy server/package.json');
  const all = fs
    .readdirSync(DOCS)
    .filter((f) => f.endsWith('.md'))
    .sort();
  const files = [
    ...all.filter((f) => f.toLowerCase() === 'readme.md'),
    ...all.filter((f) => f.toLowerCase() !== 'readme.md'),
  ];
  if (!only) return files;
  const hit = files.find((f) => f === only) || files.find((f) => f.toLowerCase() === only.toLowerCase());
  if (!hit) throw new EnvError(`docs/api/ không có file "${only}" (có: ${files.join(', ')})`);
  return [hit];
}

/** Có ai đang giữ cổng không: thử nối tới, rồi thử tự mở cổng (đóng ngay). */
async function portBusy(port) {
  const connects = (host) =>
    new Promise((resolve) => {
      const s = net.connect({ port, host });
      s.setTimeout(1000);
      s.once('connect', () => {
        s.destroy();
        resolve(true);
      });
      s.once('timeout', () => {
        s.destroy();
        resolve(false);
      });
      s.once('error', () => resolve(false));
    });
  if ((await connects('127.0.0.1')) || (await connects('::1'))) return true;
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once('error', (e) => resolve(e.code === 'EADDRINUSE' || e.code === 'EACCES'));
    srv.once('listening', () => srv.close(() => resolve(false)));
    srv.listen(port);
  });
}

async function waitPortFree(port) {
  const end = Date.now() + PORT_FREE_TIMEOUT_MS;
  while (Date.now() < end) {
    if (!(await portBusy(port))) return;
    await sleep(250);
  }
  throw new EnvError(`cổng ${port} vẫn bận ${PORT_FREE_TIMEOUT_MS / 1000} giây sau khi dừng server`);
}

// ------------------------------------------------------------------ tiến trình

/** Chạy một lệnh tới khi xong; trả { code, out } (stdout + stderr gộp). */
function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { ...opts, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    const take = (d) => {
      out += d;
      if (opts.echo) process.stdout.write(d);
    };
    child.stdout.on('data', take);
    child.stderr.on('data', take);
    child.once('error', reject);
    child.once('close', (code, signal) => resolve({ code: code ?? (signal ? 128 : 1), out }));
  });
}

async function seed() {
  // npm là npm.cmd trên Windows: cần shell để chạy; lệnh cố định, không có dữ liệu người dùng.
  const r = await run('npm', ['run', 'seed'], { cwd: SERVER, shell: IS_WIN });
  if (r.code !== 0) throw new EnvError(`npm run seed thoát mã ${r.code}:\n${tail(r.out)}`);
}

async function startServer(port) {
  const child = spawn(process.execPath, ['--env-file=.env', 'src/index.js'], {
    cwd: SERVER,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  current = { child, pid: child.pid, log: '', exited: false };
  const me = current;
  child.stdout.on('data', (d) => {
    me.log += d;
  });
  child.stderr.on('data', (d) => {
    me.log += d;
  });
  child.once('exit', () => {
    me.exited = true;
  });
  await new Promise((resolve, reject) => {
    child.once('spawn', resolve);
    child.once('error', (e) => reject(new EnvError(`không khởi động được server: ${e.message}`)));
  });

  const end = Date.now() + HEALTH_TIMEOUT_MS;
  while (Date.now() < end) {
    if (me.exited) throw new EnvError(`server (PID ${me.pid}) đã thoát trước khi sẵn sàng:\n${tail(me.log)}`);
    try {
      const res = await fetch(`http://localhost:${port}/api/health`, { signal: AbortSignal.timeout(2000) });
      await res.arrayBuffer();
      if (res.status === 200) return me.pid;
    } catch {
      /* chưa lên */
    }
    await sleep(250);
  }
  throw new EnvError(
    `GET /api/health không trả 200 trong ${HEALTH_TIMEOUT_MS / 1000} giây (PID ${me.pid}):\n${tail(me.log)}`,
  );
}

/** Dừng đúng server do script này mở (theo PID), rồi chờ tiến trình thoát. */
async function stopServer() {
  const me = current;
  if (!me) return;
  if (!me.exited) {
    if (IS_WIN) {
      await run('taskkill', ['/PID', String(me.pid), '/T', '/F']);
    } else {
      try {
        process.kill(me.pid, 'SIGTERM');
      } catch {
        /* đã thoát */
      }
      const end = Date.now() + 6000;
      while (!me.exited && Date.now() < end) await sleep(100);
      if (!me.exited) {
        try {
          process.kill(me.pid, 'SIGKILL');
        } catch {
          /* đã thoát */
        }
      }
    }
    const end = Date.now() + 10000;
    while (!me.exited && Date.now() < end) await sleep(100);
  }
  current = null;
  if (!me.exited) throw new EnvError(`không dừng được server PID ${me.pid}`);
}

async function contractCheck(file, port) {
  const r = await run(process.execPath, [CHECK, '--only', file, '--base', `http://localhost:${port}`], {
    cwd: ROOT,
    echo: true,
  });
  if (r.code === 2) throw new EnvError(`contract-check không chạy được cho ${file} (mã 2)`);
  const m = r.out.match(/(\d+)\/(\d+) examples answered as written; (\d+) FAIL line\(s\)/);
  if (!m) throw new EnvError(`không đọc được dòng tổng kết của contract-check cho ${file}`);
  return { passed: Number(m[1]), total: Number(m[2]), failLines: Number(m[3]), code: r.code };
}

// ------------------------------------------------------------------ Ctrl+C

async function onSignal(sig) {
  if (stopping) return;
  stopping = true;
  console.log(`\n${sig}: dừng server đang chạy rồi thoát…`);
  try {
    await stopServer();
  } catch (e) {
    console.log(e.message);
  }
  process.exit(130);
}
process.on('SIGINT', () => onSignal('SIGINT'));
process.on('SIGTERM', () => onSignal('SIGTERM'));
if (IS_WIN) process.on('SIGBREAK', () => onSignal('SIGBREAK'));

// ------------------------------------------------------------------ chính

function printSummary(rows) {
  if (!rows.length) return;
  const w = Math.max(...rows.map((r) => r.file.length), 'Tổng'.length);
  console.log('\n=== Tóm tắt (mỗi file trên seed mới) ===');
  console.log(`${'File'.padEnd(w)}  Kết quả  Ví dụ đạt`);
  for (const r of rows)
    console.log(
      `${r.file.padEnd(w)}  ${(r.failLines ? 'FAIL' : 'PASS').padEnd(7)}  ${r.passed}/${r.total}${r.failLines ? ` (${r.failLines} dòng FAIL)` : ''}`,
    );
  const passed = rows.reduce((s, r) => s + r.passed, 0);
  const total = rows.reduce((s, r) => s + r.total, 0);
  const failFiles = rows.filter((r) => r.failLines).length;
  console.log(
    `${'Tổng'.padEnd(w)}  ${(failFiles ? 'FAIL' : 'PASS').padEnd(7)}  ${passed}/${total}; ${rows.length - failFiles}/${rows.length} file PASS`,
  );
}

async function main() {
  const { only } = parseArgs();
  const files = listFiles(only);
  const port = readPort();

  if (await portBusy(port)) {
    throw new EnvError(
      `cổng ${port} (PORT trong server/.env) đã có tiến trình khác giữ. ` +
        'Script không dừng tiến trình của người khác: hãy tự tắt nó (mock, server khác…) rồi chạy lại.',
    );
  }

  const rows = [];
  try {
    for (const file of files) {
      if (stopping) return 130;
      console.log(`\n=== ${file} — seed, khởi động server, contract-check ===`);
      await seed();
      if (await portBusy(port)) throw new EnvError(`cổng ${port} bận trước khi khởi động server cho ${file}`);
      const pid = await startServer(port);
      console.log(`server PID ${pid} sẵn sàng ở cổng ${port}`);
      const res = await contractCheck(file, port);
      rows.push({ file, ...res });
      await stopServer();
      await waitPortFree(port);
      console.log(`server PID ${pid} đã dừng, cổng ${port} trống`);
    }
  } catch (e) {
    printSummary(rows);
    throw e;
  } finally {
    if (current) await stopServer().catch((e) => console.log(e.message));
  }

  printSummary(rows);
  return rows.some((r) => r.failLines) ? 1 : 0;
}

main().then(
  (code) => {
    if (!stopping) process.exit(code);
  },
  (e) => {
    if (stopping) return;
    console.log(`\ncheck-each dừng (lỗi môi trường): ${e instanceof EnvError ? e.message : e.stack || e}`);
    process.exit(2);
  },
);
