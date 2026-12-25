# GradStudio — server (PA#4)

Server Express trong `server/`, cài đặt hợp đồng `docs/api/` (34 endpoint, `docs/api/README.md` mục 6). Front end: `FRONTEND.md`. Quy tắc làm việc với trợ lý: `CLAUDE.md`; các prompt đã gửi: `brief.md`; nhật ký: `AI-LOG.md` mục `# PA#4`.

## 1. Team

| MSSV | Họ và tên |
|---|---|
| 22120269 | Nguyễn Hoài Phú |

## 2. How to run it

**CSDL:** PostgreSQL 17 (máy nhóm: `psql (PostgreSQL) 17.5`), tìm qua `DATABASE_URL` và chỉ biến đó (`server/src/db/pool.js`). Node 20.6+ (chạy bằng `node --env-file`, không dùng dotenv). Schema: `server/db/schema.sql` (23 bảng); seed: `server/scripts/seed.js` (`DROP SCHEMA public` rồi tạo lại, nên chạy trên CSDL rỗng hay đã seed đều ra cùng trạng thái).

Trên máy sạch, từ gốc repo:

```sh
# 1. CSDL: một cho app, một cho test (test seed lại CSDL nó dùng sau mỗi test)
createdb gradstudio
createdb gradstudio_test

# 2. Server
cd server
npm ci --ignore-scripts
cp .env.example .env             # PowerShell: Copy-Item .env.example .env
# sửa .env: DATABASE_URL, JWT_SECRET (≥ 32 ký tự ngẫu nhiên); thêm các dòng VNP_* của marking.env:
cat ../marking.env >> .env       # PowerShell: Get-Content ..\marking.env | Add-Content .env
npm run seed                     # tạo bảng + dữ liệu ban đầu + 48 ảnh PNG minh hoạ trong UPLOAD_DIR
npm start                        # http://localhost:3001 — GET /api/health → 200 {"status": "ok"}

# 3. Test: npm test xoá và tạo lại CSDL nó dùng. Máy chấm chỉ cần server/.env ở bước 2.
#    Máy làm việc có dữ liệu app: tạo server/.env.test trước, là bản đủ biến của .env, đổi DATABASE_URL sang
#    gradstudio_test và thêm dòng UPLOAD_DIR=uploads-test (ảnh của test không đụng server/uploads/ của app)
npm test                         # in "npm test: dùng .env.test" hoặc "npm test: dùng .env"

# 4. Nhắc lịch: Mailpit chạy sẵn (SMTP localhost:1025, xem thư ở http://localhost:8025)
npm run reminders                # "reminders: đã gửi N thư, gửi lỗi M."

# 5. Front end (cửa sổ khác) — chi tiết ở FRONTEND.md mục 2
cd ../client
npm ci --ignore-scripts
npm run build
npx vite preview                 # http://localhost:4173 (strictPort), /api chuyển tới :3001

# 6. Kiểm hợp đồng từng file trên seed mới (tắt npm start trước: script tự seed, tự khởi động, tự dừng)
cd ..
node tools/check-each.mjs        # hoặc --only 07-payments.md
```

`npm test` (`server/scripts/test.js`) dùng `server/.env.test` nếu có, không thì `server/.env` — đúng cách máy chấm chạy (chỉ có `.env`). Trên máy làm việc phải luôn có `.env.test`; thiếu file này, `npm test` xoá dữ liệu app trong CSDL của `.env`. Đính chính về `.env.test`: xem 5.5.

**Biến môi trường** (`server/.env.example`, 19 biến; `server/src/config.js` là module duy nhất đọc `process.env`). "Bắt buộc" = thiếu hoặc trống thì server in tên biến và dừng (`required()` trong `config.js`).

| Biến | Bắt buộc | Ví dụ (giá trị giữ chỗ) | Ghi chú |
|---|---|---|---|
| `PORT` | không (mặc định 3001) | `3001` | |
| `DATABASE_URL` | **có** | `postgres://<user>:<password>@localhost:5432/gradstudio` | cách duy nhất tìm CSDL |
| `JWT_SECRET` | **có**, ≥ 32 ký tự | `<chuỗi ngẫu nhiên dài>` | ngắn hơn 32 → dừng |
| `JWT_EXPIRES_IN` | không (mặc định `2h`) | `2h` | > 24 giờ → dừng |
| `APP_NOW` | không (thiếu → đồng hồ thật) | `2026-10-23T14:00:00+07:00` | "hôm nay" của nhắc lịch, phải có múi giờ (5.3) |
| `UPLOAD_DIR` | không (mặc định `./uploads`) | `./uploads` | nằm trong `server/src/` → dừng |
| `UPLOAD_MAX_BYTES` | không (mặc định 5242880) | `5242880` | |
| `PAYMENT_TTL_MINUTES` | không (mặc định 15) | `15` | = `vnp_ExpireDate` gửi VNPay |
| `STUDIO_ADDRESS` | không | `"12 Đường Số 1, Quận 5, TP. Hồ Chí Minh (địa chỉ mẫu)"` | in trong email nhắc |
| `CORS_ORIGIN` | không (trống = không CORS) | *(trống)* | sai dạng (`*`, có `/` cuối) → dừng |
| `VNP_TMN_CODE` | **có** | `<từ marking.env>` | |
| `VNP_HASH_SECRET` | **có** | `<từ marking.env>` | |
| `VNP_URL` | **có** | `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html` | |
| `VNP_RETURN_URL` | **có** | `http://localhost:4173/thanh-toan/ket-qua` | route kết quả của client ở cổng `vite preview` |
| `SMTP_HOST` | không (mặc định `localhost`) | `localhost` | |
| `SMTP_PORT` | không (mặc định 1025) | `1025` | 465 → TLS (`scripts/reminders.js`) |
| `SMTP_USER` | không | *(trống)* | trống → không đăng nhập SMTP |
| `SMTP_PASS` | không | *(trống)* | |
| `MAIL_FROM` | không | `"GradStudio <no-reply@gradstudio.test>"` | |

## 3. Demo accounts

Seed tạo các tài khoản này (`server/scripts/seed.js`, mật khẩu băm bằng bcryptjs). Cột đầu là tên dùng trong `{{token:<name>}}` của hợp đồng và các kiểm tra ở mục 5 (cùng bảng với `FRONTEND.md` mục 3).

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| linh | customer | linh@gradstudio.test | linh-demo |
| customer2 | customer | bao@gradstudio.test | bao-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| staff3 | staff | ha@gradstudio.test | ha-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

`customer2` là Hồ Gia Bảo (có GS-1020, GS-1023 và hội thoại riêng); `mai` là thợ makeup bận 08:00–12:00 ngày 24/10/2026; `tuan` là thợ chụp của GS-1024; `staff3` là thợ chụp Hà, không được giao GS-1024.

## 4. Data model

PostgreSQL, `server/db/schema.sql`. Mọi trạng thái có `CHECK` đúng chuỗi của `docs/api/README.md` mục 4; giờ lưu dạng `'HH:MM'` (domain `hhmm`).

| Bảng | Trường chính | Liên kết |
|---|---|---|
| `users` | `id` (`u-…`), `email` (chữ thường, UNIQUE), `password_hash` (bcrypt), `role` | |
| `staff`, `skills` | `skill_id` (`makeup`, `photographer`) | `staff.user_id` → `users` |
| `rooms` | `id`, `name` | |
| `settings` | giờ mở/đóng ngày thường, cuối tuần; `reminder_hours_before` | một dòng |
| `busy_blocks` | `date`, `start_time`, `end_time`, `label` | đúng một trong `staff_id` → `staff`, `room_id` → `rooms` |
| `services`, `packages`, `extras`, `samples`, `reviews` | catalogue; `packages.price`, `duration_minutes`, `edited_photos` | `packages.service_id` → `services` |
| `conversations` | `status`, `message_seq`, `updated_at` | `customer_id` → `users` |
| `messages` | `seq`, `type` (`text`/`request`/`proposal`), `text`, `sent_at` | → `conversations`, `users`; `request_id` → `booking_requests`, `proposal_id` → `proposals` |
| `booking_requests` | gói, ngày, giờ mong muốn, extras | → `conversations`, `packages` |
| `proposals` | `status`, ngày, giờ makeup/chụp | → `conversations`, `packages`, `staff` (makeup, chụp), `rooms` |
| `bookings` | `code` (`GS-…`), `status`, ngày giờ, `price`/`deposit`/`remainder` (`CHECK price = deposit + remainder`), trạng thái từng khoản, `final_link`, `selection_locked` | `conversation_id` UNIQUE → `conversations` (một hội thoại một booking, A2); `proposal_id` UNIQUE → `proposals`; người makeup/chụp/chỉnh ảnh → `staff`; `room_id` → `rooms` |
| `booking_extras` | | → `bookings`, `extras` |
| `payments` | `id` (`PAY-n`), `kind`, `amount`, `status`, `txn_ref` UNIQUE, `expires_at`, kết quả VNPay | → `bookings` |
| `jobs` | `kind` (Makeup / Chụp ảnh / Chỉnh ảnh), `status`, `note` | → `bookings`, `staff`; UNIQUE (`booking_code`, `kind`) |
| `photos` | `id`, `file_name` (UUID do server tạo, UNIQUE), `mime`, `size_bytes` | → `bookings`, `staff` (người tải) |
| `photo_selections` | `position` | khoá ngoại (`booking_code`, `photo_id`) → `photos`: chỉ ảnh của chính booking (R5) |
| `reminders` | `id` (`r-GS-…`), `send_at`, `email_status`, `sent_at`, `last_error` (không trả ra API) | → `bookings` (ON DELETE CASCADE) |
| `counters` | bộ đếm `p-n`, `GS-n`, `PAY-n`, `br-n`, `c-n` | |

Truy cập dữ liệu: `server/src/db/*.js` (một file một tài nguyên); luật nghiệp vụ: `server/src/services/*.js`; route: `server/src/routes/*.js`.

## 5. Rules and checks

### 5.1 Bảng luật và lỗ hổng

Test nằm trong `server/test/`, mỗi test gửi HTTP thật tới app qua supertest (`test/helpers.js`). Tên test chép đúng chuỗi trong file.

| Mã | Luật / lỗ hổng | Server làm ở đâu | Test chứng minh |
|---|---|---|---|
| R1 | Kiểm trùng theo người và phòng; chỉ booking `Đã đặt lịch` làm bận | `services/schedule.js` `checkSlot`, `suggest`; `db/schedule.js` `listBusy` (chỉ `Đã đặt lịch` + `busy_blocks`) | `r1-clash.test.js`: "R1 make-up with Mai at 09:00 clashes", "R1 make-up 13:00 and shoot 14:00 are free", "R1 only booked bookings block", "R1 half-open slots", "R1 opening hours", "R1 schedule of the day" |
| R2 | Booking chỉ sau khi khách đồng ý | `services/bookings.js` `createBooking`, `differencesFromProposal`; `services/proposals.js` `answer`; `bookings.conversation_id` UNIQUE | `r2-agree.test.js`: "R2 booking is refused before agreement", "R2 booking after agreement", "R2 people and room must match the proposal", "R2 newer proposal replaces older", "R2 new proposal after agreement without booking", "R2 one booking per conversation" |
| R3 | Server tính tiền | `services/bookings.js` `splitPrice`, `parseCreateBody` (trường giá → 400); `services/payments.js` `parseCreate`, `createPayment` (số tiền lấy từ booking) | `r3-r7-bookings.test.js`: "R3 money comes from the package", "R3 lists and details" |
| R4 | Cọc giữ chỗ, kiểm lại người và phòng | `services/payments.js` `holdIfFree`; `services/hold.js` `holdBooking` (3 việc + nhắc); `db/schedule.js` `lockScheduleDay` | `r4-r8-payments.test.js`: "R4 successful deposit holds the slot", "R4 slot taken in the meantime"; `admin.test.js`: "ADMIN reminder setting applies to new reminders only" |
| R5 | Chỉ khách chủ booking chọn, chỉ ảnh của booking, ≤ số ảnh của gói | `services/photos.js` `saveSelection`; khoá ngoại `photo_selections` → `photos` | `r5-r6-s5-photos.test.js`: "R5 photo choice" |
| R6 | Các bước theo thứ tự; bước nhảy khác → 409 | `services/payments.js` `refuseIfNotPayable`; `services/photos.js` `putFinalLink`, `receivePhotos`; `services/jobs.js` `refuseIfLocked`; không endpoint nào đặt thẳng trạng thái booking | `r5-r6-s5-photos.test.js`: "R6 remaining 70% only after the shoot and the choice", "R6 final link and receive in order" |
| R7 | Đổi giờ kiểm R1 ở giờ mới; hủy nhả người và phòng | `services/bookings.js` `rescheduleBooking`, `cancelBooking`; `services/hold.js` `afterReschedule`, `cancelBookingEffects` | `r3-r7-bookings.test.js`: "R7 reschedule is checked at the new time", "R7 cancel frees people and room" |
| R8 | Cổng thật (VNPay sandbox), chỉ tin kết quả có chữ ký, áp dụng một lần | `services/vnpay.js` `paymentUrl`, `checkSignature`; `services/payments.js` `verifiedParams`, `applyVnpayReturn`; `db/payments.js` `lockPaymentByTxnRef` | `r4-r8-payments.test.js`: "R8 redirect URL is signed", "R8 forged results are refused", "R8 the same result twice is applied once", "R8 a failed payment changes nothing", "R8 a pending payment blocks changes" |
| R9 | Email nhắc một lần; booking hủy không nhận; hiện trong tài khoản | `services/reminders.js` `sendDueReminders`, `reminderEmail`, `scheduleReminder`, `removeReminders`; `db/reminders.js` `claimDueReminder`; `scripts/reminders.js` | `r9-reminders.test.js`: "R9 a due reminder is e-mailed once", "R9 a cancelled booking gets none", "R9 reschedule recomputes", "R9 a send failure is recorded", "R9 reminders belong to their customer" |
| S1 | Truy vấn ghép chuỗi | `db/pool.js` `query` (SQL cố định + mảng tham số `$1…`); mọi file `server/src/db/`; `services/schedule.js` `parseDateQuery`; hợp đồng không có tham số sort/filter/search nào | `auth.test.js`: "S1 sign-in is not injectable"; `security.test.js`: "S1 sweep" |
| S2 | Bí mật trong code | `config.js` `required()` cho `JWT_SECRET`, `DATABASE_URL`, `VNP_*`, không giá trị mặc định; `.gitignore` có `server/.env`, `server/.env.test`, `marking.env` | `auth.test.js`: "S2 the server stops without JWT_SECRET", "S2 the server stops without VNPay secrets" |
| S3 | `cors()` mở mọi origin | `app.js` `corsFor` (chỉ đúng `CORS_ORIGIN`, mặc định không gắn); `config.js` `parseCorsOrigin`; không dùng gói `cors` | `security.test.js`: "S3 no CORS by default", "S3 only the configured origin" |
| S4 | Thiếu kiểm chủ sở hữu | `middleware/auth.js` `requireAuth`, `requireRole`; quyền nằm trong WHERE: `db/bookings.js` `findVisibleBooking`, `listVisibleBookings`, `db/jobs.js` `lockStaffJob`, `db/payments.js` `findCustomerPayment`, `db/reminders.js` `listCustomerReminders` | `conversations.test.js`: "S4 conversations are private"; `r3-r7-bookings.test.js`: "S4 bookings belong to their customer"; `r4-r8-payments.test.js`: "S4 only the booking's customer pays"; `jobs.test.js`: "S4 jobs belong to their staff"; `r5-r6-s5-photos.test.js`: "S4 photo files are private"; `admin.test.js`: "S4 superadmin endpoints"; `security.test.js`: "S4 sweep" |
| S5 | Upload không giới hạn | `routes/photos.js` (multer `memoryStorage`, `limits`); `services/photos.js` `sniffImage`, `storedPath`, `uploadPhoto`; `middleware/error.js` (`LIMIT_FILE_SIZE` → 413) | `r5-r6-s5-photos.test.js`: "S5 upload accepts real images only", "S5 the server names stored files", "S5 files are served as images" |

### 5.2 Request minh hoạ

Viết như ví dụ của hợp đồng. Mỗi kiểm tra chạy riêng trên seed mới (`npm run seed`, rồi `npm start`); kiểm tra nào cần trạng thái seed không có thì mở đầu bằng các request tạo trạng thái đó qua API (ghi "Chuẩn bị"). Mỗi R/S giữ tối đa 2 request tiêu biểu; phần còn lại của luật do test ở 5.1 chứng minh (tên test ghi cuối mỗi kiểm tra). `…` = giá trị không so (thời điểm, mã ngẫu nhiên) hoặc, ở cuối object, "còn trường khác". Bước chỉ cổng VNPay tạo được (kết quả thành công có chữ ký thật) được thể hiện bằng các lần bị từ chối.

#### R1 — trùng theo người và phòng (seed: Mai bận 08:00–12:00 ngày 24/10/2026)

Makeup với Mai lúc 08:00 (chụp 09:00) trùng; câu trả lời nêu Mai, 08:00–12:00 và gợi ý giờ trống:

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "09:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"clash": true,
 "reasons": ["Mai bận 08:00–12:00 (GS-1023) — trùng khung makeup 08:00–09:00.", "Tuấn bận 10:00–12:00 (GS-1023) — trùng khung chụp 09:00–11:00."],
 "suggestions": [{"shootStart": "13:00", "makeup": {…}, "shoot": {…}}, …]}
```

Makeup 13:00–14:00 với Mai, chụp 14:00–16:00 với Tuấn ở Phòng B: trống.

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "14:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"clash": false, "reasons": [], "suggestions": []}
```

Booking `Chờ cọc 30%` không làm bận, khung nửa mở, giờ mở cửa: "R1 only booked bookings block", "R1 half-open slots", "R1 opening hours".

#### R2 — booking chỉ sau khi khách đồng ý

Chuẩn bị: Admin đề xuất 14:00 cho `c-linh` (seed không có đề xuất nào, nên đây là `p-1`).

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "14:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"proposal": {"id": "p-1", "status": "Chờ khách trả lời", …}, "message": {…}, "conversation": {"id": "c-linh", "status": "Đang tư vấn", "updatedAt": "…"}}
```

Khách chưa đồng ý → 409:

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khách chưa đồng ý giờ đề xuất.", "fields": {}}}
```

Chuẩn bị: Linh đồng ý.

```http
POST /api/proposals/p-1/answer
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"answer": "accept"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"proposal": {"id": "p-1", "status": "Đã đồng ý", …}, "message": {…}, "conversation": {"id": "c-linh", "status": "Đã chốt lịch", "updatedAt": "…"}}
```

Tạo lại sau khi đồng ý → 201, gắn `c-linh`, `Chờ cọc 30%`:

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"booking": {"code": "GS-1024", "status": "Chờ cọc 30%", "conversationId": "c-linh", …}}
```

Người và phòng phải trùng đề xuất, đề xuất mới thay đề xuất cũ, một hội thoại một booking: "R2 people and room must match the proposal", "R2 newer proposal replaces older", "R2 one booking per conversation".

#### R3 — server tính tiền

Chuẩn bị (như R2): đề xuất `p-1`, Linh đồng ý.

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "14:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"proposal": {"id": "p-1", …}, "message": {…}, "conversation": {…}}
```

```http
POST /api/proposals/p-1/answer
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"answer": "accept"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"proposal": {"id": "p-1", "status": "Đã đồng ý", …}, "message": {…}, "conversation": {…}}
```

Gửi kèm giá khác → 400, không tạo gì:

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b", "price": 1000, "deposit": 300}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"price": "Giá do hệ thống tính theo gói.", "deposit": "Giá do hệ thống tính theo gói."}}}
```

Không gửi giá → giá của gói, cọc 30% = 540.000, còn lại 1.260.000:

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"booking": {"code": "GS-1024", "price": 1800000, "deposit": 540000, "remainder": 1260000, "paid": 0, …}}
```

Tạo lần thanh toán kèm `amount` → 400 (số tiền gửi VNPay lấy từ booking): "R8 redirect URL is signed" (`r4-r8-payments.test.js`) và ví dụ cùng request trong `docs/api/07-payments.md`; gửi `price` kèm `PATCH` khi đổi giờ → 400: "R3 money comes from the package".

#### R4 — cọc giữ chỗ

Cọc thành công cần kết quả VNPay có chữ ký thật (trang sandbox, mục 8). Ở đây thấy được: lần thanh toán lấy số tiền cọc từ booking, và kết quả giả bị từ chối. "Còn trống → `Đã đặt lịch`, tạo việc, nhắc trước 24 giờ" và "đã bị chiếm → giữ `Chờ cọc 30%` kèm lý do": "R4 successful deposit holds the slot", "R4 slot taken in the meantime" (kết quả ký bằng `VNP_HASH_SECRET`, `test/helpers.js` `signVnp`).

Chuẩn bị: GS-1024 `Chờ cọc 30%` (đề xuất, đồng ý, tạo).

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "14:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"proposal": {"id": "p-1", …}, "message": {…}, "conversation": {…}}
```

```http
POST /api/proposals/p-1/answer
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"answer": "accept"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"proposal": {"id": "p-1", "status": "Đã đồng ý", …}, "message": {…}, "conversation": {…}}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"booking": {"code": "GS-1024", "status": "Chờ cọc 30%", …}}
```

Linh mở lần thanh toán cọc → 201, 540.000:

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"id": "PAY-1", "bookingCode": "GS-1024", "kind": "deposit", "amount": 540000, "status": "Chờ thanh toán", "expiresAt": "…"}, "redirectUrl": "…"}
```

Kết quả "thành công" không có chữ ký đúng → 400, booking không đổi:

```http
POST /api/payments/vnpay-return
Content-Type: application/json

{"params": {"vnp_Amount": "54000000", "vnp_ResponseCode": "00", "vnp_TransactionStatus": "00", "vnp_TxnRef": "x", "vnp_SecureHash": "00"}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"vnp_SecureHash": "Chữ ký VNPay không hợp lệ."}}}
```

#### R5 — chọn ảnh (seed: GS-1023 của `customer2` có 40 ảnh, gói cho chọn 30; GS-1020 có ảnh riêng)

Ảnh của booking khác → 400:

```http
PUT /api/bookings/GS-1023/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": ["p-01", "p-1020-01"]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"photoIds": "Ảnh p-1020-01 không thuộc booking GS-1023."}}}
```

Quá số ảnh của gói (31 > 30) → 400:

```http
PUT /api/bookings/GS-1023/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": ["p-01", "p-02", "p-03", "p-04", "p-05", "p-06", "p-07", "p-08", "p-09", "p-10", "p-11", "p-12", "p-13", "p-14", "p-15", "p-16", "p-17", "p-18", "p-19", "p-20", "p-21", "p-22", "p-23", "p-24", "p-25", "p-26", "p-27", "p-28", "p-29", "p-30", "p-31"]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"photoIds": "Chọn tối đa 30 ảnh (bạn đã chọn 31)."}}}
```

Khách khác chọn → 403, chủ booking lưu được: "R5 photo choice"; danh sách khoá sau khi trả 70%: "R6 final link and receive in order".

#### R6 — các bước theo thứ tự (seed: GS-1023 `Đã đặt lịch`, đã cọc, việc chụp `Hoàn thành`, chưa chọn ảnh; GS-1020 đã trả đủ, chưa có link)

Trả 70% khi chưa lưu ảnh chọn → 409:

```http
POST /api/bookings/GS-1023/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "remainder"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Chưa thanh toán được phần còn lại 70%: bạn chưa lưu danh sách ảnh chọn.", "fields": {}}}
```

Trả lại khoản đã trả → 409:

```http
POST /api/bookings/GS-1020/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "remainder"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khoản phần còn lại 70% của GS-1020 đã được thanh toán.", "fields": {}}}
```

Thêm link khi chưa trả đủ, Nhận ảnh khi chưa có link (409), rồi thêm link và Nhận ảnh đúng thứ tự: "R6 final link and receive in order"; 70% chỉ sau buổi chụp và chọn ảnh: "R6 remaining 70% only after the shoot and the choice".

#### R7 — đổi giờ và hủy (seed: GS-1022 `Chờ cọc 30%`; GS-1023 `Đã đặt lịch`, giữ Mai 08:00–12:00 và Tuấn 10:00–12:00 ngày 24/10)

Đổi GS-1022 sang 09:00 ngày 24/10 (makeup Mai 08:00) → 409 kèm lý do:

```http
PATCH /api/bookings/GS-1022
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "09:00"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Giờ mới bị trùng lịch.", "fields": {}, "reasons": ["Mai bận 08:00–12:00 (GS-1023) — trùng khung makeup 08:00–09:00.", …], "suggestions": […]}}
```

Hủy GS-1023 → `Đã hủy`; sau đó Mai lúc 08:00–09:00 trống (request thứ ba giữ lại vì không có nó thì không thấy được "hủy nhả người và phòng"):

```http
POST /api/bookings/GS-1023/cancel
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {"code": "GS-1023", "status": "Đã hủy", …}}
```

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "09:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"clash": false, "reasons": [], "suggestions": []}
```

Đổi giờ thành công, giờ mở cửa, booking đã bắt đầu chụp: "R7 reschedule is checked at the new time", "R7 cancel frees people and room".

#### R8 — cổng thanh toán thật, kết quả có chữ ký

Chữ ký được kiểm trước mọi trường khác, nên hai request dưới không cần lần thanh toán có sẵn. Kết quả thành công thật chỉ trang VNPay sandbox tạo được (mục 8).

`status=success` không chữ ký → 400:

```http
POST /api/payments/vnpay-return
Content-Type: application/json

{"params": {"vnp_Amount": "54000000", "vnp_ResponseCode": "00", "vnp_TransactionStatus": "00", "vnp_TxnRef": "x", "status": "success"}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"vnp_SecureHash": "Thiếu chữ ký VNPay."}}}
```

Chữ ký sai (số tiền bị sửa) → 400:

```http
POST /api/payments/vnpay-return
Content-Type: application/json

{"params": {"vnp_Amount": "100", "vnp_ResponseCode": "00", "vnp_TransactionStatus": "00", "vnp_TxnRef": "x", "vnp_SecureHash": "abc123"}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"vnp_SecureHash": "Chữ ký VNPay không hợp lệ."}}}
```

Gửi lặp cùng kết quả (áp dụng một lần), thất bại không đổi gì, đang thanh toán thì không hủy / đổi giờ: "R8 the same result twice is applied once", "R8 a failed payment changes nothing", "R8 a pending payment blocks changes", "R8 forged results are refused".

#### R9 — email nhắc lịch

Nhắc chỉ tạo khi booking sang `Đã đặt lịch` (cọc thành công có chữ ký), nên trên seed mới chỉ xem được nhắc đã có của seed; gửi một lần, không gửi cho booking hủy, ghi `Gửi lỗi`: các test R9 ở 5.1. Nhắc hiện trong tài khoản của khách:

```http
GET /api/reminders
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"reminders": [{"id": "r-GS-1020", "bookingCode": "GS-1020", "emailStatus": "Đã gửi", …}, …]}
```

Lệnh gửi (chạy hai lần: lần hai không gửi thêm; Mailpit ở http://localhost:8025 thấy thư tới email của khách, có mã booking, giờ và địa điểm):

```text
cd server
npm run reminders     # reminders: đã gửi N thư, gửi lỗi 0.
npm run reminders     # reminders: đã gửi 0 thư, gửi lỗi 0.
```

#### S1 — truy vấn ghép chuỗi

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh@gradstudio.test", "password": "' OR '1'='1"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Email hoặc mật khẩu không đúng.", "fields": {}}}
```

Tham số query duy nhất của hợp đồng (`date`):

```http
GET /api/schedule?date=%27%20OR%20%271%27%3D%271
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"date": "Chọn ngày dạng YYYY-MM-DD (ngày có thật)."}}}
```

Chuỗi tiêm ở ô email (`' OR '1'='1`, `'; DROP TABLE users; --` → 400), tham số lạ trên mọi danh sách, tham số path, danh sách không trả thừa: "S1 sign-in is not injectable", "S1 sweep".

#### S2 — bí mật trong code

```sh
# Lịch sử mọi nhánh: không có file .env nào, không chuỗi kết nối có mật khẩu thật, không khoá JWT
git log --all --name-only --format= | grep -E '(^|/)\.env$|marking\.env'      # không ra dòng nào
git log --all -p | grep -nE 'JWT_SECRET *= *[^ <]|postgres(ql)?://[^:@ ]+:[^@ ]+@' # chỉ giá trị giữ chỗ của .env.example

# Server không có JWT_SECRET → dừng kèm thông báo (biến có trong môi trường nhưng trống, --env-file không ghi đè)
cd server
JWT_SECRET= node --env-file=.env src/index.js
# [config] Thiếu biến môi trường JWT_SECRET. Sao chép server/.env.example thành server/.env và điền JWT_SECRET.   (mã thoát 1)
```

#### S3 — CORS

Với `CORS_ORIGIN` trống (mặc định), request từ origin lạ vẫn được trả lời nhưng không có `Access-Control-Allow-Origin`, không phản chiếu origin:

```http
GET /api/catalogue
Origin: http://attacker.example
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"services": […], …}
```

```text
curl -s -D - -o /dev/null -H "Origin: http://attacker.example" http://localhost:3001/api/catalogue | grep -i access-control   # không ra dòng nào
curl -s -D - -o /dev/null -X OPTIONS -H "Origin: http://attacker.example" -H "Access-Control-Request-Method: POST" http://localhost:3001/api/auth/login | grep -i access-control   # không ra dòng nào
```

#### S4 — kiểm chủ sở hữu

`customer2` đọc hội thoại của Linh → 403:

```http
GET /api/conversations/c-linh
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem hội thoại này.", "fields": {}}}
```

`staff3` sửa việc của Tuấn → 403:

```http
PATCH /api/jobs/j-1023-shoot
Authorization: Bearer {{token:staff3}}
Content-Type: application/json

{"status": "Đang làm"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Đây không phải việc được giao cho bạn.", "fields": {}}}
```

Mọi request S4 còn lại của rubric (`customer2` đọc, trả cọc, chọn ảnh GS-1024; `staff3` tải ảnh vào GS-1024; `linh` tạo, đổi giờ, hủy booking, thêm link; `thao` tạo Admin, đổi cài đặt; mở file ảnh không token hoặc của người khác), kèm "trạng thái không đổi" và danh sách chỉ có thứ của người gọi: "S4 sweep" (`security.test.js`), cùng các test S4 theo tài nguyên ở 5.1.

#### S5 — upload có giới hạn (Tuấn được giao GS-1023 `Đã đặt lịch`)

Một byte quá giới hạn 5 MB → 413, không lưu:

```sh
curl -i http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:anh-lon.png:5242881B}};type=image/png"
```

```http
HTTP/1.1 413 Payload Too Large
Content-Type: application/json

{"error": {"code": "TOO_LARGE", "message": "File quá lớn.", "fields": {"file": "Ảnh tối đa 5 MB."}}}
```

File HTML tên `photo.jpg` khai `image/jpeg` → 400, không lưu:

```sh
curl -i http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@docs/api/fixtures/photo.jpg;type=image/jpeg"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"file": "Chỉ nhận ảnh JPEG hoặc PNG."}}}
```

Ảnh thật tên `../../index.js` được lưu dưới tên server tạo trong `UPLOAD_DIR`, mở lại với kiểu ảnh và `nosniff`: "S5 the server names stored files", "S5 files are served as images"; cùng request có ví dụ trong `docs/api/10-photos.md`.

### 5.3 Thời gian

| Thời điểm | Nguồn | Dùng ở | Lý do |
|---|---|---|---|
| "Hôm nay" của nghiệp vụ: nhắc lịch đến hạn khi `sendAt` ≤ hôm nay | `APP_NOW` qua `appNow()` (`config.js`) | chỉ `services/reminders.js` `sendDueReminders` (đọc một lần đầu mỗi lần chạy) | ngày trong brief (10/2026) đã qua khi chấm; rubric yêu cầu đọc "hôm nay" từ biến của `.env.example`; PO C4: không chặn lịch quá khứ, nên không luật nào khác so với hôm nay |
| Hạn lần thanh toán 15 phút, `vnp_CreateDate`, `vnp_ExpireDate` | đồng hồ thật, `realNow()` | `services/payments.js` `createPayment`, `paymentView`, `services/bookings.js` `refuseWhilePaying` | PO C2: hạn phải bằng hạn gửi cổng; VNPay so với giờ thật, nên dùng `APP_NOW` thì giao dịch bị cổng coi là hết hạn ngay |
| Thời điểm ghi (`createdAt`, `sentAt`, `answeredAt`, `updatedAt`, `sent_at` của nhắc) | đồng hồ thật, `realNow()` | mọi service ghi dữ liệu | là sự kiện thật; hợp đồng ghi `…` cho các giá trị này (`docs/api/README.md` mục 5) |
| Kết quả đến muộn | `vnp_PayDate` (có chữ ký) so với `expiresAt` | `services/payments.js` `applyVnpayReturn` | không phụ thuộc lúc server nhận (quyết định của nhóm, 9.2) |

Không có `new Date()` trong luật nghiệp vụ ngoài hai hàm của `config.js`. Thiếu `APP_NOW` thì `appNow()` dùng đồng hồ thật.

### 5.4 Đồng thời

| Khoá | Ở đâu | Chặn lỗi gì |
|---|---|---|
| `pg_advisory_xact_lock` theo ngày (`'schedule:' || date`) | `db/schedule.js` `lockScheduleDay`, gọi trong `services/payments.js` `holdIfFree` và `services/bookings.js` `rescheduleBooking` | hai booking cùng giờ cọc (hoặc đổi giờ) song song: mỗi giao dịch thấy booking kia còn `Chờ cọc` và cùng giữ chỗ (R4). Trợ lý tự phát hiện ở Prompt 22 (AI-LOG) |
| `SELECT … FOR UPDATE OF p` theo `txn_ref` | `db/payments.js` `lockPaymentByTxnRef` | cùng kết quả VNPay gửi lặp hoặc song song được áp dụng hai lần (R8) |
| `FOR UPDATE OF b` dòng booking | `db/bookings.js` `lockBooking`; `db/photos.js` `lockGallery` | thanh toán, đổi giờ, hủy, đổi việc, chọn ảnh, link, Nhận ảnh chồng nhau trên cùng booking; số ảnh `p-n` trùng |
| `FOR UPDATE` việc (`WHERE id = $1 AND staff_id = $2`) | `db/jobs.js` `lockStaffJob` | hai lần đổi trạng thái việc chồng nhau; thứ tự khoá booking → việc giống luồng thanh toán để không tắc nghẽn (`services/jobs.js`) |
| `FOR UPDATE` đề xuất, hội thoại, dòng khách | `db/proposals.js` `findProposalForUpdate`; `db/conversations.js` `findConversation`, `findOpenConversation`, `lockCustomer` | hai booking từ một đề xuất; hai đề xuất cùng chờ; một khách mở trùng hai hội thoại; số tin `m-x-n` trùng |
| `FOR UPDATE OF r SKIP LOCKED` | `db/reminders.js` `claimDueReminder` | hai lần `npm run reminders` chồng nhau gửi trùng một nhắc (R9) |
| Ràng buộc UNIQUE | `bookings.conversation_id`, `bookings.proposal_id`, `payments.txn_ref`, `users.email` (`services/admin.js`: lỗi 23505 → 409) | lớp chặn cuối khi hai request vượt qua kiểm tra cùng lúc |

### 5.5 Test viết trước

12 cặp commit: commit test (đỏ) đứng trước commit code làm nó xanh (`git log --oneline pa3-submitted..HEAD`).

| # | Commit test (đỏ) | Commit code | Phạm vi |
|---|---|---|---|
| 1 | `0bc4285` | `5abf8ba` | AUTH, S1 đăng nhập, S2 `JWT_SECRET` |
| 2 | `8fe6359` | `1a48184` | CAT |
| 3 | `2539d69` | `1aec995` | CONV, S4 hội thoại |
| 4 | `ebf3fdb` | `542d693` | R1 (commit code mang tiêu đề "CONV: …" nhưng thêm `services/schedule.js`, `db/schedule.js`, `routes/schedule.js`) |
| 5 | `a048b48` | `1e8e83d` | R2 (commit code mang tiêu đề "CONV: …" nhưng thêm `services/proposals.js`, `services/bookings.js`, `db/bookings.js`) |
| 6 | `7278126` | `5b37833` | R3, R7, S4 booking |
| 7 | `720916a` | `42b78f3` | R4, R8, S4 thanh toán |
| 8 | `4c71e23` | `720a415` | JOB, S4 việc |
| 9 | `b561dad` | `7a6c9d5` | R5, R6, S5, S4 file ảnh |
| 10 | `8556992` | `7b2a5af` | R9 (`0a01db2` ở giữa chỉ thêm `.env.test` vào `.gitignore`) |
| 11 | `949d9ca` | `aafde8a` | ADMIN, S4 superadmin |
| 12 | `e6f7c6f` | `1158f25` | S3, sweep S1/S4 |

Ngoài 12 cặp: test "S2 the server stops without VNPay secrets" vào cùng commit với code (`fab960f`), dù lúc làm đã chạy đỏ trước (AI-LOG Prompt 22b, 22c); `test/health.test.js` vào cùng khung server (`a4d50fd`). Kiểm test không bị sửa: sau mỗi prompt code, `git diff -- server/test docs/api` trống (AI-LOG các mục Prompt 10–32).

**Đính chính về `.env.test`** (AI-LOG Prompt 28, mục Ghi chú): từ Prompt 17 đến 28c, các dòng "trợ lý chạy … trên CSDL test (.env.test)" là sai. `server/.env.test` chỉ được tạo ở 28c, và lệnh `--env-file=.env --env-file=.env.test` vẫn dùng CSDL app vì Node 22 không cho file sau ghi đè biến mà file trước đã đặt; test khi đó chạy trên CSDL app (seed xác định nên không hỏng gì). Từ 28d: chỉ `--env-file=.env.test`, với `.env.test` là bản đủ biến của `.env`, chỉ đổi `DATABASE_URL`; từ `a498bad`, `npm test` tự chọn file này nếu có.

## 6. Uploads

| | |
|---|---|
| Endpoint | `POST /api/bookings/:code/photos` (`multipart/form-data`, trường `file`, tuỳ chọn `alt` ≤ 200 ký tự) — chỉ nhân viên được giao trong booking `Đã đặt lịch` |
| Loại nhận | JPEG (`FF D8 FF`) và PNG (`89 50 4E 47 0D 0A 1A 0A`), xét **byte đầu** (`services/photos.js` `sniffImage`); tên file và `Content-Type` khai báo không được tin. Sai → `400`, `fields.file` |
| Cỡ | tối đa `UPLOAD_MAX_BYTES` = 5 MB (5242880 byte); multer `memoryStorage` dừng đọc ở giới hạn → `413 TOO_LARGE`, `fields.file` (`middleware/error.js`). Một file, tối đa 5 trường mỗi request (`routes/photos.js`) |
| Nơi lưu | thư mục `UPLOAD_DIR` (mặc định `server/uploads/`, ngoài `server/src/` — nằm trong `src` thì server dừng: `config.js` `resolveUploadDir`). Tên file = `crypto.randomUUID()` + `.jpg`/`.png` theo loại thật; `storedPath` kiểm đường dẫn cuối vẫn trong `UPLOAD_DIR`; ghi với cờ `wx` (không ghi đè); ghi CSDL lỗi thì xoá file vừa ghi. File bị từ chối không bao giờ được ghi (kiểm trước khi ghi). Không dùng object store. `server/uploads/` có trong `.gitignore` |
| Ai mở được | `GET /api/bookings/:code/photos/:photoId/file`: khách chủ booking, nhân viên được giao, Admin (quyền trong câu truy vấn, `db/bookings.js` `findVisibleBooking`); không token → 401, người khác → 403, ảnh không thuộc booking → 404. Trả `Content-Type` ảnh đã lưu và `X-Content-Type-Options: nosniff`, không bao giờ HTML/SVG |
| Ảnh của seed | 48 PNG minh hoạ do `scripts/png.js` tạo (không ảnh người thật); seed chỉ xoá các file tên UUID trong `UPLOAD_DIR` (`scripts/seed.js` `clearUploadDir`) |

Front end: `<img src>` không gửi được header `Authorization`, nên client tải file bằng `api.js` thành blob rồi hiện qua object URL (`client/src/components/AuthImage.jsx`).

## 7. Sign-in

- **Server:** `POST /api/auth/login` (`routes/auth.js`, `services/auth.js` `login`) trả JWT HS256 ký bằng `JWT_SECRET`, `sub` = id người dùng, `role` trong payload, `exp` theo `JWT_EXPIRES_IN` (mặc định 2 giờ, `config.js` từ chối > 24 giờ). `verifyToken` gọi `jwt.verify` với `algorithms: ['HS256']` (không `jwt.decode`), nên token `alg: none`, ký bằng khoá khác, hết hạn hay sửa payload đều 401. `requireAuth` (`middleware/auth.js`) còn đọc lại tài khoản trong CSDL mỗi request: vai trò trong token khác CSDL → 401. Sai mật khẩu và email không tồn tại cùng một câu 401 (email không tồn tại vẫn chạy một lần `bcrypt.compare` với hash giả để thời gian như nhau). Trường `role` gửi kèm khi đăng nhập hay tạo Admin bị bỏ qua. Mật khẩu lưu bằng bcryptjs 10 vòng. Test: `auth.test.js` "AUTH sign-in with the demo accounts", "AUTH wrong password and unknown e-mail answer the same", "AUTH protected endpoint refuses bad tokens", "AUTH role comes from the token", "AUTH passwords are stored hashed".
- **Front end giữ token ở đâu:** `localStorage`, khoá `gradstudio.token` (`client/src/auth/AuthContext.jsx`); tải lại trang thì gọi `GET /api/auth/me` một lần để khôi phục người dùng. Đăng xuất (`logout` → `clearSession`) xoá token khỏi `localStorage`. Mọi 401 của request có gửi token cũng xoá token và đưa về `/login` kèm "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." (`FRONTEND.md` mục 4).
- **Vì sao:** phiên phải sống qua tải lại trang và qua tab mới (mở thẳng route, VNPay đưa trình duyệt về `/thanh-toan/ket-qua` rồi khách quay lại booking). Token đi trong header `Authorization`, không đi trong cookie, nên trình duyệt không tự gửi kèm sang request của trang khác (không có CSRF) và server không cần CORS hay `Access-Control-Allow-Credentials` (`app.js`). Đổi lại, script chạy trên trang đọc được `localStorage`; giảm rủi ro bằng: React tự thoát ký tự khi hiển thị, client không có `dangerouslySetInnerHTML`, không tải script từ ngoài, token hết hạn sau tối đa 24 giờ.

## 8. Payments and reminders

**Cổng:** VNPay, chế độ sandbox (bản API 2.1.0, `services/vnpay.js`).

| | |
|---|---|
| Host sandbox | `sandbox.vnpayment.vn` (trang thanh toán `VNP_URL` = `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html`) |
| Thông tin sandbox | `VNP_TMN_CODE`, `VNP_HASH_SECRET` (và `VNP_URL`, `VNP_RETURN_URL`) trong `marking.env`, không có trong git |
| Thẻ test | thẻ ngân hàng NCB của VNPay sandbox: số thẻ `9704198526191432198`, chủ thẻ `NGUYEN VAN A`, ngày phát hành `07/15`, OTP `123456` — đã dùng được trong bài bấm tay của nhóm (AI-LOG Prompt 36, 38) |
| Số tiền | lấy từ booking (cọc hoặc còn lại), `vnp_Amount` = số tiền × 100; body tạo lần thanh toán có trường tiền → 400 (R3) |
| Hạn | 15 phút đồng hồ thật = `vnp_ExpireDate` (PO C2); quá hạn chưa có kết quả → `Thất bại` |
| Xác nhận | **kết quả có chữ ký gửi về qua trình duyệt**: VNPay đưa trình duyệt về `VNP_RETURN_URL` (`/thanh-toan/ket-qua` của client), client gửi mọi `vnp_*` trên query tới `POST /api/payments/vnpay-return` (không cần token). Server kiểm HMAC-SHA512 bằng `VNP_HASH_SECRET` trên mọi `vnp_*` trừ `vnp_SecureHash`/`vnp_SecureHashType`, so sánh thời gian hằng (`checkSignature`), rồi `vnp_TmnCode` → `vnp_TxnRef` → `vnp_Amount` → `vnp_PayDate`. Trường không ký (ví dụ `status=success`) không được đọc. Kết quả áp dụng trong một giao dịch có khoá dòng; gửi lại lần hai trả kết quả đã ghi, không đổi gì. Không dùng IPN và không gọi API truy vấn của VNPay: máy chấm không nhận được callback từ internet |

**Nhắc lịch:**

| | |
|---|---|
| Tạo | khi booking sang `Đã đặt lịch` (cọc thành công, hoặc đổi giờ theo C1): `sendAt` = mốc sớm nhất (makeup nếu có, không thì chụp) − `reminderHoursBefore` (mặc định 24) tại lúc tạo (`services/reminders.js` `scheduleReminder`); hiện ngay trong `GET /api/reminders` của khách |
| Gửi | **lệnh** `npm run reminders` trong `server/` (`scripts/reminders.js`), không có bộ lập lịch: mỗi lần chạy gửi mọi nhắc `Đã lên lịch` có `sendAt` ≤ `APP_NOW` của booking chưa hủy, qua SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`; nodemailer). Thư gửi tới email của khách, nêu mã booking, giờ mốc sớm nhất, giờ chụp, địa điểm "GradStudio, <phòng chụp> — `STUDIO_ADDRESS`" (`reminderEmail`) |
| Một lần | mỗi nhắc được khoá (`SKIP LOCKED`) rồi đánh dấu `Đã gửi`; chạy lại không gửi thêm. Gửi lỗi → `Gửi lỗi` (trạng thái cuối, không tự gửi lại, lý do lưu trong `last_error`, không trả ra API) |
| Đổi giờ, hủy | đổi giờ: nhắc chưa gửi sửa tại chỗ, nhắc đã gửi giữ nguyên và tạo nhắc mới `r-<mã>-2`… (C12); hủy: xoá mọi nhắc của booking (`removeReminders`) |
| Đã kiểm | Mailpit trên máy (SMTP `localhost:1025`): lần 1 gửi 1 thư tới `linh@gradstudio.test`, lần 2 gửi 0 (AI-LOG Prompt 28c) |

## 9. Product owner decisions

### 9.1 Câu trả lời của PO

- **PA#4** — bài "GradStudio - Giải đáp thắc mắc về dự án" trên nhóm Facebook #WAD2431: https://www.facebook.com/share/p/1CMw4DGxHP/ (ngày 5/11/2026). Nguyên văn và mã A1–A5, B1–B3, C1–C13: `docs/PA4/po-decisions.md`.
- **PA#3** ("bài 1", câu 1–10) — bài "GradStudio - Giải đáp thắc mắc về dự án" trên nhóm Facebook #WAD2431: https://www.facebook.com/share/p/1CMw4DGxHP/ (ngày 5/11/2026). Nguyên văn: `docs/PA3/po-decisions.md`.

| PO | Đã quyết | Server làm ở |
|---|---|---|
| PA#3 #1 | Superadmin chỉ xem và tạo Admin | `services/admin.js` |
| PA#3 #2 | Việc: 3 trạng thái, chỉ việc của mình, không đổi trạng thái booking | `services/jobs.js` |
| PA#3 #3 | Chỉ Admin hủy, khi `Chờ cọc 30%`/`Đã đặt lịch`; nhả người, phòng; không nhắc; không hoàn tiền trong hệ thống | `services/bookings.js` `cancelBooking`, `services/hold.js` `cancelBookingEffects` |
| PA#3 #4 | Trạng thái hội thoại tự chuyển | `services/conversations.js` `statusAfterMessage`, `services/proposals.js`, `services/photos.js` `receivePhotos` |
| PA#3 #5 | Đổi lịch không cần khách đồng ý lại, kiểm trùng ở giờ mới | `services/bookings.js` `rescheduleBooking` |
| PA#3 #6 | Giá = giá gói, extras không có giá | `services/bookings.js` `splitPrice` |
| PA#3 #7 | Thanh toán thất bại giữ nguyên trạng thái; khoản đã trả → 409 | `services/payments.js` |
| PA#3 #8 | Giờ đã bị chiếm khi cọc: vẫn `Chờ cọc 30%`, ghi nhận khoản đã nhận | `services/payments.js` `holdIfFree` |
| PA#3 #9 | Đổi ảnh chọn tới khi trả xong 70% | `services/photos.js` `saveSelection` |
| PA#3 #10 | Kiểm trùng chỉ theo người và phòng | `services/schedule.js` `checkSlot` |
| A1 | Trả 70% khi việc chụp `Hoàn thành` và đã lưu ảnh chọn | `services/payments.js` `refuseIfNotPayable` |
| A2 | Hủy: hội thoại giữ `Đã chốt lịch`; một hội thoại một booking | `bookings.conversation_id` UNIQUE |
| A3 | Từ chối giờ: hội thoại `Đang tư vấn`, đề xuất tiếp không giới hạn | `services/proposals.js` |
| A4 | Gói tự đặt; giá do server tính | `scripts/seed.js`, `services/bookings.js` |
| A5, B2, C6 | Tin của khách nối vào hội thoại nào | `services/conversations.js` `targetConversation` |
| B1 | Số người Kỷ yếu lớp | không áp dụng: nhóm giữ gói trọn gói (ghi chú cuối `docs/PA4/po-decisions.md`) |
| B3 | Đề xuất mới thay đề xuất cũ | `db/proposals.js` `supersedeOpenProposals` |
| C1 | Đổi giờ booking đã có cọc → `Đã đặt lịch` bằng cọc đã nhận | `services/bookings.js` `rescheduleBooking`, `services/hold.js` |
| C2, C3 | Mỗi lần thanh toán có hạn = hạn gửi cổng; đang thanh toán thì không hủy, không đổi giờ | `services/bookings.js` `refuseWhilePaying`, `services/payments.js` |
| C4 | Khung nửa mở; giờ mở cửa ngày thường/cuối tuần; không chặn quá khứ | `services/schedule.js` |
| C5 | Đề xuất mới sau khi đồng ý (chưa có booking) → `Đang tư vấn` | `services/proposals.js` `createProposal` |
| C7 | Đổi giờ chỉ khi việc chụp chưa bắt đầu | `services/bookings.js` `rescheduleBooking` |
| C8 | Việc đổi theo thứ tự nào cũng được, trừ các khoá; booking hủy → "Booking đã hủy" | `services/jobs.js` `refuseIfLocked`, `db/jobs.js` `markJobsCancelled` |
| C9, C10 | Chọn 1…số ảnh của gói; khoá bản lưu lúc trả 70% | `services/photos.js` `saveSelection`, `db/payments.js` `markPaid` |
| C11 | Người cho từng việc chọn khi tạo booking; link chỉ khi đã trả đủ và chỉnh ảnh xong | `services/bookings.js` `createBooking`, `services/photos.js` `putFinalLink` |
| C12, C13 | Tính lại nhắc khi đổi lịch; cài đặt chỉ áp dụng nhắc tạo sau; `Gửi lỗi` | `services/reminders.js` |

### 9.2 Quyết định của nhóm (đề bài và PO không nói)

| Quyết định | Lý do | Nơi thể hiện |
|---|---|---|
| `vnp_TxnRef` duy nhất toàn cục, tách khỏi `PAY-n` | seed lại thì `PAY-n` đếm lại từ `PAY-1`; VNPay sandbox có thể từ chối mã đơn trùng | `07-payments.md` ## Changes; `payments.txn_ref` UNIQUE; AI-LOG Prompt 4 (Loại bỏ) |
| "Đến sau hạn" xét `vnp_PayDate` (có chữ ký) so với `expiresAt`, không theo lúc server nhận | tiền đã trừ trong hạn mà kết quả về chậm không bị từ chối | `07-payments.md` ## Changes; `services/payments.js` `applyVnpayReturn`; AI-LOG Prompt 4c |
| Đang có lần thanh toán cùng loại còn hạn → 409, không huỷ lần cũ | VNPay vẫn nhận tiền lần cũ trong hạn của nó | `07-payments.md` ## Changes; AI-LOG Prompt 4 |
| Kết quả sau hạn: booking chưa hủy → 409; đã hủy → ghi nhận, giữ `Đã hủy` | áp dụng C2 | `07-payments.md` ## Changes |
| `POST /api/payments/vnpay-return` không cần token | chữ ký VNPay là bằng chứng; trình duyệt về từ VNPay có thể đã mất phiên | `docs/api/README.md` ## Changes |
| `vnp_PayDate` thiếu/sai dạng (chữ ký đúng) → 400 | không xét được trong hạn hay sau hạn | `07-payments.md` ## Changes; AI-LOG Prompt 22b |
| Thiếu `VNP_TMN_CODE`/`VNP_HASH_SECRET` → server dừng khi khởi động | như `JWT_SECRET` (S2), thay vì 500 lúc tạo thanh toán | `config.js`; AI-LOG Prompt 22 (Loại bỏ), 22c |
| `JWT_SECRET` tối thiểu 32 ký tự | khoá HS256 đủ dài; để test S2 có ca đỏ thật | `config.js`; AI-LOG Prompt 9 |
| Mã lỗi `TOO_LARGE` → 413 | rubric S5 cho 413 hoặc 400; tách khỏi lỗi loại file | `docs/api/README.md` ## Changes; AI-LOG Prompt 5b |
| Ảnh của seed là PNG minh hoạ trong `UPLOAD_DIR`; file mẫu HTML `docs/api/fixtures/photo.jpg` | SVG chứa được script; ví dụ S5 cần một file HTML thật | `10-photos.md` ## Changes; AI-LOG Prompt 5b |
| Dữ liệu ban đầu GS-1020 (đã trả đủ, chưa có link) | không request nào tạo được "đã trả 70%" trên seed mới khi thiếu chữ ký VNPay thật | `06-bookings.md`, `10-photos.md` ## Changes; AI-LOG Prompt 4 |
| Người makeup, thợ chụp, phòng phải trùng đề xuất đã đồng ý; người chỉnh ảnh là thợ chụp bất kỳ | khách đồng ý đúng người và giờ đó; C11 cho phép thợ chụp chỉnh ảnh | `06-bookings.md` ## Changes |
| Cọc = 30% giá làm tròn xuống tới 1.000đ, còn lại = giá − cọc | tổng luôn bằng giá | `services/bookings.js` `splitPrice`; AI-LOG Prompt 19, 20 |
| `POST /api/messages` riêng cho tin không chọn hội thoại; tin chat không có hội thoại chưa có booking thì vào hội thoại chưa `Hoàn thành` mới nhất | áp dụng A5/C6 | `03-conversations.md` ## Changes |
| Khách nhắn vào hội thoại `Hoàn thành` qua `:id` → 409; Admin vẫn nhắn được | A5 chỉ nói về tin của khách | `03-conversations.md` ## Changes |
| Địa chỉ trong email lấy từ `STUDIO_ADDRESS` (địa chỉ mẫu) | hợp đồng chỉ có tên phòng | `08-reminders.md` ## Changes; AI-LOG Prompt 6b |
| Nhắc `r-<mã>`, `r-<mã>-2`…; đổi giờ sửa tại chỗ nhắc chưa gửi; `Gửi lỗi` là trạng thái cuối; khách không có email → `Gửi lỗi` | áp dụng C12, C13 | `08-reminders.md` ## Changes; AI-LOG Prompt 28 |
| Lần thanh toán quá hạn vẫn lưu `Chờ thanh toán`, đọc ra `Thất bại` | không cần tiến trình nền đổi trạng thái | `services/payments.js` `paymentView`; AI-LOG Prompt 8 |
| `requireAuth` đọc lại tài khoản mỗi request; vai trò lệch CSDL → 401; trường lạ (`role`) bị bỏ qua | vai trò chỉ tin từ token đã kiểm và CSDL | `middleware/auth.js`; AI-LOG Prompt 10, 30 |
| Không CORS mặc định; `CORS_ORIGIN` đúng một origin, sai dạng → dừng; không `Allow-Credentials` | front end gọi qua proxy Vite; token trong header | `app.js`, `config.js`; AI-LOG Prompt 32 |
| Khoá theo ngày (`pg_advisory_xact_lock`) khi giữ chỗ và đổi giờ | hai lần cọc song song cùng giờ | `db/schedule.js`; AI-LOG Prompt 22 |
| Gói Kỷ yếu lớp giá trọn gói, không có trường số người | B1 để nhóm tự chọn | ghi chú cuối `docs/PA4/po-decisions.md`; `FRONTEND.md` mục 5 |

## 10. Not done

- **Không dùng VNPay IPN và không gọi API truy vấn giao dịch.** Server chỉ xác nhận bằng kết quả có chữ ký gửi về qua trình duyệt. Khách trả xong mà đóng trình duyệt trước khi về `/thanh-toan/ket-qua` thì khoản đó không được ghi; sau 15 phút thành `Thất bại`, khách tạo lần mới.
- **Kết quả thành công không có ví dụ chạy được trong hợp đồng và mục 5.2** (cần chữ ký thật của VNPay); thể hiện bằng các lần bị từ chối, phần thành công do test (ký bằng `VNP_HASH_SECRET`) và bấm tay trên sandbox (AI-LOG Prompt 35, 36, 38).
- **Chưa bấm thử trên giao diện:** cọc thành công nhưng giờ đã bị chiếm (PA#3 #8, C1) và kết quả VNPay đến sau hạn; server có test (`r4-r8-payments.test.js` "R4 slot taken in the meantime"), trang kết quả hiện đúng `message`/`reason` (`FRONTEND.md` mục 7).
- **Nhắc lịch không tự chạy:** không có bộ lập lịch; phải chạy `npm run reminders`.
- **Hợp đồng không có tham số tìm kiếm, lọc, sắp xếp** (chỉ `date` của `GET /api/schedule`), nên không có danh sách cột cho phép; S1 được kiểm bằng tham số lạ bị bỏ qua ("S1 sweep").
- **Lịch sử commit:** hai commit code R1 (`542d693`) và R2 (`1e8e83d`) mang tiêu đề "CONV: booking requests accept any valid start time…", không nói đúng nội dung; test S2 cho bí mật VNPay vào cùng commit với code (`fab960f`). Xem 5.5.
- Không làm (PO cho là không bắt buộc): khoá/mở khoá Admin (PA#3 #1), gửi lại nhắc `Gửi lỗi` (C13).
