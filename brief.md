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

## Prompt 1 — Hợp đồng: tài khoản demo customer2, staff3
````text
Đọc CLAUDE.md, docs/api/ (tất cả), docs/pa3/po-decisions.md, docs/pa4/po-decisions.md, docs/pa4/rubric.pdf.
Chỉ sửa các file nêu dưới đây. KHÔNG sửa mock/, client/, server/. Không ghi giá trị bí mật nào, chỉ tên biến.
Mỗi file sửa: thêm dòng vào "## Changes" — ngày, thay đổi gì, vì sao (trích mã quyết định, vd. "PO PA#4 C2").
Nếu hai quyết định mâu thuẫn hoặc thiếu thông tin: DỪNG và liệt kê cho tôi, không tự chọn.
Cuối cùng in git diff --stat và danh sách điểm bạn tự quyết. Không commit.
Sửa docs/api/*.md và FRONTEND.md mục 3.
1. FRONTEND.md mục 3: Name in examples "bao" → "customer2" (vẫn Hồ Gia Bảo, bao@gradstudio.test, bao-demo);
   thêm "staff3 | staff | ha@gradstudio.test | ha-demo" (thợ chụp Hà, không được giao GS-1024).
   Giữ đúng tiêu đề "## 3. Demo accounts" và 4 cột.
2. Mọi ví dụ {{token:bao}} → {{token:customer2}}.
````