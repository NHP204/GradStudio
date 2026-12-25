# GradStudio — quy tắc dự án (PA#3)

## Lệnh (chạy từ gốc repo)
- Cài: `npm ci --ignore-scripts` ở gốc, client/ và server/.
- Gate: `npm run format:check`; `npm run lint` (client + server); `npm test`. CI chạy đúng ba lệnh này trên mỗi push.
- npm test dùng server/.env.test nếu có, không thì server/.env (đường của máy chấm). Máy tôi phải luôn có server/.env.test:
  bản đủ biến của .env, DATABASE_URL trỏ gradstudio_test.
- Kiểm hợp đồng: `node tools/check-each.mjs`.

## Stack
- client/: React + Vite, React Router (BrowserRouter). CSS thuần, một thư mục client/src/styles/.
- mock/server.mjs: chỉ module có sẵn của Node (node:http, node:fs, node:url). Không npm install.
- docs/api/: hợp đồng API — nguồn sự thật duy nhất.
- Không thư viện nào khác nếu chưa hỏi (không axios, không UI kit, không Next.js).

## API
- Chỉ gọi endpoint có trong docs/api/README.md. Thiếu endpoint thì DỪNG và báo, không tự đặt.
- Chỉ đường dẫn tương đối /api/... ; không http://localhost.
- Mọi request sau đăng nhập gửi Authorization: Bearer <token> qua helper api.js.
- Lỗi đọc theo dạng lỗi chung trong docs/api/README.md.

## Dữ liệu và trạng thái
- Không viết dữ liệu cứng trong component (gói, giá, hội thoại, booking, nhân viên, ảnh).
- Mọi màn tải dữ liệu có 3 trạng thái: đang tải, lỗi + nút Thử lại (không reload trang), rỗng.
- User + token trong một AuthContext, đọc qua hook useAuth().
- Tên trạng thái đúng như docs/api/README.md mục Status values.

## Giao diện
- Mobile first, breakpoint 768px và 1280px; thang khoảng cách --s-1 … --s-8; chữ >= 16px; contrast >= 4.5:1.
- Mỗi màn: header, nav, main, footer, đúng một h1, không nhảy cấp heading.
- Hành động là <button>, chuyển màn là <Link>/<a href>. Mọi input có <label>; lỗi từng trường nằm cạnh trường, gắn aria-describedby.
- Nút và link đứng riêng min-height 44px.

## Never
- Không sửa docs/api/ hay mock/ khi không được yêu cầu rõ.
- Không demo control (Màn 1/2/3, Đặt lại demo, Mô phỏng…). Đổi vai trò = đăng xuất / đăng nhập.
- Không ảnh người thật; dùng minh hoạ hoặc chữ cái đầu.
- Không link tới # hay tới chỗ không tồn tại.
- Không width cố định cho khối bố cục, không overflow-x: hidden, không !important.
- Không ô nhập giá trong form booking (giá do máy chủ tính).
- Không đọc trọn docs/PA4/rubric.pdf; tìm (grep) hoặc chỉ đọc đúng phần cần.
- Không export hằng/hàm/hook khác component từ file .jsx có component (ESLint react-refresh/only-export-components);
  đặt vào file .js riêng như client/src/format.js, client/src/auth/context.js.
- Không chạy trình định dạng trên AI-LOG.md, brief.md; không sửa mục AI-LOG cũ (kể cả chỗ trống) — đính chính là mục mới
  có ngày ở cuối file.
- Không git commit, push, tag (tôi làm); không gửi email qua SMTP nào ngoài localhost:1025 (Mailpit); không gọi VNPay
  ngoài sandbox (sandbox.vnpayment.vn), chỉ thẻ test.

## Server (PA#4)
- server/: Express; PostgreSQL qua gói pg, chỉ tìm CSDL qua DATABASE_URL; zod để kiểm dữ liệu vào;
  jsonwebtoken (HS256, exp ≤ 24h, verify với algorithms ['HS256']); bcryptjs; multer (memoryStorage) + kiểm byte đầu;
  nodemailer (SMTP_*); test bằng node:test + supertest. Chạy bằng node --env-file=.env (không dotenv).
- Cấu trúc: server/src/config.js (module DUY NHẤT đọc process.env), app.js (tạo app, không listen), index.js (listen),
  db/ (pool, truy vấn), routes/ (mỗi tài nguyên một file), middleware/ (auth, role, validate, error), services/ (luật nghiệp vụ).
  Schema: server/db/schema.sql. Seed: server/scripts/seed.js. Nhắc lịch: server/scripts/reminders.js.
- Hôm nay đọc từ APP_NOW (config), không gọi new Date() trực tiếp trong nghiệp vụ.
- Hợp đồng docs/api/ là nguồn sự thật. Server cần khác hợp đồng → DỪNG, báo tôi; tôi sửa hợp đồng trước.
- Quy trình: test trước (đỏ, tôi commit) → code → test xanh. Không bao giờ sửa test, hợp đồng hay seed để cho qua — dừng và báo.

## Never (server)
- Never commit .env, marking.env hay giá trị bí mật; không fallback kiểu process.env.JWT_SECRET || 'secret';
  thiếu hoặc trống JWT_SECRET, VNP_TMN_CODE, VNP_HASH_SECRET (và VNP_URL, VNP_RETURN_URL) → server dừng khi khởi động,
  báo tên biến; không để tới lúc thanh toán mới báo 500.
- Never cors() không tuỳ chọn; mặc định KHÔNG dùng CORS (Vite proxy).
- Never ghép chuỗi hay template string vào SQL; luôn $1, $2…; tên cột sort/filter kiểm theo danh sách cho phép.
- Never sửa, xoá, .skip, .only hay todo một test.
- Never đổi lệnh hay cấu hình của một gate mà chưa chạy lại nó trên một bản clone thường theo HARNESS.md mục 3
  (sự cố c2854d2 và CRLF).
- Never chạy test hay npm run seed (DROP SCHEMA public) trên CSDL của .env: test chỉ chạy bằng npm test, và
  không chạy npm test khi chỉ có .env của CSDL app (thiếu .env.test); không --env-file=.env, không đặt sẵn DATABASE_URL trong shell (biến có sẵn thắng file env); seed CSDL app là việc của tôi.
- Never thêm gói có install script (bcrypt, sharp, prisma, better-sqlite3, argon2…).
- Never trả stack trace; một error handler, một dạng lỗi của docs/api/README.md.
- Never lấy vai trò hay id người dùng từ body/query; chỉ từ token.
- Never tin status=success hay số tiền trên URL; chỉ tin chữ ký VNPay đã kiểm.
- Never lưu file upload bằng tên client gửi; luôn tên do server tạo, trong UPLOAD_DIR, ngoài server/src/.