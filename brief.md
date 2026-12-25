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

## Prompt 4 — Hợp đồng: booking và thanh toán VNPay sandbox
````text
Đọc CLAUDE.md, docs/api/ (tất cả), docs/pa3/po-decisions.md, docs/pa4/po-decisions.md, docs/pa4/rubric.pdf.
Chỉ sửa các file nêu dưới đây. KHÔNG sửa mock/, client/, server/. Không ghi giá trị bí mật nào, chỉ tên biến.
Mỗi file sửa: thêm dòng vào "## Changes" — ngày, thay đổi gì, vì sao (trích mã quyết định, vd. "PO PA#4 C2").
Nếu hai quyết định mâu thuẫn hoặc thiếu thông tin: DỪNG và liệt kê cho tôi, không tự chọn.
Cuối cùng in git diff --stat và danh sách điểm bạn tự quyết. Không commit.
Sửa docs/api/README.md, 06-bookings.md, 07-payments.md (và 10-photos.md nếu có ví dụ trả 70% dùng endpoint cũ).
BOOKING
1. POST /api/bookings: body thêm người cho từng việc — makeupStaffId (nếu có extra makeup), shootStaffId, editStaffId
   (người chỉnh ảnh, có thể là thợ chụp), roomId; lấy giờ từ đề xuất đã đồng ý. Gói và giá khóa từ lúc tạo (R3).
   Ba việc (makeup, chụp, chỉnh ảnh) được tạo khi booking sang Đã đặt lịch (C11).
2. PATCH /api/bookings/:code đổi giờ: chỉ khi booking Chờ cọc 30% hoặc Đã đặt lịch VÀ việc chụp ảnh chưa Đang làm/Hoàn thành;
   khác → 409 (C7). Kiểm tra trùng và giờ mở cửa ở giờ mới (R1, R7). Có khoản Chờ thanh toán còn hạn → 409, nói khách đang
   thanh toán và đến mấy giờ thì đổi được (C3).
   Booking Chờ cọc 30% đã có khoản cọc Đã thanh toán (trường hợp giờ bị chiếm, PO #8): đổi giờ thành công và còn trống →
   sang Đã đặt lịch bằng khoản cọc đã nhận, tạo việc và nhắc lịch như khi cọc thành công (C1). Không có request nào đặt
   thẳng trạng thái Đã đặt lịch.
3. POST /api/bookings/:code/cancel: có khoản Chờ thanh toán còn hạn → 409 kèm giờ hủy được (C2).
THANH TOÁN (VNPay sandbox)
4. POST /api/bookings/:code/payments {kind "deposit"|"remainder"} → 201 { payment {id, bookingCode, kind, amount,
   status "Chờ thanh toán", expiresAt}, redirectUrl }. amount do server tính (R3); body có amount/price → 400.
   redirectUrl = VNP_URL kèm tham số đã ký (vnp_Amount = amount×100, vnp_ReturnUrl = VNP_RETURN_URL,
   vnp_TxnRef duy nhất mỗi lần thử, vnp_CreateDate/vnp_ExpireDate theo ĐỒNG HỒ THẬT, hạn 15 phút — không theo APP_NOW).
   Trong ví dụ ghi "redirectUrl": "…", "expiresAt": "…".
5. BỎ POST /api/payments/:id/result. THÊM POST /api/payments/vnpay-return, body { params: {…toàn bộ vnp_*…} }.
   Kiểm thứ tự: thiếu/sai vnp_SecureHash (HMAC-SHA512, VNP_HASH_SECRET, tham số sắp xếp theo tên) → 400
   fields.vnp_SecureHash; vnp_TmnCode sai → 400; vnp_TxnRef không ứng với lần thanh toán nào → 404; vnp_Amount khác
   amount×100 → 400. Chữ ký đúng: ResponseCode "00" và TransactionStatus "00" → thành công, khác → Thất bại (không đổi gì).
   Cùng kết quả gửi lần hai → 200 với cùng kết quả (hoặc 409), không đổi gì, không bao giờ 500 (R8).
   Cọc thành công: kiểm lại người/phòng (R4) → Đã đặt lịch, tạo 3 việc, tạo nhắc lịch; giờ đã bị chiếm → vẫn Chờ cọc 30%,
   khoản cọc Đã thanh toán, slotHeld false, reason (PO #8, C1). Kết quả đến sau khi khoản đã hết hạn: thất bại → bỏ qua;
   thành công → ghi nhận khoản Đã thanh toán, booking không đổi (C2). Booking đã hủy: ghi nhận khoản, giữ Đã hủy (C2).
   Trả { payment, booking {code,status,payments}, slotHeld, reason, message }.
6. Khoản Chờ thanh toán quá hạn chưa có kết quả → tính là Thất bại (C2).
7. Ví dụ: ghi rõ "kết quả thành công cần chữ ký thật của VNPay nên chỉ thể hiện bằng các lần bị từ chối".
   Có ví dụ: tạo thanh toán cọc (201); vnpay-return thiếu chữ ký (400); chữ ký sai (400); đang có khoản còn hạn mà
   admin hủy/đổi giờ (409).
Trong 07-payments.md ghi rõ: kiểm tra lại khi cọc thành công chỉ xét người và phòng, KHÔNG xét giờ mở cửa (PO C4).
````

## Prompt 4b — Chốt các điểm của Prompt 4
````text 
Chốt:
1. (a) Theo nguyên văn PO C2: kết quả đến sau khi khoản hết hạn — booking chưa hủy → 409, không đổi gì, message nói khoản
   đã hết hạn, hãy tạo lần thanh toán mới; booking đã hủy → ghi nhận khoản Đã thanh toán, booking giữ Đã hủy. Ghi trong
   07 lý do: vnp_ExpireDate gửi VNPay bằng đúng hạn 15 phút nên cổng không nhận tiền sau hạn.
2. (a) makeupStaffId, shootStaffId, roomId phải trùng đề xuất đã đồng ý, khác → 409 (như packageId/extras). editStaffId mới.
3. Theo đề xuất: editStaffId là nhân viên bất kỳ có skill = photographer; id lạ hoặc sai kỹ năng → 400 fields.editStaffId.
4. (a) Đang có khoản Chờ thanh toán còn hạn cùng loại → 409 "Bạn đang có một lần thanh toán đến HH:MM". Ghi chú: khách bấm
   Hủy trên trang VNPay thì kết quả thất bại về ngay và khoản được giải phóng.
5. (a) POST /api/payments/vnpay-return không cần token; chữ ký là bằng chứng.
6. (a) Định nghĩa thêm trong dữ liệu ban đầu (và ghi trong 10-photos.md, phần dữ liệu ban đầu) booking GS-1020 của
   customer2 (Hồ Gia Bảo): gói Chân dung/CV, hội thoại riêng c-bao-cv (Đã chốt lịch), Đã đặt lịch, cọc và 70% đều
   Đã thanh toán, danh sách ảnh đã lưu và đã khóa, việc chụp và chỉnh ảnh Hoàn thành, chưa có finalLink, đủ ảnh xem trước.
   Chuyển các ví dụ khóa ảnh (409), thêm link (200), Nhận ảnh (200 → Hoàn thành, hội thoại Hoàn thành), Nhận ảnh lần hai (409)
   sang GS-1020. Ví dụ trả 70% của GS-1023: tạo khoản 201 rồi các lần bị từ chối ở vnpay-return. Ghi rõ trong Changes.
Cho phép sửa thêm: 09-jobs.md (việc chỉnh ảnh giao cho editStaffId — C11); 08-reminders.md (C1: tạo nhắc khi admin đổi giờ
thành công cho booking Chờ cọc đã có cọc Đã thanh toán); 07-payments.md (A1: 70% chỉ khi việc chụp ảnh Hoàn thành và đã lưu
ảnh chọn). Trong 07 ghi rõ: kiểm tra lại khi cọc thành công chỉ xét người và phòng, KHÔNG xét giờ mở cửa (C4).
Đồng ý các điểm bạn tự quyết, TRỪ vnp_TxnRef: KHÔNG dùng PAY-n vì seed lại sẽ lặp mã và VNPay sandbox có thể từ chối mã đơn
trùng. vnp_TxnRef phải duy nhất toàn cục, tách khỏi id khoản (vd. "<paymentId>-<thời gian thật theo ms>" hoặc chuỗi ngẫu nhiên),
lưu trong khoản thanh toán để tra ngược khi nhận kết quả.
Quyết định 1, 4, 6 ghi là quyết định của nhóm khi áp dụng PO (6 là dữ liệu mẫu). Sửa xong in git diff --stat. Không commit.
````

## Prompt 4c — Sửa thêm sau Prompt 4
````text
Đồng ý các điểm bạn tự quyết 1, 2, 3, 5, 6. Sửa thêm:
1. Điểm 4: "đến sau hạn" tính theo vnp_PayDate (nằm trong phần được ký, giờ GMT+7 dạng yyyyMMddHHmmss), so với expiresAt
   của khoản: vnp_PayDate ≤ expiresAt → xử lý bình thường dù server nhận kết quả muộn; vnp_PayDate > expiresAt → như
   "đến sau hạn" đã chốt (booking chưa hủy → 409; đã hủy → ghi nhận, giữ Đã hủy). Ghi lý do trong 07: tránh trường hợp tiền đã
   trừ trong hạn mà kết quả về chậm bị từ chối (PO C2).
2. Cho phép sửa ngoài phạm vi, mỗi file một dòng ## Changes:
   - 05-proposals.md: ví dụ POST /api/bookings (dòng ~117) thêm "makeupStaffId": "u-mai", "shootStaffId": "u-tuan",
     "editStaffId": "u-tuan", "roomId": "room-b" để vẫn ra 409 "Khách chưa đồng ý" chứ không phải 400.
   - 03-conversations.md: ví dụ admin xem danh sách: 7 hội thoại (thêm c-bao-cv của GS-1020).
   - 09-jobs.md: bỏ "Hủy booking: các việc bị xoá"; thay bằng C8 — việc vẫn hiện trong GET /api/jobs với ghi chú
     "Booking đã hủy", cập nhật → 409, không tính vào lịch bận.
3. Để lại, KHÔNG làm lần này: 07 tự tạo GS-1024 trên seed mới (Prompt 7); quy tắc C11 cho thêm link trong 10 (Prompt 5).
In git diff --stat. Không commit.
````

## Prompt 5 — Hợp đồng: việc nhân viên, file ảnh, giới hạn upload, chọn ảnh, thứ tự R6
````text
Đọc CLAUDE.md, docs/api/ (tất cả), docs/pa3/po-decisions.md, docs/pa4/po-decisions.md, docs/pa4/rubric.pdf.
Chỉ sửa các file nêu dưới đây. KHÔNG sửa mock/, client/, server/. Không ghi giá trị bí mật nào, chỉ tên biến.
Mỗi file sửa: thêm dòng vào "## Changes" — ngày, thay đổi gì, vì sao (trích mã quyết định, vd. "PO PA#4 C2").
Nếu hai quyết định mâu thuẫn hoặc thiếu thông tin: DỪNG và liệt kê cho tôi, không tự chọn.
Cuối cùng in git diff --stat và danh sách điểm bạn tự quyết. Không commit.
Sửa docs/api/README.md, 09-jobs.md, 10-photos.md.
VIỆC (C8, C11)
1. Nhân viên chuyển việc của mình giữa Chưa bắt đầu / Đang làm / Hoàn thành theo thứ tự nào cũng được, trừ các khóa:
   việc makeup và chụp ảnh khóa khi khách đã trả 70%; việc chỉnh ảnh khóa khi admin đã gắn link; việc chỉnh ảnh chỉ được
   sang Đang làm/Hoàn thành sau khi khách đã chọn ảnh và trả 70%. Việc bị khóa → 409 kèm lý do.
2. Booking đã hủy: việc vẫn hiện trong GET /api/jobs với ghi chú "Booking đã hủy", không cập nhật được (409),
   không tính vào lịch bận.
ẢNH
3. Upload POST /api/bookings/:code/photos: chỉ JPEG/PNG theo BYTE ĐẦU, tối đa 5 MB; quá → 413 (fields.file); sai byte đầu
   → 400; file bị từ chối không được lưu; lưu dưới tên server tạo trong UPLOAD_DIR. Ví dụ curl: PNG hợp lệ (201),
   file 5 MB + 1 byte (413), file HTML tên photo.jpg khai image/jpeg (400).
4. THÊM GET /api/bookings/:code/photos/:photoId/file — khách chủ booking, nhân viên được giao, admin. Trả ảnh,
   Content-Type ảnh, X-Content-Type-Options: nosniff. Không token → 401; người khác → 403 (hoặc 404). Ví dụ: khối answer
   không body. Trường url trong danh sách ảnh trỏ tới endpoint này.
5. Chọn ảnh: từ 1 đến số ảnh của gói (danh sách trống → 400; vượt → 400) (C9). Chỉ ảnh của booking đó (R5).
   Danh sách khóa ở bản đã lưu gần nhất lúc trả 70% thành công (C10); sau đó đổi → 409.
6. R6 (A1): trả 70% chỉ khi việc Chụp ảnh của booking Hoàn thành VÀ đã lưu ảnh chọn; khác → 409 kèm lý do.
   PUT final-link chỉ khi đã trả đủ VÀ việc chỉnh ảnh Hoàn thành, khác → 409 (C11). Nhận ảnh chỉ khi đã trả đủ và có link
   → booking Hoàn thành; mọi bước nhảy trạng thái khác → 409.
7. Dữ liệu ban đầu: GS-1023 có việc Chụp ảnh Hoàn thành (để G9 chạy được trên seed mới).
````

## Prompt 5b — Chốt các điểm của Prompt 5
````text
Chốt:
1. (a) Thêm mã TOO_LARGE → 413 Payload Too Large vào bảng mã lỗi README; upload quá 5 MB trả 413, fields.file = "Ảnh tối đa 5 MB."
2. (a) Tạo docs/api/fixtures/photo.jpg chứa vài dòng HTML (<!DOCTYPE html>…). Ví dụ gửi
   -F "file=@docs/api/fixtures/photo.jpg;type=image/jpeg" → 400 fields.file, không lưu.
3. Đồng ý: ảnh xem trước của dữ liệu ban đầu (p-01…p-40, p-1020-01…08) là PNG do seed tạo trong UPLOAD_DIR; ví dụ file ghi
   Content-Type: image/png. Không trả SVG qua endpoint ảnh.
4. Cho phép sửa 07 và mọi ví dụ trong 07, 09, 10, README bị ảnh hưởng vì GS-1023 có việc chụp Hoàn thành trong dữ liệu ban đầu
   (vd. GET /api/jobs của Tuấn: j-1023-shoot là Hoàn thành; ví dụ "Tuấn bắt đầu chụp" đổi thành chuyển ngược theo C8).
   Liệt kê cho tôi mọi ví dụ đã đổi.
Đồng ý mọi điểm bạn tự quyết (403/404 cho file ảnh, url /api/bookings/<code>/photos/<id>/file kèm ghi chú front end tải bằng
blob, việc chỉnh ảnh chuyển ngược trừ khi đã có link, ví dụ 409 khi thêm link). Có làm ví dụ S5: PNG gửi với tên file
../../index.js → 201, lưu dưới tên server tạo; dùng {{file:anh.png:2KB}} kèm filename=../../index.js trong -F.
Mỗi file sửa có dòng ## Changes. In git diff --stat. Không commit.
````

## Prompt 6 — Hợp đồng: nhắc lịch, tính lại khi đổi giờ, trạng thái "Gửi lỗi"
````text
Đọc CLAUDE.md, docs/api/ (tất cả), docs/pa3/po-decisions.md, docs/pa4/po-decisions.md, docs/pa4/rubric.pdf.
Chỉ sửa các file nêu dưới đây. KHÔNG sửa mock/, client/, server/. Không ghi giá trị bí mật nào, chỉ tên biến.
Mỗi file sửa: thêm dòng vào "## Changes" — ngày, thay đổi gì, vì sao (trích mã quyết định, vd. "PO PA#4 C2").
Nếu hai quyết định mâu thuẫn hoặc thiếu thông tin: DỪNG và liệt kê cho tôi, không tự chọn.
Cuối cùng in git diff --stat và danh sách điểm bạn tự quyết. Không commit.
Sửa docs/api/README.md, 08-reminders.md.
1. Trạng thái email: "Đã lên lịch", "Đã gửi", "Gửi lỗi" (đổi "Lỗi gửi" → "Gửi lỗi" ở mọi nơi) (C13).
2. Nhắc tạo khi booking sang Đã đặt lịch, thời điểm = mốc sớm nhất − reminderHoursBefore lúc tạo (C13).
   Đến hạn khi thời điểm nhắc đã tới hoặc đã qua (so với APP_NOW); email gửi ở lần chạy npm run reminders kế tiếp; mỗi nhắc
   gửi một lần; không bỏ qua vì "quá muộn" (C12). Nhắc hiện trong tài khoản ngay khi tạo.
3. Đổi giờ: nhắc cũ chưa gửi bị thay (không gửi nữa); nhắc cũ đã gửi → tạo nhắc mới theo giờ mới (C12).
4. Booking hủy: không gửi nhắc (PO #3). Gửi lỗi: hiện "Gửi lỗi" trong tài khoản; không bắt buộc gửi lại; không gửi trùng
   nhắc đã gửi (C13).
5. Email nêu mã booking, giờ, địa điểm (R9).
````
## Prompt 6b — Chốt các điểm của Prompt 6
````text
Chọn (a): địa điểm = "GradStudio, <tên phòng> — <STUDIO_ADDRESS>". Ghi trong 08-reminders.md rằng địa chỉ lấy từ biến môi trường
STUDIO_ADDRESS (server/.env.example sẽ có biến này ở bước dựng server; giá trị mẫu là địa chỉ giả, ghi rõ "địa chỉ mẫu",
vd. "12 Đường Số 1, Quận 5, TP. Hồ Chí Minh (địa chỉ mẫu)" — không dùng địa chỉ thật của tổ chức nào).
Mẫu email nêu mã booking, giờ của mốc sớm nhất, địa điểm.
Đồng ý các điểm 1–7. Mỗi file sửa có dòng ## Changes. In git diff --stat. Không commit.
````

## Prompt 7 — Hợp đồng: mỗi file tự tạo trạng thái trên seed mới
````text
Đọc CLAUDE.md, docs/api/ (tất cả), docs/pa3/po-decisions.md, docs/pa4/po-decisions.md, docs/pa4/rubric.pdf.
Chỉ sửa các file nêu dưới đây. KHÔNG sửa mock/, client/, server/. Không ghi giá trị bí mật nào, chỉ tên biến.
Mỗi file sửa: thêm dòng vào "## Changes" — ngày, thay đổi gì, vì sao (trích mã quyết định, vd. "PO PA#4 C2").
Nếu hai quyết định mâu thuẫn hoặc thiếu thông tin: DỪNG và liệt kê cho tôi, không tự chọn.
Cuối cùng in git diff --stat và danh sách điểm bạn tự quyết. Không commit.
Sửa docs/api/*.md.
Máy chấm seed lại và khởi động lại server TRƯỚC MỖI FILE docs/api/*.md. Với từng file 03–11: nếu ví dụ cần trạng thái mà
seed không có (vd. GS-1024 chưa tồn tại, đề xuất chưa đồng ý), thêm ở ĐẦU file các request tạo trạng thái đó qua API,
mỗi request có khối answer. Dưới "## Changes" của file đó thêm: "<ngày> — file bắt đầu bằng các request tạo <trạng thái>
qua API, vì mỗi file chạy trên seed mới." Bước chỉ cổng thanh toán tạo được (kết quả có chữ ký) thì thể hiện bằng các lần
bị từ chối và ghi rõ trong file.
Liệt kê cho tôi: mỗi file cần trạng thái gì, đã thêm request nào. Không đổi kết quả của ví dụ cũ trừ chỗ bắt buộc.Thêm vào 05-proposals.md (sau phần tạo trạng thái): ví dụ đề xuất bị thay (gửi đề xuất mới → đề xuất cũ Đã thay thế,
trả lời đề xuất cũ → 409) và ví dụ hội thoại đã có booking → gửi đề xuất mới 409. 06-bookings.md tự tạo đề xuất và
Linh đồng ý ở đầu file thay vì dùng p-1 của 05.

````

## Prompt 7b — Chốt các điểm của Prompt 7
````text
Đồng ý các điểm 1, 2, 3, 5, 6. Sửa điểm 4: mọi giá trị trong khối answer (id tin nhắn, id đề xuất, mã booking, PAY-n, id việc,
thời gian) phải khớp đúng những gì server trả khi file đó chạy MỘT MÌNH trên seed mới — không theo lần chạy nối tiếp nhiều file.
Kiểm lại toàn bộ 03–11 theo quy tắc này (vd. 05: tin nhắn tạo trong file là m-linh-3, m-linh-4… chứ không phải m-linh-6/-7).
Giá trị server tự tạo không đoán chắc được (thời gian thật, vnp_TxnRef, redirectUrl, expiresAt) thì ghi "…".
Liệt kê các ví dụ đã đổi giá trị. Mỗi file sửa có dòng ## Changes. In git diff --stat. Không commit.
````

## Prompt 8 — Khung server
````text
Đọc CLAUDE.md, docs/api/ (tất cả, đặc biệt README mục 3 dạng lỗi, mục 4 trạng thái, mục 5 dữ liệu và quy ước id),
FRONTEND.md mục 3, docs/pa3/po-decisions.md, docs/pa4/po-decisions.md, docs/pa4/rubric.pdf (What you build, Where things go,
tiêu chí 4, 5).

Dựng khung server/ — CHƯA làm endpoint nghiệp vụ nào ngoài GET /api/health.
KHÔNG sửa docs/api/, client/, mock/. Không thêm gói ngoài package.json hiện có. Hợp đồng thiếu gì để dựng seed: DỪNG và báo.

1. server/.env.example — mọi biến server đọc, giá trị giữ chỗ, mỗi biến một dòng chú thích:
   PORT=3001, DATABASE_URL=postgres://user:password@localhost:5432/gradstudio, JWT_SECRET=change-me-long-random,
   JWT_EXPIRES_IN=2h, APP_NOW=2026-10-23T14:00:00+07:00, UPLOAD_DIR=./uploads, UPLOAD_MAX_BYTES=5242880,
   PAYMENT_TTL_MINUTES=15, STUDIO_ADDRESS="12 Đường Số 1, Quận 5, TP. Hồ Chí Minh (địa chỉ mẫu)",
   VNP_TMN_CODE=your-tmn-code, VNP_HASH_SECRET=your-hash-secret,
   VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html, VNP_RETURN_URL=http://localhost:4173/thanh-toan/ket-qua,
   SMTP_HOST=localhost, SMTP_PORT=1025, SMTP_USER=, SMTP_PASS=, MAIL_FROM="GradStudio <no-reply@gradstudio.test>".
2. server/src/config.js — module DUY NHẤT đọc process.env; thiếu JWT_SECRET hoặc DATABASE_URL → in thông báo và process.exit(1);
   không giá trị mặc định cho bí mật. Hai hàm thời gian tách biệt: appNow() từ APP_NOW (chỉ cho nghiệp vụ "hôm nay": nhắc lịch
   đến hạn) và realNow() đồng hồ thật (thời điểm tạo bản ghi, hạn khoản thanh toán, vnp_CreateDate/ExpireDate).
3. server/src/app.js — tạo app: express.json (giới hạn kích thước), router dưới /api, 404 cho đường lạ dưới /api, MỘT error handler:
   JSON hỏng → 400; lỗi zod → 400 + fields; lỗi nghiệp vụ → đúng status và code (kể cả TOO_LARGE 413), có reasons/suggestions khi
   hợp đồng yêu cầu; lỗi khác → 500 "SERVER" không stack. Dạng lỗi đúng README mục 3. KHÔNG cors(). Không listen trong app.js.
   server/src/index.js — app.listen(config.port); log một dòng mỗi request (method, path, status).
4. server/src/db/pool.js — pg Pool từ DATABASE_URL; helper query(text, params) chỉ nhận tham số $1…; helper transaction.
5. server/db/schema.sql — đủ bảng cho mọi tài nguyên trong docs/api (users, services, packages, extras, samples, reviews, staff có
   skill, rooms, settings với giờ mở cửa weekday/weekend và reminderHoursBefore, conversations, messages, booking_requests,
   proposals, bookings — UNIQUE mỗi hội thoại một booking, booking_extras, payments có txn_ref và expires_at, jobs, photos với tên
   file do server tạo, photo_selections, reminders). CHECK cho mọi trạng thái đúng tên README mục 4.
   Bộ đếm cho mã sinh theo thứ tự (bảng counters hoặc sequence) để mã khớp README mục 5.
6. server/scripts/seed.js (npm run seed) — DROP SCHEMA public CASCADE; CREATE SCHEMA public; chạy schema.sql; nạp ĐÚNG dữ liệu ban đầu
   mà docs/api mô tả (README mục 5 và các mục "Dữ liệu ban đầu" của từng file): 7 tài khoản demo theo FRONTEND.md mục 3 (mật khẩu băm
   bằng bcryptjs); giờ mở cửa weekday 08:00–20:00, weekend 07:30–20:00, nhắc trước 24 giờ; Mai bận 08:00–12:00 ngày 24/10 (GS-1023
   Đã đặt lịch); GS-1020, GS-1021, GS-1022, GS-1023 đúng như hợp đồng (GS-1023 có đủ 3 việc, việc chụp Hoàn thành, 40 ảnh;
   GS-1020 đã trả đủ, 8 ảnh đã chọn và khóa); hội thoại, tin nhắn, nhắc lịch đúng hợp đồng. Ảnh xem trước là PNG nhỏ tạo bằng Buffer
   (không thư viện ảnh), ghi vào UPLOAD_DIR dưới tên do server tạo. Chạy 2 lần liên tiếp cho cùng trạng thái.
   Mã sinh theo thứ tự cố định đúng README mục 5: đề xuất p-1, p-2…; booking mới tiếp sau mã lớn nhất (GS-1024); khoản PAY-1…;
   yêu cầu br-1…; việc j-<số booking>-makeup|shoot|edit; tin nhắn m-<khách>-<số tiếp theo>. Không UUID ngẫu nhiên, trừ vnp_TxnRef
   và tên file ảnh.
7. Khung test: server/test/helpers.js — reset CSDL bằng chính hàm seed (CSDL trong DATABASE_URL); tạo app từ app.js; login(name) trả
   token theo bảng Demo accounts; signVnp(params) ký tham số VNPay bằng VNP_HASH_SECRET của môi trường test (HMAC-SHA512, tham số
   sắp xếp theo tên). server/test/health.test.js — một test nhỏ.
8. package.json scripts: "start": "node --env-file=.env src/index.js", "seed": "node --env-file=.env scripts/seed.js",
   "test": "node --env-file=.env --test --test-concurrency=1 test/", "reminders": "node --env-file=.env scripts/reminders.js"
   (reminders.js tạm in "chưa làm").

Tôi tự chạy lại: copy .env.example → .env (tôi tự điền, KHÔNG hỏi mật khẩu hay khóa); npm run seed 2 lần; npm start trả lời
GET /api/health trong 30 giây; xóa JWT_SECRET → npm start dừng có thông báo; npm test xanh.
Liệt kê điểm bạn tự quyết. In git diff --stat. Không commit.
````

## Prompt 8b - thêm GET /api/health vào hợp đồng
````text
Chỉ sửa docs/api/README.md. Thêm GET /api/health vào bảng endpoint (công khai, dùng để kiểm server đã chạy) và một ví dụ
ngay trong README.md: GET /api/health → 200 với đúng body server đang trả. Thêm dòng ## Changes của README: ngày, thêm endpoint
kiểm tra server cho script chạy từng file trên seed mới. Không sửa file nào khác. In git diff --stat. Không commit.
````

## Prompt 9 — Test: AUTH sign-in, token, roles, passwords; S1 sign-in; S2 secrets (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/01-auth.md, FRONTEND.md mục 3, docs/pa4/rubric.pdf (tiêu chí 5,
S1, S2), server/src/config.js, server/test/helpers.js.
CHỈ tạo server/test/auth.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, server/.env.example, docs/api/,
server/test/helpers.js (cần helper mới thì DỪNG và báo).
Test gửi HTTP thật bằng supertest vào app (trừ test S2 chạy tiến trình con). Tên mỗi test bắt đầu bằng mã. Mỗi test có ít nhất
một request PHẢI THÀNH CÔNG lẫn các request bị từ chối. Mỗi test tự seed lại bằng helpers. Không .skip/.only/todo.
Giá trị mong đợi lấy đúng từ hợp đồng.

Viết các test:
1. "AUTH sign-in with the demo accounts": cả 7 tài khoản trong FRONTEND.md mục 3 đăng nhập được, trả token và user {id, name, role}
   đúng vai trò; giải mã token (jsonwebtoken.decode chỉ trong test) có exp và exp − iat ≤ 86400; body thiếu email → 400 fields.email.
2. "AUTH wrong password and unknown e-mail answer the same": sai mật khẩu của linh và email không tồn tại trả cùng status, cùng
   error.code, cùng error.message.
3. "AUTH protected endpoint refuses bad tokens": GET /api/auth/me với token đúng → 200 và đúng user; trả 401 cho: không header;
   token ký bằng 'wrong-secret'; token alg none (tự dựng header {"alg":"none"} + payload + chữ ký rỗng); token hết hạn (ký bằng
   JWT_SECRET thật với exp trong quá khứ); token lấy từ đăng nhập thật nhưng sửa payload (role → superadmin) giữ chữ ký cũ.
4. "AUTH role comes from the token": đăng nhập linh với body có thêm "role": "superadmin" → user.role vẫn customer;
   GET /api/auth/me bằng token đó → role customer.
5. "AUTH passwords are stored hashed": truy vấn bảng người dùng qua pool của server (import pool, chỉ đọc) — không giá trị nào
   bằng mật khẩu demo dạng chữ (linh-demo, thao-demo…), cột mật khẩu bắt đầu bằng "$2" (bcrypt).
6. "S1 sign-in is not injectable": đăng nhập với email "' OR '1'='1", "'; DROP TABLE users; --", và email {"$ne": null}
   (object thay vì chuỗi) → 400 hoặc 401, không bao giờ 500, không có token; sau đó linh vẫn đăng nhập được (bảng còn nguyên).
7. "S2 the server stops without JWT_SECRET": child_process.spawnSync node src/index.js (cwd server/) với env copy từ
   process.env nhưng XOÁ JWT_SECRET → mã thoát khác 0, output có chữ JWT_SECRET; tương tự với JWT_SECRET = "short" (ngắn hơn
   32 ký tự) → mã thoát khác 0, output nhắc độ dài tối thiểu 32; với JWT_SECRET 48 ký tự và PORT=0 → tiến trình KHÔNG thoát
   trong 2 giây (kill sau đó).
   (Quy tắc mới: JWT_SECRET phải dài ít nhất 32 ký tự — chưa có trong config.js nên test này đỏ.)

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint auth / chưa có kiểm độ dài JWT_SECRET (không phải lỗi
cú pháp, kết nối hay helper). In danh sách tên test và lý do đỏ của từng test. Không commit.

````

## Prompt 10 — AUTH: đăng nhập JWT, middleware, độ dài JWT_SECRET
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/01-auth.md, docs/pa4/rubric.pdf (tiêu chí 5, S1, S2), server/test/auth.test.js.
Làm cho mọi test trong server/test/auth.test.js xanh, đúng hợp đồng 01-auth.md.
KHÔNG sửa file nào trong server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy test, hợp đồng, seed hoặc
schema sai: DỪNG và báo, không sửa.
- POST /api/auth/login: kiểm body bằng zod (email là chuỗi, mật khẩu là chuỗi; object → 400); so mật khẩu bằng bcryptjs;
  sai mật khẩu và email không tồn tại trả ĐÚNG MỘT câu lỗi giống nhau (và vẫn chạy bcrypt.compare với một hash giả để thời gian
  tương đương); token jsonwebtoken.sign HS256 với JWT_SECRET, expiresIn từ config (≤ 24 giờ); payload chỉ sub và role.
- Middleware requireAuth: jwt.verify với algorithms: ['HS256'] (không bao giờ jwt.decode), lỗi → 401 dạng lỗi chung;
  requireRole(...roles) → 403. Vai trò chỉ từ token. GET /api/auth/me đọc người dùng từ CSDL theo sub.
- config.js: JWT_SECRET dài dưới 32 ký tự → in thông báo nêu độ dài tối thiểu 32 và process.exit(1). Sửa giá trị giữ chỗ
  JWT_SECRET trong server/.env.example cho đủ 32 ký tự trở lên (vẫn là chữ giữ chỗ, không phải bí mật thật).
- Truy vấn chỉ dùng $1….
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 01-auth.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.
````

## Prompt 11 — Test: CAT catalogue (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/02-catalogue.md, docs/pa4/po-decisions.md (A4), server/test/helpers.js.
CHỈ tạo server/test/catalogue.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js
(cần helper mới thì DỪNG và báo). Supertest, tên test bắt đầu bằng mã, tự seed lại, không .skip/.only/todo, giá trị từ hợp đồng.

Viết test:
1. "CAT catalogue is public": GET /api/catalogue không token → 200, đúng các trường của ví dụ trong 02-catalogue.md (dịch vụ, gói,
   dịch vụ thêm, ảnh mẫu, đánh giá).
2. "CAT prices": mỗi dịch vụ có ít nhất một gói; giá "từ" của mỗi dịch vụ bằng giá gói thấp nhất của nó (A4); có Gói Tốt nghiệp
   Premium 120 phút, 30 ảnh chỉnh, giá 1800000; dịch vụ thêm không có trường giá.

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint. In tên test và lý do đỏ. Không commit.

````

## Prompt 11b — Trả lời: giá "từ" chỉ so khi cùng đơn vị; Kỷ yếu kiểm theo ví dụ hợp đồng

````text
Làm theo phương án 1, thêm một ý: với dịch vụ có priceUnit trùng priceUnit của gói (Tốt nghiệp, Chân dung), fromPrice = giá gói
thấp nhất, tính trong test từ danh sách gói. Với Kỷ yếu, không suy luận số học sinh; kiểm đúng giá trị ví dụ của 02-catalogue.md:
fromPrice 350000, priceUnit "người", và gói pkg-ky-yeu-lop có price 12250000, priceUnit "gói". Không sửa hợp đồng.
Chỉ tạo server/test/catalogue.test.js.
````

## Prompt 12 — CAT: catalogue từ CSDL
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/02-catalogue.md, server/test/catalogue.test.js.
Làm cho mọi test trong server/test/catalogue.test.js xanh, đúng hợp đồng 02-catalogue.md.
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy test, hợp đồng, seed hoặc schema sai:
DỪNG và báo. Truy vấn chỉ $1…; route trong server/src/routes/, đọc dữ liệu trong server/src/db/ hoặc services/.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 02-catalogue.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 13 — Test: CONV hội thoại, tin nhắn, định tuyến, yêu cầu đặt chụp; S4 hội thoại (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/03-conversations.md, docs/pa3/po-decisions.md (số 4, 6),
docs/pa4/po-decisions.md (A5, B2, C6), docs/pa4/rubric.pdf (S4), server/test/helpers.js.
CHỈ tạo server/test/conversations.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js
(cần helper mới thì DỪNG và báo). Supertest, tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại,
không .skip/.only/todo, giá trị từ hợp đồng.

Viết test:
1. "CONV lists": linh GET /api/conversations chỉ thấy hội thoại của mình; thao thấy đủ 7 hội thoại kèm trạng thái;
   GET /api/conversations/c-linh bằng linh và thao → 200 có tin nhắn.
2. "CONV messages and automatic status": thao trả lời c-khoa → 201, c-khoa thành Đang tư vấn (PO #4); linh gửi tin 1–1000 ký tự
   vào c-linh → 201; text rỗng hoặc 1001 ký tự → 400 fields.text.
3. "CONV completed conversation": admin nhắn vào c-hoanganh (Hoàn thành) → 201; (theo hợp đồng) khách nhắn vào hội thoại Hoàn thành
   qua :id → 409 — nếu không có khách demo nào sở hữu hội thoại Hoàn thành trên seed thì DỪNG và báo, không bỏ qua.
4. "CONV routing from the service page": linh POST /api/messages → tin vào c-linh; customer2 POST /api/booking-requests → mở hội thoại
   mới (c-bao đã có GS-1023); customer2 POST /api/messages ngay sau đó → vào hội thoại mới vừa mở; thao POST /api/messages → 403
   (A5, B2, C6).
5. "CONV booking request validation": thiếu date → 400 fields.date; gửi kèm price → 400 (theo hợp đồng); yêu cầu hợp lệ → 201.
6. "S4 conversations are private": customer2 GET /api/conversations/c-linh → 403 (hoặc 404 theo hợp đồng) và gửi tin vào c-linh →
   403/404, c-linh không có tin mới; không token → 401; customer2 GET /api/conversations không có c-linh.

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint. In tên test và lý do đỏ. Không commit.

````

## Prompt 13b — Trả lời: ca khách nhắn vào hội thoại Hoàn thành chuyển sang test ảnh

````text
Làm theo phương án 2. Test 3 chỉ kiểm admin (thao) nhắn vào c-hoanganh → 201 và hội thoại vẫn Hoàn thành. Ca khách nhắn vào hội
thoại Hoàn thành → 409, và POST /api/messages của khách đó mở hội thoại mới, sẽ nằm trong test photos/receive ở cặp sau (sau khi
customer2 Nhận ảnh GS-1020). Ghi một dòng chú thích trong test 3 nói rõ điều này. Không sửa seed, hợp đồng. Chỉ tạo
server/test/conversations.test.js.
````

## Prompt 14 — CONV: hội thoại, tin nhắn, định tuyến tin, yêu cầu đặt chụp
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/03-conversations.md, docs/pa4/po-decisions.md (A5, B2, C6),
server/test/conversations.test.js.
Làm cho mọi test trong server/test/conversations.test.js xanh, đúng hợp đồng 03-conversations.md (mọi endpoint của file, kể cả
400 theo từng trường, 401, 403, 404, 409).
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy test, hợp đồng, seed hoặc schema sai:
DỪNG và báo.
Truy vấn chỉ $1…; zod kiểm dữ liệu vào (trường lạ bỏ qua, không lưu); vai trò và id người dùng chỉ từ token; kiểm quyền sở hữu
TRONG câu truy vấn (WHERE customer_id = $n) cho khách; trạng thái hội thoại tự chuyển trong cùng transaction; mã tin nhắn và
yêu cầu theo README mục 5. Route trong server/src/routes/, luật trong server/src/services/.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 03-conversations.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 15 — Test: R1 kiểm tra trùng theo người và phòng (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/04-schedule.md, docs/pa4/po-decisions.md (C4), docs/pa4/rubric.pdf (R1, S1),
server/test/helpers.js.
CHỈ tạo server/test/r1-clash.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js
(cần helper mới thì DỪNG và báo). Supertest, tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại,
không .skip/.only/todo, giá trị từ hợp đồng.

Viết test (tất cả gọi bằng token thao trừ khi ghi khác):
1. "R1 make-up with Mai at 09:00 clashes": POST /api/schedule/check ngày 2026-10-24, chụp 09:00, gói Tốt nghiệp Premium, extras
   makeup, Mai, Tuấn, Phòng B → 200, clash true, reasons có chữ "Mai" và "08:00–12:00", suggestions có ít nhất một giờ trống.
2. "R1 make-up 13:00 and shoot 14:00 are free": chụp 14:00 cùng người/phòng → clash false, reasons rỗng.
3. "R1 only booked bookings block": GS-1023 (Đã đặt lịch) chặn Mai 08:00–12:00; GS-1022 (Chờ cọc 30%) KHÔNG chặn người/phòng của nó —
   kiểm một giờ trùng đúng khung của GS-1022 → clash false.
4. "R1 half-open slots": khung của GS-1023 kết thúc 12:00 → makeup bắt đầu 12:00 với Mai → clash false (C4).
5. "R1 opening hours": chụp 19:00 thứ Bảy 24/10 → clash true, reasons nêu giờ mở cửa thứ Bảy (C4).
6. "R1 schedule of the day": GET /api/schedule?date=2026-10-24 → 200, có Mai với khung 08:00–12:00 và nhãn; date sai dạng → 400;
   date "2026-10-24' OR '1'='1" → 400, không 500 (S1); linh gọi → 403.

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint. In tên test và lý do đỏ. Không commit.

````

## Prompt 15b 
````text
Test 3, ca 12:00 ngày 24/10 (không có ví dụ trong hợp đồng): không so nguyên câu lý do; chỉ kiểm clash true và reasons có chứa
"Mai", "08:00–12:00", "GS-1023". Giữ kiểm chính xác suggestions 13:00, 14:00, 15:00, vì được tính theo quy tắc gợi ý của
04-schedule.md. Thêm một dòng chú thích trong test nói rõ ca này suy từ quy tắc, không chép từ ví dụ. Các phần khác giữ nguyên.
Chỉ sửa server/test/r1-clash.test.js.
````

## Prompt 16 — R1: lịch, kiểm tra trùng (nửa mở, giờ mở cửa, chỉ booking đã đặt lịch chặn)
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/04-schedule.md, docs/pa4/po-decisions.md (C4), server/test/r1-clash.test.js.
Làm cho mọi test trong server/test/r1-clash.test.js xanh, đúng hợp đồng 04-schedule.md.
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy sai: DỪNG và báo.
Viết hàm kiểm tra trùng dùng chung trong server/src/services/ (các cặp sau dùng lại cho đề xuất, đổi giờ, cọc): khung nửa mở
[start, end); chỉ booking Đã đặt lịch và khung bận cố định (busy_blocks) chặn; việc của booking Đã hủy không chặn; giờ mở cửa
theo weekday/weekend trong settings; lý do bằng chữ đúng mẫu hợp đồng; gợi ý giờ trống theo quy tắc trong hợp đồng.
Truy vấn chỉ $1…; zod kiểm body và query.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 04-schedule.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 17 — Test: R2 tạo booking chỉ sau khi khách đồng ý; đề xuất thay thế (red)
````text
   Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/05-proposals.md, docs/api/06-bookings.md (phần POST /api/bookings),
docs/pa4/po-decisions.md (A2, A3, B3, C5, C11), docs/pa4/rubric.pdf (R2), server/test/helpers.js.
CHỈ tạo server/test/r2-agree.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js
(cần helper mới thì DỪNG và báo). Supertest, tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại,
không .skip/.only/todo, giá trị từ hợp đồng.

Viết test:
1. "R2 booking is refused before agreement": thao đề xuất 14:00 cho c-linh (Mai, Tuấn, Phòng B) → 201 p-1; thao POST /api/bookings
   theo p-1 (đủ makeupStaffId, shootStaffId, editStaffId, roomId) → 409.
2. "R2 booking after agreement": linh đồng ý p-1 → 200, c-linh Đã chốt lịch; thao tạo booking → 201, GS-1024, Chờ cọc 30%, gắn c-linh;
   tạo lần hai → 409; linh POST /api/bookings → 403.
3. "R2 people and room must match the proposal": tạo booking với shootStaffId khác đề xuất → 409; editStaffId là Mai (không phải
   thợ chụp) → 400 fields.editStaffId.
4. "R2 newer proposal replaces older": đề xuất p-1 rồi p-2 → p-1 Đã thay thế; linh trả lời p-1 → 409; khách từ chối p-2 → hội thoại
   giữ Đang tư vấn (A3, B3).
5. "R2 new proposal after agreement without booking": linh đồng ý p-1, thao gửi p-2 trước khi tạo booking → c-linh về Đang tư vấn;
   tạo booking theo p-1 → 409 (C5).
6. "R2 one booking per conversation": sau khi tạo GS-1024, thao gửi đề xuất mới cho c-linh → 409 (A2).

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint. In tên test và lý do đỏ. Không commit.

````

## Prompt 18 — R2: đề xuất giờ, khách trả lời, tạo booking sau khi đồng ý
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/05-proposals.md, docs/api/06-bookings.md (POST /api/bookings),
docs/pa4/po-decisions.md (A2, A3, B3, C5, C11), server/test/r2-agree.test.js.
Làm cho mọi test trong server/test/r2-agree.test.js xanh, đúng 05-proposals.md và phần POST /api/bookings của 06-bookings.md.
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy sai: DỪNG và báo.
Dùng lại hàm kiểm tra trùng của R1 khi đề xuất (trùng hoặc ngoài giờ → 409 kèm reasons, suggestions). Giá, cọc, còn lại do server
tính từ gói (R3). Tạo booking không kiểm trùng (Chờ cọc chưa giữ chỗ) nhưng kiểm giờ mở cửa hiện tại (C4). Mọi thay đổi nhiều bảng
trong một transaction. Mã p-n, GS-n theo README mục 5. Truy vấn chỉ $1…; zod; vai trò từ token.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 05-proposals.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 19 — Test: R3 tiền do server tính; R7 đổi giờ và hủy; S4 booking (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/06-bookings.md, docs/pa3/po-decisions.md (số 3, 5, 6),
docs/pa4/po-decisions.md (C1, C7), docs/pa4/rubric.pdf (R3, R7, S4), server/test/helpers.js.
CHỈ tạo server/test/r3-r7-bookings.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js
(cần helper mới thì DỪNG và báo). Supertest, tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại,
không .skip/.only/todo, giá trị từ hợp đồng. Tạo GS-1024 qua API (đề xuất → linh đồng ý → thao tạo booking) khi cần.

Viết test:
1. "R3 money comes from the package": GS-1024 có price 1800000, deposit 540000, remainder 1260000; tạo booking gửi kèm price 1000 →
   400 hoặc bị bỏ qua đúng như hợp đồng ghi, và booking (nếu tạo) vẫn giá 1800000.
2. "R7 reschedule is checked at the new time": thao đổi GS-1024 sang 10:00 → 409 kèm reasons và suggestions; đổi GS-1022 sang một giờ
   trống → 200, trạng thái giữ Chờ cọc 30%; ngoài giờ mở cửa → 409; booking có việc chụp Đang làm (GS-1023 — chuyển việc qua API nếu
   cần) → 409 (C7).
3. "R7 cancel frees people and room": thao hủy GS-1022 → Đã hủy, vẫn thấy khoản đã thu (paid); kiểm tra trùng đúng khung cũ của GS-1022
   → không còn bị chặn bởi GS-1022; hủy GS-1021 (Hoàn thành) → 409.
4. "R3 lists and details": linh GET /api/bookings chỉ thấy booking của mình; thao thấy tất cả kèm payments; GET /api/bookings/GS-9999
   → 404.
5. "S4 bookings belong to their customer": customer2 GET /api/bookings/GS-1024 → 403/404; linh PATCH, POST cancel GS-1024 → 403,
   booking không đổi; linh POST /api/bookings → 403; staff3 GET /api/bookings/GS-1023 → 403/404 (không được giao).

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint. In tên test và lý do đỏ. Không commit.

````

## Prompt 20 — R3, R7: danh sách, chi tiết, đổi giờ, hủy booking
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/06-bookings.md, docs/pa4/po-decisions.md (C1, C2, C3, C7), server/test/r3-r7-bookings.test.js.
Làm cho mọi test trong server/test/r3-r7-bookings.test.js xanh, đúng hợp đồng 06-bookings.md (mọi endpoint, kể cả 400 theo từng
trường, 401, 403, 404, 409).
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy sai: DỪNG và báo.
Dùng lại hàm kiểm tra trùng (không tính chính booking đang đổi). Đổi giờ và hủy: đang có khoản Chờ thanh toán còn hạn → 409 kèm giờ
(C2, C3; khoản thanh toán làm ở cặp sau — viết sẵn phần kiểm này đọc bảng payments). Kiểm quyền sở hữu trong câu truy vấn. Mọi thay
đổi nhiều bảng trong một transaction. Truy vấn chỉ $1…; zod; vai trò từ token.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 06-bookings.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 21 — Test: R4 cọc giữ chỗ; R8 kết quả có chữ ký, gửi lặp, khoản còn hạn; S4 thanh toán (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/07-payments.md, docs/api/06-bookings.md, docs/pa3/po-decisions.md (số 7, 8),
docs/pa4/po-decisions.md (C1, C2, C3, C11), docs/pa4/rubric.pdf (R4, R8, S4), server/test/helpers.js (signVnp).
CHỈ tạo server/test/r4-r8-payments.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js
(cần helper mới thì DỪNG và báo). Supertest, tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại,
không .skip/.only/todo, giá trị từ hợp đồng. Test chạy OFFLINE: không gọi VNPay; kết quả "từ VNPay" do test tự dựng và ký bằng
helpers.signVnp với VNP_HASH_SECRET của môi trường (đọc tham số từ redirectUrl server trả: vnp_TxnRef, vnp_Amount, vnp_TmnCode).
Tạo GS-1024 qua API khi cần.

Viết test:
1. "R8 redirect URL is signed": linh tạo khoản cọc GS-1024 → 201, payment PAY-1 Chờ thanh toán, amount 540000, expiresAt; redirectUrl bắt
   đầu bằng VNP_URL, có vnp_Amount=54000000, vnp_ReturnUrl, vnp_TxnRef, vnp_ExpireDate, vnp_SecureHash đúng (signVnp trên các tham
   số còn lại cho cùng giá trị); body có amount → 400.
2. "R8 forged results are refused": vnpay-return thiếu vnp_SecureHash → 400; chữ ký sai → 400; ký đúng nhưng vnp_Amount khác → 400;
   vnp_TxnRef lạ (ký đúng) → 404; booking vẫn Chờ cọc 30%.
3. "R4 successful deposit holds the slot": kết quả ký đúng, vnp_ResponseCode "00", vnp_TransactionStatus "00", vnp_PayDate trong hạn →
   200, booking Đã đặt lịch, slotHeld true; có 3 việc j-1024-makeup (Mai), j-1024-shoot (Tuấn), j-1024-edit (người chỉnh ảnh đã chọn);
   GET /api/reminders của linh có nhắc GS-1024 sendAt = mốc sớm nhất − 24 giờ.
4. "R8 the same result twice is applied once": gửi lại đúng kết quả đó → 200 cùng kết quả (hoặc 409), không 500; số việc và số nhắc
   không đổi, booking vẫn Đã đặt lịch.
5. "R8 a failed payment changes nothing": khoản khác, vnp_ResponseCode "24" (khách hủy) ký đúng → khoản Thất bại, booking giữ nguyên;
   sau đó tạo khoản mới được.
6. "R4 slot taken in the meantime": tạo booking thứ hai cùng 14:00, Mai, Tuấn, Phòng B cho customer2 (qua yêu cầu đặt chụp → đề xuất →
   đồng ý → tạo booking); cọc GS-1024 thành công trước; cọc booking thứ hai thành công → vẫn Chờ cọc 30%, khoản Đã thanh toán,
   slotHeld false, có reason; thao đổi booking thứ hai sang giờ trống → Đã đặt lịch bằng cọc đã thu, có việc và nhắc (C1).
7. "R8 a pending payment blocks changes": linh có khoản còn hạn → tạo khoản cọc mới → 409; thao hủy hoặc đổi giờ GS-1024 → 409, message
   có giờ hết hạn (C2, C3); kết quả ký đúng nhưng vnp_PayDate sau expiresAt, booking chưa hủy → 409, không đổi gì.
8. "S4 only the booking's customer pays": customer2 tạo khoản cọc GS-1024 → 403/404; không token → 401.

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint. In tên test và lý do đỏ. Không commit.

````

## Prompt 22 — R4, R8: thanh toán VNPay (chữ ký, hạn 15 phút, kiểm lại chỗ, gửi lặp)
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/07-payments.md, docs/api/06-bookings.md, docs/api/08-reminders.md (phần tạo nhắc),
docs/pa4/po-decisions.md (C1, C2, C3, C11, C12, C13), server/test/r4-r8-payments.test.js.
Làm cho mọi test trong server/test/r4-r8-payments.test.js xanh, đúng hợp đồng 07-payments.md.
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy sai: DỪNG và báo.
- Ký và kiểm chữ ký VNPay trong server/src/services/vnpay.js: HMAC-SHA512 với VNP_HASH_SECRET, tham số vnp_* sắp xếp theo tên,
  mã hoá đúng cách VNPay quy định; so sánh chữ ký bằng crypto.timingSafeEqual. Không tin bất kỳ trường nào khi chữ ký sai.
- vnp_TxnRef duy nhất toàn cục (tách khỏi PAY-n), lưu trong khoản; vnp_CreateDate, vnp_ExpireDate theo đồng hồ thật giờ GMT+7,
  hạn PAYMENT_TTL_MINUTES; số tiền = amount × 100 do server tính.
- Áp dụng kết quả trong MỘT transaction có khoá dòng (SELECT … FOR UPDATE trên khoản và booking) để gửi lặp hoặc gửi song song chỉ
  áp dụng một lần.
- Cọc thành công: dùng lại hàm kiểm tra trùng (chỉ người và phòng, không giờ mở cửa); trống → Đã đặt lịch, tạo 3 việc, tạo nhắc lịch
  (hàm tạo nhắc đặt trong server/src/services/reminders.js để cặp R9 dùng lại); bị chiếm → giữ Chờ cọc, ghi reason.
- Đổi giờ booking Chờ cọc đã có cọc Đã thanh toán (C1): nếu còn trống → Đã đặt lịch, tạo việc và nhắc (sửa service của cặp R7 nếu cần,
  không sửa test của cặp đó).
Truy vấn chỉ $1…; zod; vai trò từ token; kiểm quyền sở hữu trong câu truy vấn.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 07-payments.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 22b — Hợp đồng vnp_PayDate; Test: S2 server dừng khi thiếu bí mật VNPay (red)
````text
Đọc docs/api/07-payments.md, docs/api/README.md (mục Changes), server/test/auth.test.js, server/src/config.js, server/.env.example.
1. docs/api/07-payments.md: thêm vào bảng lỗi của POST /api/payments/vnpay-return dòng 400 VALIDATION khi vnp_PayDate thiếu hoặc
   sai dạng yyyyMMddHHmmss (dù chữ ký đúng), fields.vnp_PayDate; thêm một dòng vào ## Changes (ngày hôm nay, lý do: khớp server).
   Không đổi ví dụ nào khác.
2. server/test/auth.test.js: CHỈ THÊM vào cuối file một test mới, không sửa test cũ:
   "S2 the server stops without VNPay secrets": spawn node src/index.js (cwd server/, cổng trống như test S2 cũ) với env copy từ
   process.env nhưng XOÁ VNP_HASH_SECRET → mã thoát khác 0, output có chữ VNP_HASH_SECRET; tương tự xoá VNP_TMN_CODE → thoát khác 0,
   output có VNP_TMN_CODE. Kill tiến trình nếu chưa thoát sau 2 giây.
KHÔNG sửa server/src/, .env.example, seed, schema.
TỰ KIỂM: git diff -- server/test chỉ có dòng thêm; trong server/ chạy
node --env-file=.env --env-file=.env.test --test --test-concurrency=1 test/auth.test.js → test mới ĐỎ (tiến trình không thoát),
7 test cũ xanh; node tools/contract-check.mjs không cần chạy. KHÔNG in nội dung .env hay .env.test. Không commit.
Báo ngắn: file sửa, kết quả lệnh, lý do đỏ.
````

## Prompt 22c — S2: server dừng khi thiếu VNP_TMN_CODE, VNP_HASH_SECRET
````text
Làm test "S2 the server stops without VNPay secrets" trong server/test/auth.test.js xanh: config.js bắt buộc VNP_TMN_CODE,
VNP_HASH_SECRET (thiếu → in tên biến và process.exit(1), giống JWT_SECRET); VNP_URL, VNP_RETURN_URL có giá trị mặc định sandbox nếu
hợp đồng/README ghi, không thì cũng bắt buộc. server/.env.example: các biến VNP_* có chữ giữ chỗ rõ ràng, có chú thích "lấy từ
marking.env". Bỏ nhánh 500 khi thiếu cấu hình VNPay lúc tạo thanh toán (không còn xảy ra).
KHÔNG sửa server/test/, docs/api/, seed, schema. KHÔNG in nội dung .env hay .env.test.
TỰ KIỂM: git diff -- server/test docs/api TRỐNG; trong server/ chạy
node --env-file=.env --env-file=.env.test --test --test-concurrency=1 test/*.test.js → 0 fail; contract-check: kiểm cổng trống,
npm run seed, npm start ở nền ghi PID, chờ /api/health 200, node tools/contract-check.mjs --only 07-payments.md → 0 FAIL, dừng đúng
PID đó. Không commit. Báo ngắn: file sửa, kết quả từng lệnh.
````

## Prompt 23 — Test: JOB việc của mình, đổi trạng thái, khoá; S4 việc (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/09-jobs.md, docs/pa3/po-decisions.md (số 2), docs/pa4/po-decisions.md (C8, C11),
docs/pa4/rubric.pdf (S4), server/test/helpers.js.
CHỈ tạo server/test/jobs.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js
(cần helper mới thì DỪNG và báo). Supertest, tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại,
không .skip/.only/todo, giá trị từ hợp đồng.

Viết test:
1. "JOB staff see their own jobs": mai GET /api/jobs có j-1023-makeup; tuan có j-1023-shoot, j-1023-edit; mỗi việc có ngày, giờ, nơi, khách.
2. "JOB status changes in any order": tuan chuyển j-1023-shoot Hoàn thành → Chưa bắt đầu → Hoàn thành (C8); booking GS-1023 vẫn
   Đã đặt lịch (PO #2); trạng thái lạ → 400.
3. "JOB locks": việc chụp và makeup của GS-1020 (đã trả 70%) → 409; việc chỉnh ảnh GS-1023 sang Đang làm khi chưa trả 70% → 409 (C11);
   (sau khi thao thêm link cho GS-1020 — nếu endpoint chưa có thì bỏ ý này và ghi chú cho cặp ảnh) việc chỉnh ảnh GS-1020 → 409.
4. "JOB cancelled booking": thao hủy GS-1022 → việc của GS-1022 (nếu có) hiện "Booking đã hủy", cập nhật → 409.
5. "S4 jobs belong to their staff": staff3 GET /api/jobs không có việc GS-1023; staff3 PATCH j-1023-shoot → 403/404, không đổi;
   linh GET /api/jobs → 403; không token → 401.

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint. In tên test và lý do đỏ. Không commit.

````

## Prompt 24 — JOB: việc nhân viên, đổi trạng thái, khoá
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/09-jobs.md, docs/pa4/po-decisions.md (C8, C11), server/test/jobs.test.js.
Làm cho mọi test trong server/test/jobs.test.js xanh, đúng hợp đồng 09-jobs.md.
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy sai: DỪNG và báo.
Kiểm quyền sở hữu trong câu truy vấn (staff_id = $n); khoá theo C8, C11; đổi trạng thái việc không đổi trạng thái booking.
Truy vấn chỉ $1…; zod; vai trò từ token.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 09-jobs.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 25 — Test: R5 chọn ảnh; R6 thứ tự bước; S5 upload; S4 ảnh (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/10-photos.md, docs/api/07-payments.md (phần 70%), docs/pa4/po-decisions.md
(A1, C8–C11), docs/pa4/rubric.pdf (R5, R6, S4, S5), server/test/helpers.js, docs/api/fixtures/photo.jpg.
CHỈ tạo server/test/r5-r6-s5-photos.test.js (được tạo dữ liệu ảnh trong test bằng Buffer: PNG/JPEG nhỏ có byte đầu đúng, file 5 MB + 1
byte). KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js (cần helper mới thì DỪNG và báo).
Supertest, tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại, không .skip/.only/todo, giá trị từ hợp đồng.

Viết test:
1. "S5 upload accepts real images only": tuan tải PNG nhỏ vào GS-1023 → 201; file 5 MB + 1 byte → 413 (hoặc 400) đúng dạng lỗi chung;
   docs/api/fixtures/photo.jpg (HTML) gửi type image/jpeg → 400; sau hai lần bị từ chối số file trong UPLOAD_DIR không tăng.
2. "S5 the server names stored files": JPEG nhỏ gửi với filename ../../index.js → 201; file mới nằm TRONG UPLOAD_DIR, tên không chứa
   "..", "/", "index.js"; không có file index.js mới ở thư mục cha.
3. "S5 files are served as images": GET file ảnh vừa tải (tuan, thao, customer2 chủ booking) → 200, Content-Type image/png hoặc
   image/jpeg, X-Content-Type-Options nosniff.
4. "S4 photo files are private": không token → 401; linh (không phải chủ GS-1023) → 403/404; staff3 → 403/404; ảnh không thuộc
   booking → 404; staff3 tải ảnh vào GS-1023 → 403/404.
5. "R5 photo choice": customer2 lưu 30 ảnh của GS-1023 → 200; 0 ảnh → 400; 31 ảnh → 400; ảnh của GS-1020 trong GS-1023 → 400;
   linh chọn ảnh GS-1023 → 403/404.
6. "R6 remaining 70% only after the shoot and the choice": GS-1023 khi việc chụp chưa Hoàn thành (tuan chuyển về Đang làm) → tạo khoản
   remainder → 409; chụp Hoàn thành nhưng chưa lưu ảnh → 409; đủ điều kiện → 201 (A1).
7. "R6 final link and receive in order": GS-1020: đổi ảnh → 409 (đã khoá, C10); GS-1023: thêm link → 409 (chưa trả đủ, chỉnh ảnh chưa
   xong — C11); GS-1020 Nhận ảnh trước khi có link → 409; thao thêm link https → 200; link không https → 400; customer2 Nhận ảnh →
   200, GS-1020 Hoàn thành, c-bao-cv Hoàn thành; Nhận ảnh lần hai → 409.

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint. In tên test và lý do đỏ. Không commit.

````
## Prompt 25b — Trả lời: giữ bảng định tuyến tin (sửa câu 03-conversations.md); siết test 7 vào c-bao và 413
````text
Quyết định:
1. Mâu thuẫn trong 03-conversations.md: giữ bảng "Tin của khách được nối vào đâu" (A5, B2, C6). Sửa câu ở dòng 228 cho khớp bảng:
   khách gửi tin qua POST /api/messages sau khi hội thoại Hoàn thành thì tin vào hội thoại theo bảng; chỉ mở hội thoại mới khi khách
   không còn hội thoại nào chưa Hoàn thành. Thêm một dòng vào ## Changes của 03-conversations.md (ngày hôm nay, lý do: câu cũ mâu
   thuẫn với bảng). Đối chiếu C6 trong docs/pa4/po-decisions.md và trích câu đó trong báo cáo. Không đổi ví dụ nào khác.
2. Test 7: siết lại — sau khi Bảo Nhận ảnh GS-1020, POST /api/messages của customer2 → 201, tin vào đúng c-bao (không phải c-bao-cv,
   không mở hội thoại mới); c-bao-cv không có tin mới.
3. Test 1: file 5 MB + 1 byte chỉ chấp nhận 413 TOO_LARGE (README/10-photos.md đã ghi), không nhận 400.
Các phần khác giữ nguyên. Chỉ sửa docs/api/03-conversations.md và server/test/r5-r6-s5-photos.test.js.
TỰ KIỂM lại theo khối TỰ KIỂM của Prompt 25 (test phải ĐỎ đúng lý do). Thêm: contract-check --only 03-conversations.md trên seed mới
(kiểm cổng trống, npm run seed, npm start ở nền ghi PID, chờ /api/health 200, dừng đúng PID) → 0 FAIL, để chắc câu sửa không làm
hỏng ví dụ. KHÔNG in nội dung .env hay .env.test. Không commit. Báo ngắn.
````

## Prompt 26 — R5, R6, S5: tải ảnh theo byte đầu, file ảnh có kiểm quyền, chọn ảnh, link, Nhận ảnh
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/10-photos.md, docs/api/07-payments.md (70%), docs/pa4/po-decisions.md (A1, C8–C11),
server/test/r5-r6-s5-photos.test.js.
Làm cho mọi test trong server/test/r5-r6-s5-photos.test.js xanh, đúng hợp đồng 10-photos.md.
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy sai: DỪNG và báo.
- Upload: multer memoryStorage với limits.fileSize = UPLOAD_MAX_BYTES (lỗi LIMIT_FILE_SIZE → 413 TOO_LARGE dạng lỗi chung); kiểm byte
  đầu (JPEG FF D8 FF, PNG 89 50 4E 47 0D 0A 1A 0A) TRƯỚC khi ghi; tên file do server tạo (crypto.randomUUID + đuôi theo loại thật);
  ghi vào UPLOAD_DIR (path.resolve, kiểm đường dẫn cuối vẫn nằm trong UPLOAD_DIR); không ghi gì khi bị từ chối.
- File ảnh: kiểm quyền rồi res.type theo loại đã lưu, header X-Content-Type-Options: nosniff, gửi bằng đường dẫn trong UPLOAD_DIR.
- Chọn ảnh, khoá danh sách khi trả 70% thành công (sửa service thanh toán của cặp R8 nếu cần, không sửa test), link chỉ khi trả đủ và
  chỉnh ảnh Hoàn thành, Nhận ảnh → booking và hội thoại Hoàn thành trong một transaction.
- Khoản remainder (07): chỉ khi việc chụp Hoàn thành và đã lưu ảnh (A1).
Truy vấn chỉ $1…; zod; vai trò từ token; kiểm quyền sở hữu trong câu truy vấn.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 10-photos.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 27 — Test: R9 email nhắc lịch (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/08-reminders.md, docs/pa3/po-decisions.md (số 3), docs/pa4/po-decisions.md
(C12, C13), docs/pa4/rubric.pdf (R9), server/test/helpers.js, server/src/services/reminders.js (nếu đã có).
CHỈ tạo server/test/r9-reminders.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js.
Test gọi hàm gửi nhắc đã quy ước: import { sendDueReminders } from '../src/services/reminders.js' với chữ ký
sendDueReminders({ transport }) trả về { sent, failed } — transport là transport giả của nodemailer (jsonTransport: true, hoặc
object có sendMail ghi lại thư / ném lỗi). Chưa có hàm này thì test đỏ vì thiếu export — đó là lý do đỏ hợp lệ.
Các bước tạo trạng thái dùng HTTP thật bằng supertest (cọc thành công ký bằng helpers.signVnp như cặp R8).
Tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại, không .skip/.only/todo, giá trị từ hợp đồng.

Viết test:
1. "R9 a due reminder is e-mailed once": sau khi cọc GS-1024 thành công (APP_NOW 2026-10-23T14:00+07:00, nhắc 24/10 13:00 − 24 giờ đã
   đến hạn), sendDueReminders → đúng 1 thư tới linh@gradstudio.test, nội dung có "GS-1024", giờ, và "GradStudio, Phòng B — " +
   STUDIO_ADDRESS; GET /api/reminders của linh: nhắc Đã gửi; gọi lại → 0 thư mới.
2. "R9 a cancelled booking gets none": cọc thành công rồi thao hủy (khi không còn khoản Chờ thanh toán) → sendDueReminders không gửi
   thư nào cho booking đó, GET /api/reminders không còn nhắc của nó.
3. "R9 reschedule recomputes": nhắc Đã lên lịch + thao đổi giờ → nhắc đó đổi sendAt (cùng id); nhắc Đã gửi + đổi giờ → có thêm nhắc
   mới r-GS-1024-2 (C12).
4. "R9 a send failure is recorded": transport ném lỗi → nhắc Gửi lỗi; gọi lại với transport bình thường → không gửi lại (C13).
5. "R9 reminders belong to their customer": customer2 GET /api/reminders không có nhắc của linh; thao GET /api/reminders → 403.

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có hàm/endpoint. In tên test và lý do đỏ. Không commit.

````

## Prompt 28 — R9: dịch vụ nhắc lịch, npm run reminders qua SMTP
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/08-reminders.md, docs/pa4/po-decisions.md (C12, C13), server/test/r9-reminders.test.js.
Làm cho mọi test trong server/test/r9-reminders.test.js xanh, đúng hợp đồng 08-reminders.md.
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy sai: DỪNG và báo.
- server/src/services/reminders.js: export sendDueReminders({ transport }) — chọn nhắc Đã lên lịch có sendAt ≤ appNow() của booking
  chưa hủy, khoá dòng (FOR UPDATE SKIP LOCKED) để không gửi trùng; gửi thư (tiêu đề, nội dung có mã booking, giờ mốc sớm nhất, giờ chụp,
  "GradStudio, <phòng chụp> — <STUDIO_ADDRESS>"); thành công → Đã gửi, lỗi → Gửi lỗi; trả { sent, failed }.
- Tính lại nhắc khi đổi giờ (C12) và xoá nhắc khi hủy: sửa service của cặp trước nếu cần, không sửa test của cặp đó.
- server/scripts/reminders.js (npm run reminders): tạo transport nodemailer từ SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS (không auth khi
  SMTP_USER trống), MAIL_FROM; gọi sendDueReminders; in số thư đã gửi/lỗi; đóng pool rồi thoát.
- GET /api/reminders: khách chỉ thấy nhắc của mình (lọc trong câu truy vấn).
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 08-reminders.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 28b — Kiểm: npm run reminders gửi thư thật qua Mailpit
````text
Không sửa file nào trong repo. Mailpit đang chạy (SMTP localhost:1025, API http://localhost:8025). KHÔNG in nội dung .env hay
.env.test.
1. Trong server/ chạy toàn bộ test: node --env-file=.env --env-file=.env.test --test --test-concurrency=1 test/*.test.js → báo
   pass/fail.
2. Contract-check: kiểm cổng trống, npm run seed, npm start ở nền ghi PID, chờ /api/health 200, ở gốc repo
   node tools/contract-check.mjs --only 08-reminders.md → báo kết quả. GIỮ server chạy cho bước 3.
3. Trên CSDL app vừa seed, tạo một nhắc đến hạn bằng HTTP thật: thao đề xuất 14:00 ngày 2026-10-24 cho c-linh (Mai, Tuấn, Phòng B),
   linh đồng ý, thao tạo booking (người chỉnh ảnh Hà), linh tạo khoản cọc, dựng kết quả VNPay thành công và ký như
   server/test/helpers.js (signVnp, vnp_PayDate theo giờ thật) rồi gửi POST /api/payments/vnpay-return → booking Đã đặt lịch.
   Script tạm để ngoài repo (scratchpad), xoá sau khi xong.
4. Trong server/ chạy npm run reminders → báo dòng in ra và mã thoát.
5. Gọi GET http://localhost:8025/api/v1/messages: báo số thư, người nhận, tiêu đề; mở thư mới nhất báo nội dung có mã booking, giờ,
   "GradStudio, Phòng B — " + địa chỉ.
6. Chạy npm run reminders lần hai → phải gửi 0 thư.
7. Dừng đúng PID server; npm run seed lại; xoá script tạm; git status phải sạch (trừ brief.md, AI-LOG.md).
Báo ngắn từng bước.
````

## Prompt 28c — R9: lưu mã lỗi SMTP khi message rỗng; kiểm lại qua Mailpit
````text
server/.env.test đã có (DATABASE_URL tới CSDL test). Mailpit đang chạy (SMTP localhost:1025, API http://localhost:8025).
KHÔNG in nội dung .env hay .env.test.
1. Sửa services/reminders.js: khi gửi lỗi, last_error = err.message nếu có, không thì err.code (vd. ECONNREFUSED), không thì
   "Lỗi gửi thư không rõ."; vẫn cắt 500 ký tự, không trả ra API. KHÔNG sửa server/test/, docs/api/, seed, schema.
2. Trong server/ chạy: node --env-file=.env --env-file=.env.test --test --test-concurrency=1 test/*.test.js → báo pass/fail.
3. Làm lại bước 3–6 của Prompt 28b trên CSDL app: seed, start nền ghi PID, tạo GS-1024 đã cọc (script tạm ngoài repo),
   npm run reminders lần 1 → phải gửi 1 thư; GET http://localhost:8025/api/v1/messages → báo số thư, người nhận, tiêu đề, nội dung
   thư mới nhất (mã booking, giờ, "GradStudio, Phòng B — " + địa chỉ); npm run reminders lần 2 → gửi 0 thư (nhắc Đã gửi không gửi
   lại); GET /api/reminders của linh → r-GS-1024 Đã gửi.
4. Kiểm sửa ở bước 1: dừng Mailpit KHÔNG được — thay vào đó chạy một lần npm run reminders với SMTP_PORT=1 đặt trong môi trường
   tiến trình (không sửa .env) sau khi tạo một nhắc đến hạn mới (seed lại + tạo lại GS-1024), rồi truy vấn last_error của nhắc đó
   (chỉ đọc) → phải là ECONNREFUSED hoặc thông báo lỗi, không rỗng.
5. Dừng đúng PID; npm run seed lại; xoá script tạm. Không commit.
Báo ngắn từng bước và git diff --stat.
````

## Prompt 29 — Test: ADMIN tài khoản admin, cài đặt; S4 superadmin (red)
````text
Đọc CLAUDE.md, docs/api/README.md (mục 3, 4, 5), docs/api/11-admin.md, docs/pa3/po-decisions.md (số 1), docs/pa4/po-decisions.md
(C4, C13), docs/pa4/rubric.pdf (tiêu chí 5, S4), server/test/helpers.js.
CHỈ tạo server/test/admin.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js
(cần helper mới thì DỪNG và báo). Supertest, tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại,
không .skip/.only/todo, giá trị từ hợp đồng.

Viết test:
1. "ADMIN accounts": superadmin GET /api/admins có thao; tạo admin mới → 201, đăng nhập được ngay với vai trò admin; gửi kèm
   "role":"superadmin" → tài khoản mới vẫn là admin; email trùng → 409; thiếu tên và mật khẩu ngắn → 400 fields.name, fields.password;
   mật khẩu mới không lưu dạng chữ.
2. "ADMIN settings": superadmin đọc cài đặt (weekday 08:00–20:00, weekend 07:30–20:00, 24 giờ); cập nhật weekend đóng 21:00 → 200;
   weekday đóng trước mở → 400 fields["openingHours.weekday"]; reminderHoursBefore 0 → 400.
3. "ADMIN reminder setting applies to new reminders only": đổi reminderHoursBefore 48 → nhắc đã có giữ sendAt cũ (C13).
4. "S4 superadmin endpoints": thao tạo admin → 403, đổi cài đặt → 403, cài đặt không đổi; linh → 403; không token → 401.

Chạy file test trên CSDL trong DATABASE_URL: phải ĐỎ vì chưa có endpoint. In tên test và lý do đỏ. Không commit.

````

## Prompt 30 — ADMIN: tài khoản admin, cài đặt hệ thống
````text
Đọc CLAUDE.md, docs/api/README.md, docs/api/11-admin.md, docs/pa4/po-decisions.md (C4, C13), server/test/admin.test.js.
Làm cho mọi test trong server/test/admin.test.js xanh, đúng hợp đồng 11-admin.md.
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy sai: DỪNG và báo.
Mật khẩu băm bằng bcryptjs; vai trò của tài khoản mới luôn là admin, bỏ qua role trong body; zod với khoá lỗi có dấu chấm theo hợp đồng.
Truy vấn chỉ $1…; vai trò từ token.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs --only 11-admin.md — 0 FAIL.
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 30b 
````text
Đăng nhập phải khớp cách lưu email: POST /api/auth/login chuyển email sang chữ thường trước khi tra (giống services/admin.js).
Gửi tay: superadmin tạo admin với email "Quan@GradStudio.test" → đăng nhập bằng "Quan@GradStudio.test" và bằng
"quan@gradstudio.test" đều 200. KHÔNG sửa server/test/, docs/api/, seed, schema. Chạy toàn bộ test với --env-file=.env.test → 0 fail.
Seed lại CSDL app nếu đã thử trên đó. KHÔNG in nội dung .env hay .env.test. Không commit. Báo ngắn.
````

## Prompt 31 — Test: S3 CORS chỉ theo CORS_ORIGIN; rà soát S1, S4 trên mọi endpoint (red)
````text
Đọc CLAUDE.md, docs/api/ (tất cả), docs/pa4/rubric.pdf (S1, S3, S4), server/src/app.js, server/test/helpers.js.
CHỈ tạo server/test/security.test.js. KHÔNG sửa server/src/, server/scripts/, server/db/, docs/api/, helpers.js.
Quy ước mới cho S3: createApp({ corsOrigin }) — khi có corsOrigin (đọc từ biến CORS_ORIGIN, mặc định không có) thì chỉ đúng origin đó
nhận Access-Control-Allow-Origin; không có thì không có header CORS nào. Chưa có tuỳ chọn này nên test có corsOrigin đỏ — lý do hợp lệ.
Tên test bắt đầu bằng mã, mỗi test có request phải thành công, tự seed lại, không .skip/.only/todo.

Viết test:
1. "S3 no CORS by default": GET /api/catalogue và OPTIONS /api/auth/login với Origin: http://attacker.example → không có
   Access-Control-Allow-Origin.
2. "S3 only the configured origin": createApp({ corsOrigin: 'http://localhost:4173' }) → Origin http://localhost:4173 nhận đúng giá trị đó
   (không phải "*"); Origin http://attacker.example → không có header.
3. "S1 sweep": với MỌI tham số query, tìm kiếm, lọc, sắp xếp mà docs/api có (liệt kê trong test), gửi "' OR '1'='1",
   "'; DROP TABLE users; --" → 400 hoặc kết quả không thừa, không bao giờ 500; tham số sort ngoài danh sách cho phép (nếu hợp đồng có
   sort) → 400; cuối test linh vẫn đăng nhập được.
4. "S4 sweep": mọi endpoint bảo vệ trong bảng README → không token → 401 (lặp qua bảng, thay :id bằng id có thật); các request S4 của
   rubric (customer2 với GS-1024 và c-linh; staff3 với việc và ảnh GS-1024 — tạo GS-1024 đã cọc qua API; linh với tạo/đổi/hủy booking
   và link; thao với tạo admin và cài đặt; không token hoặc customer2 mở ảnh GS-1024) → 403/404 (401 khi không token), không đổi gì.

Chạy file test: test S3 có corsOrigin phải ĐỎ; các test S1/S4 có thể xanh ngay vì đã làm ở các cặp trước — in rõ test nào đỏ, test nào
xanh và vì sao. Không commit.

````

## Prompt 32 — S3: CORS chỉ theo CORS_ORIGIN; sửa các lỗ S1, S4 rà soát thấy
````text
Đọc CLAUDE.md, docs/api/README.md, docs/pa4/rubric.pdf (S1, S3, S4), server/test/security.test.js.
Làm cho mọi test trong server/test/security.test.js xanh.
KHÔNG sửa server/test/, docs/api/, server/scripts/seed.js, server/db/schema.sql. Thấy sai: DỪNG và báo.
- createApp({ corsOrigin }): không dùng gói cors; tự đặt Access-Control-Allow-Origin chỉ khi Origin đúng bằng corsOrigin (kèm Vary: Origin,
  trả lời OPTIONS); index.js truyền config.corsOrigin đọc từ CORS_ORIGIN trong config.js; thêm CORS_ORIGIN= (để trống, có chú thích)
  vào server/.env.example.
- Lỗ S1/S4 test tìm thấy: sửa ở service/route tương ứng (truy vấn $1…, kiểm quyền trong câu truy vấn), không sửa test.
Chạy npm test (TOÀN BỘ) — xanh. Seed + start + node tools/contract-check.mjs — toàn bộ 0 FAIL (chạy nối tiếp trên một server: nếu
FAIL chỉ vì trạng thái từ file trước, kiểm lại bằng --only từng file trên seed mới và báo kết quả).
In git diff --stat và git diff -- server/test docs/api (phải TRỐNG). Liệt kê điểm bạn tự quyết. Không commit.

````

## Prompt 33 — Khảo sát front end so với server thật

````text
Đọc CLAUDE.md, FRONTEND.md, docs/api/README.md và mục ## Changes của mọi file docs/api/*.md (các thay đổi từ PA#3 sang PA#4),
docs/pa4/po-decisions.md, docs/pa4/rubric.pdf (phần front end / luồng), toàn bộ client/ (src, cấu hình build, package.json),
server/src/config.js, server/.env.example.
KHÔNG sửa file nào. Chỉ đọc và báo.

Báo theo đúng các mục:
1. Cách client gọi API hiện nay: file nào, địa chỉ gốc lấy từ đâu (biến môi trường, proxy, cứng), token lưu ở đâu, xử lý lỗi thế
   nào, đang trỏ tới mock hay server.
2. Cách chạy client cùng server thật: cổng của client (dev, preview), có cần CORS_ORIGIN hay proxy của công cụ build không;
   VNP_RETURN_URL phải trỏ tới đâu để VNPay quay về trang kết quả của client. Đề xuất MỘT cách, nêu lý do.
3. Bảng "việc phải sửa" — mỗi dòng: màn/route, file, hiện làm gì, hợp đồng PA#4 yêu cầu gì, dòng hợp đồng. Ít nhất soát:
   - VNPay: tạo lần thanh toán trả redirectUrl → chuyển hướng; trang /thanh-toan/ket-qua gửi query lên POST /api/payments/vnpay-return
     rồi hiện kết quả; bỏ POST /api/payments/:id/result và /test-payment;
   - 401 → về đăng nhập kèm thông báo, giữ trang định quay lại nếu FRONTEND.md có quy định;
   - ảnh: GET /api/bookings/:code/photos/:photoId/file cần token → tải bằng fetch thành blob, hiện bằng object URL, thu hồi khi rời màn;
   - POST /api/messages từ trang dịch vụ (không gửi conversationId); hiện hội thoại mà server trả về;
   - đề xuất "Đã thay thế"; 409 đề xuất, đổi giờ, tạo booking hiện reasons + suggestions;
   - tạo booking: 3 ô chọn makeupStaffId, shootStaffId (theo đề xuất), editStaffId (thợ chụp bất kỳ) và roomId;
   - nút bị khoá kèm lý do (đổi giờ, hủy, thanh toán, chọn ảnh, thêm link, Nhận ảnh) theo điều kiện hợp đồng;
   - việc của booking đã hủy hiện "Booking đã hủy";
   - trạng thái nhắc "Gửi lỗi" (thay "Lỗi gửi" trong statuses.js và mọi chỗ khác);
   - cài đặt: giờ mở cửa tách ngày thường / cuối tuần;
   - FRONTEND.md: mục Routes còn "bao" → customer2; tài khoản demo; cách chạy với server thật.
   Thêm mọi chỗ khác bạn thấy lệch (tên trường, mã lỗi, trạng thái).
4. Chia bảng ở mục 3 vào Prompt 34–38 theo kế hoạch: 34 lớp API + 401 + lỗi + ảnh blob + bỏ /test-payment; 35 VNPay; 36 hội thoại,
   đề xuất, tạo booking; 37 việc, ảnh, nhắc, Admin, cài đặt; 38 FRONTEND.md + dist. Việc nào không vừa thì nói.
5. Mock server của PA#3: giữ hay bỏ, ảnh hưởng gì tới FRONTEND.md và contract-check. Đề xuất.
6. CẦN TÔI QUYẾT: đánh số, mỗi mục có các phương án và phương án bạn đề xuất.
Không chạy server, không commit.
````

## Prompt 34 — Lớp gọi API
````text
Đọc CLAUDE.md, FRONTEND.md, docs/api/README.md (mục 3 dạng lỗi, mục 4 token), báo cáo khảo sát ở Prompt 33 (dòng của Prompt 34) và
các quyết định của tôi: <dán quyết định cho mục 2, 5 và các mục F của Prompt 33>.
Làm các dòng của Prompt 34 trong bảng khảo sát:
- Địa chỉ server theo cách đã chốt (không ghi cứng trong component); mọi request qua một module API.
- Mọi request có token gửi Authorization: Bearer; 401 ở bất kỳ request có token nào → xoá token, về trang đăng nhập kèm thông báo
  "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." (hoặc câu FRONTEND.md ghi); không lặp vô hạn ở chính trang đăng nhập.
- Đọc lỗi theo dạng chung {error: {code, message, fields}}: hiện message; fields hiện cạnh đúng ô nhập.
- Hàm tải ảnh có token thành blob + object URL, thu hồi URL khi component rời màn; mọi <img> ảnh booking dùng hàm này.
- Bỏ route /test-payment và mọi code chỉ phục vụ nó.
KHÔNG sửa server/, docs/api/. Không thêm gói npm mới trừ khi thật cần (nêu lý do trong mục E; không gói có install script).

TỰ KIỂM (bắt buộc, làm hết rồi mới báo; không commit):
1. git diff -- server docs/api phải TRỐNG.
2. Trong client/: npm run build → không lỗi. Có script lint thì chạy, không lỗi mới.
3. Chạy thật: trong server/ kiểm cổng trống, npm run seed, npm start nền (ghi PID); chạy client theo cách đã chốt (ghi PID). Bằng curl
   gửi đúng các request mà phần vừa sửa gửi đi (method, path, header, body) → mã như hợp đồng. Dừng ĐÚNG hai PID; npm run seed lại.
4. Tìm còn sót: chuỗi "test-payment", địa chỉ ghi cứng (localhost:3001 trong src), fetch ngoài module API → báo kết quả.
KHÔNG in nội dung .env hay .env.test.
BÁO CÁO CUỐI (đúng mẫu, tiếng Việt, ngắn):
A. File tạo/sửa. B. Kết quả tự kiểm (lệnh → kết quả). C. git diff -- server docs/api. D. Lỗi bạn tự gây ra và đã sửa.
E. Điểm bạn tự quyết (kèm lý do, dòng hợp đồng/FRONTEND.md). F. CẦN TÔI QUYẾT (có thì không tự chọn).
G. BƯỚC BẤM TAY cho tôi: tối đa 8 dòng — tài khoản, đường dẫn, bấm gì, thấy gì.
H. Nháp AI-LOG theo mẫu (Công cụ / Yêu cầu / Giữ lại / Đã sửa / Loại bỏ / Tự làm: "<để tôi điền>" / Ghi chú / Đã kiểm tra).
````

## Prompt 35 — Thanh toán VNPay

````text
Đọc CLAUDE.md, FRONTEND.md, docs/api/07-payments.md (toàn bộ, kể cả ## Changes), docs/pa4/po-decisions.md (C1, C2, C3), báo cáo
khảo sát Prompt 33 (dòng của Prompt 35), module API từ Prompt 34.
Làm:
- Nút trả cọc 30% / trả 70%: POST tạo lần thanh toán → chuyển cả trang sang redirectUrl (window.location.assign). Nút khoá kèm lý do
  khi hợp đồng nói không trả được (đang có lần Chờ thanh toán còn hạn — hiện giờ hết hạn; 70% chưa đủ điều kiện A1 — nêu điều thiếu).
- Route /thanh-toan/ket-qua: đọc toàn bộ query vnp_* nguyên văn, gửi POST /api/payments/vnpay-return (không token, đúng body hợp đồng),
  hiện kết quả theo câu trả lời: thành công giữ chỗ; thành công nhưng giờ bị chiếm (cọc bảo lưu); thất bại; hết hạn; chữ ký sai.
  Có nút về booking. Tải lại trang hoặc gửi lại → hiện cùng kết quả (server đã idempotent), không lỗi.
- Không tự tính hay hiển thị số tiền khác số server trả.
KHÔNG sửa server/, docs/api/.

TỰ KIỂM (bắt buộc, làm hết rồi mới báo; không commit):
1. git diff -- server docs/api phải TRỐNG.
2. Trong client/: npm run build → không lỗi.
3. Chạy thật (server seed + start nền, client; ghi PID): tạo GS-1024 qua curl đến bước Chờ cọc của linh; tạo lần cọc → lấy redirectUrl,
   kiểm vnp_ReturnUrl trỏ đúng route /thanh-toan/ket-qua của client; dựng query kết quả thành công ký như server/test/helpers.js
   (signVnp, vnp_PayDate giờ thật), gọi đúng request mà trang kết quả gửi → 200 slotHeld true; gửi lại → cùng kết quả. Script tạm để
   ngoài repo, xoá sau. Dừng đúng PID; seed lại.
4. Nếu VNP_RETURN_URL trong server/.env không trỏ tới route client: KHÔNG sửa .env — ghi giá trị cần đặt (không kèm bí mật) vào mục F.
KHÔNG in nội dung .env hay .env.test.
BÁO CÁO CUỐI: A–H như Prompt 34. Mục G phải có bước trả cọc bằng thẻ test VNPay sandbox (tôi tự bấm).
````

## Prompt 35b 
````text
Không sửa file nào. Chuẩn bị dữ liệu để tôi bấm tay VNPay sandbox: trong server/ kiểm cổng trống, npm run seed, npm start nền (ghi
PID); qua HTTP thật tạo GS-1024 Chờ cọc 30% cho linh (thao đề xuất 14:00 ngày 2026-10-24 cho c-linh, Mai, Tuấn, Phòng B → linh đồng
ý → thao tạo booking, Hà chỉnh ảnh). Dừng đúng PID. KHÔNG seed lại sau đó (tôi cần GS-1024). Script tạm ngoài repo, xoá sau.
KHÔNG in nội dung .env. Báo ngắn: mã từng request, trạng thái GS-1024.
````

## Prompt 36 — Hội thoại, đề xuất, tạo booking
````text
Đọc CLAUDE.md, FRONTEND.md, docs/api/03-conversations.md, 04-schedule.md, 05-proposals.md, 06-bookings.md (kể cả ## Changes),
docs/pa4/po-decisions.md (A2, A3, A5, B2, B3, C4–C7, C11), báo cáo khảo sát Prompt 33 (dòng của Prompt 36), module API từ Prompt 34.
Làm:
- Trang dịch vụ: khách gửi tin bằng POST /api/messages (không gửi conversationId), sau đó mở hội thoại server trả về. Yêu cầu đặt chụp
  gửi POST /api/booking-requests như hợp đồng.
- Khách nhắn vào hội thoại Hoàn thành: ô nhập khoá kèm lý do, hoặc hiện câu 409 của server.
- Tin đề xuất: hiện trạng thái Chờ trả lời / Đã đồng ý / Đã từ chối / Đã thay thế; nút đồng ý / từ chối chỉ ở đề xuất đang chờ.
- Admin đề xuất giờ, đổi giờ, tạo booking: 409 hiện danh sách reasons và các suggestions (bấm gợi ý điền lại giờ).
- Tạo booking: theo đề xuất đã đồng ý; 3 ô makeupStaffId (chỉ khi có makeup), shootStaffId (điền sẵn theo đề xuất), editStaffId (chọn
  trong các thợ chụp) và roomId; hội thoại đã có booking thì không cho tạo, kèm lý do.
- Nút đổi giờ, hủy khoá kèm lý do theo điều kiện hợp đồng (trạng thái booking, việc chụp đã bắt đầu, lần thanh toán còn hạn).
KHÔNG sửa server/, docs/api/.

TỰ KIỂM (bắt buộc, làm hết rồi mới báo; không commit):
1. git diff -- server docs/api phải TRỐNG.
2. Trong client/: npm run build → không lỗi.
3. Chạy thật (seed + start nền, client; ghi PID): bằng curl gửi đúng các request các màn này gửi đi, theo thứ tự luồng: customer2 gửi
   yêu cầu đặt chụp → thao đề xuất → khách đồng ý → thao tạo booking với 3 nhân viên → 201; đề xuất trùng giờ → 409 có reasons,
   suggestions. Dừng đúng PID; seed lại.
KHÔNG in nội dung .env hay .env.test.
BÁO CÁO CUỐI: A–H như Prompt 34.
````

## Prompt 36b
````text
Theo quyết định 6(a) ở Prompt 33: trong BookingForm, makeupStaffId, shootStaffId, roomId hiện dạng chỉ đọc theo đề xuất đã đồng ý
(không phải <select>); chỉ editStaffId là ô chọn trong các thợ chụp (mặc định thợ chụp). Body vẫn gửi đủ 4 trường. KHÔNG sửa server/,
docs/api/. TỰ KIỂM: build và lint không lỗi; git diff -- server docs/api trống. Không commit. Báo ngắn.
````

## Prompt 37 — Việc, ảnh, nhắc, Admin, cài đặt
````text
Đọc CLAUDE.md, FRONTEND.md, docs/api/08-reminders.md, 09-jobs.md, 10-photos.md, 11-admin.md (kể cả ## Changes),
docs/pa4/po-decisions.md (A1, C8–C13), báo cáo khảo sát Prompt 33 (dòng của Prompt 37), module API từ Prompt 34.
Làm:
- Việc nhân viên: việc của booking đã hủy hiện "Booking đã hủy", không cho cập nhật; việc bị khoá (C8, C11) hiện lý do; trạng thái
  đổi theo thứ tự bất kỳ.
- Ảnh: tải ảnh lên (lỗi 400/413 hiện câu của server), bộ ảnh hiện bằng blob (Prompt 34); khách chọn 1–giới hạn của gói, danh sách
  khoá sau khi trả 70%; Admin thêm link (https); khách Nhận ảnh. Mỗi nút khoá kèm lý do theo điều kiện hợp đồng.
- Nhắc lịch: trạng thái "Gửi lỗi" (statuses.js và mọi chỗ còn "Lỗi gửi").
- Superadmin: danh sách và tạo Admin (lỗi từng trường); cài đặt giờ mở cửa tách ngày thường / cuối tuần và số giờ nhắc (lỗi khoá có
  dấu chấm như openingHours.weekday hiện cạnh đúng ô).
KHÔNG sửa server/, docs/api/.

TỰ KIỂM (bắt buộc, làm hết rồi mới báo; không commit):
1. git diff -- server docs/api phải TRỐNG.
2. Trong client/: npm run build → không lỗi. Tìm chuỗi "Lỗi gửi" trong client/src → không còn.
3. Chạy thật (seed + start nền, client; ghi PID): bằng curl gửi đúng các request các màn này gửi đi: tuan đổi việc j-1023-shoot;
   tuan tải PNG nhỏ vào GS-1023; customer2 lưu ảnh chọn GS-1023; superadmin đọc/đổi cài đặt; superadmin tạo Admin → mã như hợp đồng.
   Dừng đúng PID; seed lại.
KHÔNG in nội dung .env hay .env.test.
BÁO CÁO CUỐI: A–H như Prompt 34.
````

## Prompt 38 — FRONTEND.md, build lại dist, kiểm cả luồng
````text
Đọc CLAUDE.md, FRONTEND.md, docs/api/README.md, docs/pa4/rubric.pdf (phần front end, luồng, cách người chấm chạy), các báo cáo
Prompt 33–37.
Làm:
- FRONTEND.md: cách chạy client với server thật (lệnh, cổng, biến môi trường, CORS_ORIGIN hoặc proxy theo cách đã chốt,
  VNP_RETURN_URL cần đặt — không kèm bí mật); mục Routes thay "bao" bằng customer2 và cập nhật route mới (/thanh-toan/ket-qua),
  bỏ /test-payment; bảng Demo accounts giữ nguyên định dạng (contract-check đọc bảng này); ghi chú mock (theo quyết định Prompt 33).
- Build lại client theo cách FRONTEND.md ghi; commit thư mục build nếu PA#3 đã commit nó (giữ đúng thói quen repo).
KHÔNG sửa server/, docs/api/.

TỰ KIỂM (bắt buộc, làm hết rồi mới báo; không commit):
1. git diff -- server docs/api phải TRỐNG.
2. npm run build trong client/ → không lỗi; dist mới khớp src (không còn "test-payment", "Lỗi gửi").
3. Chạy thật đúng như FRONTEND.md mới hướng dẫn (seed + start server, client; ghi PID), đi trọn luồng bằng curl theo thứ tự rubric:
   khách gửi yêu cầu → Admin đề xuất → khách đồng ý → Admin tạo booking → khách cọc (kết quả ký như helpers.js) → nhắc (npm run
   reminders, nếu Mailpit đang chạy) → nhân viên làm việc, tải ảnh → khách trả 70% → khách chọn ảnh → Admin thêm link → khách Nhận ảnh.
   Mỗi bước báo mã nhận được. Dừng đúng PID; seed lại; xoá script tạm.
4. node tools/contract-check.mjs (toàn bộ, trên seed mới, server chạy nền ghi PID) → báo kết quả; dừng đúng PID.
KHÔNG in nội dung .env hay .env.test.
BÁO CÁO CUỐI: A–H như Prompt 34. Mục G = danh sách bấm tay TRỌN LUỒNG qua giao diện (tôi tự đi một lần, kể cả thẻ test VNPay).
````

## Prompt 39 — Tools: check-each chạy contract-check từng file trên seed mới
````text
Đọc CLAUDE.md, docs/api/README.md (mục 5 cách chấm: seed lại và khởi động lại trước MỖI file), tools/contract-check.mjs (chỉ đọc,
KHÔNG sửa), server/package.json, docs/pa4/rubric.pdf (phần chấm hợp đồng).
CHỈ tạo tools/check-each.mjs và thêm một đoạn ngắn "Kiểm hợp đồng từng file" vào chỗ repo đang ghi cách chạy contract-check (FRONTEND.md
hoặc README gốc). KHÔNG sửa server/, client/, docs/api/, tools/contract-check.mjs.

tools/check-each.mjs (Node ESM, chỉ dùng module có sẵn của Node, không thêm gói):
1. Chạy từ gốc repo: node tools/check-each.mjs [--only <file>.md]. Thứ tự: README.md trước, rồi docs/api/*.md theo bảng chữ cái.
2. Với MỖI file: npm run seed trong server/ (chờ xong, mã thoát 0); khởi động node --env-file=.env src/index.js (cwd server/), ghi
   PID; chờ GET /api/health 200 (tối đa 15 giây; cổng lấy từ dòng PORT= trong server/.env, KHÔNG in các dòng khác); chạy
   node tools/contract-check.mjs --only <file>; ghi kết quả; dừng ĐÚNG PID đó (Windows: taskkill /PID <pid> /T /F; máy khác: kill),
   chờ cổng trống.
3. Cổng đã bận trước khi bắt đầu → dừng, báo rõ, không giết tiến trình của người khác.
4. Cuối: bảng tóm tắt file → PASS/FAIL (số ví dụ), tổng; mã thoát 0 khi mọi file 0 FAIL, 1 khi có FAIL, 2 khi lỗi môi trường.
5. Ctrl+C giữa chừng → dừng server đang chạy rồi thoát.
6. Không bao giờ in nội dung server/.env.

TỰ KIỂM (bắt buộc, làm hết rồi mới báo; không commit):
1. git diff --stat → chỉ tools/check-each.mjs (mới) và một file tài liệu cách chạy.
2. Chạy node tools/check-each.mjs → báo bảng tóm tắt; tổng phải bằng kết quả từng file ở Prompt 38 (118/118).
3. Chạy node tools/check-each.mjs --only 07-payments.md → chỉ một file.
4. Thử cổng bận: tự mở một server ở cổng đó, chạy script → phải dừng kèm thông báo; rồi dừng đúng PID server thử.
5. Sau khi chạy: không còn tiến trình node src/index.js nào do script để lại; npm run seed lại.
BÁO CÁO CUỐI (tiếng Việt, ngắn): A. File tạo/sửa. B. Kết quả tự kiểm. C. git diff --stat. D. Lỗi bạn tự gây ra và đã sửa.
E. Điểm bạn tự quyết. F. CẦN TÔI QUYẾT (có thì không tự chọn). G. Lệnh để tôi tự chạy. H. Nháp AI-LOG (Công cụ / Yêu cầu / Giữ lại /
Đã sửa / Loại bỏ / Tự làm: "<để tôi điền>" / Ghi chú / Đã kiểm tra).
````

## Prompt 40 — Docs: BACKEND.md đủ 10 mục theo rubric, có dẫn chứng
````text
Đọc docs/pa4/rubric.pdf (TẤT CẢ phần nói về BACKEND.md: tên và nội dung 10 mục, và các tiêu chí chấm), CLAUDE.md, docs/api/README.md,
docs/pa4/po-decisions.md, docs/pa3/po-decisions.md, FRONTEND.md, AI-LOG.md (mục ## PA#4), brief.md (các prompt PA#4), toàn bộ server/
(src, scripts, db, test, package.json, .env.example), tools/check-each.mjs, git log --oneline từ tag pa3-submitted tới HEAD.
CHỈ tạo/sửa BACKEND.md ở gốc repo. KHÔNG sửa file nào khác.

Viết BACKEND.md đúng 10 mục, ĐÚNG tên và thứ tự rubric yêu cầu (rubric không ghi tên → mục F). Quy tắc:
- Mọi khẳng định có dẫn chứng: đường dẫn file (và hàm), tên test chính xác, mã commit ngắn, hoặc dòng hợp đồng/PO. Không viết điều
  không có trong repo.
- Cách chạy trên máy sạch: npm ci --ignore-scripts trong server/ và client/, tạo CSDL, .env từ .env.example, đặt marking.env cho VNP_*,
  npm run seed, npm start, npm test với CSDL test (.env.test là bản đủ biến của .env, đổi DATABASE_URL), npm run reminders với Mailpit,
  client preview 4173, node tools/check-each.mjs. Bảng biến môi trường: tên, bắt buộc hay không, ví dụ (giá trị giữ chỗ, KHÔNG giá
  trị thật).
- R1–R9 và S1–S5: bảng — mã, luật/lỗ hổng, cách làm (file/hàm), test chứng minh (file + tên test).
- Thời gian: APP_NOW cho "hôm nay" nghiệp vụ, đồng hồ thật cho hạn thanh toán 15 phút và thời điểm ghi; nêu lý do.
- Đồng thời: các chỗ khoá (FOR UPDATE, SKIP LOCKED, pg_advisory_xact_lock theo ngày), lỗi nào chúng chặn.
- Mục quyết định của nhóm: quyết định KHÔNG có trong đề/PO mà nhóm tự chốt khi làm (lấy từ AI-LOG "Đồng ý các điểm trợ lý tự quyết"
  và docs/api ## Changes), mỗi dòng: quyết định — lý do — nơi thể hiện. Tách rõ với câu trả lời của PO (dẫn A1…C13).
- Test viết trước: bảng 12 cặp commit test (red) → commit code, lấy từ git log; ghi đính chính về .env.test (AI-LOG Prompt 28).
- Việc chưa làm / giới hạn: ghi thật (vd. không dùng VNPay IPN vì máy chấm offline; ca cọc bị chiếm giờ chưa bấm thử trên giao diện).
- Tiếng Việt, ngắn gọn, dùng bảng khi liệt kê. Không chép nguyên văn hợp đồng.

TỰ KIỂM (bắt buộc, làm hết rồi mới báo; không commit):
1. git diff --stat → chỉ BACKEND.md.
2. Mọi đường dẫn file trong BACKEND.md tồn tại; mọi tên test trích dẫn có trong server/test (tìm đúng chuỗi); mọi mã commit trích dẫn
   có trong git log; số endpoint khớp bảng README mục 6. Dùng script tạm ngoài repo, xoá sau.
3. Không có giá trị bí mật: không chuỗi nào trùng giá trị trong server/.env (so trong script, KHÔNG in giá trị); không có email cá nhân
   ngoài tài khoản demo.
4. Chạy thử các lệnh không phá dữ liệu trong mục cách chạy (npm test với --env-file=.env.test, node tools/check-each.mjs --only
   README.md) → báo kết quả.
BÁO CÁO CUỐI: A–H như Prompt 39; thêm I. Danh sách chỗ tôi NÊN tự đọc kỹ (chỗ bạn không chắc, chỗ suy luận).
````

## Prompt 41 — Docs: sửa BACKEND.md theo góp ý
````text
Sửa BACKEND.md theo danh sách dưới đây. CHỈ sửa BACKEND.md.
Trả lời mục F của Prompt 40:
1. Link bài PO đã điền trong docs/pa3/po-decisions.md và docs/pa4/po-decisions.md — dẫn link và ngày từ hai file đó vào mục 9, bỏ "chưa
   có link" ở mục 9 và 10.
2. Thẻ test NCB ở mục 8: tôi đã dùng thành công khi bấm tay (Prompt 36, 38) — ghi "đã dùng được trong bài bấm tay của nhóm".
3. .env.test nay có UPLOAD_DIR=uploads-test (đã .gitignore): sửa mục 2 (hướng dẫn tạo .env.test: thêm dòng này) và bỏ giới hạn
   "UPLOAD_DIR dùng chung" ở mục 10.
4. Nhóm một người: Nguyễn Hoài Phú — 22120269. Mục 1 ghi đúng như vậy.
Góp ý của tôi:
5. Rút gọn mục 5.2: mỗi R/S giữ tối đa 2 request tiêu biểu, phần còn lại trỏ tên test; không bỏ request nào máy chấm cần để thấy
   luật (nêu trong báo cáo những request đã bỏ).
Mỗi góp ý: sửa đúng chỗ, không viết lại phần khác. Góp ý nào sai so với repo → KHÔNG sửa, đưa vào mục F kèm dẫn chứng.
TỰ KIỂM: lặp lại bước 1–3 của Prompt 40 (đường dẫn, tên hàm, tên test, mã commit, số endpoint, bí mật); nếu sửa 5.2 thì chạy lại các
request còn giữ trên seed mới, 0 FAIL; dừng đúng PID, seed lại. KHÔNG in nội dung .env hay .env.test. Không commit.
BÁO CÁO CUỐI: A–H như Prompt 39; mục A liệt kê từng góp ý → đã sửa ở đâu; nêu số dòng BACKEND.md trước và sau.
````

## Prompt 42 — Kiểm: chạy bản sạch theo BACKEND.md như người chấm
````text
Kiểm repo như người chấm, KHÔNG sửa file nào trong repo.
1. git status phải sạch (báo nếu không). Tạo bản sạch NGOÀI repo: git archive --format=zip HEAD -o ..\gradstudio-clean.zip, giải nén
   vào ..\gradstudio-clean (xoá thư mục cũ nếu có). Bản này chỉ có file đã commit — đúng như zip nộp.
2. Làm ĐÚNG từng bước BACKEND.md mục 2 (cách chạy) trong ..\gradstudio-clean, theo nguyên văn, không tự thêm bước. Riêng:
   - CSDL dùng tên mới gradstudio_clean và gradstudio_clean_test (tạo mới), để không đụng CSDL đang dùng;
   - giá trị bí mật (mật khẩu CSDL, JWT_SECRET, VNP_*) lấy từ server/.env của repo hiện tại, ghi vào .env của bản sạch bằng script,
     KHÔNG in ra; mọi giá trị khác lấy đúng từ .env.example theo hướng dẫn;
   - cổng phải trống trước khi chạy; ghi PID mọi tiến trình mình khởi động.
3. Trong bản sạch chạy và báo kết quả:
   - npm ci --ignore-scripts trong server/ và client/ (mã thoát, cảnh báo);
   - npm run seed hai lần liên tiếp (lần hai vẫn mã 0, dữ liệu giống lần một);
   - npm start → GET /api/health 200;
   - test với CSDL test theo hướng dẫn → pass/fail;
   - node tools/check-each.mjs → bảng tóm tắt;
   - client build + preview 4173 → GET / 200, đăng nhập linh qua proxy 200;
   - server thiếu JWT_SECRET → dừng mã khác 0;
   - npm run reminders trên seed → mã 0.
4. Dừng ĐÚNG các PID mình khởi động. Để nguyên ..\gradstudio-clean và hai CSDL mới cho tôi tự bấm thử.
BÁO CÁO CUỐI (tiếng Việt, ngắn):
A. Bảng: bước BACKEND.md → lệnh đã chạy → kết quả.
B. Chỗ BACKEND.md SAI hoặc THIẾU (lệnh sai, thiếu bước, thiếu biến, file không có trong bản sạch) — mỗi chỗ: dòng BACKEND.md, đã gặp
   gì, đề xuất sửa. Đây là phần quan trọng nhất.
C. File cần có mà thiếu trong bản sạch (chưa commit).
D. Lệnh để tôi tự chạy server và client trong ..\gradstudio-clean.
E. Nháp AI-LOG (Công cụ / Yêu cầu / Giữ lại / Đã sửa / Loại bỏ / Tự làm: "<để tôi điền>" / Ghi chú / Đã kiểm tra).
````

## Prompt 43 — Kiểm: mỗi commit test đỏ tại chính nó, commit code sau làm xanh
````text
KHÔNG sửa file nào trong repo, KHÔNG đổi nhánh hay HEAD của repo.
1. Từ git log (pa3-submitted..HEAD) lập danh sách các commit có tiêu đề bắt đầu "Test:" và commit code ngay sau làm test đó xanh
   (theo BACKEND.md mục 5.5 và file test mà commit thêm/sửa).
2. Với MỖI cặp: git worktree add ngoài repo (..\gradstudio-audit) tại commit test; chép server/.env.test của repo hiện tại vào
   worktree (KHÔNG in nội dung; KHÔNG commit); npm ci --ignore-scripts trong server/ của worktree (dùng lại cache nếu được);
   chạy node --env-file=.env.test --test --test-concurrency=1 test/<file test của cặp> → PHẢI có ít nhất một test đỏ; ghi lý do đỏ
   (404 / thiếu export / giá trị). Rồi checkout worktree sang commit code → chạy lại file đó → PHẢI xanh hết. Ghi lại.
   Lưu ý: ở commit cũ .env.test có thể thiếu biến mà code lúc đó chưa cần — không sao; nếu server không khởi động được vì THIẾU biến
   thì ghi rõ, đó là đỏ SAI lý do.
3. Xong: git worktree remove, xoá thư mục tạm; CSDL test seed lại. Repo chính vẫn ở HEAD, git status như trước.
BÁO CÁO CUỐI (tiếng Việt, ngắn):
A. Bảng: cặp | commit test | đỏ? lý do | commit code | xanh? — gồm cả cặp CONV 18b/18c và S2 VNPay (fab960f).
B. Cặp nào KHÔNG đạt (test xanh ở commit test, đỏ sai lý do, hoặc code không làm xanh) — dẫn chứng.
C. So với bảng 5.5 của BACKEND.md: khớp / chỗ lệch.
D. Nháp AI-LOG.
````

## Prompt 44 — Kiểm: đối chiếu từng yêu cầu rubric PA#4 với repo, bảng honesty adjustment, chỗ trống trong AI-LOG và brief
````text
KHÔNG sửa file nào. Đọc docs/pa4/rubric.pdf và mọi tài liệu đề PA#4/brief GradStudio trong docs/ (kể cả danh sách kiểu "Fix these", "must",
"bắt buộc", "Not done", bảng điều chỉnh trung thực). Lập bảng: MỖI yêu cầu → đạt / chưa đạt → dẫn chứng (file, test, commit) hoặc lý do.
Không bỏ yêu cầu nào, kể cả yêu cầu về front end, tên file nộp, marking.env, BACKEND.md, commit. Thêm: chép nguyên bảng điều chỉnh trung
thực (honesty adjustment) của rubric nếu có. Tìm '<[^>]+>' trong mục # PA#4 của AI-LOG.md và brief.md: liệt kê dòng nào là chỗ trống thật.
Báo ngắn, tiếng Việt. Không commit.
````

## Prompt 45 — Docs: sửa đường dẫn hoa/thường, link PO PA#3, tiêu đề AI-LOG, câu cũ trong self-assessment
````text
Sửa các mục Prompt 44 tìm ra. KHÔNG sửa server/, client/, tools/, docs/api/ ví dụ.
1. Đường dẫn hoa/thường: trong git thư mục là docs/PA3, docs/PA4. Thay "docs/pa3/" → "docs/PA3/" và "docs/pa4/" → "docs/PA4/" trong BACKEND.md,
   SELF_ASSESSMENT_REPORT.md, FRONTEND.md, CLAUDE.md, README gốc (nếu có), docs/api/*.md (chỉ phần chữ/link, không đổi ví dụ request/answer).
   KHÔNG sửa brief.md (là prompt đã gửi) và các mục cũ trong AI-LOG.md. Liệt kê số chỗ đã thay theo từng file.
2. BACKEND.md §9.1: dẫn link và ngày bài PO PA#3 từ docs/PA3/po-decisions.md; §10: bỏ dòng "link PO PA#3 chưa có".
3. AI-LOG.md: đổi tiêu đề "# PA#4" thành "## PA#4" (các tiêu đề con của từng mục nếu đang là "##" thì hạ thành "###" cho đúng cấp; chỉ trong
   phần PA#4). Dòng 996 (Prompt 8, 8b) "Tự làm: [copy .env.example → .env … npm test — ghi kết quả]" → "Tự làm: tạo server/.env từ
   .env.example, chạy seed hai lần, start, thử thiếu JWT_SECRET, npm test trên gradstudio_test (kết quả lúc đó không ghi lại).".
4. SELF_ASSESSMENT_REPORT.md tiêu chí 9: thay lý do (b) "còn chỗ trống <…>" bằng "(b) vài mục được điền muộn, sau lượt làm, và một dòng 'Tự làm'
   của Prompt 8 không ghi lại kết quả". GIỮ I claim 8 và tổng 92 (tên file 22120269_92.zip không đổi).
TỰ KIỂM: tìm lại "docs/pa3", "docs/pa4" (chữ thường) trong các file đã sửa → 0; mọi link docs/PA3, docs/PA4 trỏ tới file có thật; tổng điểm vẫn
92. git diff --stat. Không commit. Báo ngắn.
````

## Prompt 46 — Khảo sát: harness hiện có so với rubric PA#5
````text
KHÔNG sửa file nào. Đọc docs/ (rubric PA#5 nếu đã chép vào repo; nếu chưa, tôi dán nội dung sau), CLAUDE.md, AI-LOG.md, package.json của
server/ và client/, mọi file cấu hình lint/format/test, .github/ (nếu có), .git/hooks (hook đang bật), git remote -v.
Báo theo mục:
1. Gate hiện có: formatter, linter, test, type check, CI, pre-commit — mỗi gate: tool, file cấu hình, lệnh, chạy ở đâu, commit thêm nó
   (git log --diff-filter=A -- <file cấu hình>), có commit/lần chạy nào nó từng đỏ không (dẫn chứng: AI-LOG, commit sửa ngay sau). Gate nào
   CHƯA có.
2. Remote GitHub: có không, tên repo, đã push tới commit nào; Actions đã từng chạy chưa.
3. Lịch sử CLAUDE.md: git log --follow -p -- CLAUDE.md — bảng: ngày, commit, dòng thêm/sửa/xoá, lý do (khớp được với mục AI-LOG hoặc sự cố
   nào không).
4. Ứng viên sự cố cho mục Self-review (ít nhất 6, từ ít nhất 2 milestone PA#2/PA#3/PA#4): trợ lý làm sai gì, cái gì bắt được (gate, test,
   CI, trình duyệt ở một độ rộng, DevTools, đọc diff), commit sửa (mã ngắn, có thật), luật đã thêm sau đó hoặc chưa. Đánh dấu sự cố nào do
   gate TỰ ĐỘNG bắt (ESLint, test, contract-check). Gợi ý tìm: AI-LOG các mục Đã sửa/Loại bỏ.
5. AI-LOG: có đủ phần PA#2, PA#3, PA#4 không; định dạng các trường; số commit chạm AI-LOG.md theo từng milestone (git log --format="%ad %h %s"
   --date=short -- AI-LOG.md).
6. Cổng do người làm: các bước không hoàn tác được bằng một lệnh (seed xoá CSDL, push, tag, nộp, gửi email thật, thanh toán ngoài sandbox) —
   đang được chặn/ghi lại ở đâu (never list, AI-LOG "Tự làm", Tool: none).
7. Bí mật: quét git log --all -p tìm khoá/mật khẩu thật (KHÔNG in giá trị); .env.example có đủ biến, không giá trị thật.
8. Đề xuất kế hoạch thêm gate: formatter check (Prettier: lệnh, file bỏ qua — client/dist, docs?), ESLint cho server, script chạy từ gốc
   repo, workflow CI (PostgreSQL service, biến môi trường giả — test không cần bí mật thật), thứ tự commit để mỗi gate đỏ thật một lần trước
   khi xanh. Gói thêm phải không có install script.
9. CẦN TÔI QUYẾT: đánh số, mỗi mục có phương án và đề xuất.
Không commit.
````

## Prompt 47 — Log: khôi phục mục PA#2, PA#3 bị trình định dạng viết lại (sự cố H)
````text
Đang ở nhánh master. CHỈ sửa AI-LOG.md.
1. Khôi phục NGUYÊN VĂN phần PA#2 theo `git show pa2-submitted:AI-LOG.md` và phần PA#3 theo `git show pa3-submitted:AI-LOG.md` (thay đúng
   hai phần đó, từng byte, kể cả tiêu đề và ký tự *, _, <h1>, JWT_SECRET, VNP_*). Không đụng phần PA#4 ngoài bước 2.
2. Phần PA#4: 15 tiêu đề bị thụt 2 dấu cách → bỏ đúng khoảng trắng đầu dòng để thành heading lại. Không đổi chữ nào khác. Không sửa nội dung
   hay chỗ trống của mục cũ.
3. Thêm ở CUỐI phần PA#4 một mục mới có ngày hôm nay (đúng mẫu: Công cụ / Yêu cầu / Giữ lại / Đã sửa / Loại bỏ / Tự làm / Ghi chú / Đã kiểm
   tra), nội dung:
   - sự cố: một trình định dạng Markdown đã viết lại AI-LOG trong commit 720a415 (commit JOB), đổi mục PA#2/PA#3 đã nộp và làm 15 tiêu đề
     PA#4 bị thụt; phát hiện khi so `git diff -w pa3-submitted HEAD -- AI-LOG.md` (Prompt 47);
   - đã khôi phục nguyên văn theo tag, sửa khoảng trắng 15 tiêu đề;
   - đính chính mục "2026-12-07 — Kiểm yêu cầu nộp": mục đó được commit ngày 16/12 (4b7280a) và ghi đã đổi tiêu đề "# PA#4" và điền chỗ trống
     của Prompt 8, nhưng HEAD lúc đó chưa đổi — tiêu đề PA#4 <giữ "# PA#4" hay đổi — xem bước 4>; chỗ trống không điền vào mục cũ;
   - bổ sung các chỗ trống […] ở dòng 28, 883, 918, 954, 996, 1013: <tôi điền kết quả thật hoặc "không ghi lại kết quả" cho từng dòng>;
   - lý do commit 5b523f2 (luật không đọc trọn rubric.pdf): <tôi điền>.
4. Tiêu đề cấp của phần PA#4: rubric PA#4 ghi "## PA#4". Nếu các phần PA#2, PA#3 (sau khôi phục) dùng "## PA#2", "## PA#3" thì đổi "# PA#4" →
   "## PA#4" và hạ các tiêu đề mục của PA#4 cho đúng cấp; ghi việc này trong mục mới ở bước 3.
TỰ KIỂM: phần PA#2 khớp từng byte với pa2-submitted, phần PA#3 khớp với pa3-submitted (so bằng script, báo kết quả); phần PA#4 chỉ khác bản HEAD
ở khoảng trắng đầu dòng tiêu đề, cấp tiêu đề và mục mới (git diff -w); git diff --stat chỉ AI-LOG.md. Không commit. Báo ngắn.
````

## Prompt 48 — Rules: luật mới rút từ sự cố, mỗi luật một commit
````text
CHỈ sửa CLAUDE.md. Làm TỪNG luật dưới đây, mỗi luật xong thì DỪNG, in git diff CLAUDE.md và message commit đề xuất
("Rules: <luật> (incident <X>: <commit>)"), chờ tôi commit và gõ "tiếp". Mỗi luật 1–2 dòng, cụ thể cho GradStudio, đặt đúng mục.
1. Mục mới "Lệnh" (đặt đầu file): format:check, lint, test, chạy từ gốc repo — chính xác như sẽ ghi trong HARNESS.md (nếu script gốc chưa có
   thì ghi lệnh hiện tại theo thư mục và đánh dấu sẽ cập nhật).
2. Never: không export hằng/hàm khác component từ file .jsx có component (sự cố A — react-refresh/only-export-components, lặp ở Prompt 10, 14,
   15, 34).
3. Never: chỉ chạy test với --env-file=.env.test; không chạy npm run seed hay test trên CSDL app (sự cố G; seed xoá schema).
4. Never: không định dạng lại AI-LOG.md, brief.md; không sửa mục AI-LOG cũ — đính chính là dòng mới có ngày (sự cố H, 720a415).
5. Never: không commit, push, tag, không gửi email qua SMTP ngoài localhost:1025, không gọi VNPay ngoài sandbox (cổng người).
6. Never (server): thiếu biến bí mật nào (JWT_SECRET, VNP_TMN_CODE, VNP_HASH_SECRET) thì server phải dừng (sự cố I, fab960f).
Giữ file ngắn (đọc được trong 2 phút). Không thêm luật chung chung.
````

## Prompt 49 — Gate: thêm Prettier format check
````text
CHỈ tạo/sửa: package.json ở gốc (mới), package-lock.json ở gốc, .prettierrc.json, .prettierignore, .gitignore (nếu cần cho node_modules gốc).
KHÔNG chạy prettier --write. KHÔNG sửa code nào.
1. package.json gốc: "private": true; devDependencies: prettier (ghim đúng phiên bản); scripts:
   - "format:check": "prettier --check client/src server/src server/scripts tools/check-each.mjs"
   - "format:write": cùng phạm vi với --write
   - "lint": "npm --prefix client run lint"   (server thêm sau)
   - "test": "npm --prefix server test"
2. .prettierrc.json: singleQuote true, printWidth 120; overrides cho client/** semi false, server/** và tools/** semi true — chọn để khớp phong cách
   hiện có, ít thay đổi nhất. .prettierignore: client/dist, **/package-lock.json, docs/, mock/, *.md, *.html, css/, server/test/,
   tools/contract-check.mjs, server/uploads*.
3. Kiểm gói không có install script: npm view prettier scripts; tìm "hasInstallScript" trong package-lock.json gốc → không có.
4. Ở gốc: npm ci --ignore-scripts; npm run format:check → ghi lại mã thoát và SỐ file bị báo (đây là lần đỏ thật đầu tiên). Không sửa để xanh.
TỰ KIỂM: git diff --stat / git status chỉ các file ở mục "CHỈ"; không file code nào đổi. Không commit.
BÁO CÁO: lệnh → mã thoát, số file chưa đúng định dạng (vài tên file ví dụ); message commit đề xuất "Gate: add Prettier format check (red: <N> files
not yet formatted)".
````

## Prompt 50 — Gate: CI chạy format check, lint, test trên mỗi lần push
````text
CHỈ tạo .github/workflows/ci.yml. KHÔNG sửa code, test, cấu hình khác.
Workflow "CI": on push và pull_request; một job ubuntu-latest:
- services.postgres: image postgres:17, POSTGRES_PASSWORD=postgres, POSTGRES_DB=gradstudio_test, cổng 5432, health check pg_isready.
- env (giá trị GIẢ, không bí mật thật): DATABASE_URL=postgres://postgres:postgres@localhost:5432/gradstudio_test, JWT_SECRET (chuỗi giả ≥ 32 ký
  tự, ghi rõ "ci-only"), VNP_TMN_CODE, VNP_HASH_SECRET giả, VNP_URL sandbox, VNP_RETURN_URL http://localhost:4173/thanh-toan/ket-qua, APP_NOW
  như .env.example, UPLOAD_DIR=uploads-test, SMTP_HOST=localhost, SMTP_PORT=1025, MAIL_FROM như .env.example, và mọi biến bắt buộc khác của
  config.js.
- steps: checkout; setup-node 22 có cache npm (cache-dependency-path cả ba package-lock); npm ci --ignore-scripts ở gốc, client/, server/;
  cp server/.env.example server/.env (script test cần file; biến của job thắng vì --env-file không ghi đè biến có sẵn); rồi ĐÚNG các lệnh
  từ gốc: npm run format:check; npm run lint; npm test. Mỗi lệnh một step có tên.
Không dùng continue-on-error, không || true — mọi step phải có thể đỏ.
TỰ KIỂM: kiểm cú pháp YAML (đọc lại, hoặc npx --yes yaml-lint nếu có mạng); liệt kê biến config.js đọc và đối chiếu đủ trong env. Không commit,
không push. Báo: file, các step, biến đã đặt; message commit đề xuất.
````

## Prompt 51 — Format: áp dụng Prettier (thay đổi cơ học)
````text
Ở gốc: npm run format:write. KHÔNG sửa gì khác. Sau đó: npm run format:check (mã 0); npm run lint (mã 0); trong server/ chạy
node --env-file=.env.test --test --test-concurrency=1 test/*.test.js → cùng số test pass như trước; trong client/ npm run build → mã 0.
Kiểm không có thay đổi logic: liệt kê file đổi; xác nhận server/test/ không đổi (git diff --stat -- server/test trống). KHÔNG in nội dung .env.
Không commit. Báo ngắn.
````

## Prompt 52 — Test: S2 phân biệt server tự thoát với thoát do test kill (lỗi chỉ hiện trên Linux/CI)
````text
CI (Linux) lần #2 (a743800): hai test fail — "S2 the server stops without JWT_SECRET" và "S2 the server stops without VNPay secrets", lỗi
"server đã thoát (mã 0): GradStudio API lắng nghe cổng …", "0 !== null", duration ~2147 ms. Giả thuyết: ở ca bí mật hợp lệ, test kill tiến
trình sau 2 giây; trên Linux kill() gửi SIGTERM và src/index.js bắt SIGTERM rồi thoát mã 0; trên Windows kill() tắt ngang nên mã là null.
1. Xác nhận giả thuyết: chỉ ra đoạn xử lý SIGTERM/SIGINT trong server/src/index.js (dòng) và đoạn kill + kiểm mã thoát trong
   server/test/auth.test.js (dòng). Không đúng → DỪNG, báo nguyên nhân thật.
2. Đúng → CHỈ sửa server/test/auth.test.js, đúng hai test đó, tối thiểu: đặt cờ (vd. killedByTest = true) ngay trước khi test kill; điều kiện
   đạt = tiến trình KHÔNG thoát trước lúc test kill (dù mã thoát sau kill là null hay 0). Giữ nguyên mọi assertion khác (ca thiếu biến, ca
   "short": phải thoát mã khác 0, output có tên biến). KHÔNG sửa server/src/, không .skip, không nới thời gian.
3. Chứng minh test vẫn đỏ được: tạm thời (không commit) làm server tự thoát ở ca hợp lệ (vd. thêm process.exit(0) sau listen trong một bản sao
   tạm ngoài repo, hoặc biến môi trường thử) → test phải fail; rồi bỏ thay đổi tạm.
TỰ KIỂM: git diff --stat chỉ server/test/auth.test.js; trong server/ chạy node --env-file=.env.test --test --test-concurrency=1 test/auth.test.js
→ xanh; toàn bộ test → 0 fail. KHÔNG in nội dung .env. Không commit.
BÁO CÁO: dòng xử lý SIGTERM, diff của test, kết quả bước 3; message commit đề xuất.
````

## Prompt 53 — Gate: ESLint cho server, cấm template literal có biểu thức trong query()
````text
Làm HAI PHẦN, dừng giữa hai phần. KHÔNG sửa server/test/, client/, docs/. KHÔNG in nội dung .env.

PHẦN 1 — thêm gate (để nó đỏ thật):
1. server/package.json: devDependencies eslint, @eslint/js, globals (ghim phiên bản; kiểm không có install script: npm view <gói> scripts, tìm
   hasInstallScript trong server/package-lock.json); script "lint": "eslint src scripts".
2. server/eslint.config.js (flat config): js.configs.recommended; languageOptions globals.node, sourceType module; luật:
   - "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }];
   - "no-restricted-syntax": ["error",
       { selector: "CallExpression[callee.name='query'] > TemplateLiteral[expressions.length>0]", message: "SQL phải dùng $1…, không ghép
         chuỗi bằng ${} (sự cố F, 1158f25)" },
       { selector: "CallExpression[callee.property.name='query'] > TemplateLiteral[expressions.length>0]", message: <như trên> }].
   Phạm vi src và scripts; server/test không lint (giữ luật không sửa test — ghi lý do trong báo cáo).
3. package.json gốc: "lint": "npm --prefix client run lint && npm --prefix server run lint". CI không cần sửa (đã chạy npm run lint từ gốc;
   kiểm lại bước npm ci đã có ở server/).
4. Bỏ dòng "// eslint-disable-next-line no-unused-vars" ở server/src/middleware/error.js (KHÔNG đổi gì khác trong file).
5. Chạy npm ci --ignore-scripts trong server/, rồi npm run lint ở gốc → ghi mã thoát và từng lỗi (mong đợi: no-unused-vars ở tham số next của
   error.js; nếu có lỗi khác thì liệt kê, KHÔNG sửa).
6. Chứng minh luật SQL bắt được sự cố F: git worktree add ..\gradstudio-lintcheck aafde8a (ngoài repo), chép server/eslint.config.js và cài eslint
   vào worktree tạm (không commit), chạy eslint trên db/settings.js, db/users.js → phải báo no-restricted-syntax; ghi output; gỡ worktree.
Báo phần 1 (lệnh → kết quả, output bước 6, message commit đề xuất "Gate: add ESLint for server (red: …)") rồi DỪNG, chờ tôi gõ "tiếp".

PHẦN 2 — sửa cho xanh (chỉ sau khi tôi gõ "tiếp"): sửa đúng các lỗi lint của PHẦN 1 trong server/src, server/scripts (với next: đổi thành _next),
không thêm eslint-disable, không tắt luật. npm run lint ở gốc → mã 0; toàn bộ test với --env-file=.env.test → 0 fail; npm run format:check → mã 0.
Báo diff và message commit đề xuất.
````

## Prompt 53b — Gate/Rules: npm test đọc .env.test; mục Lệnh khớp script gốc
````text
Làm BA PHẦN, mỗi phần xong thì DỪNG, in diff và message commit đề xuất, chờ tôi commit và gõ "tiếp". KHÔNG in nội dung .env, .env.test.

PHẦN 1 — gate (server/package.json, .github/workflows/ci.yml):
- server/package.json: script "test" → node --env-file=.env.test --test --test-concurrency=1 test/*.test.js (chỉ đổi tên file env).
- ci.yml: bước chép env đổi thành cp server/.env.example server/.env.test (biến của job vẫn thắng). Không đổi step nào khác.
- Chạy ở gốc: npm test → 0 fail (dùng server/.env.test của máy); xác nhận CSDL app không bị đụng (đếm dòng bảng bookings của CSDL trong server/.env
  trước và sau — truy vấn chỉ đọc).
- Message đề xuất: "Gate: npm test reads server/.env.test so tests can never drop the app database (incident G); CI copies .env.example to .env.test".

PHẦN 2 — CLAUDE.md:
- Mục "Lệnh" (thay dòng 3–5): npm ci --ignore-scripts (gốc, client/, server/); npm run format:check; npm run lint; npm test (đọc server/.env.test:
  bản đủ biến của .env, DATABASE_URL trỏ gradstudio_test); kiểm hợp đồng node tools/check-each.mjs; CI chạy đúng format:check, lint, test trên mỗi
  push. Tối đa 6 dòng, bỏ chữ "chưa có script".
- Dòng 64–65: sửa cho khớp: test chỉ chạy bằng npm test (đã đọc .env.test), không --env-file=.env; seed CSDL app là việc của tôi.
- Message đề xuất: "Rules: Commands section uses the root scripts; test rule matches npm test reading .env.test".

PHẦN 3 — BACKEND.md: các chỗ hướng dẫn chạy test (BACKEND.md dòng ~33, ~49 và mọi chỗ nhắc npm test / --env-file=.env.test) cho khớp lệnh mới.
Không đổi phần khác. Message đề xuất: "Docs: BACKEND.md test command matches npm test reading .env.test".
````

Prompt tiếp theo của 53b (sau khi trợ lý báo máy chấm chỉ có server/.env):
````text
Đồng ý thêm server/scripts/test.js và cho npm test gọi nó, NHƯNG bỏ điều kiện "CSDL rỗng" (máy chấm có thể đã chạy seed trước npm test):
- có server/.env.test → chỉ dùng file đó;
- không có → dùng server/.env;
- luôn in một dòng "npm test: dùng <tên file env>" (không in nội dung); thiếu cả hai file → thoát mã 1 kèm thông báo.
Nạp file env bằng cờ --env-file=<file> của node khi gọi node --test (không đọc tay, không in giá trị). Giữ nguyên --test-concurrency=1, test/*.test.js.
CI: đổi lại thành cp server/.env.example server/.env (thử đúng đường của máy chấm). Chỉ thêm module có sẵn của Node.
TỰ KIỂM:
(1) máy này có .env.test → npm test ở gốc 0 fail, dòng in ra là .env.test, số dòng bookings của CSDL app không đổi (truy vấn chỉ đọc);
(2) bản sao tạm ngoài repo không có .env.test, chỉ có .env trỏ một CSDL test → npm test chạy được, dòng in ra là .env;
(3) không có cả hai → mã 1.
npm run format:check và npm run lint mã 0. Dừng cho tôi commit trước khi sửa CLAUDE.md và BACKEND.md.
````

## Prompt 54 — Docs: HARNESS.md đủ 7 mục theo rubric PA#5
````text
Đọc docs/PA5/rubric.pdf (mục "What HARNESS.md must contain" và 6 tiêu chí), CLAUDE.md, AI-LOG.md (toàn bộ), package.json gốc, client/ và
server/ package.json, .github/workflows/ci.yml, server/eslint.config.js, client/eslint.config.js, .prettierrc.json, .prettierignore,
server/scripts/test.js, báo cáo Prompt 47 trong AI-LOG, git log --oneline (toàn bộ), git log --follow -p -- CLAUDE.md.
CHỈ tạo HARNESS.md ở gốc repo. KHÔNG sửa file khác. Tiếng Việt, ngắn gọn, dùng bảng.

Quy tắc: mọi commit nhắc tới phải có thật và git show của nó phải đúng điều HARNESS.md nói; mọi lần chạy CI dẫn bằng số lần chạy và commit (tôi
bổ sung URL sau, để chỗ <URL CI #n>). Không viết điều không có trong lịch sử. Chỗ nào yếu thì ghi thật (vd. CI chỉ có từ PA#5; lint client chưa
từng đỏ trên CI).

1. Team: Nguyễn Hoài Phú — 22120269 — toàn bộ GradStudio (PA#2 trang tĩnh, PA#3 front end + hợp đồng + mock, PA#4 server, PA#5 harness).
2. The gates: bảng mỗi gate một dòng — kiểm gì, công cụ, lệnh (từ gốc), chạy ở đâu (tay / trợ lý trong lượt / CI), commit thêm, một lần đỏ
   (commit hoặc lần chạy CI). Gồm: Prettier format:check; ESLint (client + server, có luật cấm ${} trong query()); test node:test + supertest
   (npm test, server/scripts/test.js chọn .env.test hoặc .env); contract-check (node tools/check-each.mjs, chạy tay, cần server và CSDL); CI.
   Ghi chú: server/test/ không định dạng (luật không sửa test); *.md không định dạng (sự cố H); không có pre-commit hook.
3. How to run them: từ bản sạch — git clone, git checkout final; npm ci --ignore-scripts ở gốc, client/, server/; tạo CSDL PostgreSQL 17 rỗng;
   cp server/.env.example server/.env và đặt DATABASE_URL (biến khác giữ chỗ là đủ cho test); rồi ĐÚNG các lệnh trùng CLAUDE.md và ci.yml:
   npm run format:check, npm run lint, npm test. Contract-check (tuỳ chọn, cần seed + server). Link Actions: <URL Actions> (repo private — ảnh
   checks/ci-runs.png).
4. Rules file timeline: mỗi commit đổi CLAUDE.md một dòng — ngày, commit, dòng thêm/sửa/xoá (trích ngắn), lý do (sự cố ở mục 5, mục AI-LOG, hoặc
   quyết định). Lấy đủ từ git log --follow; ghi thật những dòng không có lý do ghi lại (5b523f2 theo mục đính chính trong AI-LOG).
5. Self-review: 5–6 sự cố, từ ít nhất 2 milestone, ít nhất 2 do gate tự động bắt. Mỗi sự cố: trợ lý làm sai gì (cụ thể), cái gì bắt được, commit
   sinh lỗi (nếu có), commit sửa, luật thêm sau đó (commit, dòng timeline) hoặc vì sao không cần. Ứng viên:
   - S2 trên Linux: test chờ mã thoát null sau khi tự kill, server bắt SIGTERM thoát 0 — CI #2 (a743800) đỏ 67/69, sửa ở commit Prompt 53;
   - A: export hằng từ file component — ESLint react-refresh, lặp ở Prompt 10, 14, 15, 34; luật ở Prompt 49;
   - F: ${} trong SQL ở db/settings.js, db/users.js (aafde8a) — trợ lý tự grep, sửa 1158f25; nay thành luật ESLint (Prompt 54, đã chứng minh bắt
     được aafde8a);
   - G: test chạy nhầm trên CSDL app (--env-file sau không ghi đè) — luật Prompt 49, gate Prompt 54b;
   - H: trình định dạng Markdown viết lại AI-LOG ở 720a415 — phát hiện bằng git diff -w với tag (Prompt 47), khôi phục ở commit Prompt 48, luật
     Prompt 49, .prettierignore *.md;
   - c2854d2: đổi script test làm hỏng npm test trên bản sạch của máy chấm — phát hiện khi đọc BACKEND.md và rubric, sửa bằng wrapper;
   - (PA#3) C: useApiData trắng trang khi path đổi — script Chrome headless bắt, sinh ở ee0db5c, sửa f019e58.
   Chọn sự cố có commit rõ nhất; giữ đúng thứ tự thời gian.
6. Human gates: bảng — bước không hoàn tác bằng một lệnh (seed/DROP SCHEMA CSDL app; push; tag pa*-submitted, final; đóng zip và nộp; marking.env;
   email thật; thanh toán ngoài sandbox), ai làm, ghi ở đâu (commit author, dòng Never trong CLAUDE.md, mục AI-LOG Tool: none / Tự làm, CI không
   có bí mật). Việc không giao trợ lý và vì sao (quyết định PO, điền link PO, chấm điểm tự đánh giá, chọn phương án ở các mục "cần tôi quyết",
   push lên GitHub) — dẫn đúng mục AI-LOG. Rủi ro còn lại: mất server/.env.test thì npm test dùng .env. Bí mật: chưa từng commit (dẫn kết quả quét
   ở Prompt 47); .env.example chỉ có giá trị giữ chỗ.
7. What we would change: một đoạn — gate dựng đầu tiên ở dự án sau là CI chạy test trên Linux ngay từ ngày đầu (kèm .env.test đủ biến), lý do dựa
   trên sự cố S2 và G; nhắc thêm formatter từ đầu để tránh commit định dạng 58 file, và pre-commit hook.

TỰ KIỂM: script tạm ngoài repo (xoá sau): mọi mã commit trong HARNESS.md có trong git log; với mỗi sự cố, git show --stat của commit sửa có đúng file
được nói; các lệnh ở mục 3 giống hệt CLAUDE.md mục Lệnh và các step của ci.yml; không giá trị bí mật nào (so với server/.env, không in). git diff
--stat chỉ HARNESS.md. Không commit.
BÁO CÁO: A. Mục → số dòng. B. Kết quả tự kiểm. C. Chỗ yếu đã ghi thật. D. Chỗ tôi phải điền (<URL…>) hoặc tự xác nhận. E. Nháp AI-LOG.
````

## Prompt 55 — Gate: .gitattributes eol=lf; luật và tài liệu khớp npm test; cập nhật HARNESS.md
````text
Làm TỪNG PHẦN; mỗi phần xong thì DỪNG, in git diff và message commit đề xuất, chờ tôi commit và gõ "tiếp". KHÔNG in nội dung .env, .env.test.

PHẦN 1 — .gitattributes (gate): tạo .gitattributes: "* text=auto eol=lf"; *.png *.jpg *.jpeg *.webp *.gif *.ico *.pdf *.woff *.woff2 *.zip binary.
Chạy git add --renormalize . rồi git status: báo file nào đổi (mong đợi: không file nào, vì repo đã lưu LF). Kiểm bằng một bản clone THƯỜNG (không
-c core.autocrlf=false) của commit này ra thư mục tạm ngoài repo: npm ci --ignore-scripts ở gốc, client, server; npm run format:check → mã 0; báo kết
quả trước (108 file đỏ) và sau. Xoá thư mục tạm.
Message đề xuất: "Gate: .gitattributes forces LF so format:check passes on a normal Windows clone (108 files red before; caught by fresh-clone check)".

PHẦN 2 — CLAUDE.md, hai luật (mỗi luật một commit riêng, dừng sau mỗi luật):
(a) mục Lệnh / luật test: npm test dùng server/.env.test nếu có, không thì server/.env (đường của máy chấm); trên máy tôi phải luôn có
    server/.env.test; Never chạy npm test khi chỉ có .env của CSDL app.
(b) Never đổi lệnh hay cấu hình của một gate mà chưa chạy lại nó trên một bản clone thường theo HARNESS.md mục 3 (sự cố c2854d2 và CRLF).

PHẦN 3 — BACKEND.md: hướng dẫn chạy test khớp hành vi mới (máy chấm chỉ cần server/.env; .env.test chỉ cho máy làm việc). Chỉ đổi các dòng đó.

PHẦN 4 — HARNESS.md (chưa commit, vẫn đang sửa):
- mục 3: bỏ -c core.autocrlf=false, dùng git clone thường;
- mục 2: thêm .gitattributes vào ghi chú gate formatter;
- mục 4: thêm các dòng timeline cho commit Phần 2 (a), (b);
- mục 5: thêm sự cố CRLF (clone sạch trên Windows, format:check đỏ 108 file; bắt bởi lần chạy gate trên bản clone sạch; sửa ở commit Phần 1; luật
  Phần 2b); sự cố c2854d2 nay có luật Phần 2b;
- mục 6: giữ "tôi gắn tag, đóng zip, nộp"; thêm đổi visibility repo; để <lý do> ở hai việc không giao để tôi tự điền.
TỰ KIỂM phần 4: mọi mã commit có thật; lệnh mục 3 trùng CLAUDE.md và ci.yml. Không commit.
````