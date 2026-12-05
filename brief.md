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

## Prompt 2 — Hợp đồng: hội thoại và đề xuất
````text
Đọc CLAUDE.md, docs/api/ (tất cả), docs/pa3/po-decisions.md, docs/pa4/po-decisions.md, docs/pa4/rubric.pdf.
Chỉ sửa các file nêu dưới đây. KHÔNG sửa mock/, client/, server/. Không ghi giá trị bí mật nào, chỉ tên biến.
Mỗi file sửa: thêm dòng vào "## Changes" — ngày, thay đổi gì, vì sao (trích mã quyết định, vd. "PO PA#4 C2").
Nếu hai quyết định mâu thuẫn hoặc thiếu thông tin: DỪNG và liệt kê cho tôi, không tự chọn.
Cuối cùng in git diff --stat và danh sách điểm bạn tự quyết. Không commit.
Sửa docs/api/README.md, 03-conversations.md, 05-proposals.md (và 06-bookings.md chỉ ở chỗ "đặt lại sau khi hủy").
1. Một hội thoại gắn tối đa MỘT booking (A2). Hủy booking: hội thoại giữ Đã chốt lịch, không tạo được booking thứ hai
   trong hội thoại đó (409). Bỏ quy tắc cũ "hội thoại có booking Đã hủy thì được tạo booking mới".
2. Nơi tin của khách được nối vào (A5, B2, C6):
   - Gửi từ trang dịch vụ, không chọn hội thoại: cả tin chat và yêu cầu đặt lịch nối vào hội thoại chưa có booking và
     chưa Hoàn thành (mỗi khách tối đa một; nếu dữ liệu có nhiều, lấy cái có tin mới nhất). Không có: yêu cầu đặt lịch
     mở hội thoại mới; tin chat nối vào hội thoại chưa Hoàn thành có tin mới nhất; không có nữa thì mở hội thoại mới.
   - Khách mở một hội thoại cụ thể và nhắn trong đó: nối vào hội thoại đó.
   - Gửi yêu cầu đặt lịch trong hội thoại đã có booking → mở hội thoại mới.
   - Hội thoại Hoàn thành: tin mới luôn mở hội thoại mới.
   Thiết kế endpoint cho "gửi từ trang dịch vụ" (đề xuất: POST /api/messages cho tin chat; POST /api/booking-requests
   như cũ) — trả về hội thoại đã nhận tin. Cập nhật bảng endpoint.
3. Đề xuất (A3, B3, C5): đề xuất mới THAY đề xuất cũ; đề xuất cũ có trạng thái "Đã thay thế", trả lời nó → 409.
   Chỉ đề xuất mới nhất trả lời được. Khách từ chối → hội thoại giữ Đang tư vấn, admin đề xuất tiếp không giới hạn.
   Nếu khách đã đồng ý nhưng CHƯA có booking mà admin gửi đề xuất mới → đề xuất đã đồng ý hết hiệu lực, hội thoại về
   Đang tư vấn, Tạo booking khóa lại. Đã có booking → không gửi đề xuất mới được (409).
4. Thêm "Đã thay thế" vào Status values của đề xuất trong README.
````

## Prompt 2b — Chốt 3 điểm của Prompt 2
````text
Chốt:
1. Chọn (a): khách gửi POST /api/conversations/:id/messages vào hội thoại Hoàn thành → 409, message nói rõ
   "Hội thoại đã hoàn thành — gửi tin mới sẽ mở hội thoại mới" (front end sẽ gửi lại qua POST /api/messages).
   Admin vẫn nhắn được vào hội thoại Hoàn thành (A5 chỉ nói về khách). Bỏ dòng "Không có 409: tin nhắn gửi được ở
   mọi trạng thái hội thoại", thay bằng quy tắc trên.
2. Chọn (a): POST /api/booking-requests giữ nguyên, không có conversationId; vào hội thoại chưa có booking và chưa
   Hoàn thành nếu có, không có thì mở hội thoại mới.
3. Chọn (a): thêm mục Đề xuất (proposal.status) vào README mục 4, đủ 4 giá trị kể cả Đã thay thế; bảng trong 05
   chuyển thành dòng trỏ về README.
Đồng ý mọi điểm bạn tự quyết. Ghi trong "## Changes" của từng file: quyết định 1 và 2 là quyết định của nhóm khi
áp dụng A5/C6 (không phải nguyên văn PO). Làm tiếp Prompt 2, in git diff --stat. Không commit.
````

## Prompt 3 — Hợp đồng: khoảng nửa mở, giờ mở cửa ngày thường/cuối tuần, cài đặt
````text
Đọc CLAUDE.md, docs/api/ (tất cả), docs/pa3/po-decisions.md, docs/pa4/po-decisions.md, docs/pa4/rubric.pdf.
Chỉ sửa các file nêu dưới đây. KHÔNG sửa mock/, client/, server/. Không ghi giá trị bí mật nào, chỉ tên biến.
Mỗi file sửa: thêm dòng vào "## Changes" — ngày, thay đổi gì, vì sao (trích mã quyết định, vd. "PO PA#4 C2").
Nếu hai quyết định mâu thuẫn hoặc thiếu thông tin: DỪNG và liệt kê cho tôi, không tự chọn.
Cuối cùng in git diff --stat và danh sách điểm bạn tự quyết. Không commit.
Sửa docs/api/README.md, 04-schedule.md, 05-proposals.md, 06-bookings.md, 11-admin.md.
1. Khoảng thời gian nửa mở [bắt đầu, kết thúc): kết thúc 14:00 và bắt đầu 14:00 trên cùng người/phòng không trùng.
2. Giờ mở cửa tách ngày thường (Thứ Hai–Thứ Sáu) và cuối tuần (Thứ Bảy, Chủ nhật). GET/PUT /api/settings:
   { openingHours: { weekday {open, close}, weekend {open, close} }, reminderHoursBefore }.
   Dữ liệu ban đầu phải bao lịch GS-1023/GS-1024 thứ Bảy 24/10/2026 (makeup từ 08:00): đề xuất weekend 07:30–20:00,
   weekday 08:00–20:00.
3. Kiểm tra trùng (/api/schedule/check), đề xuất giờ, tạo booking, đổi giờ: lịch ngoài giờ mở cửa → từ chối kèm lý do
   bằng chữ (vd. "Thứ Bảy studio mở 07:30–20:00"), cùng dạng lỗi như trùng lịch (409 kèm reasons). Giờ khách gửi trong
   yêu cầu đặt lịch chỉ là mong muốn, KHÔNG bị chặn. Không chặn lịch trong quá khứ, không có thời gian đặt trước tối thiểu.
4. Đổi giờ mở cửa không ảnh hưởng booking đã có; kiểm tra lại khi cọc chỉ xét người và phòng.
5. Đổi reminderHoursBefore chỉ áp dụng cho nhắc tạo sau đó (C13).
6. Sửa ví dụ trong 11-admin.md cho dạng cài đặt mới (thành công và 400 khi close trước open).
````
