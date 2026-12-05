# Brief — PA#4

## Quy tắc

Áp dụng cho mọi prompt (cũng ghi trong CLAUDE.md):

- Làm đúng hợp đồng `docs/api/`, các luật R1–R9 và chặn S1–S5 của rubric PA#4 (`docs/pa4/rubric.pdf`).
- Thứ tự: test trước — chạy thấy đỏ — tôi commit; rồi mới viết code. Không bao giờ sửa test, hợp đồng
  hay seed để cho qua: dừng và báo.
- CSDL PostgreSQL qua `pg`, chỉ `DATABASE_URL`. Thư viện: express, pg, zod, jsonwebtoken, bcryptjs, multer,
  nodemailer; test: node:test, supertest. Không thêm gói có install script; gói mới phải hỏi trước.
- Mọi biến môi trường khai trong `server/.env.example` với giá trị giữ chỗ; đọc qua `server/src/config.js`.
- Xong khi: `npm ci --ignore-scripts` chạy được; `npm test` xanh trên CSDL trống; `npm run seed` hai lần cho
  cùng trạng thái; `node tools/contract-check.mjs` đạt trên seed mới; các check trong `BACKEND.md` đạt.

## Prompt 1 — …