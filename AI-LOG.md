# AI-LOG.md — PA#2

## 2026-11-03 — Màn 1: index.html

- Tool: Claude (claude AI).
- Asked for: Prompt 1 trong brief.md — Màn 1 theo docs/pa1, kèm khối Quy tắc.
- Kept: header / main / footer, nav có aria-current ở "Dịch vụ"; ba
thẻ `<article>` gói chụp có `<h3>`; tin nhắn chat là `<ol>` có `<time>`; form chat
action="hoi-thoai.html" có label "Tin nhắn" hiển thị và nút submit "Gửi";
nav "Chuyển màn demo" gồm ba `<a href>`; chat là khối bình thường ở 360px,
nằm cạnh hero từ 1280px.
- Changed: không — lần trả lời đầu đạt .
- Rejected: không có. 
- By hand: không.

## 2026-11-03 — Màn 1: hero chưa khớp PA#1

- Tool: Claude (claude AI).
- Asked for: Prompt 2 trong brief.md.
- Lỗi của trợ lý: đặt cạnh docs/pa1/prototype/01-customer-services-chat.png ở
1280px thì thấy header là thanh nền nâu đặc nằm trên ảnh, trong khi PA#1 header
trong suốt đè lên ảnh; lớp phủ tối đều một màu nên ảnh đậm hơn nhiều so với
thiết kế.
- Kept: header position: absolute, nền trong suốt; hero có padding-top
bằng chiều cao header; gradient ngang 0.8 → 0.55 → 0.25 từ 1280px; lớp phủ đều
0.7 dưới 1280px vì chữ trải hết chiều ngang. `<header>` vẫn là con trực tiếp của
`<body>`, nằm ngoài `<main>` — tab Accessibility vẫn hiện "banner".
- Changed: [không thêm / vd. ở 768px h1 bị header che; yêu cầu
padding-top lấy từ biến chiều cao header].
- Rejected: không có.
- By hand: không.

## 2026-11-03 — Màn 2: hoi-thoai.html

- Tool: Claude (claude AI).
- Asked for: Prompt 3 trong brief.md — Màn 2 ở trạng thái "Linh đã chốt 14:00",
kèm khối Quy tắc.
- Kept: ba cột ở 1280px, hai cột ở 768px, một cột ở 360px theo thứ tự
chat → form booking → bảng lịch → gợi ý → danh sách khách; lịch tài nguyên là
`<table>` có `<caption>` nằm trong div.table-scroll, ô bận có chữ; form booking
action="lich-chup.html" với nút type="submit" "Tạo booking" và nút
type="button" "Gửi báo giá vào chat"; mọi trường có `<label>`, "Dịch vụ thêm"
nằm trong `<fieldset>`; avatar chữ cái đầu; tên khách dài xuống dòng ở 360px.
- Changed: không — lần trả lời đầu đạt .
- Rejected: không có.
- By hand: không.

## 2026-11-03 — Màn 3: lich-chup.html

- Tool: Claude (claude AI).
- Asked for: Prompt 4 trong brief.md — Màn 3, kèm khối Quy tắc.
- Kept: dải 7 ngày là `<ol>`, ngày 24 có aria-current="date"; timeline
`<ol>` với 09:00 trong `<del>`; hai `<dl>` cho chi tiết booking và giá (1.800.000đ,
540.000đ, 1.260.000đ); thẻ booking đứng trước lịch ở 360px, hai cột ở 1280px;
"Thanh toán cọc 30%" là type="button".
- Changed: không — lần trả lời đầu đạt.
- Rejected: không có.
- By hand: không.



## PA#3

## 2026-11-24 — File quy ước cho PA#3 (CLAUDE.md)

- Công cụ:  Claude CLI
- Yêu cầu: Dựa vào các file đã cung cấp viết lại file Claude.md cho PA#3
- Giữ lại (Kept): stack React + Vite + React Router, CSS thuần; mục API (chỉ gọi endpoint trong hợp đồng,
  đường dẫn tương đối `/api`); mục Never (không sửa `docs/api/`, `mock/`; không demo control; không ảnh người thật).
- Đã sửa (Changed): thay toàn bộ quy tắc PA#2 (trang tĩnh, không JavaScript); thêm mục Phạm vi để không sửa
  các trang PA#2 ở gốc repo.
- Loại bỏ (Rejected): Không.
- Tự làm (By hand):  không.

## 2026-11-24 — Hợp đồng: README và 01-auth (Prompt 1)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 1 trong brief.md — `docs/api/README.md` (base path, xác thực, dạng lỗi chung, Status values,
  bảng 31 endpoint), `docs/api/01-auth.md`, bảng Demo accounts trong `FRONTEND.md`.
- Giữ lại (Kept): Tất cả những gì trợ lý viết: base path, xác thực, dạng lỗi chung, Status values, `01-auth.md`
  với 5 ví dụ, bảng Demo accounts.
- Đã sửa (Changed): Không
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót: prompt còn nguyên dòng giữ chỗ `[dán bảng 31 endpoint ở bước 1.1]`, danh sách 31 endpoint không được dán.
  Trợ lý dừng đúng quy tắc CLAUDE.md, không tự đặt endpoint: bảng chỉ có 2 dòng auth kèm ghi chú `CHƯA ĐỦ`.
  Tôi không đọc kỹ phần này nên commit 5a00631 vẫn ghi "31-endpoint table" (không sửa lại history).
  Bảng được bổ sung lên 12 dòng ở commit 04169e6; còn thiếu 19 dòng.
- Đã kiểm tra: `git diff --stat` chỉ có `docs/api/README.md`, `docs/api/01-auth.md`, `FRONTEND.md`;
  `node tools/contract-check.mjs` không có lỗi cấu trúc (chỉ ECONNREFUSED vì chưa có mock);
  đối chiếu 2 dòng auth của bảng với `docs/pa3/po-decisions.md`.
- Đính chính (2026-11-24, sau Prompt 3): mục này ban đầu ghi bảng có 31 endpoint; đã sửa cho đúng nội dung file lúc commit.

## 2026-11-24 — Hợp đồng: 02-catalogue và 03-conversations (Prompt 2)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 2 trong brief.md — `docs/api/02-catalogue.md` (GET /api/catalogue) và
  `docs/api/03-conversations.md` (GET /api/conversations, GET /api/conversations/:id,
  POST /api/conversations/:id/messages, POST /api/booking-requests), 13 ví dụ đúng thứ tự trong prompt.
- Giữ lại (Kept): dạng lỗi chung `{"error": {"code", "message", "fields"}}`; trạng thái hội thoại tự chuyển,
  không có endpoint đặt trạng thái (PO #4); câu trả lời gửi tin trả `conversation.status` sau khi gửi;
  extras không có trường giá (PO #6), booking request không có ô giá; yêu cầu đặt chụp hiện trong hội thoại
  như tin `type: "request"` có `makeupStart` = `shootStart` − 60 phút; id và giờ gửi cố định (`m-linh-3`…, 17:30–17:33).
- Đã sửa (Changed): trợ lý tự bỏ một mục "Ví dụ: không gửi token" rỗng ở giữa file 03 (ví dụ 401 đã nằm cuối file theo thứ tự prompt).
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: trợ lý báo bảng endpoint trong `docs/api/README.md` (commit 5a00631) vẫn chỉ có 2 dòng auth,
  không có 5 endpoint của Prompt 2 — contract-check sẽ FAIL "không có trong bảng" cho các ví dụ này. Prompt 2 không cho sửa
  README nên chưa sửa; cần bổ sung bảng 31 dòng ở một yêu cầu riêng. Trợ lý cũng báo: tên `Linh` trong 01-auth lệch với
  `Nguyễn Thùy Linh` trong hội thoại; khách chưa có hội thoại chỉ mở được hội thoại qua POST /api/booking-requests.
- Điểm trợ lý tự quyết (chờ duyệt): thêm gói `pkg-ky-yeu-lop` và `pkg-cv-co-ban`; `shootTypes` theo dịch vụ;
  ảnh minh hoạ `/illustrations/*.svg`; 3 đánh giá tự viết; không kiểm tra ngày quá khứ; thứ tự kiểm tra 401 → 403 → 404 → 403 chủ → 400.
- Đã kiểm tra: `git status` chỉ có 2 file mới trong `docs/api/`; script node parse JSON của mọi khối `http` (0 lỗi, không có `…` trong body request);
  chưa chạy contract-check vì chưa có `mock/server.mjs`.

## 2026-11-24 — Hợp đồng: 04-schedule và 05-proposals (Prompt 3)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 3 trong brief.md — `docs/api/04-schedule.md` (GET /api/schedule, POST /api/schedule/check) và
  `docs/api/05-proposals.md` (POST /api/conversations/:id/proposals, POST /api/proposals/:id/answer), 11 ví dụ đúng thứ tự prompt,
  kèm ví dụ POST /api/bookings → 409 trước khi khách đồng ý.
- Giữ lại (Kept): kiểm tra trùng chỉ theo người và phòng (PO #10); check luôn 200 với `clash`, `reasons` bằng chữ, `suggestions`
  có `makeup {start,end,staff}` và `shoot {start,end,staff,room}`; giờ ngoài 08:00–20:00 → 400 `fields.shootStart`;
  proposal `Chờ khách trả lời` / `Đã đồng ý` / `Đã từ chối`, đề xuất là tin `type: "proposal"`; accept → hội thoại `Đã chốt lịch`
  (PO #4), decline → hội thoại không đổi; trả lời lần hai → 409.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện:
  - Trợ lý báo: tin nhắn cần thêm trường `proposal` (null với tin thường) nhưng ví dụ message trong `03-conversations.md` chưa có
    → contract-check sẽ FAIL các ví dụ của 03 khi mock trả trường này. Chưa sửa 03 vì Prompt 3 không cho; cần một yêu cầu riêng kèm dòng `## Changes`.
  - Bảng endpoint trong `docs/api/README.md` vẫn chỉ có 2 dòng auth; 4 endpoint mới và POST /api/bookings chưa có trong bảng.
  - Dữ liệu mẫu cho thấy 13:00 cũng trống (Mai rảnh từ 12:00), nên `suggestions` của ví dụ 09:00 là 13:00, 14:00, 15:00 chứ không bắt đầu ở 14:00;
    ví dụ 09:00 có thêm lý do thứ hai: Tuấn bận 10:00–12:00 trùng khung chụp 09:00–11:00.
- Điểm trợ lý tự quyết (chờ duyệt): khung `[start, end)`; booking Chờ cọc và đề xuất không làm bận; `staffIds` đúng 1 thợ chụp
  và 1 makeup khi có makeup; `shootStart` phút :00/:30; gợi ý tối đa 3, cùng người và phòng, bước 60 phút; câu chat của đề xuất và
  câu trả lời do máy chủ tạo theo mẫu; tạo đề xuất trùng lịch hoặc khi đã có đề xuất đang chờ → 409; không kiểm tra trùng lại khi khách trả lời.
- Đã kiểm tra: `git status` chỉ có 2 file mới trong `docs/api/` (và brief.md); script node: 11 request đều có answer ngay sau,
  JSON parse được, không có `…` trong body request; chưa chạy contract-check vì chưa có `mock/server.mjs`.

## 2026-11-24 — Hợp đồng: sửa 03 (trường `proposal`) và bảng endpoint README

- Công cụ: Claude CLI.
- Yêu cầu: "ok sửa cả hai luôn" — sửa hai thiếu sót trợ lý báo sau Prompt 3: thêm trường `proposal` vào tin nhắn
  trong `03-conversations.md`, và bổ sung bảng endpoint trong `docs/api/README.md`.
- Giữ lại (Kept): `message` có thêm `proposal` (object hoặc null), `type` có thêm `proposal`; 7 tin trong ví dụ của 03 có
  `"proposal": null`; bảng README từ 2 lên 12 dòng (01–05 và POST /api/bookings, ghi "06-bookings.md (chưa viết)" thay vì link
  tới file chưa có); mỗi file có một dòng `## Changes` ghi ngày, nội dung, lý do.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót còn lại: bảng vẫn thiếu 19 dòng so với 31 — danh sách 31 endpoint chưa được đưa cho trợ lý, trợ lý không tự đặt;
  ghi chú `CHƯA ĐỦ` trong README đã cập nhật số dòng còn thiếu. Mục log Prompt 1 và message của commit 5a00631 ghi "bảng 31 endpoint"
  là chưa đúng với nội dung file lúc đó (chỉ có 2 dòng).
- Đã kiểm tra: `git diff -- docs/api` chỉ đổi `03-conversations.md` và `README.md`; script node đối chiếu mọi ví dụ trong `docs/api/*.md`
  với bảng: 12 dòng, mọi ví dụ có trong bảng, mọi dòng có ví dụ, JSON parse được (0 lỗi); chưa chạy contract-check vì chưa có `mock/server.mjs`.

## 2026-11-24 — Hợp đồng: 06-bookings (Prompt 4)

- Công cụ: Claude CLI.
- Yêu cầu: tạo `docs/api/06-bookings.md` — POST /api/bookings, GET /api/bookings, GET /api/bookings/:code,
  PATCH /api/bookings/:code, POST /api/bookings/:code/cancel; 13 ví dụ đúng thứ tự (GS-1024 tạo ở ví dụ 1).
- Giữ lại (Kept): giá do máy chủ tính theo gói, cọc 30% / còn lại 70% (PO #6); booking mới `Chờ cọc 30%`, chưa giữ chỗ;
  đổi giờ không cần khách đồng ý lại, trùng → 409, trạng thái giữ nguyên (PO #5); chỉ Admin hủy, `Hoàn thành`/`Đã hủy` → 409,
  `paid` giữ khoản đã thu, không có trạng thái hoàn tiền (PO #3); tôi đồng ý toàn bộ điểm trợ lý tự quyết (thứ tự kiểm tra
  401 → 403 → 400 → 404 → 409 cho POST, dữ liệu GS-1021/1022, cọc làm tròn xuống 1.000đ, PATCH có `staffIds`/`roomId` tuỳ chọn…).
- Đã sửa (Changed): xem mục kế tiếp — 6 điểm lệch trợ lý báo được sửa ở một yêu cầu riêng.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: trợ lý báo 6 điểm: 4 endpoint bookings chưa có trong bảng README; 409 trùng lịch có thêm
  `reasons`/`suggestions` làm lệch "một dạng lỗi"; gói Kỷ yếu trong 02 (180 phút, 50 ảnh, giá theo người) lệch dữ liệu GS-1023
  (2 giờ, 30 ảnh) và không có số người để tính giá; `durationHours` (06) khác `durationMinutes` (02); 03 bỏ qua `price` còn 06 trả 400.
- Đã kiểm tra: script node — 13 request đều có answer, JSON parse được, số tiền mọi booking khớp 30%/70%/`paid`.

## 2026-11-24 — Hợp đồng: sửa 6 điểm lệch sau 06-bookings (Prompt 4b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 4b trong brief.md — 6 quyết định của tôi: (1) thêm 4 dòng bookings vào bảng README và đối chiếu bảng với danh sách 31 endpoint trong
  Prompt 1 của brief.md; (2) README mục 3 ghi 409 trùng lịch có `error.reasons`, `error.suggestions`, áp dụng cho 05 và 06;
  (3) gói Kỷ yếu thành trọn gói "Gói Kỷ yếu lớp · 35 học sinh", 120 phút, 30 ảnh, 12.250.000đ, không thêm headcount;
  (4) GS-1023 theo gói đó, tên "Hồ Gia Bảo" ở mọi file; (5) chỉ dùng `durationMinutes`; (6) gửi kèm `price`/`deposit`/`remainder`/`paid`
  ở POST /api/booking-requests và POST /api/bookings → 400, ghi quy tắc một lần trong README.
- Giữ lại (Kept): bảng README 12 → 16 dòng, POST /api/bookings nay link tới 06-bookings.md; README mục 3 có thêm "409 trùng lịch"
  và "Trường giá" (trợ lý đưa thêm PATCH /api/bookings/:code vào quy tắc trường giá vì 06 đã trả 400 ở đó); 02, 05, 06 sửa đúng 3–5;
  03 bỏ câu "trường lạ bị bỏ qua", thêm dòng lỗi 400 trường giá. Không thêm dòng `## Changes` (chưa có front end).
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: trợ lý không đối chiếu được với danh sách 31 endpoint vì Prompt 1 của brief.md chỉ có dòng giữ chỗ
  `[dán bảng 31 endpoint ở bước 1.1]`; trợ lý dừng, không tự đặt endpoint cho 07–11. Bảng còn thiếu 15 dòng. Tên "Hồ Gia Bảo" vốn đã đúng ở 03.
- Đã kiểm tra: `node tools/contract-check.mjs` — 42 ví dụ trong 7 file, "every endpoint in the table has an example (16/16)",
  42 FAIL đều là ECONNREFUSED (chưa có mock), không có lỗi cấu trúc; `git diff --stat` chỉ có 4 file trong `docs/api/` + 06 mới;
  `grep durationHours docs/api` không còn kết quả.

## 2026-11-24 — Hợp đồng: 07-payments và 08-reminders (Prompt 5)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 5 trong brief.md — `docs/api/07-payments.md` (POST /api/bookings/:code/payments, GET /api/payments/:id,
  POST /api/payments/:id/result) và `docs/api/08-reminders.md` (GET /api/reminders); chỉ được sửa mục Status values của README.
- Giữ lại (Kept): README mục 4 thêm "Lần thanh toán" (Chờ thanh toán / Thành công / Thất bại) và "Email nhắc lịch"
  (Đã lên lịch / Đã gửi / Lỗi gửi), đổi nhãn bảng cũ thành `booking.payments.<kind>.status` để không trùng tên với `payment.status`;
  `redirectUrl` là route `/test-payment/<id>`; thất bại giữ nguyên booking, có `message` (PO #7); cọc thành công kiểm tra lại người và phòng
  → `Đã đặt lịch`, `slotHeld: true`; trường hợp giờ đã bị chiếm (PO #8) chỉ mô tả, không có ví dụ; phần còn lại thành công không đổi
  trạng thái booking (PO #9); nhắc lịch gửi trước mốc sớm nhất 24 giờ, kênh `email` và `account`, hủy thì xoá (PO #3).
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: bảng endpoint README chưa có 4 endpoint mới (Prompt 5 chỉ cho sửa mục Status values), contract-check báo
  13 ví dụ "is not in the endpoint table" — cần bổ sung bảng ở một yêu cầu riêng.
- Điểm trợ lý tự quyết (chờ duyệt): `POST /api/payments/:id/result` do khách chủ booking gọi (trang thử chạy trong app với token khách);
  mọi câu trả lời kết quả có thêm `message`, kể cả khi thành công; `slotHeld` = booking đang giữ chỗ sau kết quả; `success` cho khoản đã
  trả qua lần khác hoặc booking đã hủy → 409; "đã chọn ảnh" = đã lưu ít nhất 1 ảnh; thêm `amount` vào các trường tiền bị từ chối (400);
  id nhắc lịch `r-<mã booking>`, `milestone` dạng "Makeup 13:00 · 24/10/2026", nhắc lịch của GS-1023 gửi 23/10 08:00.
- Đã kiểm tra: script node — 13 request đều có answer, JSON parse được, không có `…` trong body request; `node tools/contract-check.mjs`
  — 55 ví dụ trong 9 file, 16/16 dòng bảng có ví dụ, FAIL do ECONNREFUSED (chưa có mock) và 13 ví dụ ngoài bảng như trên.

## 2026-11-24 — Hợp đồng: 09-jobs, 10-photos, 11-admin (Prompt 6)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 6 trong brief.md — `docs/api/09-jobs.md` (GET /api/jobs, PATCH /api/jobs/:id), `docs/api/10-photos.md`
  (POST/GET /api/bookings/:code/photos, PUT selection, PUT final-link, POST receive), `docs/api/11-admin.md`
  (GET/POST /api/admins, GET/PUT /api/settings); 29 ví dụ đúng thứ tự prompt; không sửa file nào khác.
- Giữ lại (Kept): việc 3 trạng thái, chỉ sửa việc của mình, không đổi trạng thái booking (PO #2); upload `file` chỉ JPEG/PNG,
  ≤ 5 MB, viết bằng khối `sh` curl với `{{file:…}}`; gallery `{limit, selected, locked, photos}`; chọn tối đa `limit`, khoá sau khi trả 70% (PO #9);
  final-link phải `https://`; Nhận ảnh cần đủ 70% và link → booking và hội thoại `Hoàn thành` (PO #4); superadmin chỉ xem và tạo Admin (PO #1);
  cài đặt `openingHours` và `reminderHoursBefore` 1–168. Mảng 30/31 `photoIds` viết đủ trong body request.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: bảng endpoint README vẫn 16 dòng; 15 endpoint của 07–11 chưa có trong bảng (Prompt 5 và 6 đều không cho sửa bảng),
  contract-check báo 53 ví dụ "is not in the endpoint table". 16 + 15 = 31 — đây chính là danh sách 31 endpoint còn thiếu từ Prompt 1.
- Điểm trợ lý tự quyết (chờ duyệt): việc `Chỉnh ảnh` có `date`/`start`/`end`/`place` = null; `place` của makeup là "Phòng makeup";
  PATCH việc trả thêm `booking {code, status}`; việc của booking đã hủy bị xoá (→ 404); upload kiểm loại theo `Content-Type` của phần `file`,
  có trường `alt` tuỳ chọn, `url` ảnh tải lên là hình giữ chỗ; upload chỉ khi booking `Đã đặt lịch`; selection 1…`limit` ảnh, trả `{limit, selected, locked}`;
  final-link được thay khi booking chưa hủy, không bắt buộc đã trả 70%; Nhận ảnh trả `{booking, conversation}`; id Admin mới `u-<phần trước @>`,
  email trùng với mọi vai trò → 409; đổi `reminderHoursBefore` tính lại nhắc lịch chưa gửi.
- Đã kiểm tra: script node — 29 request đều có answer, JSON parse được, mảng `photoIds` đếm đúng 31/30/30 phần tử không lặp;
  `node tools/contract-check.mjs` — 84 ví dụ trong 12 file, 16/16 dòng bảng có ví dụ, FAIL do ECONNREFUSED và ví dụ ngoài bảng như trên;
  không có lỗi đọc khối curl.

## 2026-11-24 — Hợp đồng: bảng endpoint đủ 31 dòng (Prompt 7)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 7 trong brief.md — thêm 15 dòng của 07–11 vào bảng endpoint `docs/api/README.md` rồi commit.
- Giữ lại (Kept): 15 dòng mới (Vai trò, Bước, File đúng như từng file 07–11); bỏ ghi chú `CHƯA ĐỦ`, thay bằng "31 endpoint".
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Đã kiểm tra: `git diff` chỉ đổi `docs/api/README.md`; `node tools/contract-check.mjs` — 84 ví dụ trong 12 file,
  "every endpoint in the table has an example (31/31)", không còn ví dụ nào ngoài bảng; 84 FAIL đều là ECONNREFUSED (chưa có mock).

## 2026-11-24 — Mock: khung server, dữ liệu ban đầu, endpoint 01–05 (Prompt 8)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 8 trong brief.md — `mock/server.mjs` (chỉ module `node:*`, PORT mặc định 3001, MOCK_MODE normal/slow/error/empty,
  token `token-<userId>`, log mỗi request, 404 cho đường dẫn lạ) và `mock/data/*.json` cho cả 01–11; làm các endpoint của 01–05,
  06–11 tạm trả 501; không sửa `docs/api/`.
- Giữ lại (Kept): bảng route (method + mẫu path + vai trò → handler), helper đọc body JSON, helper lỗi, helper MOCK_MODE;
  vai trò kiểm ở bảng route (401 → 403) rồi handler kiểm 404 / chủ / 400 / 409 đúng thứ tự trong hợp đồng; hội thoại tự chuyển
  (Admin trả lời lần đầu → Đang tư vấn, khách đồng ý → Đã chốt lịch, PO #4); kiểm tra trùng theo người và phòng, gợi ý 13:00/14:00/15:00;
  dữ liệu catalogue, GS-1021–1023, nhân viên, phòng, khung bận lấy thẳng từ khối answer trong `docs/api/` để khớp từng chữ.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: prompt mâu thuẫn — ví dụ `POST /api/bookings` → 409 nằm trong `05-proposals.md` (phải PASS) nhưng
  endpoint thuộc 06 (phải 501). Trợ lý báo và làm luôn `POST /api/bookings` theo `06-bookings.md`; 3 ví dụ POST của 06 cũng PASS.
  Giờ trong ví dụ 05 (17:40, 17:45) khác đồng hồ cố định của mock (17:34, 17:35): contract-check chỉ ghi `note`, không FAIL;
  chưa sửa hợp đồng vì prompt cấm.
- Điểm trợ lý tự quyết (chờ duyệt): người dùng có `name` (đăng nhập, "Linh") và `fullName` (hội thoại, "Nguyễn Thùy Linh");
  Hà và 4 khách ngoài Demo accounts không có mật khẩu; tin nhắn cũ của c-trang/c-bao/c-hoanganh tự viết; đồng hồ cố định
  bắt đầu 17:29 ngày 22/10, mỗi lần ghi +1 phút; 501 dùng code `SERVER`; chế độ empty chỉ áp cho câu trả lời thành công.
- Đã kiểm tra: mock mới + `node tools/contract-check.mjs` — 29/29 ví dụ của README và 01–05 PASS (36/84 tổng, 48 FAIL ở 06–11 là 501);
  thử tay MOCK_MODE error (login 200, request khác 500 SERVER), empty (`messages: []` trong hội thoại), slow (~2,0 s), token sau khi
  khởi động lại, 404 đường dẫn lạ, 401 token sai, header `application/json; charset=utf-8`, log "POST /api/auth/login 401";
  `git diff -- docs/api` trống; `grep import mock/server.mjs` chỉ có `node:http`, `node:fs`, `node:path`, `node:url`; không có package.json.

## 2026-11-24 — Mock: endpoint 06–11 (Prompt 9)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 9 trong brief.md — làm trong `mock/server.mjs` các endpoint của 06-bookings, 07-payments, 08-reminders,
  09-jobs, 10-photos, 11-admin theo hợp đồng và PO #1–#9; không sửa `docs/api/`.
- Giữ lại (Kept): GET/PATCH/cancel booking (đổi giờ kiểm tra trùng không tính chính booking, 409 kèm `reasons`/`suggestions`,
  giữ trạng thái; hủy nhả người/phòng, xoá nhắc lịch và việc, giữ `paid`); thanh toán PAY-n, thất bại giữ booking + `message`,
  cọc thành công kiểm tra lại → giữ lịch, tạo việc và nhắc lịch (giờ bị chiếm → `slotHeld: false` + `reason`, PO #8);
  multipart đọc bằng Buffer, kiểm `Content-Type` và ≤ 5 MB; chọn ảnh ≤ limit, khoá sau 70%; Nhận ảnh → booking và hội thoại
  Hoàn thành; tạo Admin đăng nhập được ngay; cài đặt kiểm 400, đổi `reminderHoursBefore` tính lại nhắc lịch chưa gửi.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: lần chạy contract-check đầu tiên trợ lý đọc được 51 FAIL vì một mock cũ còn giữ cổng 3001
  (mock mới báo EADDRINUSE, contract-check gửi tới mock cũ có dữ liệu đã đổi). Trợ lý nhận ra qua log mock và việc c-linh có sẵn 7 tin,
  tắt mock cũ, thêm bước dừng khi cổng bận rồi chạy lại. Thử tay bằng curl trong Git Bash gửi tiếng Việt sai mã hoá (400 ở shootType)
  — lỗi của shell, chạy lại bằng `fetch` của Node thì đúng. Chưa thử được PO #8 vì Trang (GS-1022) không có tài khoản demo.
  Giờ trong ví dụ 05 (17:40/17:45) và 11 (18:00) khác đồng hồ mock: chỉ là `note`, không FAIL.
- Điểm trợ lý tự quyết (chờ duyệt): nhãn khung bận khi giữ lịch "Makeup/Chụp <loại chụp> · <mã>"; ghi chú việc sinh từ loại chụp
  và tên gói, đổi giờ giữ ghi chú/trạng thái việc; 409 khi đổi giờ booking Hoàn thành/Đã hủy; phần `file` phải có `filename`,
  kiểm loại trước rồi kích thước; id Admin trùng thêm `-2`, `-3`.
- Đã kiểm tra: mock mới + contract-check → 84/84, 0 FAIL; khởi động lại mock + contract-check lần 2 → 84/84, 0 FAIL, kết quả giống hệt;
  thử tay (fetch): Admin mới đăng nhập 200; hủy GS-1023 nhả lịch Mai/Tuấn/Phòng A, `paid` 3.675.000, nhắc lịch và việc rỗng;
  cọc GS-1024 → giữ Mai 13–14, Tuấn 14–16, Phòng B, nhắc lịch gửi 23/10 13:00, có j-1024-*; đổi sang 16:00 → lịch và nhắc lịch tính lại;
  `git diff --stat` chỉ `mock/server.mjs`; `git diff -- docs/api` trống; import chỉ `node:*`.

## 2026-11-25 — Client: khung app và G2 đăng nhập (Prompt 10)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 10 trong brief.md — dựng `client/` (Vite + React + react-router-dom), dọn trang mẫu, proxy `/api` ở `server` và
  `preview`, CSS thuần từ PA#2, `api.js` (apiFetch + ApiError), AuthContext + `useAuth()`, `useApiData` + `<DataState>`, router với
  `RequireRole`, màn không có quyền, 404, 4 trang chủ tạm theo vai trò, màn `/login` (G2); FRONTEND.md mục 4 và 6.
- Giữ lại (Kept): `apiFetch` chỉ nhận `/api/...`, gắn `Bearer`, đọc lỗi theo dạng chung, 401 khi đã gửi token thì xoá phiên;
  token trong localStorage, tải lại trang gọi `GET /api/auth/me` đúng một lần (khoá bằng ref, StrictMode không gửi thêm), 401 xoá token,
  lỗi khác hiện lỗi + Thử lại và giữ token; `useApiData` một request mỗi lần tải, `retry` không reload; `RequireRole` → `/login?next=`,
  `next` chỉ nhận đường dẫn trong app; form đăng nhập `noValidate`, kiểm tra theo 01-auth.md, lỗi cạnh từng ô có `aria-describedby`,
  focus ô lỗi đầu, 400 về đúng ô, 401 "Email hoặc mật khẩu không đúng.", giữ dữ liệu, nút khoá + "Đang đăng nhập…"; avatar chữ cái đầu;
  không tải Google Fonts (máy chấm chặn mạng ngoài → lỗi console).
- Đã sửa (Changed):
  1. Đăng xuất từ `/bookings` không về `/` mà sang `/login?next=%2Fbookings`. Phát hiện bằng script Chrome headless (CDP) chạy
     6 tài khoản: cả 6 dòng "logout → /" FAIL. Nguyên nhân: React Router cập nhật vị trí trong transition, `logout()` chạy ngay nên
     `RequireRole` kịp render với user rỗng. Sửa: đặt `logout()` và `navigate('/')` trong cùng `startTransition`.
  2. Lúc đang khôi phục phiên, header không có `<nav>` (script liệt kê landmark ở MOCK_MODE=slow chỉ thấy header, main, footer).
     Sửa: hiện nav khách khi chưa có user.
  3. `npx eslint .` (cấu hình ESLint của template) báo 2 lỗi: Login đọc ref trong render (`inputRefs` là object) và
     `AuthContext.jsx` vừa export component vừa export hook. Sửa: focus ô lỗi theo `id`; tách `auth/context.js` và `auth/useAuth.js`.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: trong lúc trợ lý đang làm, client đã được commit dở dang (reflog: `13c89e5`, `2d87247`, rồi `9757afe` +
  `7604042`); `7604042` tên "Vite React scaffold" nhưng chứa toàn bộ code Prompt 10, `9757afe` tên "how to run the mock" nhưng chứa
  mục 4–6 FRONTEND của Prompt 10, và working tree bị trả lại các file mẫu (App.css, index.css, assets, icons.svg) — trợ lý xoá lại.
  Hai commit đó được gộp (reset --soft về `0cdaabe`) thành commit này, nên prompt này không có commit "trước khi giao cho trợ lý" riêng.
  Kiểm tra mức chữ ≥ 16px và tap ≥ 44px chỉ đo các màn hiện có (chưa có màn dữ liệu).
- Điểm trợ lý tự quyết (chờ duyệt): logo về `/` (không về trang chủ vai trò); nav khách và khách hàng có "Dịch vụ" → `/`;
  header ẩn link "Đăng nhập" khi đang ở `/login`; đã đăng nhập mà mở `/login` thì chuyển về trang chủ vai trò; thông báo lỗi định dạng
  email riêng của client ("Email không đúng định dạng, ví dụ linh@gradstudio.test."); màu lỗi `--c-danger` #a1261b (6.7:1 trên nền);
  `client/.gitignore` bỏ dòng `dist` vì rubric nộp `client/dist/`.
- Đã kiểm tra: script CDP (Chrome headless, không cài thêm gói) trên `npm run dev` và trên `npm run build` + `npx vite preview`:
  65/65 PASS — 6 tài khoản về đúng trang chủ, reload giữ phiên, đăng xuất về `/` và localStorage rỗng; `/admin/conversations` chưa
  đăng nhập → `/login?next=%2Fadmin%2Fconversations` → quay lại; Linh mở trang đó → "Bạn không có quyền xem trang này" + link
  `/bookings`; `/abc` → 404; mọi màn ở 360/768/1280: không cuộn ngang, nút/link ≥ 44px, chữ ≥ 16px, một `<h1>`,
  header/nav/main/footer. MOCK_MODE=slow: nút "Đang đăng nhập…", reload hiện "Đang khôi phục phiên đăng nhập…".
  MOCK_MODE=error: đăng nhập 200, reload → `/me` 500 → lỗi + Thử lại (token giữ); đổi mock về normal, Thử lại → khôi phục không reload.
  Log mock: mỗi lần mở trang đúng một `GET /api/auth/me`, bấm submit hai lần liền chỉ một `POST /api/auth/login`.
  Console chỉ có dòng 401 do script cố ý nhập sai mật khẩu. `npx eslint .` sạch; `git diff -- docs/api mock` trống.

## 2026-11-25 — Client: font tự chứa có chữ tiếng Việt (Prompt 11)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 11 trong brief.md — sửa "quyê ̀n" (dấu tách khỏi chữ) ở <h1> màn không có quyền: font .woff2 tự chứa
  (latin + vietnamese) trong `client/src/assets/fonts/`, `@font-face` với `font-display: swap`, font dự phòng có tiếng Việt,
  áp dụng cho mọi tiêu đề và nút; không nạp qua mạng, không thêm package, không tự tạo file nhị phân.
- Giữ lại (Kept): `client/src/styles/fonts.css` — 10 `@font-face` (Playfair Display 500 thường/nghiêng cho tiêu đề và logo;
  Be Vietnam Pro 400/500/600 cho thân bài, nhãn, nút), mỗi kiểu một file latin + một file vietnamese chia bằng `unicode-range`;
  `tokens.css` `@import "./fonts.css"`, `--font-display: "Playfair Display", "Noto Serif", "Times New Roman", "DejaVu Serif", serif`,
  `--font-body: "Be Vietnam Pro", "Noto Sans", "Segoe UI", Roboto, Arial, "DejaVu Sans", sans-serif` (bỏ Georgia, system-ui).
  File font do người dùng tải từ cdn.jsdelivr.net/fontsource (Fontsource 5.3.0, SIL OFL) theo danh sách trợ lý đưa.
- Đã sửa (Changed): file tải về có tên `<font>_5.3.0_<subset>-<weight>-<style>.woff2`, khác tên trợ lý đề nghị; trợ lý sửa đường dẫn
  trong `fonts.css` cho khớp (kiểm từng `url()` có file thật) thay vì đổi tên file.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): tải 10 file .woff2.
- Lỗi/thiếu sót phát hiện: lỗi gốc do trợ lý ở Prompt 10 — bỏ Google Fonts nhưng không nạp font thay thế, nên "Playfair Display"
  không tồn tại và tiêu đề rơi xuống Georgia (thiếu chữ tiếng Việt dựng sẵn); kiểm tra ở Prompt 10 chỉ đo kích thước, cuộn ngang,
  landmark, không đo font thực sự dùng. Phát hiện bằng mắt trên màn "không có quyền". Khi kiểm tra, cổng 3001 đã có một mock đang chạy
  (mock mới báo EADDRINUSE, kiểm tra chạy với mock cũ); bước dọn cuối của trợ lý dừng luôn mock đó.
- Đã kiểm tra: `npm run build` — 10 file .woff2 vào `dist/assets/`; `npx vite preview` + Chrome headless với
  `--host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE localhost"` (fetch tới cdn.jsdelivr.net từ trang → bị chặn); đăng nhập Linh,
  mở `/admin/conversations`; chèn tạm (chỉ trong trình duyệt) <h1> và nút `.btn` với "quyền", "Đã chốt lịch", "Hoàn thành",
  "Chờ cọc 30%", "Nhận ảnh"; CDP `CSS.getPlatformFontsForNode`: mọi <h1> chỉ dùng "Playfair Display Medium (web)", mọi nút
  "Be Vietnam Pro SemiBold (web)", không ký tự nào rơi xuống font hệ thống (14/14 PASS); `document.fonts` nạp đủ 5 kiểu;
  văn bản hiển thị không có ký tự U+0300–U+036F; ảnh chụp 360px đọc đúng dấu.

## 2026-11-25 — Client: G1, trang chủ và catalogue (Prompt 12)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 12 trong brief.md — route `/` (G1, công khai) thay trang tạm: đúng một `GET /api/catalogue` qua `<DataState>`
  (đang tải / lỗi + Thử lại / rỗng có câu riêng cho từng danh sách); giới thiệu studio với một `<h1>`; Dịch vụ (thẻ `<article>` + `<h3>`,
  giá "từ …", các gói với thời lượng, số ảnh chỉnh, giá), Dịch vụ thêm không có giá (PO #6), Ảnh mẫu, Đánh giá, Quy trình;
  hai lời mời `<Link>` tới `/chat` và `/booking-request`; không khung chat nổi; lưới 1/2/3 cột ở 360/768/1280; FRONTEND.md mục 4.
- Giữ lại (Kept): `pages/Home.jsx` — `useApiData('/api/catalogue')`, `<DataState>` cho cả trang và dùng lại `<DataState>` cho từng
  danh sách ("Studio chưa có dịch vụ nào.", "Chưa có dịch vụ thêm nào.", "Chưa có ảnh mẫu nào.", "Chưa có đánh giá nào.");
  `format.js` (tiền `Intl.NumberFormat('vi-VN')` + "đ", "/người" theo `priceUnit`; thời lượng "2 giờ", "1 giờ 30 phút"; ngày dd/mm/yyyy
  đọc thẳng chuỗi; chữ cái đầu); đánh giá hiện chữ cái đầu thay ảnh, sao `aria-hidden` kèm chữ ẩn "5 trên 5 sao", `<time dateTime>`;
  Quy trình 6 bước, "giữ lịch" chỉ ở bước "Đặt cọc 30% để giữ lịch" (Fix these: hứa quá sớm); `styles/home.css`;
  route tạm `/chat`, `/booking-request` (customer, `Placeholder` "Màn này làm ở bước G3"); FRONTEND.md mục 4: dòng `/` = công khai | G1 |
  `GET /api/catalogue` và hai dòng route tạm.
- Đã sửa (Changed): ảnh mẫu nền kem lẫn vào nền trang (thấy trên ảnh chụp 1280px) → thêm viền `--c-border` cho ảnh mẫu.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: API trả `src` `/illustrations/*.svg` nhưng `client/public/` chưa có file nào (ảnh sẽ vỡ) → trợ lý vẽ 9 hình
  minh hoạ SVG phẳng (hình khối, không người thật) trong `client/public/illustrations/`, ngoài phạm vi prompt nêu.
  `/illustrations/previews/*` (photos.json) chưa có — để lại cho bước G8/G9. `npm run build` lúc kiểm tra làm đổi `client/dist/`.
  Ảnh chụp 360px bằng `--window-size` bị cắt do Chrome headless trên Windows có độ rộng cửa sổ tối thiểu; số đo cuộn ngang lấy bằng CDP.
- Điểm trợ lý tự quyết (chờ duyệt): `<h1>` "Ảnh tốt nghiệp, kỷ yếu và chân dung tại GradStudio" và câu giới thiệu; đã đăng nhập vai trò
  khác customer thì thay hai lời mời bằng link "Tới trang của bạn"; ảnh mẫu gộp từ mọi dịch vụ, chú thích tên dịch vụ;
  extra có `minutesBefore` hiện "Bắt đầu 1 giờ trước giờ chụp."; `/chat` và `/booking-request` chỉ cho customer.
- Đã kiểm tra: `npm run build` + `npx vite preview` + script CDP (Chrome headless) ở 360/768/1280: normal — đủ 5 phần, 9 ảnh tải được,
  "từ 350.000đ/người", "từ 1.800.000đ", "12.250.000đ"; chưa đăng nhập bấm "Chat với studio" → `/login?next=%2Fchat`,
  "Gửi yêu cầu đặt chụp" → `/login?next=%2Fbooking-request`; slow — "Đang tải dịch vụ và bảng giá…"; error — lỗi + Thử lại, khởi động
  lại mock ở normal rồi bấm Thử lại → tải được, không reload (log: một `GET /api/catalogue 200`); empty — 4 câu rỗng riêng.
  Mọi chế độ và độ rộng: không cuộn ngang, một `<h1>`, header/nav/main/footer, không nút/link đứng riêng nào < 44px.
  Log mock: mỗi lần mở trang đúng một `GET /api/catalogue`. `npm run lint` sạch; `git diff -- docs/api mock` trống.

## 2026-11-25 — Client: G3–G4, khách hỏi và admin trả lời (Prompt 13)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 13 trong brief.md — `/chat` (khách: hội thoại, tin nhắn, gửi tin), `/booking-request` (form yêu cầu đặt chụp từ
  catalogue, không ô giá), `/admin/conversations` (danh sách + lọc theo trạng thái), `/admin/conversations/:id` (đọc + trả lời, trạng thái
  chỉ đọc theo PO #4); nav theo vai trò; quy tắc form chung (label, kiểm tra theo hợp đồng, lỗi cạnh ô + `aria-describedby`, lỗi 400 về
  đúng ô, giữ dữ liệu, khoá nút khi chờ); FRONTEND.md mục 4.
- Giữ lại (Kept): `pages/CustomerChat.jsx` — `GET /api/conversations` → `GET /api/conversations/:id`; trạng thái bằng chữ
  (`components/StatusTag.jsx`, tên từ `statuses.js` đúng README mục 4); `components/MessageList.jsx` — `<ol>`, người gửi ("Bạn" cho tin
  của mình, "· Studio" cho admin), `<time>`, tin `request` thành thẻ `<dl>` (loại, gói, ngày, giờ chụp, makeup bắt đầu, dịch vụ thêm,
  ghi chú); `components/MessageForm.jsx` — 1–1000 ký tự sau trim, đếm ký tự, `useId`, khoá bằng ref + `disabled`, "Đang gửi…",
  `role="status"` "Đã gửi tin nhắn."; màn cập nhật bằng `setData` + `withSentMessage` (`conversation.js`) từ câu trả lời 201, trạng thái
  mới lấy từ `conversation.status` của API. `pages/BookingRequest.jsx` — select loại buổi chụp (`<optgroup>` theo dịch vụ), gói lọc theo
  dịch vụ của loại đã chọn (một gói thì chọn sẵn), ngày `type="date"` kiểm ngày có thật, giờ `type="time"` HH:MM, checkbox dịch vụ thêm
  trong `<fieldset>`/`<legend>`, ghi chú ≤ 500; giá gói chỉ đọc trong hint; thành công → `/chat` với thông báo qua `location.state`.
  `pages/AdminConversations.jsx` — bộ lọc là `<Link ?status=…>` trong `<nav>` có `aria-current` (Back/reload giữ bộ lọc), mỗi hội
  thoại một `<Link>` tới `/admin/conversations/:id`. `pages/AdminConversation.jsx` — 403/404 không có Thử lại, link "← Tất cả hội thoại".
  `styles/chat.css`; nav khách thêm "Chat với studio"; route `admin/conversations/:id`.
- Đã sửa (Changed):
  1. `/chat` sập (trang trắng, `TypeError: Cannot read properties of null (reading 'conversation')`). Phát hiện bằng script CDP: 5 kiểm tra
     đầu FAIL, log mock có `GET /api/conversations` nhưng không có `GET /api/conversations/c-linh`. Nguyên nhân: lỗi của `useApiData`
     (từ Prompt 10) — khi `path` đổi từ `null` sang đường dẫn, lần render trước khi effect chạy trả `loading: false, data: null`, nên
     `<DataState>` render nội dung. Sửa: state ghi `key` (= path#attempt); key khác key hiện tại thì hook trả `loading: true`.
     Ảnh hưởng mọi màn dùng hook (cũng đúng khi đổi id trên cùng route).
  2. `BookingRequest` định nghĩa component `FieldError` bên trong component → đổi thành hàm `fieldError(name)`.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: khách CHƯA có hội thoại không gửi tin được — hợp đồng 03 không có endpoint tạo hội thoại bằng tin nhắn
  (chỉ `POST /api/booking-requests` tạo); trợ lý không tự đặt endpoint, `/chat` hiện câu rỗng và hướng sang gửi yêu cầu (linh, bao đã
  có hội thoại). Tin `proposal` tạm hiện như tin thường có nhãn "Đề xuất giờ chụp" (brief ghi "để Prompt 12 làm", Prompt 12 đã qua).
  Khi kiểm tra, cổng 3001 và 4173 còn mock + preview do trợ lý để sót từ Prompt 12 (`kill $!` trong Git Bash không dừng tiến trình
  node) → trợ lý xem lệnh của từng PID rồi dừng, các lần sau chạy bằng `Start-Process -PassThru` của PowerShell. Script kiểm tra có
  một ô viết `|| true` (luôn PASS) — đã bỏ và chạy lại; lần đầu chạy slow/error/empty, script xoá localStorage ở `about:blank` → sửa script.
- Điểm trợ lý tự quyết (chờ duyệt): `/chat` và `/admin/conversations/:id` gọi thêm `GET /api/catalogue` (không chặn màn) để hiện tên
  dịch vụ thêm thay vì viết cứng, lỗi thì hiện id; bộ lọc là link `?status=` thay vì nút; tin cuối loại `request` trong danh sách hiện
  "Đã gửi yêu cầu đặt chụp"; câu "lịch chỉ được giữ sau khi đặt cọc 30%" ở đầu form yêu cầu; nhãn "Dịch vụ thêm (không tính thêm tiền)"
  (PO #6); `<h2>` "Tin nhắn" ẩn khỏi mắt (chỉ cho trình đọc màn hình); `/chat` và `/booking-request` chỉ cho customer.
- Đã kiểm tra: `npm run build` + `npx vite preview` + script CDP (Chrome headless). Normal 49/49 PASS: Linh gửi tin (rỗng → lỗi cạnh ô
  + `aria-invalid` + `aria-describedby`; 1001 ký tự → lỗi; bấm 2 lần + `requestSubmit` → một POST; nút khoá "Đang gửi…"; tin hiện, ô
  xoá, không reload); `/booking-request` trống → lỗi cạnh 4 ô, focus ô đầu; ghi chú 501 → lỗi; giữ dữ liệu; gửi → `/chat` + thẻ yêu cầu
  "Tốt nghiệp cá nhân, Gói Tốt nghiệp Premium, 24/10/2026, 09:00, makeup 08:00, Makeup"; Linh mở `/admin/conversations` → không có quyền;
  chưa đăng nhập mở c-linh → `/login?next=%2Fadmin%2Fconversations%2Fc-linh`; Thảo: c-linh đầu danh sách, lọc Chưa trả lời (URL,
  `aria-current`, reload, Back), c-khoa trả lời → Đang tư vấn (cả sau reload), mở thẳng c-linh đủ tin, trả lời vẫn Đang tư vấn,
  `c-khong-co` → "Không tìm thấy hội thoại." không Thử lại; Linh thấy trả lời của studio. Log mock: 4 POST cho 4 lần gửi, mỗi lần mở
  trang không request lặp. Slow: 4 route hiện đang tải rồi tải xong (`/chat` 6,2 s = `/me` → danh sách → chi tiết, mỗi bước 2 s);
  error: 4 route lỗi + Thử lại; empty: "Chưa có tin nhắn nào. Hãy hỏi studio về gói bạn quan tâm.", "Studio chưa có gói chụp nào để
  đặt…", "Chưa có hội thoại nào.", "Hội thoại chưa có tin nhắn nào.". Mọi route × chế độ × 360/768/1280: không cuộn ngang, một `<h1>`,
  không nhảy heading, đủ landmark, nút/link/ô ≥ 44px, chữ ≥ 16px, ô nào cũng có label, console không lỗi. `npm run lint` sạch;
  `git diff -- docs/api mock` trống.

## 2026-11-25 — Client: G5–G6, kiểm tra trùng, đề xuất giờ, tạo booking (Prompt 14)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 14 trong brief.md — mở rộng `/admin/conversations/:id`: lịch tài nguyên (`GET /api/schedule`, `<table>` có
  `<caption>`, khung bận đủ chữ), kiểm tra trùng (`POST /api/schedule/check`, kết quả bằng chữ trong `aria-live`, giờ gợi ý), nút
  "Đề xuất giờ này cho khách" (`POST /api/conversations/:id/proposals`), form Booking mới (`POST /api/bookings`, giá chỉ đọc, nút khoá
  kèm lý do tới khi khách đồng ý); phía khách `/chat`: thẻ đề xuất + "Đồng ý giờ này" / "Từ chối" (`POST /api/proposals/:id/answer`);
  cả trang cuộn, không cột cuộn riêng (Fix these); thứ tự ở 360px chat → kiểm tra → booking → lịch; FRONTEND.md mục 4.
- Giữ lại (Kept): `components/admin/ScheduleCheck.jsx` — ô Ngày, Giờ bắt đầu chụp (`step=1800`), Gói (`<optgroup>`), Dịch vụ thêm
  (`<fieldset>`), Thợ makeup (khoá khi không có makeup), Thợ chụp, Phòng; kiểm tra trước khi gửi theo body *slot* của 04 (phút 00/30,
  cả slot gồm makeup trong giờ mở cửa từ `openingHours`); form → `staffIds`; lỗi 400 `staffIds` hiện ở ô thợ; kết quả "Trùng lịch" /
  "Không trùng" + `reasons` nguyên văn + gợi ý "14:00 — makeup 13:00–14:00 · Mai; chụp 14:00–16:00 · Tuấn · Phòng B"; 409 khi đề xuất hiện
  `error.reasons`/`error.suggestions`; nút đề xuất khoá + lý do khi đang có đề xuất "Chờ khách trả lời".
  `components/admin/BookingForm.jsx` — gói, dịch vụ thêm, ngày, makeup, chụp lấy từ đề xuất "Đã đồng ý" (hợp đồng bắt trùng với đề xuất),
  Admin chỉ chọn loại buổi chụp; giá gói / cọc 30% (làm tròn xuống 1.000đ như 06) / còn lại 70% chỉ đọc; nút "Tạo booking" khoá, lý do
  "Khách chưa đồng ý giờ đề xuất — chưa tạo booking được." gắn `aria-describedby`, hoặc "Hội thoại này đã có booking …" + link; tạo xong
  hiện "Đã tạo booking GS-1024 · Chờ cọc 30%" + giá từ câu trả lời + `<Link>` `/admin/bookings/GS-1024`.
  `components/admin/ResourceCalendar.jsx` — cột Nhân viên / phòng (`<th scope="row">`), Việc, Khung bận (danh sách "giờ + nhãn", "Trống
  cả ngày"); khung cuộn ngang `role="region"` + `tabIndex=0`; ô "Ngày xem lịch" + nút "Xem lịch". `ProposalCard.jsx` (thẻ đề xuất cho
  cả hai phía), `ProposalAnswer.jsx` (khoá bằng ref, lỗi 409 hiện bằng chữ), `conversation.js` (`withProposalAnswer`, `proposalsOf`,
  `latestRequestOf`, `extraNamesOf`); `pages/AdminBookingPending.jsx` (trang tạm `/admin/bookings/:code`, làm ở G10).
- Đã sửa (Changed):
  1. ESLint `react-refresh/only-export-components`: `windowText` export từ `ProposalCard.jsx` → chuyển sang `format.js`
     (cùng `toMinutes`, `fromMinutes`, `isRealDate`; `BookingRequest.jsx` bỏ bản `isRealDate` riêng).
  2. `ScheduleCheck` có prop `extraNames` không dùng và class khung `check` trùng class hàng checkbox `.check` → bỏ prop, đổi tên
     `schedule-check`.
  3. Câu lý do viết lệch brief ("chưa tạo được booking") → sửa đúng nguyên văn "chưa tạo booking được".
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: lần chạy đầu, script kiểm tra cho rằng loại buổi chụp được chọn sẵn, nhưng trên mock mới c-linh chưa có yêu cầu
  đặt chụp và dịch vụ Tốt nghiệp có hai loại, nên form đúng là để trống (bấm "Tạo booking" → lỗi cạnh ô, không gửi) — sửa script, không
  sửa app. Chỉ kiểm được MOCK_MODE=error khi cả màn lỗi (hội thoại lỗi trước); lỗi riêng của lịch hoặc catalogue khi hội thoại tải được
  chưa kiểm bằng mock. Ô ngày trong ảnh chụp hiện "10/24/2026" do Chrome headless chạy locale en-US.
- Điểm trợ lý tự quyết (chờ duyệt): ngày mặc định của lịch = ngày của đề xuất/yêu cầu gần nhất, không có thì `2026-10-24` (hằng
  `FALLBACK_DATE` theo brief); kiểm tra xong thì lịch chuyển sang ngày vừa kiểm tra; danh sách nhân viên/phòng của form kiểm tra lấy từ lần
  tải lịch đầu tiên và giữ lại (đổi ngày xem lịch không làm mất form); form kiểm tra điền sẵn giờ, gói, dịch vụ thêm từ đề xuất/yêu cầu gần
  nhất, thợ và phòng để trống bắt Admin chọn; loại buổi chụp chọn sẵn chỉ khi có yêu cầu cùng dịch vụ hoặc dịch vụ chỉ có một loại; bảng
  lịch dạng danh sách khung bận theo hàng (không lưới giờ) để không cắt chữ; ở 1280px hai cột (chat | kiểm tra + booking), lịch nằm dưới
  chiếm cả bề ngang; route tạm `/admin/bookings/:code`.
- Đã kiểm tra: `npm run build` + `npx vite preview` + script CDP (Chrome headless), mock vừa khởi động. Normal 45/45 PASS: thứ tự phần
  Tin nhắn > Kiểm tra trùng lịch và gợi ý giờ > Booking mới > Lịch tài nguyên; không phần tử nào cuộn dọc riêng; lịch 24/10/2026 có
  "08:00–12:00 Makeup Kỷ yếu 12A3 · GS-1023", hàng Mai, Tuấn, Hà, Phòng A, Phòng B; form kiểm tra trống → lỗi cạnh 4 ô; 19:00 → lỗi giờ
  mở cửa trước khi gửi; 09:00 → "Trùng lịch", "Mai bận 08:00–12:00 (GS-1023) — trùng khung makeup 08:00–09:00.", gợi ý 14:00; đề xuất
  14:00 hiện ngay trong chat (Chờ khách trả lời, 13:00–14:00 · Mai, 14:00–16:00 · Tuấn · Phòng B); "Tạo booking" khoá + lý do; Linh
  thấy "Đồng ý giờ này" / "Từ chối", không nút mô phỏng; đồng ý → Đã đồng ý, Đã chốt lịch, "Dạ em chốt lịch 14:00 ạ." (cả sau reload);
  Thảo: Đã chốt lịch, giá 1.800.000đ / 540.000đ / 1.260.000đ, chọn "Tốt nghiệp cá nhân", tạo GS-1024 · Chờ cọc 30%, link mở trang tạm
  (cả sau reload), mở lại c-linh → khoá vì đã có GS-1024; c-bao 17:00 ngày 26/10 → Không trùng, lịch chuyển 26/10, đề xuất, Bảo từ chối
  → Đã từ chối, hội thoại giữ Đã chốt lịch; ô chọn ngày → lịch 25/10. Log mock: mỗi lần bấm hai lần liền (kiểm tra, đề xuất, đồng ý,
  tạo booking) chỉ một POST. Slow: c-linh và `/chat` hiện "Đang tải hội thoại…" rồi tải xong; error: lỗi + Thử lại; empty: "Hội thoại
  chưa có tin nhắn nào.", "Chưa có nhân viên hay phòng nào để xếp lịch.", "Chưa có nhân viên hay phòng nào trong lịch.", câu rỗng của
  `/chat`. 360/768/1280: không cuộn ngang trang, lịch không cắt chữ, một `<h1>`, không nhảy heading, landmark, nút/ô ≥ 44px, chữ ≥ 16px,
  label đủ; console không lỗi. `npm run lint` sạch; `git diff -- docs/api mock` trống.

## 2026-11-25 — Client: G7, lịch chụp của tôi, thanh toán thử, nhắc lịch (Prompt 15)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 15 trong brief.md — `/bookings` (danh sách + lọc), `/bookings/:code` (gói, loại, dịch vụ thêm, ngày, timeline
  `<ol>`, giá / cọc / còn lại / đã thu, trạng thái từng khoản, không nút hủy), nút "Thanh toán cọc 30% (540.000đ)" → `redirectUrl`,
  `/test-payment/:id` (cổng thử, hai nút, về `/bookings/:code?payment=<id>`), thông báo kết quả trong `aria-live` (thất bại + Thử lại,
  thành công, PO #8), `/reminders`, nav "Nhắc lịch"; FRONTEND.md mục 4. Sau đó người dùng quyết 3 điểm trợ lý nêu (xem Đã sửa 2–4).
- Giữ lại (Kept): `pages/MyBookings.jsx` — một `GET /api/bookings`, lọc bằng link `?status=` (nhãn "Chờ cọc" cho `Chờ cọc 30%`), rỗng
  "Bạn chưa có lịch chụp nào." + link Chat với studio; `components/BookingStatus.jsx` — "Đã thống nhất lịch · Chờ cọc 30%";
  `pages/BookingDetail.jsx` — 403/404 không Thử lại, timeline "13:00–14:00 Makeup · Mai", "14:00–16:00 Chụp ảnh · Tuấn · Phòng B",
  Đã hủy: khoản đã thu + "Việc hoàn cọc do studio liên hệ trực tiếp.", không nút thanh toán, không trạng thái hoàn tiền; "Muốn hủy hoặc
  đổi lịch, hãy nhắn studio" + link `/chat`; `payments.js` — `useStartPayment` (khoá bằng ref; `redirectUrl` nội bộ → `useNavigate`,
  URL ngoài → `location.assign`, để PA#4 chỉ đổi đích), `KIND_LABEL`; `pages/TestPayment.jsx` — "Cổng thanh toán thử nghiệm — không trừ
  tiền thật", mã giao dịch / booking / khoản / số tiền / trạng thái, gửi kết quả rồi `navigate(…?payment=<id>, {replace, state})`;
  giao dịch đã có kết quả → thông báo + link về booking; 404/403 → thông báo + "Về lịch chụp của tôi"; `pages/Reminders.jsx` — booking
  (link), mốc, gửi lúc, kênh (Email, Tài khoản), trạng thái email bằng chữ; `statuses.js` thêm tên trạng thái booking, khoản, lần thanh
  toán, email; `styles/booking.css`.
- Đã sửa (Changed):
  1. `BookingStatus` export từ file trang `MyBookings.jsx` (lỗi react-refresh) → tách thành `components/BookingStatus.jsx`.
  2. PO #8 (quyết định của người dùng: giữ cách hiện tại, không sửa docs/api, mock): câu chung khi mở thẳng trước đó có ý "giờ này không
     còn trống" — nêu lý do API không xác nhận → đổi thành "Đã nhận khoản cọc nhưng lịch chưa được giữ, booking vẫn Chờ cọc 30%. Studio
     sẽ liên hệ bạn."; có `reason` trong `location.state` thì hiện nguyên văn `reason`.
  3. Câu thất bại (quyết định: cố định theo PO #7): thêm `failedPaymentText(kind)` trong `payments.js` (deposit / remainder / khác),
     bỏ phương án rơi về `message` của API.
  4. `GET /api/catalogue` trên `/bookings/:code` (quyết định: giữ, có trong hợp đồng 02) — dòng FRONTEND.md mục 4 đã ghi sẵn.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): người dùng duyệt đoạn FRONTEND.md mục 7 (Not done) về PO #8. Tin nhắn quyết định có chỗ giữ chỗ "[dán đoạn ở điểm 1]"
  chưa điền; trợ lý tự viết đoạn từ báo cáo và báo lại, người dùng giữ nguyên.
- Lỗi/thiếu sót phát hiện: hợp đồng 07 không trả `reason`/`slotHeld` trong `GET /api/payments/:id` → mở thẳng trang kết quả ở tab mới
  không có lý do cụ thể của PO #8 (ghi ở FRONTEND.md mục 7); trường hợp này không chạy được trên mock nên chưa kiểm. Prompt chỉ cho
  endpoint 06–08 nhưng `/bookings/:code` gọi thêm `GET /api/catalogue` (người dùng đã duyệt).
- Điểm trợ lý tự quyết (chờ duyệt): trang cổng thử về booking bằng `replace` (Back không quay lại giao dịch đã xong); lần thanh toán
  "Chờ thanh toán" mở bằng `?payment=` → "chưa có kết quả" + link tiếp tục; lần thanh toán không thuộc booking trên URL → báo bằng chữ;
  khi thất bại vẫn còn nút "Thanh toán cọc…" trong phần Thanh toán cạnh nút "Thử lại" của thông báo; cọc đã ghi mà booking vẫn Chờ cọc
  (PO #8) thì ẩn nút cọc và ghi "Khoản cọc đã được ghi nhận…"; nhãn kênh Email / Tài khoản.
- Đã kiểm tra: `npm run build` + `npx vite preview` + script CDP (Chrome headless), mock vừa khởi động; GS-1024 tạo qua API như Prompt 14.
  Normal 51/51 PASS: nav có Nhắc lịch; `/bookings` GS-1024 "Đã thống nhất lịch · Chờ cọc 30%", lọc + câu rỗng của bộ lọc; chi tiết: giá
  1.800.000đ, cọc 540.000đ, còn lại 1.260.000đ, đã thu 0đ, timeline đủ chữ, không nút hủy; bấm cọc 2 lần → một POST, `/test-payment/PAY-1`
  không reload; Thất bại → `?payment=PAY-1`, "Thanh toán không thành công, booking vẫn chờ cọc." + Thử lại trong `aria-live`, vẫn Chờ cọc
  (cả reload, cả mở thẳng không state); PAY-1 mở lại → "đã có kết quả" + link; Thử lại → PAY-2 → Thành công → "Đặt cọc thành công — lịch
  đã được giữ.", Đã đặt lịch, không nút cọc, đã thu 540.000đ (cả reload); `/test-payment/PAY-9` → thông báo + link; `/reminders`: GS-1024,
  "Makeup 13:00 · 24/10/2026", 13:00 23/10/2026, Email, Tài khoản, Đã lên lịch; Bảo: GS-1024 không có quyền, nhắc lịch GS-1023 Đã gửi;
  Admin hủy GS-1024 → Linh thấy Đã hủy, đã thu 540.000đ, câu hoàn cọc, không nút thanh toán, nhắc lịch bị xoá. Log mock: mỗi lần bấm
  2 lần chỉ một POST. Slow / error / empty: 4 route đang tải / lỗi + Thử lại / câu rỗng (PAY-1 không có → thông báo + link).
  360/768/1280 mọi route: không cuộn ngang, một `<h1>`, landmark, nút ≥ 44px, chữ ≥ 16px; console không lỗi. Chạy lại sau khi sửa
  điểm 2–3: 51/51 PASS. `npm run lint` sạch; `git diff -- docs/api mock` trống.

## 2026-11-25 — Client: G8, việc của nhân viên và upload ảnh xem trước (Prompt 16)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 16 trong brief.md — `/staff/jobs` (GET /api/jobs, mỗi việc một `<article>`, nhóm theo ngày, xếp theo giờ, đổi trạng
  thái bằng `<select>` "Trạng thái" + "Lưu" → PATCH /api/jobs/:id, không nói gì về trạng thái booking — PO #2, link "Thêm ảnh xem trước"
  cho Chụp ảnh / Chỉnh ảnh); `/staff/bookings/:code/photos` (GET booking + GET photos, form upload kiểm JPG/PNG ≤ 5 MB trước khi gửi,
  POST FormData `file`, lưới ảnh có alt + số ảnh, 403 "Bạn không được giao buổi chụp này."); nav "Việc của tôi"; FRONTEND.md mục 4.
- Giữ lại (Kept): `pages/StaffJobs.jsx` — nhóm theo `date` (việc Chỉnh ảnh không có ngày ở nhóm cuối "Chưa có ngày — làm sau khi khách
  chọn ảnh"), trong nhóm xếp theo `start`; thẻ: loại · mã booking, ngày, giờ, nơi, khách, mã booking, ghi chú, trạng thái chữ; mỗi thẻ một
  form riêng (id theo job), khoá bằng ref + `disabled`, "Đang lưu…", `role="status"` "Đã lưu: …", 400 `status` cạnh ô; cập nhật danh sách
  bằng `setData` từ `job` trong câu trả lời (bỏ qua `booking` của câu trả lời). `pages/StaffPhotos.jsx` — một trạng thái chung cho hai
  request (403/404 không Thử lại; 403 → câu của prompt); thông tin buổi chụp; ô file `accept="image/jpeg,image/png"`, kiểm loại theo
  `file.type` và cỡ `> 5 × 1024 × 1024` ngay khi chọn và khi gửi (sai → lỗi cạnh ô, không request); ô "Mô tả ảnh (không bắt buộc)"
  ≤ 200 ký tự cho `alt` (có trong hợp đồng 10); 400 `file`/`alt` về đúng ô; thành công → thêm ảnh vào lưới, xoá ô file, "Đã tải lên ảnh
  p-41."; lưới `<figure>` + `<img alt>` + mã ảnh, tiêu đề "Ảnh đã có (N ảnh)". `statuses.js` thêm `JOB_STATUSES`; CSS trong `booking.css`.
  41 hình minh hoạ phẳng (không người thật) `client/public/illustrations/previews/p-01.svg` … `p-40.svg` + `placeholder.svg`.
- Đã sửa (Changed): không có sửa trong app sau lần viết đầu (lint sạch ngay).
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): người dùng duyệt 2 điểm: (1) đồng ý thêm 41 hình minh hoạ, yêu cầu đối chiếu đường dẫn và mở thử p-01.svg;
  (2) giữ quyền upload theo API (Mai — nhân viên makeup của GS-1023 — cũng xem và tải ảnh lên được vì API coi mọi nhân viên có việc trong
  booking là được giao).
- Lỗi/thiếu sót phát hiện: `mock/data/photos.json` trỏ tới `/illustrations/previews/p-XX.svg` và mock gán `placeholder.svg` cho ảnh tải
  lên, nhưng `client/public` chưa có các file này (lưới ảnh sẽ vỡ) → thêm 41 file. Script kiểm tra của trợ lý có hai lỗi, sửa trước lần
  chạy cuối: một ô kiểm `[...].every(async () => true)` luôn PASS; bước đợi `img.decode()` với ảnh `loading="lazy"` ngoài khung nhìn làm
  script treo → trợ lý dừng tác vụ, kiểm tra các cổng đã sạch, đổi sang `fetch` từng `src` (200 + `image/svg+xml`). Khi mở thử p-01.svg,
  cổng 5173 đã có `npm run dev` của người dùng chạy sẵn → kiểm bằng server đó, không tắt.
- Điểm trợ lý tự quyết (chờ duyệt): thêm ô mô tả ảnh (`alt`); báo lỗi loại/cỡ ngay khi chọn tệp (không chờ bấm gửi); câu lỗi kèm tên tệp
  hoặc cỡ tệp đã chọn; nhóm "Chưa có ngày" cho Chỉnh ảnh; 404 trên màn ảnh hiện câu của API, không Thử lại.
- Đã kiểm tra: `npm run build` + `npx vite preview` + script CDP (Chrome headless), mock vừa khởi động; GS-1024 Đã đặt lịch tạo qua API
  như Prompt 14–15. Normal 38/38 PASS: nav "Việc của tôi"; Mai thấy Makeup GS-1023 (08:00–12:00) và Makeup GS-1024, nhóm 24/10/2026, thẻ đủ
  chữ, việc makeup không có link ảnh; Mai mở GS-1023/photos → xem được 40 ảnh (đúng API), GS-1021/photos → "Bạn không được giao buổi chụp
  này." không Thử lại, GS-9999 → không tìm thấy; Tuấn: nhóm 24/10/2026 rồi "Chưa có ngày", thứ tự Chụp 1023, Chụp 1024, Chỉnh 1023, Chỉnh
  1024, link ảnh đủ; đổi j-1023-shoot sang Đang làm (bấm Lưu 2 lần → một PATCH), không chữ nào về trạng thái booking, reload vẫn Đang làm;
  trang ảnh: thông tin buổi chụp, 40 ảnh có alt, không ảnh vỡ; chọn PDF → lỗi cạnh ô ngay, gửi → không request; ảnh 6 MB → "Ảnh tối đa 5 MB
  (tệp đã chọn 6,0 MB).", không request; PNG nhỏ + mô tả → p-41 xuất hiện (41 ảnh, alt đúng, placeholder hiển thị), đúng một POST, reload
  vẫn 41; khách mở `/staff/jobs` → không có quyền. Log mock: một PATCH, một POST ảnh. Slow / error / empty: hai route đang tải / lỗi +
  Thử lại / "Bạn chưa có việc nào được giao.", "Chưa có ảnh xem trước.". 360/768/1280: không cuộn ngang, một `<h1>`, landmark, nút ≥ 44px,
  chữ ≥ 16px, label đủ; console không lỗi. Đối chiếu 50 đường dẫn `/illustrations/…` trong `mock/data` + `mock/server.mjs`: đều có file trong
  `client/public` (41 trong `previews/`); `http://localhost:5173/illustrations/previews/p-01.svg` → 200 `image/svg+xml`, hình hiển thị đúng.
  `npm run lint` sạch; `git diff -- docs/api mock` trống.

## 2026-11-25 — Client: G9, gallery, chọn ảnh, trả 70%, Nhận ảnh (Prompt 17)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 17 trong brief.md — `/bookings/:code/gallery` (GET booking + GET photos; link "Xem và chọn ảnh" từ `/bookings/:code`
  khi Đã đặt lịch / Hoàn thành); chọn ảnh bằng checkbox có label trong `<fieldset>`, bộ đếm "Đã chọn x/limit" trong `aria-live`, vượt
  limit → lỗi, không gửi, `PUT /api/bookings/:code/selection`, khoá khi `locked`; trả 70% qua `/test-payment/:id`, quay về
  `/bookings/:code/gallery?payment=<id>`, thất bại + Thử lại (PO #7); `/test-payment/:id` quay về theo loại khoản; Nhận ảnh
  (`POST /api/bookings/:code/receive`), link file mở tab mới; rỗng "Studio chưa đưa ảnh xem trước lên."; FRONTEND.md mục 4.
- Giữ lại (Kept): `pages/Gallery.jsx` — một trạng thái chung cho hai request (403/404 không Thử lại); `SelectionForm`: mỗi ảnh
  `<input type=checkbox>` + `<label>` chứa `<img alt>` và "Chọn ảnh p-xx", bộ đếm "Đã chọn x/{limit}" kèm "· đã lưu" / "· chưa lưu",
  cho tạm chọn quá limit để báo lỗi ngay, lưu thì không gửi; gửi `photoIds` theo thứ tự bộ ảnh; 400 `photoIds` cạnh fieldset, 409 bằng
  chữ; đồng bộ ô chọn khi danh sách đã lưu đổi theo API; `locked` → fieldset `disabled` + "Danh sách ảnh đã khóa vì bạn đã thanh toán
  70%."; booking khác Đã đặt lịch → chỉ xem. `RemainderPayment`: "Thanh toán 70% còn lại (8.575.000đ)" từ `booking.remainder`, khoá +
  lý do qua `aria-describedby` ("Hãy lưu ảnh đã chọn trước khi thanh toán." khi chưa lưu). `Receive`: link `finalLink` `target=_blank`
  `rel="noopener noreferrer"`, nút khoá + lý do "Cần thanh toán 70% còn lại; Studio chưa gửi link file hoàn thiện.", thành công →
  "Đã nhận ảnh — buổi chụp Hoàn thành." trong `aria-live`. Tách `components/PaymentResult.jsx` và `components/PayButton.jsx` từ
  `BookingDetail.jsx` để màn cọc (G7) và màn 70% (G9) dùng chung; `PaymentResult` thêm câu "Thanh toán 70% còn lại thành công — danh
  sách ảnh đã chọn được khóa."; `TestPayment.jsx`: `kind = remainder` → về gallery, cọc → về booking.
- Đã sửa (Changed): `SelectionForm` ban đầu dựng lại bằng `key` theo danh sách đã lưu và chỉ tắt trạng thái chờ khi lỗi → lưu lại cùng
  danh sách thì `key` không đổi, nút kẹt "Đang lưu…", và câu "Đã lưu …" mất khi dựng lại → trợ lý thấy khi đọc lại code, sửa: tắt chờ
  trong `finally`, bỏ `key`, đồng bộ ô chọn khi danh sách từ API đổi.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không. Bước Admin thêm link file (G10 chưa có màn) chạy qua đúng endpoint `PUT /api/bookings/:code/final-link`
  trong script, như prompt cho phép.
- Lỗi/thiếu sót phát hiện: lần chạy đầu, cổng 3001 đã có mock của người dùng (PID 2832, chạy từ cmd.exe lúc 13:40) → mock của trợ lý
  không khởi động được (EADDRINUSE) và script chạy trên mock của người dùng, làm đổi dữ liệu trong bộ nhớ của mock đó (GS-1023 lưu 30
  ảnh, PAY-1 thất bại, PAY-2 thành công, có link file, Hoàn thành; c-bao Hoàn thành) — đã báo người dùng, không tắt mock đó; 3 FAIL lần đó
  do log của trợ lý rỗng và bộ ảnh của mock kia khác. Các lần sau chạy mock riêng `PORT=3101` + `vite preview` cổng 4174 với cấu hình
  tạm trong scratchpad (proxy `/api` → 3101), không sửa `client/vite.config.js`.
- Điểm trợ lý tự quyết (chờ duyệt): nút 70% khoá cả khi có thay đổi chọn ảnh chưa lưu (cùng lý do); cho tạm chọn quá limit để thấy lỗi;
  booking Hoàn thành vẫn mở gallery để xem; câu "Bạn đã nhận ảnh — buổi chụp Hoàn thành." khi mở lại sau khi đã nhận.
- Đã kiểm tra: `npm run build` + `vite preview` (cổng 4174) + mock riêng vừa khởi động (cổng 3101) + script CDP (Chrome headless),
  đăng nhập bao. Normal 39/39 PASS: link "Xem và chọn ảnh"; "Đã chọn 0/30" trong `aria-live`; fieldset + legend, 40 checkbox có label
  "Chọn ảnh p-xx" + ảnh có alt; nút 70% khoá + "Hãy lưu ảnh đã chọn trước khi thanh toán.", ghi 8.575.000đ; Nhận ảnh khoá + hai lý do;
  chọn 31 → "Đã chọn 31/30" + "Chọn tối đa 30 ảnh (bạn đang chọn 31).", Lưu → không PUT; bỏ 1 → 30, Lưu 2 lần → một PUT, "Đã lưu 30 ảnh.";
  reload còn 30; trả 70% → cổng thử "Phần còn lại 70% · 8.575.000đ" → Thất bại → `/bookings/GS-1023/gallery?payment=PAY-1`, câu PO #7 +
  Thử lại, chưa khoá (cả reload, mở thẳng) → Thử lại → PAY-2 → Thành công → khoá + câu khoá, không còn nút 70%, Nhận ảnh chỉ thiếu link
  (cả reload); Thảo thêm link → link tab mới `noopener`, Nhận ảnh 2 lần → một POST, "Đã nhận ảnh — buổi chụp Hoàn thành.", Hoàn thành
  (cả reload); `/chat` c-bao Hoàn thành; Linh mở gallery của Bảo → lỗi quyền, không Thử lại. Chạy lại kịch bản cọc Prompt 15 sau khi sửa
  `/test-payment`: 51/51 PASS. Slow / error / empty: đang tải / lỗi + Thử lại / "Studio chưa đưa ảnh xem trước lên.". 360/768/1280: không
  cuộn ngang, một `<h1>`, landmark, nút ≥ 44px, chữ ≥ 16px, label đủ; console không lỗi. `npm run lint` sạch; `git diff -- docs/api mock`
  trống.

## 2026-11-25 — Client: G10, Admin quản lý booking (Prompt 18)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 18 trong brief.md — `/admin/bookings` (GET /api/bookings, `<table>` có `<caption>` trong khung cuộn ngang, mã là link,
  lọc trên dữ liệu đã tải, rỗng "Chưa có booking nào."); `/admin/bookings/:code` (thông tin như màn khách + link hội thoại); đổi lịch
  PATCH (PO #5, 409 kèm lý do + gợi ý + "Dùng giờ này", khoá khi Hoàn thành/Đã hủy); hủy có bước xác nhận trên trang (PO #3); link file
  hoàn thiện PUT final-link (https, 400 ở ô); link sau khi tạo booking trỏ `/admin/bookings/:code`; nav admin "Hội thoại", "Booking";
  FRONTEND.md mục 4.
- Giữ lại (Kept): `pages/AdminBookings.jsx` — một GET, bộ lọc link `?status=`, bảng: Mã (`<th scope="row">` + link ≥ 44px), Khách, Gói,
  Ngày, Trạng thái, Cọc 30% / Còn lại 70% (số tiền + trạng thái khoản bằng chữ), Đã thu; `role="region"` + `tabIndex=0` cho khung cuộn.
  `pages/AdminBookingDetail.jsx` — `Reschedule`: Ngày + Giờ bắt đầu chụp điền sẵn, kiểm ngày có thật và phút 00/30 trước khi gửi, 400
  `date`/`shootStart` về ô, 409 trùng → "Trùng lịch" + `error.message` + `reasons` + `suggestions` (giờ, makeup, chụp bằng chữ) trong
  `aria-live`, "Dùng giờ này" điền giờ + focus ô; thành công → mốc mới từ câu trả lời + "Đã đổi lịch sang … Trạng thái booking giữ
  nguyên: …"; Hoàn thành/Đã hủy → fieldset `disabled` + lý do. `FinalLink`: `type="url"`, kiểm `https://`, `new URL`, ≤ 500 ký tự,
  link hiện tại mở tab mới `noopener`, nút "Lưu link"/"Cập nhật link", khoá khi Đã hủy. `Cancel`: chỉ khi Chờ cọc 30%/Đã đặt lịch;
  "Hủy booking" → khung xác nhận (câu cảnh báo nêu khoản đã thu, "Xác nhận hủy" / "Không hủy"), focus vào nút xác nhận, "Không hủy" trả
  focus; thành công → Đã hủy + "Hoàn cọc (nếu có) studio tự xử lý ngoài hệ thống." Tách `components/BookingFacts.jsx`
  (`BookingSchedule`, `BookingPayments`) từ `BookingDetail.jsx` để màn khách và Admin dùng chung; xoá trang tạm
  `pages/AdminBookingPending.jsx` (Prompt 14).
- Đã sửa (Changed): câu xác nhận hủy ban đầu tự gọi `Intl.NumberFormat` → dùng `formatPrice` chung.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: form đổi lịch không kiểm giờ mở cửa trước khi gửi (cần thêm GET /api/schedule để biết `openingHours`) — ngoài
  giờ thì 400 `shootStart` của API hiện ở ô. 400 của API cho ô link không kích hoạt được qua giao diện vì client chặn đúng các giá trị API
  từ chối. Hai màn chi tiết gọi thêm `GET /api/catalogue` (tên dịch vụ thêm), ngoài 04/06/10 của prompt, như quyết định trước cho
  `/bookings/:code`. Script kiểm tra có hai dòng selector viết rối (một lần bấm "Lưu link" thừa trước khi đếm request) — sửa trước khi chạy.
- Điểm trợ lý tự quyết (chờ duyệt): đổi lịch chỉ gửi `date` + `shootStart` (giữ người, phòng); câu cảnh báo hủy nêu rõ hậu quả (nhả
  người/phòng, xoá nhắc lịch, không đổi lại được); nút hủy màu đỏ có chữ; bảng ghi số booking trong caption.
- Đã kiểm tra: `npm run build` + `vite preview` (cổng 4174, cấu hình tạm trong scratchpad) + mock riêng vừa khởi động (cổng 3101) + script
  CDP (Chrome headless); GS-1024 tạo qua API như Prompt 14. Normal 39/39 PASS: nav "Hội thoại", "Booking"; bảng GS-1021…GS-1024 kèm trạng
  thái từng khoản và đã thu, caption, khung cuộn `overflow-x: auto`, link mã đúng; lọc Chờ cọc 30% → GS-1022, GS-1024; chi tiết GS-1024 đủ
  mốc, người, phòng, giá, link hội thoại; đổi sang 10:00 (bấm 2 lần → một PATCH 409) → "Mai bận 08:00–12:00 …", "Tuấn bận 10:00–12:00 …" +
  gợi ý, "Dùng giờ này" điền 13:00, GS-1024 vẫn 14:00 Chờ cọc 30%; GS-1022 → 25/10 15:00: makeup 14:00–15:00, chụp 15:00–17:00, vẫn Chờ cọc
  30% (cả reload); hủy GS-1022: khung xác nhận + focus, "Không hủy" không gửi, xác nhận 2 lần → một POST, Đã hủy, "Đã thu 0đ" + câu hoàn
  cọc, đổi lịch và link khoá + lý do (cả reload); GS-1021 không có nút hủy, đổi lịch khoá; GS-1023 "ftp://abc" → "Link phải bắt đầu bằng
  https://" ở ô, không gửi; https → một PUT, link tab mới, "Cập nhật link" (cả reload); c-linh → link `/admin/bookings/GS-1024` mở màn G10
  thật; khách mở `/admin/bookings` → không có quyền. Slow / error / empty: đang tải / lỗi + Thử lại / "Chưa có booking nào." (chi tiết vẫn
  mở). 360/768/1280: không cuộn ngang trang, một `<h1>`, landmark, nút ≥ 44px, chữ ≥ 16px, label đủ; console không lỗi. `npm run lint`
  sạch; `git diff -- docs/api mock` trống.

## 2026-11-25 — Client: G11, Superadmin (Prompt 19)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 19 trong brief.md — `/superadmin/admins` (GET /api/admins: tên, email, ngày tạo, không sửa/xoá/khoá — PO #1; form
  "Tạo tài khoản Admin" Họ tên 1–100, Email, Mật khẩu ≥ 8 → POST /api/admins; 400 theo ô, 409 email trùng ở ô Email; tạo xong hiện ngay,
  form trống, "Đã tạo tài khoản Admin …" trong `aria-live`; rỗng "Chưa có tài khoản Admin nào."); `/superadmin/settings` (GET/PUT
  /api/settings: giờ mở, giờ đóng, số giờ nhắc 1–168, kiểm trước khi gửi, 400 theo ô, "Đã lưu cài đặt."); nav "Tài khoản Admin",
  "Cài đặt"; FRONTEND.md mục 4.
- Giữ lại (Kept): `pages/SuperAdmins.jsx` — danh sách thẻ (chữ cái đầu, tên, email, "Tạo lúc"), không nút nào ngoài nút tạo; form kiểm
  tên (trim, ≤ 100), email (dạng, ≤ 254), mật khẩu (8–128) theo POST /api/admins, focus ô lỗi đầu, giữ dữ liệu sau lỗi, khoá bằng ref;
  409 → `error.message` ở ô Email; thành công → thêm vào danh sách bằng `setData` từ câu trả lời, làm trống form, thông báo `aria-live`.
  `pages/SuperSettings.jsx` — fieldset "Giờ mở cửa của studio" (2 ô `type="time"`), ô `type="number"` min 1 max 168 step 1; kiểm HH:MM, giờ
  đóng sau giờ mở, số nguyên 1–168; gửi đủ hai trường; lỗi 400 `openingHours` (một khoá cho cả hai giờ) hiện ở ô giờ đóng, cả hai ô
  `aria-invalid`; thành công → điền lại từ câu trả lời + "Đã lưu cài đặt.". Route `superadmin/settings`; xoá `pages/Placeholder.jsx`
  (không còn route nào dùng).
- Đã sửa (Changed): `.form__status:empty { display: none }` (từ Prompt 13) đưa vùng `aria-live` / `role="status"` ra khỏi cây trợ năng khi
  rỗng → trình đọc màn hình có thể không đọc câu vừa thêm (gồm "Đã tạo tài khoản Admin …") → đổi thành ẩn khỏi mắt (clip 1px), vẫn trong
  cây trợ năng; áp dụng cho mọi form dùng lớp này. Thứ tự import trong `App.jsx` sắp lại sau khi thêm.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Lỗi/thiếu sót phát hiện: lỗi ẩn vùng thông báo ở trên tồn tại từ Prompt 13 tới 18 mà các kiểm tra trước không bắt (chỉ kiểm chữ hiện ra,
  không kiểm vùng có trong cây trợ năng). Chạy lại kịch bản Prompt 13–14 sau khi sửa: Prompt 14 45/45; Prompt 13 có 2 FAIL đều là kỳ vọng
  nav cũ của script (thiếu "Nhắc lịch" — Prompt 15, "Booking" — Prompt 18), không phải lỗi mới.
- Điểm trợ lý tự quyết (chờ duyệt): lỗi `openingHours` của API hiện ở ô giờ đóng; câu thông báo tạo Admin kèm email; ở 1280px danh sách và
  form tạo chia hai cột.
- Đã kiểm tra: `npm run build` + `vite preview` (cổng 4174, cấu hình tạm) + mock riêng vừa khởi động (cổng 3101) + script CDP (Chrome
  headless). Normal 27/27 PASS: nav "Tài khoản Admin", "Cài đặt"; thấy Thảo (thao@gradstudio.test, 09:00, 01/09/2026); chỉ có nút "Tạo tài
  khoản Admin"; vùng thông báo rỗng không `display: none`, `aria-live="polite"`; form trống → lỗi cạnh 3 ô, không gửi; "123" → "Mật khẩu tối
  thiểu 8 ký tự." ở ô (aria-describedby), giữ tên/email, không gửi; tạo Nguyễn Minh Quân (bấm 2 lần → một POST) → hiện ngay, form trống,
  "Đã tạo tài khoản Admin Nguyễn Minh Quân (quan@gradstudio.test)."; tạo lại "QUAN@gradstudio.test" → 409 → "Email quan@gradstudio.test đã
  có tài khoản." ở ô Email + focus; reload còn 2 admin; đăng nhập Quân qua form `/login` → `/admin/conversations`, nav "Hội thoại",
  "Booking"; cài đặt 08:00/20:00/24; giờ đóng 07:00 → lỗi ở ô, không gửi; số giờ 0, 169 → lỗi; 21:00 → một PUT, "Đã lưu cài đặt.", reload
  vẫn 21:00; thao mở hai màn → không có quyền. Slow / error / empty: đang tải / lỗi + Thử lại / "Chưa có tài khoản Admin nào." (cài đặt vẫn
  mở). 360/768/1280: không cuộn ngang, một `<h1>`, landmark, nút ≥ 44px, chữ ≥ 16px, label đủ; console không lỗi. `npm run lint` sạch;
  `git diff -- docs/api mock` trống.

## 2026-11-25 — Rà soát cuối PA#3

- Công cụ: Claude CLI.
- Yêu cầu: prompt rà soát cuối trong brief.md.
- Đã sửa (Changed): brief.md chỉ sửa định dạng tiêu đề ("Promt 4" → "Prompt 4"; thêm "## " cho tiêu đề Prompt 13) và thêm ghi chú
  đối chiếu số prompt ngay dưới "# Brief — PA#3", không sửa nội dung prompt; AdminConversation.jsx bỏ ngày mặc định viết cứng 2026-10-24,
  dùng ngày hôm nay (giờ địa phương, YYYY-MM-DD, không qua toISOString) khi hội thoại chưa có ngày — ngày của đề xuất / yêu cầu vẫn được ưu
  tiên; FRONTEND.md mục 4: GET /api/catalogue đã có sẵn ở mọi route có gọi (`/`, `/chat`, `/booking-request`, `/bookings/GS-1024` và dòng
  `?payment=` "như /bookings/GS-1024", `/admin/conversations/c-linh`, `/admin/bookings/GS-1023` và dòng GS-1024 "như GS-1023") nên không
  phải thêm; đối chiếu cột Endpoint của từng route với các lời gọi `apiFetch` / `useApiData` trong code (kể cả lời gọi có điều kiện
  `GET /api/conversations/:id` ở `/chat`, `GET /api/schedule?date=` ở c-linh) — khớp, không chỗ nào phải sửa; ghi rõ PAY-x ở dòng gallery
  ("PAY-3 khi đi trọn luồng G1→G11, PAY-1 nếu Bảo trả trước"); thêm .gitignore gốc (node_modules/, *.log, mock-log.txt, test-results/ —
  không file nào đang track bị bỏ qua).
- Ghi chú: form đổi lịch không tự kiểm giờ mở cửa vì admin không đọc được /api/settings (chỉ superadmin), dựa vào lỗi 400 của API; lỗi
  400 của ô link file không kích hoạt được qua giao diện vì client chặn trước, API có ví dụ 400 trong docs/api/10-photos.md và
  contract-check PASS. client/dist chưa build lại sau thay đổi của AdminConversation.jsx (prompt chỉ cho sửa 5 file) — cần
  `npm run build` trước khi nộp.
- Đã kiểm tra: 

## PA#4

## 2026-12-05 — File quy ước cho server (CLAUDE.md)

- Công cụ: không dùng — tự viết CLAUDE.md phần server.

## 2026-12-05 — Quyết định PO PA#4 (docs/pa4/po-decisions.md)

- Công cụ: Claude (cuộc trò chuyện hướng dẫn).
- Yêu cầu: chép nguyên văn các giải đáp của product owner thành file, thêm mã A1–A5, B1–B3, C1–C13.
- Tự làm (By hand): điền link bài đăng và ngày; đối chiếu với bài đăng gốc.

## 2026-12-05 — Hợp đồng: tài khoản demo (Prompt 1)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 1 trong brief.md.
- Giữ lại (Kept): {{token:bao}} → {{token:customer2}} trong mọi ví dụ docs/api/; FRONTEND.md mục 3 đổi bao → customer2,
  thêm staff3 (Hà, ha@gradstudio.test); dòng ## Changes ở mỗi file sửa.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Ghi chú: trợ lý báo staff3 chưa đăng nhập được trên mock (mock/data/users.json, u-ha không có email/mật khẩu) — để nguyên,
  mock không được chấm ở PA#4; seed của server sẽ tạo tài khoản này (Prompt 8). FRONTEND.md mục 4 còn ghi "bao" là tên
  người dùng, sửa ở bước front end.
- Đã kiểm tra: git diff --stat chỉ docs/api/\*.md và FRONTEND.md; Select-String không còn "token:bao".

## 2026-12-05 — Hợp đồng: hội thoại và đề xuất (Prompt 2, 2b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 2 và 2b trong brief.md (A2, A3, A5, B2, B3, C5, C6).
- Giữ lại (Kept): bỏ "mỗi khách đúng một hội thoại"; bảng nơi tin của khách được nối vào; POST /api/messages
  (chỉ customer, bỏ qua conversationId); khách nhắn vào hội thoại Hoàn thành qua :id → 409, admin vẫn nhắn được;
  đề xuất mới thay đề xuất cũ (Đã thay thế), trả lời đề xuất cũ → 409; C5 về Đang tư vấn; hội thoại đã có booking
  (kể cả Đã hủy) → 409 khi tạo booking hoặc đề xuất; trạng thái đề xuất đưa vào README mục 4. README 32 endpoint.
- Đã sửa (Changed): trợ lý dừng trước khi sửa, báo 3 chỗ mâu thuẫn giữa A5, B2, C6 — tôi chốt ở Prompt 2b
  (409 cho hội thoại Hoàn thành; booking-requests không có conversationId; trạng thái đề xuất trong README).
- Loại bỏ (Rejected): không có.
- Để lại cho Prompt 7: ví dụ "Đã thay thế" và 409 "đã có booking" trong 05; 06 phải tự tạo p-1 vì máy chấm seed lại
  trước mỗi file.
- Đã kiểm tra: git diff --stat chỉ README, 03, 05, 06; contract-check không có lỗi cấu trúc.

## 2026-12-05 — Hợp đồng: giờ mở cửa và khoảng nửa mở (Prompt 3)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 3 trong brief.md (PO C4, C13).
- Giữ lại (Kept): khung nửa mở [start, end) (ví dụ makeup bắt đầu 12:00 khi Mai bận tới 12:00 → không trùng); cài đặt
  {weekday, weekend}, dữ liệu ban đầu 08:00–20:00 / 07:30–20:00; ngoài giờ mở cửa → 409 kèm reasons ở đề xuất, đổi giờ,
  tạo booking; /api/schedule/check vẫn 200 với clash: true; không chặn lịch quá khứ và giờ khách mong muốn;
  reminderHoursBefore mới chỉ áp dụng cho nhắc tạo sau (C13).
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Ghi chú: trợ lý báo 07-payments.md nên ghi rõ "kiểm lại khi cọc không xét giờ mở cửa" — đưa vào Prompt 4.
- Đã kiểm tra: git diff --stat chỉ docs/api; contract-check không có lỗi cấu trúc; GS-1022 (Chủ nhật 25/10 15:00) và GS-1024
  vẫn nằm trong giờ mở cửa mới.

## 2026-12-05 — Hợp đồng: booking và thanh toán VNPay sandbox (Prompt 4, 4b, 4c)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 4, 4b và 4c trong brief.md — booking (người cho từng việc, đổi giờ, hủy) và thanh toán qua VNPay
  sandbox (R3, R4, R8; PO C1, C2, C3, C7, C11).
- Giữ lại (Kept):
  - POST /api/bookings nhận makeupStaffId, shootStaffId, editStaffId, roomId; ba trường người và roomId phải trùng
    đề xuất khách đã đồng ý, khác → 409; editStaffId là nhân viên có skill = photographer, sai → 400; giá, cọc, còn lại
    do server tính (R3). Người chỉnh ảnh không nằm trong object booking, xem qua việc Chỉnh ảnh.
  - PATCH /api/bookings/:code chỉ khi Chờ cọc 30% hoặc Đã đặt lịch và việc chụp chưa Đang làm/Hoàn thành (C7); kiểm trùng
    và giờ mở cửa ở giờ mới; booking Chờ cọc đã có cọc Đã thanh toán đổi giờ thành công → Đã đặt lịch, tạo việc và nhắc lịch
    (C1); cho đổi sang cùng giờ cũ để kiểm tra lại khi chỗ trống trở lại.
  - Đang có khoản Chờ thanh toán còn hạn → hủy, đổi giờ, tạo khoản mới cùng loại đều 409, message có giờ hết hạn (C2, C3).
  - Bỏ POST /api/payments/:id/result (cổng thử PA#3); thêm POST /api/payments/vnpay-return (không cần token, chữ ký
    HMAC-SHA512 là bằng chứng); thứ tự kiểm: chữ ký → vnp_TmnCode → vnp_TxnRef → vnp_Amount; gửi lặp cùng kết quả
    → 200 với kết quả lần đầu, không đổi gì (R8); gửi kèm amount → 400.
  - Hạn khoản 15 phút theo đồng hồ thật, bằng vnp_ExpireDate gửi VNPay; GET /api/payments/:id có expiresAt, khoản quá hạn
    hiện Thất bại. Mã khoản PAY-n đếm lại từ PAY-1 sau mỗi lần seed; vnp_TxnRef tách riêng, duy nhất toàn cục.
  - Kiểm tra lại khi cọc thành công chỉ xét người và phòng, không xét giờ mở cửa (C4). 70% chỉ khi việc chụp ảnh Hoàn thành
    và đã lưu ảnh chọn (A1).
  - Nhân viên có bất kỳ việc nào của booking được xem booking đó.
  - Dữ liệu ban đầu thêm GS-1020 (customer2, Chân dung/CV, 17/10/2026, Hà, Phòng A, hội thoại riêng c-bao-cv, đã trả đủ,
    8 ảnh p-1020-01…08 đã chọn và khóa, việc chụp và chỉnh ảnh Hoàn thành, chưa có link, nhắc lịch đã gửi); các ví dụ khóa
    ảnh, thêm link, Nhận ảnh, Nhận ảnh lần hai chuyển sang GS-1020; trả 70% của GS-1023: chuẩn bị (Tuấn đặt việc chụp Hoàn
    thành) → tạo khoản 201 → hai lần vnpay-return bị từ chối.
  - Sửa thêm ngoài phạm vi ban đầu (tôi cho phép): 08-reminders.md — tạo nhắc khi admin đổi giờ thành công cho booking đã có
    cọc (C1); 09-jobs.md — việc chỉnh ảnh giao cho editStaffId (C11), việc của booking hủy vẫn hiện "Booking đã hủy",
    cập nhật → 409, không tính vào lịch bận (C8); 05-proposals.md — ví dụ POST /api/bookings thêm 4 trường mới;
    03-conversations.md — admin thấy 7 hội thoại (thêm c-bao-cv).
- Đã sửa (Changed):
  - Prompt 4b: trợ lý dừng trước khi sửa, báo 6 chỗ mâu thuẫn hoặc thiếu thông tin; tôi chốt từng điểm.
  - Kết quả thành công đến sau khi khoản hết hạn: trợ lý đề xuất luôn ghi nhận tiền (khác PO C2). Tôi chọn theo nguyên văn
    C2: booking chưa hủy → 409, không đổi gì; booking đã hủy → ghi nhận Đã thanh toán, giữ Đã hủy.
  - Khách tạo khoản mới khi đang có khoản còn hạn: chọn 409 thay vì đánh khoản cũ Thất bại — VNPay vẫn nhận tiền khoản cũ
    trong hạn của nó, sẽ thành tiền bị trừ mà không ghi nhận.
  - Sau khi bỏ endpoint cổng thử, không request nào đưa GS-1023 sang "70% Đã thanh toán" trên seed mới, nên các ví dụ phía sau
    sẽ FAIL — thêm dữ liệu ban đầu GS-1020 thay vì để ví dụ FAIL.
  - Prompt 4c: trợ lý tự quyết "đến sau hạn" theo lúc server nhận kết quả và tự báo ca biên (trả 14:59, kết quả về 15:01 → 409
    dù tiền đã trừ). Đổi sang so vnp_PayDate (có chữ ký) với expiresAt.
  - Prompt 4c: trợ lý báo 3 chỗ hợp đồng sai sau lần sửa, nằm ngoài file được phép — ví dụ POST /api/bookings trong 05 thiếu
    4 trường mới (server sẽ trả 400 thay vì 409); 03 ghi 6 hội thoại thay vì 7; 09 còn "các việc bị xoá" khi hủy, trái C8.
    Cho phép sửa cả ba.
- Loại bỏ (Rejected): trợ lý định dùng vnp_TxnRef = id khoản (PAY-n). Từ chối: mỗi lần seed lại số đếm quay về PAY-1,
  VNPay sandbox thấy mã đơn trùng trên cùng merchant và có thể từ chối giao dịch — phát hiện khi đọc danh sách điểm trợ lý
  tự quyết, đối chiếu với việc máy chấm seed lại trước mỗi file. Yêu cầu vnp_TxnRef duy nhất toàn cục (tách khỏi id khoản),
  lưu trong khoản để tra ngược khi nhận kết quả.
- Tự làm (By hand): chốt 6 điểm ở Prompt 4b và các sửa ở Prompt 4c; [thêm việc bạn tự sửa trong file sau khi đọc diff,
  hoặc giữ nguyên].
- Ghi chú:
  - Quyết định của nhóm khi áp dụng PO (không phải nguyên văn PO): kết quả đến sau hạn, 409 khi đang có khoản còn hạn,
    so hạn theo vnp_PayDate, dữ liệu mẫu GS-1020 — sẽ ghi vào BACKEND.md mục 9.
  - Để lại cho Prompt 7: 07 tự tạo GS-1024 trên seed mới. Để lại cho Prompt 5: quy tắc C11 khi thêm link trong 10.
- Đã kiểm tra: git diff --stat chỉ README, 03, 05, 06, 07, 08, 09, 10; Select-String không còn "/result"; không có giá trị
  bí mật nào, chỉ tên biến VNP\_\*; node tools/contract-check.mjs không có lỗi cấu trúc (chỉ ECONNREFUSED vì chưa có server);
  [x/x] endpoint có ví dụ.

## 2026-12-05 — Hợp đồng: việc nhân viên, upload và file ảnh, chọn ảnh, link, Nhận ảnh (Prompt 5, 5b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 5 và 5b trong brief.md — README, 09-jobs, 10-photos (PO C8, C9, C10, C11, A1; rubric R5, R6, S4, S5).
- Giữ lại (Kept):
  - 09: chuyển trạng thái việc theo thứ tự nào cũng được, trừ các khoá — Makeup/Chụp ảnh khoá khi khách đã trả 70%; Chỉnh ảnh
    khoá khi đã có link; Chỉnh ảnh chỉ sang Đang làm/Hoàn thành khi khách đã lưu ảnh chọn và trả 70% (về Chưa bắt đầu thì được
    tới khi có link); việc của booking đã hủy → 409. Bảng lỗi PATCH /api/jobs/:id thêm 4 dòng 409.
  - Upload POST /api/bookings/:code/photos: chỉ JPEG/PNG theo byte đầu (FF D8 FF / 89 50 4E 47…), không tin tên file hay
    Content-Type; tối đa 5 MB, quá → 413 TOO_LARGE (fields.file); sai byte đầu → 400; file bị từ chối không lưu; lưu dưới tên
    server tạo trong UPLOAD_DIR.
  - Thêm GET /api/bookings/:code/photos/:photoId/file (khách chủ booking, nhân viên được giao, admin): Content-Type ảnh,
    X-Content-Type-Options: nosniff, không trả SVG/HTML; không token → 401, người khác → 403, ảnh không thuộc booking → 404.
    photo.url trỏ tới endpoint này; ghi chú front end phải tải bằng api.js rồi dùng blob URL (img src không gửi được Bearer).
  - Chọn ảnh từ 1 đến limit (C9), chỉ ảnh của chính booking (R5), khoá ở bản lưu gần nhất lúc trả 70% (C10).
  - PUT final-link chỉ khi đã trả đủ và việc Chỉnh ảnh Hoàn thành, khác → 409 (C11). README mục 4 ghi rõ các bước đổi trạng
    thái booking hợp lệ, mọi bước nhảy khác → 409 (R6).
  - README: thêm mã lỗi TOO_LARGE → 413; thêm endpoint file ảnh, 32 → 33 endpoint.
  - Dữ liệu ban đầu: GS-1023 có việc Chụp ảnh Hoàn thành (để G9 chạy trên seed mới), Chỉnh ảnh Chưa bắt đầu; mọi ảnh xem trước
    ban đầu (p-01…p-40, p-1020-01…08) là PNG minh hoạ do seed tạo trong UPLOAD_DIR.
  - File mẫu mới docs/api/fixtures/photo.jpg (nội dung HTML) cho ví dụ S5.
  - Ví dụ đã đổi: 09 — GET /api/jobs của Tuấn (j-1023-shoot → Hoàn thành); "Tuấn bắt đầu chụp GS-1023" thành "chuyển ngược
    Hoàn thành → Đang làm" (cùng request, cùng câu trả lời). 10 — PNG 300 KB (url mới); 6 MB → 400 thay bằng 5 MB + 1 byte → 413;
    Bảo xem bộ ảnh (42 ảnh, url mới); bước "(chuẩn bị)" giữ request, đổi lời giải thích.
  - Ví dụ mới: 09 — chỉnh ảnh GS-1023 trước khi chọn ảnh/trả 70% → 409; staff3 chuyển ngược việc chụp GS-1020 → 409.
    10 — PNG tên ../../index.js → 201 (S5); HTML tên photo.jpg khai image/jpeg → 400 (S5); file ảnh 200/401/403/404;
    chọn ảnh trống → 400; ảnh của GS-1020 gửi cho GS-1023 → 400 (R5); thêm link GS-1023 → 409 (C11).
- Đã sửa (Changed):
  - Prompt 5: trợ lý dừng trước khi sửa, báo 4 chỗ thiếu thông tin — (1) hợp đồng chưa có mã lỗi cho 413; (2) contract-check
    chỉ tạo được file có byte đầu PNG/PDF, đuôi khác toàn khoảng trắng, nên ví dụ "HTML tên photo.jpg" cần một file mẫu trong
    repo, ngoài các file được phép sửa; (3) ảnh mẫu đang là .svg — SVG chứa được script, không nên trả qua endpoint ảnh;
    (4) đổi dữ liệu ban đầu GS-1023 kéo theo ví dụ trong 09/10 ngoài phạm vi.
  - Prompt 5b: tôi chốt cả 4 theo đề xuất — mã TOO_LARGE; tạo docs/api/fixtures/photo.jpg; ảnh mẫu là PNG; cho phép sửa 07 và
    mọi ví dụ bị ảnh hưởng, yêu cầu liệt kê ví dụ đã đổi. Thêm yêu cầu ví dụ S5 ../../index.js (PNG {{file:anh.png:2KB}} kèm
    filename=../../index.js).
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): chốt 4 điểm ở Prompt 5b.
- Ghi chú:
  - Trợ lý giữ bước "(chuẩn bị) Tuấn đặt lại việc chụp GS-1023 Hoàn thành" trong 10: trên seed mới không đổi gì, nhưng khi
    contract-check chạy mọi file nối tiếp trên một server, 09 chuyển việc này về Đang làm và 10 sẽ không tạo được khoản 70%.
  - 07 không cần sửa: mọi ví dụ trong 07 dùng GS-1024, không dùng việc chụp của GS-1023.
  - Còn lại: 09 — ví dụ GET /api/jobs của Mai và Tuấn vẫn có việc GS-1024 và câu "GS-1024 có việc từ ví dụ cọc thành công
    trong 07", ví dụ đó đã bỏ ở Prompt 4 → xử lý cùng Prompt 7. Mock và client chưa có endpoint file ảnh, mã 413, blob URL.
  - Quyết định của nhóm (không phải nguyên văn PO): mã TOO_LARGE, ảnh mẫu PNG trong UPLOAD_DIR, file mẫu HTML — ghi vào
    BACKEND.md mục 6 (Uploads).
- Đã kiểm tra: git diff --stat chỉ README, 09, 10 (3 file, +264 −28); git status có thêm docs/api/fixtures/ chưa theo dõi
  (nhớ git add); [chạy node tools/contract-check.mjs và ghi kết quả].

## 2026-12-05 — Hợp đồng: nhắc lịch và email (Prompt 6, 6b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 6 và 6b trong brief.md — README, 08-reminders (PO C12, C13, PO #3, #5; rubric R9).
- Giữ lại (Kept):
  - Trạng thái email đổi `Lỗi gửi` → `Gửi lỗi` trong README mục 4 và 08; README ghi rõ `Đã lên lịch` gồm cả nhắc đã đến hạn
    mà chưa tới lần chạy `npm run reminders`, `Đã gửi` chỉ một lần, `Gửi lỗi` không tự gửi lại.
  - Nhắc tạo khi booking sang Đã đặt lịch (cọc thành công hoặc đổi giờ theo C1), hiện trong tài khoản ngay khi tạo;
    `sendAt` = mốc sớm nhất − `reminderHoursBefore` tại lúc tạo (C13).
  - Đến hạn khi `sendAt` ≤ APP_NOW; email gửi ở lần chạy `npm run reminders` kế tiếp; không bỏ qua vì "quá muộn"; mỗi nhắc
    gửi đúng một lần (C12, R9). Gửi lỗi → `Gửi lỗi`, vẫn hiện trong tài khoản, là trạng thái cuối (C13).
  - Một booking có thể có nhiều nhắc: `r-<mã>`, `r-<mã>-2`, … Đổi giờ: nhắc `Đã lên lịch` / `Gửi lỗi` sửa tại chỗ theo giờ mới
    (nhắc giờ cũ không còn gửi); nhắc `Đã gửi` giữ nguyên và tạo nhắc mới (C12). Hủy: mọi nhắc bị xoá, không gửi (PO #3).
  - Mục mới "Nội dung email nhắc lịch": mã booking, giờ của mốc sớm nhất, địa điểm "GradStudio, <tên phòng chụp> —
    <STUDIO_ADDRESS>"; email mẫu cho GS-1024 trong khối `text` (contract-check không gửi). Ghi tên biến SMTP_HOST, SMTP_PORT,
    SMTP_USER, SMTP_PASS, MAIL_FROM — không có giá trị.
  - Ví dụ GET /api/reminders giữ nguyên (id, trạng thái vẫn đúng).
- Đã sửa (Changed):
  - Prompt 6: trợ lý dừng trước khi sửa, báo thiếu thông tin — R9 đòi email nêu địa điểm nhưng hợp đồng, CLAUDE.md, brief.md
    không có địa chỉ studio, chỉ có tên phòng. Đưa 3 cách: biến môi trường STUDIO_ADDRESS; thêm vào cài đặt (phải sửa 11);
    chỉ ghi tên phòng.
  - Prompt 6b: tôi chọn biến môi trường STUDIO_ADDRESS (server/.env.example ở bước dựng server), giá trị mẫu là địa chỉ giả
    ghi rõ "(địa chỉ mẫu)", không dùng địa chỉ thật của tổ chức nào; đồng ý 7 điểm trợ lý đề xuất tự quyết.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): chốt địa điểm ở Prompt 6b.
- Ghi chú:
  - Trợ lý tự quyết thêm: tên phòng trong địa điểm là phòng chụp (`shoot.room.name`) kể cả khi mốc sớm nhất là makeup
    (việc makeup chỉ ghi "Phòng makeup"); email mẫu ghi thêm giờ chụp.
  - Quyết định của nhóm (không phải nguyên văn PO): cách đặt id nhắc, sửa tại chỗ khi đổi giờ, `Gửi lỗi` là trạng thái cuối,
    nguồn địa chỉ STUDIO_ADDRESS — ghi vào BACKEND.md mục 8 (Payments and reminders).
  - Còn lại cho bước client: client/src/statuses.js và client/dist vẫn dùng "Lỗi gửi". AI-LOG và docs/pa4/po-decisions.md giữ
    nguyên chữ cũ (nhật ký, nguyên văn PO).
- Đã kiểm tra: git diff --stat chỉ docs/api/README.md và 08-reminders.md; tìm "Lỗi gửi" trong docs/api
  chỉ còn ở dòng ## Changes ghi việc đổi tên; không có giá trị bí mật, chỉ tên biến; [chạy node tools/contract-check.mjs và ghi kết quả].

## 2026-12-05 — Hợp đồng: mỗi file chạy trên seed mới (Prompt 7, 7b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 7 và 7b trong brief.md — docs/api/\*.md tự đủ khi máy chấm seed lại và khởi động lại server trước mỗi file;
  thêm ví dụ đề xuất bị thay và hội thoại đã có booking vào 05; 06 tự tạo đề xuất (PO A2, B3, C5; rubric R8, cách chấm).
- Giữ lại (Kept):
  - Rà từng file 03–11 trên seed mới. Cần request chuẩn bị ở đầu file: 06 (đề xuất p-1 + Linh đồng ý), 07 và 08 (đề xuất +
    đồng ý + Admin tạo GS-1024). Không cần: 03, 04, 05, 09, 10, 11. Mỗi request chuẩn bị có khối answer; dòng ## Changes
    "file bắt đầu bằng các request tạo … qua API, vì mỗi file chạy trên seed mới".
  - Ví dụ cũ đổi bắt buộc (cọc thành công cần chữ ký VNPay thật, không tạo được bằng request): 08 — nhắc lịch của Linh thành
    `{"reminders": []}` (GS-1024 còn Chờ cọc 30%); 09 — bỏ việc j-1024-\* khỏi danh sách của Mai và Tuấn.
  - 05 thêm 4 ví dụ ở cuối: đề xuất vào c-bao (đã có GS-1023) → 409; Admin gửi p-2 sau khi Linh đồng ý p-1 → p-1 Đã thay thế,
    c-linh về Đang tư vấn; trả lời p-1 → 409; tạo booking theo p-1 → 409.
  - README mục 5: seed lại trước mỗi file; mã do server tạo trên seed mới (p-1, GS-1024, PAY-1, j-<số>-…, m-<x>-<số tiếp theo>,
    br-1, ảnh p-41…, u-<email>); giá trị trong khối answer là của file chạy một mình; giá trị không đoán chắc được ghi "…".
  - Prompt 7b, các giá trị đã đổi: 03 — thời gian của 8 ví dụ gửi tin/yêu cầu → "…", id yêu cầu của Bảo → br-2; 05 — m-linh-6/7/8
    → m-linh-3/4/5, thời gian → "…"; 06, 07, 08 — thời gian trong request chuẩn bị → "…"; 07 — message của 3 ví dụ 409 khi đang
    thanh toán (chứa giờ hết hạn) → "…", dạng câu ghi bằng chữ trên ví dụ; 10 — id lần thanh toán 70% → PAY-1; 11 — createdAt
    của Admin mới → "…".
- Đã sửa (Changed):
  - Prompt 7: trợ lý chép request chuẩn bị từ 05 nhưng giữ id tin nhắn m-linh-6/-7 trong các ví dụ cũ của 05 (đánh số theo lần
    chạy nối tiếp 03 → 05) và ghi thời gian cố định, nói là "contract-check không so giá trị". Tôi phát hiện khi đọc điểm tự
    quyết số 4 trong danh sách trợ lý in ra. Prompt 7b: yêu cầu mọi giá trị trong khối answer khớp đúng khi file chạy MỘT MÌNH
    trên seed mới; giá trị không đoán chắc được (thời gian thật, vnp_TxnRef, redirectUrl, expiresAt) ghi "…"; kiểm lại 03–11.
- Loại bỏ (Rejected): cách để id tin nhắn theo lần chạy nối tiếp nhiều file (m-linh-6/-7 trong 05) — máy chấm seed lại trước
  mỗi file nên server sẽ trả m-linh-3/-4.
- Tự làm (By hand): chốt quy tắc giá trị ở Prompt 7b; [thêm việc bạn tự sửa trong file sau khi đọc diff, hoặc giữ nguyên].
- Ghi chú:
  - Trợ lý lấy quy ước id từ mock/data (không có đề xuất, lần thanh toán, yêu cầu đặt chụp; tin nhắn đánh số theo hội thoại).
    Seed của server (Prompt 8) phải theo đúng quy ước này: không tạo đề xuất/lần thanh toán mẫu, giữ id tin nhắn như mock.
  - Thời điểm do server tạo ghi "…" vì APP_NOW chưa chốt và chưa rõ server đóng dấu thời gian theo APP_NOW hay đồng hồ thật.
  - Id hội thoại mới (ví dụ của Bảo) vẫn "…": hợp đồng chưa quy định cách đặt.
- Đã kiểm tra: node tools/contract-check.mjs không có server — 117 ví dụ đọc được, mỗi request có khối answer, 33/33 endpoint
  có ví dụ (mọi ví dụ "fetch failed" vì chưa có server); git diff --stat chỉ docs/api;
  [chạy lại contract-check với server sau Prompt 8 và ghi kết quả].

## 2026-12-05 — tạo dự án server, kiểm npm ci --ignore-scripts

- Công cụ: không dùng.

## 2026-12-05 — Server: khung server/, schema, seed, khung test (Prompt 8, 8b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 8 trong brief.md — dựng khung server/ (chưa có endpoint nghiệp vụ nào ngoài GET /api/health): .env.example,
  config.js, app.js + index.js, db/pool.js, db/schema.sql, scripts/seed.js, test/helpers.js + health.test.js, scripts npm.
  Prompt 8b — chỉ sửa docs/api/README.md: thêm GET /api/health vào bảng endpoint, ví dụ và dòng ## Changes.
- Giữ lại (Kept):
  - .env.example: 19 biến, mỗi biến một dòng chú thích, giá trị giữ chỗ; STUDIO_ADDRESS là địa chỉ mẫu.
  - config.js là module duy nhất đọc process.env: thiếu hoặc trống JWT*SECRET / DATABASE_URL → in thông báo, exit 1; không mặc định
    cho bí mật (VNP*\*, SMTP_USER/PASS); JWT_EXPIRES_IN > 24 giờ → dừng; UPLOAD_DIR trong server/src/ → dừng. Hai hàm thời gian:
    appNow() (APP_NOW, chỉ cho nhắc lịch đến hạn) và realNow() (thời điểm tạo, hạn thanh toán, vnp_CreateDate/ExpireDate).
  - app.js tạo app không listen: express.json (100 KB), router /api, 404 JSON, MỘT error handler (middleware/error.js): JSON hỏng
    → 400; zod → 400 + fields theo đường dẫn ("openingHours.weekday"); AppError → đúng status/code, kèm reasons/suggestions khi
    có; multer LIMIT_FILE_SIZE → 413 TOO_LARGE fields.file; còn lại → 500 SERVER, không stack. Không cors(), tắt x-powered-by.
    index.js: app.listen(config.port), log một dòng mỗi request (method, path, status), dừng gọn khi SIGINT/SIGTERM.
  - db/pool.js: Pool từ DATABASE_URL; query(text, params) chỉ nhận SQL cố định + mảng tham số; transaction(fn);
    nextCounter(tx, name). Cột DATE trả nguyên chuỗi YYYY-MM-DD (không lệch múi giờ).
  - db/schema.sql: 23 bảng; CHECK mọi trạng thái đúng chữ README mục 4; bookings.conversation_id UNIQUE (một hội thoại một
    booking); payments có txn_ref UNIQUE, expires_at, các cột kết quả VNPay; photos có file_name do server tạo, khoá
    (booking_code, id); photo_selections khoá ngoại tới ảnh của chính booking (R5). Bảng counters cho p-n, GS-n, PAY-n, br-n.
  - scripts/seed.js (npm run seed): DROP/CREATE SCHEMA public, chạy schema.sql, nạp dữ liệu ban đầu trong một giao dịch;
    11 người dùng (7 tài khoản demo, mật khẩu bcryptjs), catalogue của 02, giờ mở cửa và nhắc 24 giờ, khung bận của Hà và
    Phòng A ngày 24/10, 7 hội thoại / 23 tin, GS-1020…GS-1023, 5 việc, 48 ảnh PNG minh hoạ tạo bằng Buffer + zlib
    (scripts/png.js) ghi vào UPLOAD_DIR dưới tên UUID, GS-1020 chọn 5 ảnh và khoá, 2 nhắc Đã gửi; bộ đếm booking = 1023.
  - test/helpers.js: resetDb() gọi chính seed(); app từ createApp(); login(name) qua POST /api/auth/login theo bảng demo;
    signVnp(params) HMAC-SHA512 bằng VNP_HASH_SECRET, sắp tên, mã hoá như mã mẫu VNPay (viết độc lập với code server).
    test/health.test.js: health 200, đường lạ 404 đúng dạng lỗi, JSON hỏng 400.
  - package.json: "type": "module", scripts start / seed / test / reminders (reminders.js tạm in "chưa làm"). Không thêm gói.
  - Prompt 8b: README mục 6 thêm dòng GET /api/health (Khách vãng lai, không token), 33 → 34 endpoint; mục 7 mới "Kiểm tra
    server" với ví dụ GET /api/health → 200 {"status": "ok"} (đúng body server trả) và lỗi 500 khi không nối được CSDL;
    dòng ## Changes ngày 2026-12-05.
- Đã sửa (Changed):
  - Script test: tôi yêu cầu "node --env-file=.env --test --test-concurrency=1 test/"; trợ lý chạy thử thấy Node 22.14 coi
    test/ là một file (MODULE_NOT_FOUND), đổi thành "… test/\*.test.js" (Node tự mở rộng glob, chạy được cả trên cmd).
  - Trợ lý báo GET /api/health chưa có trong bảng endpoint của hợp đồng → Prompt 8b đưa vào README trước khi commit code.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): [copy .env.example → .env và điền giá trị; npm run seed 2 lần; npm start; xoá JWT_SECRET → npm start dừng;
  npm test — ghi kết quả].
- Ghi chú:
  - Hợp đồng không nêu, trợ lý tự điền và đã báo (cần tôi xác nhận hoặc bổ sung hợp đồng): 3 tin đầu của c-bao-cv
    (m-bao-cv-1…3); ghi chú việc j-1020-shoot / j-1020-edit; người chỉnh ảnh của GS-1021, GS-1022 (Hà); GS-1021 không có việc,
    ảnh, nhắc; tin cũ của c-trang, c-bao, c-hoanganh và tên ngắn lấy từ mock PA#3; 4 khách không có tài khoản để email và mật
    khẩu NULL. Không mục nào làm đổi câu trả lời của ví dụ trong docs/api.
  - Trợ lý tự quyết thêm: bảng busy_blocks (khung bận không phải booking), skills, cột bookings.title ("Kỷ yếu 12A3") cho nhãn
    lịch bận; extras của booking ở bảng booking_extras, của đề xuất / yêu cầu là mảng text[] có CHECK; giờ lưu 'HH:MM' (domain
    hhmm); lần thanh toán quá hạn vẫn lưu "Chờ thanh toán", đọc ra "Thất bại"; JSON quá 100 KB → 400; thiếu APP_NOW thì dùng
    đồng hồ thật; seed chỉ xoá file tên UUID trong UPLOAD_DIR.
  - login(name) sẽ lỗi cho tới khi làm POST /api/auth/login.
- Đã kiểm tra: trợ lý chạy trên một PostgreSQL 17 tạm (cụm riêng trong thư mục tạm, cổng 55432, không phải CSDL của nhóm):
  seed 2 lần liên tiếp cùng trạng thái (đếm từng bảng, tin cuối mỗi hội thoại khớp 03, ảnh p-01…p-40 và p-1020-01…08 là PNG
  đọc được); npm start → GET /api/health 200, đường lạ 404, JSON hỏng 400, gửi Origin lạ không có header CORS; thiếu hoặc trống
  JWT_SECRET, thiếu DATABASE_URL, JWT_EXPIRES_IN=48h → dừng với thông báo, exit 1; test trên CSDL rỗng 3/3 qua (Git Bash và
  cmd). git diff --stat sau Prompt 8b: docs/api/README.md (+35 −1), server/package.json (+8 −3), 15 file mới trong server/
  chưa theo dõi (nhớ git add); [chạy node tools/contract-check.mjs với server và ghi kết quả].

## 2026-12-05 — Test: AUTH, S1 sign-in, S2 (Prompt 9)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 9 trong brief.md — chỉ viết server/test/auth.test.js.
- Giữ lại (Kept): 7 test: AUTH sign-in with the demo accounts; AUTH wrong password and unknown e-mail answer the same;
  AUTH protected endpoint refuses bad tokens; AUTH role comes from the token; AUTH passwords are stored hashed;
  S1 sign-in is not injectable; S2 the server stops without JWT_SECRET.
- Đã sửa (Changed): không .
- Loại bỏ (Rejected): không có .
- Tự làm (By hand): đọc test theo checklist; kiểm JWT_SECRET trong server/.env đủ 32 ký tự.
- Ghi chú: quy tắc mới JWT_SECRET ≥ 32 ký tự để S2 có test đỏ thật (thiếu biến thì khung server đã dừng từ Prompt 8).
- Đã kiểm tra: chạy auth.test.js trên gradstudio_test — đỏ 7/7; 1–6 do 404 /api/auth/login, S2 do JWT_SECRET "short"
  không bị chặn; không lỗi cú pháp hay kết nối.

## 2026-12-05 — AUTH: đăng nhập JWT, middleware, JWT_SECRET ≥ 32 (Prompt 10)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 10 trong brief.md — làm server/test/auth.test.js xanh, đúng docs/api/01-auth.md; không sửa test, hợp đồng,
  seed, schema.
- Giữ lại (Kept): src/routes/auth.js, src/middleware/auth.js (requireAuth, requireRole), src/middleware/validate.js,
  src/services/auth.js, src/config.js (JWT_SECRET ngắn hơn 32 ký tự thì dừng), .env.example (giá trị giữ chỗ đủ 32 ký tự).
  Đồng ý các điểm trợ lý tự quyết:
  - 401 dùng hai câu: thiếu header theo ví dụ hợp đồng ("Vui lòng đăng nhập."); token hỏng, hết hạn hoặc sai chữ ký dùng câu
    riêng; cùng error.code;
  - requireAuth đọc tài khoản từ CSDL mỗi request; token không ứng với tài khoản nào, hoặc vai trò lệch với CSDL → 401;
  - câu lỗi từng trường mà hợp đồng không ghi thì lấy theo mock; thêm "Email phải là chuỗi ký tự." và
    "Mật khẩu phải là chuỗi ký tự." cho sai kiểu;
  - kiểm email bằng cùng biểu thức với mock để server và mock nhận cùng tập email;
  - body không phải JSON hoặc trống coi như {}, báo cả email lẫn password; trường lạ (role) bị bỏ;
  - thêm validateBody để các route sau dùng lại.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand):
  - đọc code: không có jwt.decode; jwt.verify có algorithms ['HS256']; SQL chỉ dùng $1…, không ghép chuỗi;
  - kiểm gói dùng bcryptjs (không phải bcrypt);
  - kiểm tiến trình node sau npm test: chỉ còn npm start (npm-cli + src/index.js), không có tiến trình con sót lại của test S2.
- Ghi chú: trợ lý tự dừng hai tiến trình node khi chạy contract-check; đó là một lần npm start (tiến trình npm và server con),
  không phải tiến trình sót từ test.
- Đã kiểm tra:
  - git diff -- server/test docs/api trống;
  - npm test toàn bộ trên gradstudio_test xanh 10/10 (auth 7, health 3) (gồm ca JWT_SECRET 48 ký tự của S2);
  - contract-check --only 01-auth.md trên seed mới 0 FAIL.

## 2026-12-05 — Test: CAT catalogue (Prompt 11, 11b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 11 trong brief.md — chỉ viết server/test/catalogue.test.js. Prompt 11b — trả lời câu hỏi của trợ lý về giá "từ".
- Giữ lại (Kept): 2 test.
  - CAT catalogue is public:
    - đọc câu trả lời mong đợi từ ví dụ "xem catalogue không cần đăng nhập" trong docs/api/02-catalogue.md (hợp đồng là nguồn duy
      nhất, không chép tay giá trị vào test);
    - so đúng trường, đúng kiểu của từng object (dịch vụ, gói, ảnh mẫu, dịch vụ thêm, đánh giá) và so cả body;
    - trợ lý thêm ngoài yêu cầu một request có token hỏng vẫn 200 và cùng body, vì hợp đồng ghi token bị bỏ qua — đồng ý.
  - CAT prices:
    - mỗi dịch vụ có ít nhất một gói;
    - Tốt nghiệp, Chân dung: fromPrice = giá gói thấp nhất, test tự tính từ danh sách gói;
    - Kỷ yếu: fromPrice 350000, đơn vị người; gói pkg-ky-yeu-lop 12250000, đơn vị gói;
    - pkg-tn-premium: 120 phút, 30 ảnh chỉnh, 1800000;
    - dịch vụ thêm không có price, fromPrice, amount.
- Đã sửa (Changed): Prompt 11 ghi "giá từ = giá gói thấp nhất", mâu thuẫn với 02-catalogue.md (Kỷ yếu fromPrice 350000/người,
  gói duy nhất 12250000/gói). Trợ lý dừng và hỏi, đưa 3 phương án. Tôi chọn: chỉ so bằng khi cùng priceUnit; Kỷ yếu kiểm đúng giá
  trị ví dụ của hợp đồng, không suy số học sinh từ tên gói (Prompt 11b). Không sửa hợp đồng.
- Loại bỏ (Rejected):
  - phương án sửa hợp đồng cho khớp câu prompt viết sai;
  - phương án suy fromPrice × 35 từ tên gói "35 học sinh", vì hợp đồng không có trường số người;
  - phương án chỉ kiểm fromPrice ≤ giá gói, vì quá lỏng (350000 luôn nhỏ hơn 12250000).
- Tự làm (By hand):
  - đối chiếu fromPrice, priceUnit của Kỷ yếu và giá trị Premium trong 02-catalogue.md;
  - đọc test theo checklist; kiểm test thất bại rõ ràng khi không tìm thấy khối ví dụ trong hợp đồng.
- Ghi chú: test 1 phụ thuộc vào việc seed giữ đúng dữ liệu ví dụ; trợ lý đã đối chiếu server/scripts/seed.js là khớp. Nếu sửa ví dụ
  trong hợp đồng thì giá trị mong đợi đổi theo; thay đổi đó hiện trong git diff docs/api kèm ## Changes.
- Đã kiểm tra: chạy catalogue.test.js trên gradstudio_test — đỏ 2/2, lý do 404 /api/catalogue; không lỗi cú pháp, kết nối hay đọc
  file hợp đồng.

## 2026-12-05 — CAT: catalogue từ CSDL (Prompt 12)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 12 trong brief.md — làm server/test/catalogue.test.js xanh, đúng docs/api/02-catalogue.md; không sửa test,
  hợp đồng, seed, schema.
- Giữ lại (Kept): src/db/catalogue.js (đọc dữ liệu), src/routes/catalogue.js (route), gắn route trong src/routes/index.js.
  Đồng ý các điểm trợ lý tự quyết:
  - fromPrice đọc từ cột services.from_price, không tính lại từ gói, vì Kỷ yếu là đơn giá theo người (350000/người) còn gói là
    giá trọn gói, và không endpoint nào sửa gói hay giá;
  - thứ tự theo cột position của từng bảng;
  - năm câu SQL cố định, không nhận dữ liệu từ request, chạy song song rồi ghép gói và ảnh mẫu vào từng dịch vụ;
  - không gắn requireAuth; token gửi kèm, kể cả token hỏng, không được đọc tới.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): đọc code route và truy vấn; kiểm route không có requireAuth.
- Ghi chú: trợ lý kiểm cổng trống trước khi start và chỉ dừng đúng tiến trình nó khởi động.
- Đã kiểm tra:
  - git diff -- server/test docs/api trống;
  - npm test toàn bộ trên gradstudio_test xanh 12/12 (auth 7, catalogue 2, health 3);
  - contract-check --only 02-catalogue.md trên seed mới 0 FAIL.

## 2026-12-05 — Test: CONV hội thoại, tin nhắn, định tuyến; S4 hội thoại (Prompt 13, 13b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 13 trong brief.md — chỉ viết server/test/conversations.test.js. Prompt 13b — trả lời câu hỏi của trợ lý về
  hội thoại Hoàn thành.
- Giữ lại (Kept): 6 test:
  - CONV lists;
  - CONV messages and automatic status;
  - CONV completed conversation;
  - CONV routing from the service page;
  - CONV booking request validation;
  - S4 conversations are private.
    Đồng ý các điểm trợ lý tự quyết:
  - giá trị mong đợi chép từ ví dụ của hợp đồng; chỗ có … (thời điểm, id do server tạo) chỉ kiểm dạng: sentAt, updatedAt là giờ
    ISO có múi giờ, id hội thoại mới là chuỗi;
  - id đánh lại từ seed vì mỗi test seed lại (linh gửi tin đầu tiên → m-linh-3; yêu cầu đầu tiên của Bảo → br-1), khác với ví dụ
    chạy nối tiếp trong hợp đồng;
  - test 5: yêu cầu hợp lệ phải ra đúng br-1 và m-linh-3, để kiểm luôn các lần bị từ chối trước đó không tạo dữ liệu;
  - test 6 chờ đúng 403 như hợp đồng ghi (khách không phải chủ hội thoại), không nhận 404;
  - phần thêm ngoài yêu cầu, đã đối chiếu với 03-conversations.md:
    - tin 1000 ký tự kèm khoảng trắng hai đầu được lưu đã bỏ khoảng trắng (dòng 205, 442);
    - customer2 gửi kèm conversationId "c-bao" bị bỏ qua (dòng 444);
    - hội thoại mới đứng đầu danh sách của Bảo, theo updatedAt (dòng 76);
    - không token → 401 cho GET chi tiết và POST tin;
    - mai (staff) xem danh sách → 403 (dòng 89);
    - c-linh giữ nguyên đúng như ví dụ sau các lần bị từ chối.
- Đã sửa (Changed): Prompt 13 test 3 cần một khách demo sở hữu hội thoại Hoàn thành, nhưng seed không có (c-hoanganh thuộc
  u-hoanganh không có tài khoản). Trợ lý dừng và hỏi, đưa 3 phương án. Tôi chọn: test 3 chỉ kiểm thao nhắn vào c-hoanganh → 201
  (m-hoanganh-7, hội thoại vẫn Hoàn thành, giữ GS-1021), kèm chú thích trong test. Ca khách nhắn vào hội thoại Hoàn thành → 409
  chuyển sang test ảnh ở Cặp 9, sau khi customer2 Nhận ảnh GS-1020 (Prompt 13b); đã thêm ca này vào Prompt 25 trong file prompt.
- Loại bỏ (Rejected):
  - tạo trạng thái bằng final-link và receive ngay trong test hội thoại, vì test sẽ phụ thuộc endpoint của Cặp 9 và npm test toàn
    bộ sẽ đỏ qua nhiều cặp;
  - dừng hẳn để sửa seed hoặc hợp đồng, vì không cần thiết.
- Tự làm (By hand):
  - đối chiếu các ý thêm ngoài yêu cầu với 03-conversations.md bằng Select-String (dòng 76, 89, 165, 205, 221, 442, 444) — đều có
    trong hợp đồng;
  - đọc test theo checklist.
- Ghi chú: code chặn khách nhắn vào hội thoại Hoàn thành (409) sẽ viết ở Prompt 14 nhưng chỉ có test ở Cặp 9.
- Đã kiểm tra: chạy conversations.test.js trên gradstudio_test — đỏ 6/6, lý do 404 (chưa có /api/conversations, /api/messages,
  /api/booking-requests); không lỗi cú pháp hay kết nối.

## 2026-12-05 — CONV: hội thoại, tin nhắn, định tuyến, yêu cầu đặt chụp (Prompt 14)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 14 trong brief.md — làm server/test/conversations.test.js xanh, đúng docs/api/03-conversations.md; không sửa
  test, hợp đồng, seed, schema.
- Giữ lại (Kept): route, service và truy vấn cho 5 endpoint:
  - GET /api/conversations
  - GET /api/conversations/:id
  - POST /api/conversations/:id/messages
  - POST /api/messages
  - POST /api/booking-requests
    Kèm src/time.js và requireRoleWithMessage trong middleware.
  - Kiểm quyền trong câu truy vấn (c.customer_id = $2 trong WHERE); không lấy được thì truy vấn kiểm tồn tại để phân biệt 404 với 403.
  - Thứ tự kiểm đúng hợp đồng: 401 → 403 vai trò → 404 → 403 chủ → 400 → 409.
  - Gửi tin trong một transaction: khoá dòng hội thoại (FOR UPDATE), thêm tin, tăng bộ đếm, cập nhật updated_at và trạng thái.
    Chỉ khi Admin trả lời hội thoại Chưa trả lời thì trạng thái mới chuyển sang Đang tư vấn.
  - Định tuyến theo A5/B2/C6:
    - tin chat vào hội thoại chưa có booking và chưa Hoàn thành;
    - không có thì vào hội thoại chưa Hoàn thành mới nhất;
    - không có nữa thì mở hội thoại mới;
    - yêu cầu đặt chụp bỏ bước giữa;
    - khách nhắn vào hội thoại Hoàn thành qua :id → 409, Admin vẫn nhắn được.
  - Id theo README mục 5, đếm trong transaction nên lần bị từ chối không làm nhảy số; SQL chỉ dùng $1….
    Đồng ý các điểm trợ lý tự quyết:
  - id hội thoại mới c-<n>, tin trong đó m-<n>-<k> (hợp đồng để …);
  - giờ trả về luôn dạng +07:00;
  - from.name lấy full_name;
  - câu lỗi hợp đồng không ghi thì lấy theo mock; viết lại câu cho extras ("Dịch vụ thêm chỉ gồm makeup và costume, không lặp.")
    và thêm câu riêng cho note sai kiểu;
  - khoá dòng người dùng khi chọn hoặc mở hội thoại, để hai request đồng thời của cùng một khách không mở trùng hai hội thoại;
  - GET chi tiết đã hiển thị được tin loại proposal theo 05-proposals.md, làm sẵn cho Cặp 5;
  - requireRoleWithMessage để 403 của POST /api/messages trả đúng câu hợp đồng ghi cho Admin.
- Đã sửa (Changed): trợ lý tự phát hiện, khi gửi tay một request có nhiều trường sai cùng lúc, rằng lỗi shootType (loại chụp
  không thuộc dịch vụ của gói) bị thiếu vì chỉ kiểm khi các trường khác đã hợp lệ. Trợ lý tự sửa và kiểm lại trước khi báo.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand):
  - kiểm có đoạn chặn khách nhắn vào hội thoại Hoàn thành (409), vì ca này chưa có test (sẽ có ở Cặp 9);
  - đối chiếu dạng id với README mục 5 dòng 148 (tin trong c-<x> là m-<x>-<n>): hội thoại mới c-1 có tin m-1-1 là đúng quy tắc;
    README không quy định riêng id hội thoại mới.
- Ghi chú:
  - trợ lý đã gửi tay thêm các ca lỗi ngoài test và đều nhận đúng mã:
    - nhân viên → 403, kể cả với id không tồn tại;
    - hội thoại không có → 404 trước 400; hội thoại của người khác → 403 trước 400;
    - body rỗng → 400 đủ 4 trường bắt buộc; nhiều trường sai cùng lúc → báo đủ, kể cả trường giá;
    - text là object {"$ne": null} → 400;
    - id có chuỗi SQL → 404.
  - trợ lý kiểm cổng 3001 trống trước khi start và chỉ dừng tiến trình của mình.
- Đã kiểm tra:
  - git diff -- server/test docs/api trống;
  - npm test toàn bộ trên gradstudio_test xanh 18/18;
  - contract-check --only 03-conversations.md trên seed mới 0 FAIL.

## 2026-12-05 — Test: R1 kiểm tra trùng theo người và phòng (Prompt 15, 15b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 15 trong brief.md — chỉ viết server/test/r1-clash.test.js. Prompt 15b — trả lời câu hỏi của trợ lý về ca
  12:00 không có ví dụ trong hợp đồng.
- Giữ lại (Kept): 6 test:
  - R1 make-up with Mai at 09:00 clashes;
  - R1 make-up 13:00 and shoot 14:00 are free;
  - R1 only booked bookings block;
  - R1 half-open slots;
  - R1 opening hours;
  - R1 schedule of the day.
    Đồng ý các điểm trợ lý tự quyết:
  - ca 09:00, 14:00, 13:00, 19:00 so cả câu trả lời với ví dụ tương ứng trong 04-schedule.md (lý do, giờ đề nghị, giờ mở cửa thứ
    Bảy);
  - thêm ngoài yêu cầu ở test 1: gửi kiểm lại từng giờ đề nghị, phải "không trùng";
  - test 3 dùng đúng khung GS-1022 theo ví dụ trong 06-bookings.md (25/10, makeup Mai 09:00–10:00, chụp Hà 10:00–12:00, Phòng A);
    cùng người, phòng, giờ → không trùng vì Chờ cọc không giữ chỗ;
  - test 6:
    - lịch ngày 24/10 khớp nguyên ví dụ;
    - date thiếu, 24/10/2026, 2026-02-30, ' OR '1'='1, '; DROP TABLE bookings; -- đều → 400 trên date, không bao giờ 500;
    - lịch 24/10 vẫn nguyên sau các lần gửi đó;
    - thêm ngoài yêu cầu: chuỗi SQL trong body kiểm tra lịch (date, roomId) → 400 trên đúng hai trường;
    - linh → 403 cho cả GET /api/schedule và POST /api/schedule/check, với đúng câu "Chỉ Admin được kiểm tra lịch.".
- Đã sửa (Changed): ca 12:00 ngày 24/10 ở test 3 không có ví dụ trong hợp đồng. Trợ lý tự viết câu lý do theo mẫu ví dụ 09:00 và
  hỏi lại. Tôi yêu cầu (Prompt 15b):
  - không so nguyên câu lý do, chỉ kiểm clash true và reasons có chứa "Mai", "08:00–12:00", "GS-1023";
  - giữ kiểm chính xác suggestions 13:00, 14:00, 15:00, vì tính theo quy tắc gợi ý ở 04-schedule.md dòng 139;
  - thêm chú thích trong test nói rõ ca này suy từ quy tắc, không chép từ ví dụ.
- Loại bỏ (Rejected): so nguyên câu lý do do trợ lý tự viết cho ca 12:00, vì hợp đồng không ghi câu đó.
- Tự làm (By hand):
  - đối chiếu với 04-schedule.md bằng Select-String:
    - quy tắc gợi ý: tối đa 3, cùng nhân viên và phòng, bước 60 phút, gần nhất trước (dòng 139);
    - câu 403 "Chỉ Admin được kiểm tra lịch." (dòng 272);
    - date phải là ngày có thật (dòng 27, 67);
    - roomId không có phòng → lỗi trên trường roomId (dòng 43);
  - tính tay giờ đề nghị cho ca 12:00: 11:00, 10:00, 09:00 vướng Mai, nên còn 13:00, 14:00, 15:00;
  - đọc test theo checklist.
- Đã kiểm tra: chạy r1-clash.test.js trên gradstudio_test — đỏ 6/6, lý do 404 (chưa có /api/schedule, /api/schedule/check);
  không lỗi cú pháp hay kết nối.

## 2026-12-05 — R1: lịch và kiểm tra trùng (Prompt 16)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 16 trong brief.md — làm server/test/r1-clash.test.js xanh, đúng docs/api/04-schedule.md; không sửa test,
  hợp đồng, seed, schema.
- Giữ lại (Kept): GET /api/schedule, POST /api/schedule/check; hàm kiểm tra trùng dùng chung trong services/; services/clock.js.
  - Khung nửa mở [start, end): chạm nhau không trùng (C4).
  - Chỉ booking Đã đặt lịch và busy_blocks làm bận; Chờ cọc 30%, Đã hủy, Hoàn thành, đề xuất giờ thì không.
  - Giờ mở cửa lấy từ settings, tách ngày thường và cuối tuần.
  - Câu lý do đúng mẫu hợp đồng, câu giờ mở cửa đứng trước; booking ghi mã trong ngoặc, khung bận cố định ghi nhãn.
  - Gợi ý: tối đa 3, bước 60 phút, gần nhất trước, bằng nhau thì sớm hơn trước, cùng người và phòng, trong giờ mở cửa.
  - zod kiểm body và query; SQL chỉ dùng $1….
    Đồng ý các điểm trợ lý tự quyết:
  - nhãn khung bận: Makeup/Chụp <tiêu đề hoặc loại chụp> · <mã>; phòng chỉ ghi mã booking;
  - khung lấn sang ngày khác ghi "hôm trước"/"hôm sau" trong câu lý do (hợp đồng không có mẫu);
  - makeup và chụp cùng ngoài giờ thì gộp vào một câu, nối bằng "và";
  - câu lỗi từng trường theo mock; câu 403 của GET /api/schedule tự đặt "Chỉ Admin được xem lịch nhân viên và phòng." (hợp đồng
    không ghi);
  - gom tiện ích giờ vào services/clock.js, services/conversations.js chỉ đổi import, không đổi hành vi.
- Đã sửa (Changed): trợ lý tự phát hiện khi gửi tay các ca lỗi, không test nào bắt được, và tự sửa trong lượt:
  - đã trả 400 cho makeup bắt đầu trước 00:00 và buổi chụp qua nửa đêm, trong khi hợp đồng ghi slot ngoài giờ là 200
    clash: true kèm lý do — đã bỏ hai lỗi 400;
  - giờ có phút 15 làm báo thừa lỗi staffIds, vì chỉ xét makeup khi cả body hợp lệ — đã sửa để xét theo extras gửi lên.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): xem lại chỗ chưa thống nhất ở POST /api/booking-requests (makeup trước 00:00 → 400); quyết định bỏ lỗi đó
  trong commit riêng sau commit này (Prompt 16b).
- Ghi chú: trợ lý kiểm cổng 3001 trống trước khi start và chỉ dừng tiến trình của mình.
- Đã kiểm tra:
  - git diff -- server/test docs/api trống;
  - npm test toàn bộ trên gradstudio_test xanh 24/24;
  - contract-check --only 04-schedule.md trên seed mới 0 FAIL.

## 2026-12-05 — Test: R2 tạo booking chỉ sau khi khách đồng ý; đề xuất thay thế (Prompt 17)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 17 trong brief.md — chỉ viết server/test/r2-agree.test.js; trợ lý tự chạy test và báo cáo theo mẫu.
- Giữ lại (Kept): 6 test:
  - R2 booking is refused before agreement;
  - R2 booking after agreement;
  - R2 people and room must match the proposal;
  - R2 newer proposal replaces older;
  - R2 new proposal after agreement without booking;
  - R2 one booking per conversation.
    Đồng ý các điểm trợ lý tự quyết:
  - giá trị mong đợi chép từ ví dụ hợp đồng:
    - p-1 lúc 14:00 kèm tin m-linh-3 "14:00 còn lịch nha Linh. Makeup 13:00–14:00, chụp 14:00–16:00. Bạn chốt giờ này không?";
    - linh đồng ý: tin m-linh-4 "Dạ em chốt lịch 14:00 ạ.", hội thoại Đã chốt lịch;
    - GS-1024 đủ mọi trường: 1800000 / 540000 / 1260000, Chờ cọc 30%;
    - 4 câu 409: "Khách chưa đồng ý giờ đề xuất.", "Hội thoại này đã có booking GS-1024.", "Đề xuất này đã được thay bằng đề
      xuất mới.", "Hội thoại đã có booking, không gửi đề xuất mới được.";
  - createdAt, answeredAt, sentAt chỉ kiểm dạng giờ ISO có múi giờ;
  - thêm ngoài yêu cầu:
    - test 3: sau hai lần bị từ chối, tạo booking với Hà chỉnh ảnh (thợ chụp bất kỳ, C11) → 201, vẫn GS-1024 — kiểm luôn các lần
      bị từ chối không tạo dữ liệu;
    - test 4: sau khi khách từ chối p-2 vẫn đề xuất được p-3; p-2 giữ Đã từ chối, p-1 giữ Đã thay thế;
    - test 5: khách đồng ý p-2 rồi tạo booking → GS-1024 lúc 15:00 (makeup 14:00–15:00, chụp 15:00–17:00);
    - test 6: đề xuất vào c-bao (đã có GS-1023) → 409 như ví dụ hợp đồng; c-linh giữ Đã chốt lịch và GS-1024, p-1 giữ Đã đồng
      ý, không tạo đề xuất mới;
  - giờ của các ca 15:00 và 16:00 (p-2, p-3, booking theo p-2) tính theo quy tắc khung giờ trong

## 2026-12-05 — R2: đề xuất giờ, khách trả lời, tạo booking sau khi đồng ý (Prompt 18)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 18 trong brief.md — làm server/test/r2-agree.test.js xanh, đúng 05-proposals.md và POST /api/bookings của
  06-bookings.md; trợ lý tự kiểm và báo cáo theo mẫu.
- Giữ lại (Kept): POST /api/conversations/:id/proposals, trả lời đề xuất, POST /api/bookings. Đồng ý các điểm trợ lý tự quyết:
  - cọc = giá × 30% làm tròn tới đồng, còn lại = giá − cọc (tổng luôn bằng giá);
  - câu 409 hợp đồng không ghi do trợ lý đặt: đề xuất trùng hoặc ngoài giờ; booking khác đề xuất; đề xuất đã dùng;
  - câu 403 ("Chỉ Admin được đề xuất giờ.", "Chỉ Admin được tạo booking.") và câu lỗi từng trường của POST /api/bookings do trợ
    lý đặt;
  - thứ tự 409 khi tạo booking: đề xuất khác hội thoại → hội thoại đã có booking → đề xuất đã dùng → chưa đồng ý → khác đề xuất
    → ngoài giờ mở cửa; nhờ vậy lần tạo thứ hai ra đúng câu ví dụ;
  - khoá dòng hội thoại và đề xuất (FOR UPDATE) để hai request đồng thời không tạo trùng booking hay đề xuất;
  - checkSlot thêm tuỳ chọn checkPeopleAndRooms: false cho bước tạo booking (chỉ kiểm giờ mở cửa);
  - dùng chung appendMessage (export, nhận proposalId và trạng thái hội thoại) và toProposal cho tin trong chat lẫn câu trả lời
    của endpoint.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): đọc báo cáo; kiểm git diff -- server/test docs/api trống; xem lại điều trợ lý báo về commit 542d693 và lên kế
  hoạch sửa ở Prompt 18b, 18c.
- Ghi chú: trợ lý báo commit 542d693 (Prompt 16b) không thật sự bỏ lỗi 400 ở booking-requests; không sửa trong lượt này vì ngoài
  phạm vi.
- Đã kiểm tra: trợ lý chạy toàn bộ test trên CSDL test (.env.test) — 0 fail; contract-check --only 05-proposals.md trên seed mới
  — 0 FAIL; kiểm cổng 3001 trống và chỉ dừng PID của mình. Tôi đọc kết quả và tự kiểm git diff -- server/test docs/api trống.

## 2026-12-05 — Test: R3 tiền do server tính; R7 đổi giờ và hủy; S4 booking (Prompt 19)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 19 trong brief.md — chỉ viết server/test/r3-r7-bookings.test.js; trợ lý tự chạy test và báo cáo theo mẫu.
- Giữ lại (Kept): 5 test.
  - R3 money comes from the package:
    - gửi kèm price, deposit, remainder, paid → mỗi lần 400 trên đúng trường đó (hợp đồng ghi 400, không bỏ qua);
    - GS-1024 vẫn 1800000 / 540000 / 1260000;
    - thêm ngoài yêu cầu: PATCH kèm price → 400, booking không đổi.
  - R7 reschedule is checked at the new time:
    - GS-1024 sang 10:00 → 409 đúng ví dụ (lý do, 3 giờ gợi ý), booking giữ nguyên;
    - GS-1022 sang 15:00 → 200 đúng ví dụ, vẫn Chờ cọc 30%;
    - 19:00 Chủ nhật → 409, câu giờ mở cửa đứng đầu;
    - GS-1023 → 409 "Buổi chụp GS-1023 đã bắt đầu, không đổi giờ được.".
  - R7 cancel frees people and room:
    - hủy GS-1022 → Đã hủy, các trường khác giữ nguyên;
    - hủy GS-1021 (Hoàn thành) → 409 đúng câu ví dụ; hủy GS-1022 lần hai → 409;
    - trợ lý thêm ca hủy GS-1023 (đã cọc 3675000): paid giữ nguyên; trước khi hủy Mai 09:00 bị trùng, sau khi hủy thì trống;
      lịch 24/10 không còn khung bận của Mai.
  - R3 lists and details:
    - linh lúc đầu không có booking; sau khi tạo GS-1024 chỉ thấy GS-1024;
    - thao thấy đủ 5 booking kèm thanh toán đúng ví dụ;
    - GS-9999 → 404 đúng câu ví dụ.
  - S4 bookings belong to their customer:
    - customer2 xem GS-1024 → 403 đúng câu ví dụ; danh sách của customer2 chỉ có GS-1020, GS-1023;
    - linh đổi giờ, hủy, tạo booking → 403 đúng câu ví dụ, booking không đổi;
- Đã sửa (Changed): ý "vẫn thấy khoản đã thu" trong Prompt 19 không kiểm được trên GS-1022 (paid = 0, Chờ cọc vốn không chặn
  lịch); trợ lý tự thêm ca hủy GS-1023 để kiểm đúng ý — đồng ý, đã đối chiếu quy tắc hủy trong 06-bookings.md.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand):
  - đọc báo cáo, liếc tên test;
  - đối chiếu quy tắc hủy trong 06-bookings.md: GS-1023 (Đã đặt lịch, việc chụp đã xong) được phép hủy;
  - đồng ý sửa làm tròn cọc ở Prompt 20.
- Ghi chú: trợ lý phát hiện splitPrice (Prompt 18) làm tròn tới đồng, trong khi 06-bookings.md ghi cọc làm tròn xuống tới
  1.000đ. Không test nào bắt được vì các gói hiện có đều ra cọc chẵn nghìn. Sẽ sửa ở Prompt 20.
- Đã kiểm tra: trợ lý chạy r3-r7-bookings.test.js trên CSDL test (.env.test) — đỏ 5/5; test 1 dừng ở bước xem booking (404),
  các test khác dừng ở endpoint chưa có (404); tôi đọc kết quả.

## 2026-12-05 — R3, R7: danh sách, chi tiết, đổi giờ, hủy booking (Prompt 20, 20b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 20 trong brief.md — làm server/test/r3-r7-bookings.test.js xanh, đúng 06-bookings.md; thêm yêu cầu sửa làm tròn
  cọc. Prompt 20b — kiểm nhắc lịch khi đổi giờ.
- Giữ lại (Kept): GET /api/bookings, GET /api/bookings/:code, PATCH /api/bookings/:code, POST /api/bookings/:code/cancel; hàm
  holdBooking dùng chung (sẵn cho cọc thành công ở Cặp 7). Đồng ý các điểm trợ lý tự quyết:
  - splitPrice sửa theo 06-bookings.md: cọc = 30% giá làm tròn xuống tới 1.000đ (lượt trước làm tròn tới đồng);
  - câu hợp đồng không ghi: "Giờ mới nằm ngoài giờ mở cửa." (có người/phòng bận thì giữ câu "Giờ mới bị trùng lịch." của ví dụ);
    checkSlot có thêm trường busy, route kiểm tra lịch vẫn trả 3 trường như cũ; 403 "Chỉ Admin được đổi giờ booking.";
  - ghi chú của việc mới tạo theo mẫu mock (hợp đồng không có ví dụ);
  - nhân viên xem booking khi là người makeup, thợ chụp, hoặc có một việc của booking (đọc sát câu hợp đồng); người chỉnh ảnh của
    booking Chờ cọc chưa có việc thì chưa xem được;
  - đổi giờ: nhắc chưa gửi sửa tại chỗ về Đã lên lịch; mọi nhắc đã gửi thì tạo nhắc mới r-<mã>-<n> (C12) — kiểm lại ngày 2026-12-07 trên code hiện tại (CSDL test):
    đổi giờ GS-1022 (Chờ cọc 30%) → 200, không tạo nhắc; GS-1024 Đã đặt lịch có nhắc Gửi lỗi, đổi giờ sang 16:00 → nhắc
    r-GS-1024 về Đã lên lịch, cùng id, sendAt 13:00 → 15:00 ngày 23/10. brief.md không có Prompt 20b.
- Đã sửa (Changed): không (git: điều kiện "chỉ booking Đã đặt lịch mới tính lại nhắc" đã có trong 5b37833; 42b78f3 chỉ chuyển
  phần nhắc sang services/reminders.js, không sửa hành vi).
- Loại bỏ (Rejected): không có.
- Tự làm (By hand):
  - đọc báo cáo; kiểm git diff -- server/test docs/api trống;
  - đối chiếu C12, C13 và 08-reminders.md về nhắc khi đổi giờ;
  - yêu cầu kiểm booking Chờ cọc không có nhắc (Prompt 20b), vì phần này chưa có test đến Cặp 10.
- Ghi chú: trợ lý kiểm cổng 3001 trống, chỉ dừng PID của mình, seed lại CSDL app sau khi thử tay.
- Đã kiểm tra: trợ lý chạy toàn bộ test trên CSDL test (.env.test) — 0 fail; contract-check --only 06-bookings.md trên seed mới
  — 0 FAIL; tôi đọc kết quả.

## 2026-12-05 — Test: R4 cọc giữ chỗ; R8 kết quả có chữ ký, gửi lặp, khoản còn hạn; S4 thanh toán (Prompt 21)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 21 trong brief.md — chỉ viết server/test/r4-r8-payments.test.js; trợ lý tự chạy test và báo cáo theo mẫu.
- Giữ lại (Kept): 8 test.
  - Kết quả "từ VNPay" dựng offline: đọc vnp_TxnRef, vnp_Amount, vnp_TmnCode, vnp_OrderInfo từ redirectUrl; thêm mã phản hồi,
    trạng thái, vnp_PayDate (giờ thật, giờ Việt Nam); ký bằng helpers.signVnp; không request nào ra mạng.
  - Giá trị chép từ hợp đồng:
    - PAY-1, 540000, vnp_Amount 54000000, vnp_OrderInfo "Coc 30% GS-1024";
    - hạn đúng 15 phút, vnp_ExpireDate khớp expiresAt;
    - câu lỗi chữ ký "Thiếu chữ ký VNPay.", "Chữ ký VNPay không hợp lệ.";
    - câu thất bại "Thanh toán không thành công, booking vẫn chờ cọc.";
    - nhắc r-GS-1024 "Makeup 13:00 · 24/10/2026" gửi lúc 2026-10-23T13:00:00+07:00;
    - các câu 409 về thanh toán đang chờ, hết hạn, không có quyền.
      Đồng ý các điểm trợ lý tự chọn:
  - test 3: Hà chỉnh ảnh (khác thợ chụp Tuấn) để thấy việc chỉnh ảnh giao đúng người; Hà xem được GS-1024 nhờ có việc; lịch 24/10
    có khung bận của GS-1024;
  - test 6: booking thứ hai đi đủ chuỗi yêu cầu → đề xuất → đồng ý → tạo, ra GS-1025; lý do giờ bị chiếm chỉ kiểm có chứa
    "GS-1024"; đổi sang 16:00 (Mai 15:00–16:00, Tuấn 16:00–18:00, chạm nhưng không trùng GS-1024); nhắc GS-1025 "Makeup 15:00 ·
    24/10/2026" gửi lúc 2026-10-23T15:00:00+07:00;
  - thêm ngoài yêu cầu:
    - test 1: kind lạ → 400 đúng ví dụ; GET /api/payments/PAY-1 khớp lần vừa tạo;
    - test 5: lần mới sau thất bại có vnp_TxnRef khác lần cũ;
    - test 8: Admin trả thay → 403; khách khác đọc PAY-1 → 403; các lần bị từ chối không làm nhảy mã.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): kiểm việc được giao qua GET /api/jobs — giữ đọc bảng jobs qua pool (chỉ đọc), để không kéo endpoint của
  Cặp 8 lên sớm.
- Tự làm (By hand):
  - đọc báo cáo, liếc tên test;
  - quyết định: GET /api/reminders làm ở Prompt 22 (đã thêm vào prompt); kiểm việc bằng đọc CSDL;
  - tính tay khung 16:00 của GS-1025 và giờ gửi nhắc;
  - kiểm vnp_PayDate trong test lấy từ đồng hồ thật, không từ APP_NOW.
- Ghi chú: test 3, 4, 5, 6 kiểm nhắc qua GET /api/reminders; test 3 và 6 đọc bảng jobs. Cặp code phải làm thêm GET /api/reminders,
  nếu không các test này đỏ mãi.
- Đã kiểm tra: trợ lý chạy r4-r8-payments.test.js trên CSDL test (.env.test) — đỏ 8/8, lý do 404 (chưa có endpoint thanh toán);
  tôi đọc kết quả.

## 2026-12-05 — R4, R8: thanh toán VNPay sandbox (Prompt 22)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 22 trong brief.md — làm server/test/r4-r8-payments.test.js xanh, đúng 07-payments.md; thêm GET /api/reminders
  (08-reminders.md); trợ lý tự kiểm và báo cáo theo mẫu.
- Giữ lại (Kept): tạo lần thanh toán, POST /api/payments/vnpay-return, GET /api/payments/:id, GET /api/reminders; ký/kiểm chữ ký
  HMAC-SHA512 trong services/vnpay.js; áp dụng kết quả trong một transaction có khoá dòng; holdBooking tạo việc và nhắc.
  Đồng ý các điểm trợ lý tự quyết:
  - GET /api/reminders làm ở cặp này vì 4 test kiểm nhắc qua nó; câu 403 theo ví dụ "Chỉ khách có nhắc lịch.";
  - vnp_PayDate thiếu hoặc sai dạng (dù chữ ký đúng) → 400 fields.vnp_PayDate — sẽ ghi vào hợp đồng ở Prompt 22b;
  - gửi lại kết quả cũ trả slotHeld, reason, message đã ghi, còn booking là trạng thái hiện tại;
  - câu thông báo hợp đồng không ghi: cọc bị chiếm giờ (khoản cọc bảo lưu), thanh toán cho booking đã hủy (hoàn tiền), các câu 409
    như "Khoản cọc 30% của GS-… đã được thanh toán.";
  - trả 70%: booking chưa Đã đặt lịch thì chỉ nêu điều đó (đúng ví dụ); đã Đã đặt lịch thì nêu đủ phần còn thiếu;
  - giờ tạo lần thanh toán làm tròn xuống tới giây để vnp_ExpireDate khớp expiresAt.
- Đã sửa (Changed): trợ lý tự phát hiện lỗ hổng mà test hiện có không bắt được — hai booking cùng giờ cọc song song thì mỗi
  transaction thấy booking kia còn Chờ cọc, nên cả hai cùng giữ chỗ. Đã chặn bằng khoá theo ngày (pg_advisory_xact_lock) trước bước
  kiểm lại và giữ chỗ, cả khi đổi giờ.
- Loại bỏ (Rejected): thiếu biến VNPay thì server vẫn khởi động, tạo thanh toán mới báo 500 — đổi thành dừng server khi khởi động,
  giống JWT_SECRET (Prompt 22b, 22c).
- Tự làm (By hand):
  - đọc báo cáo; kiểm git diff -- server/test docs/api trống;
  - quyết định ghi lỗi vnp_PayDate vào hợp đồng và bắt buộc bí mật VNPay khi khởi động (theo luật S2).
- Ghi chú: trợ lý thử trên server bằng cách gửi cùng lúc 6 kết quả thành công (GS-1024, GS-1025 cùng 14:00, mỗi booking 3 bản
  lặp) — cả 6 đều 200; chỉ GS-1024 giữ chỗ; GS-1025 vẫn Chờ cọc, có cọc bảo lưu; đúng 3 việc, 1 nhắc, 2 lần Thành công. Trợ lý
  kiểm cổng 3001 trống, chỉ dừng PID của mình, seed lại CSDL app sau khi thử.
- Đã kiểm tra: trợ lý chạy toàn bộ test trên CSDL test (.env.test) — 0 fail; contract-check --only 07-payments.md trên seed mới
  — 0 FAIL; tôi đọc kết quả và tự kiểm git diff -- server/test docs/api trống.

## 2026-12-05 — S2: bí mật VNPay bắt buộc khi khởi động; hợp đồng vnp_PayDate (Prompt 22b, 22c)

- Công cụ: Claude CLI.
- Yêu cầu: 22b — thêm dòng 400 vnp_PayDate vào 07-payments.md (## Changes) và test S2 cho bí mật VNPay (đỏ); 22c — config.js bắt
  buộc VNP_TMN_CODE, VNP_HASH_SECRET.
- Giữ lại (Kept): dòng lỗi vnp*PayDate trong hợp đồng; test "S2 the server stops without VNPay secrets"; config.js dừng khi thiếu
  hai biến; .env.example có chữ giữ chỗ cho VNP*\*; bỏ nhánh 500 lúc tạo thanh toán.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): quyết định theo luật S2 (thiếu bí mật thì dừng); kiểm git diff -- server/test chỉ thêm dòng ở 22b, trống ở 22c.
- Đã kiểm tra:
  - 22b: trợ lý chạy auth.test.js — test mới đỏ (tiến trình không thoát), 7 test cũ xanh;
  - 22c: trợ lý chạy toàn bộ test 0 fail, contract-check --only 07-payments.md 0 FAIL; tôi đọc kết quả.

## 2026-12-05 — Test: JOB việc của mình, đổi trạng thái, khoá; S4 việc (Prompt 23)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 23 trong brief.md — chỉ viết server/test/jobs.test.js; trợ lý tự chạy test và báo cáo theo mẫu.
- Giữ lại (Kept): 5 test:
  - JOB staff see their own jobs;
  - JOB status changes in any order;
  - JOB locks;
  - JOB cancelled booking;
  - S4 jobs belong to their staff.
    Giá trị chép từ ví dụ 09-jobs.md:
  - danh sách việc của Mai và Tuấn (ngày, giờ, nơi, khách, ghi chú, trạng thái);
  - câu lỗi: trạng thái lạ (400), việc chụp GS-1020 đã khoá (409), chưa chỉnh ảnh được (409), việc của người khác (403), khách
    xem việc (403).
    Thêm ngoài yêu cầu:
  - test 1: Hà (staff3) chỉ thấy việc của mình (các việc của GS-1020 được giao cho Hà), không thấy việc của GS-1023;
  - test 3: việc chỉnh ảnh GS-1020 (đã lưu ảnh chọn, đã trả 70%, chưa có link) đổi được → 200;
  - test 5:
    - Tuấn sửa việc makeup của Mai → 403; việc không có → 404;
    - Admin xem GET /api/jobs → 403; khách sửa việc → 403;
    - không token → 401 cho cả GET và PATCH;
    - việc của Tuấn không đổi sau các lần bị từ chối.
- Đã sửa (Changed): ba chỗ trong Prompt 23 không làm đúng nguyên văn được vì hợp đồng và seed:
  - GS-1020 không có makeup (không có dịch vụ thêm) — test 3 chỉ kiểm khoá việc chụp GS-1020, đúng ví dụ 409;
  - chưa có endpoint thêm link — bỏ ý "chỉnh ảnh GS-1020 bị khoá sau khi có link", có chú thích trong test; tôi chuyển ca này vào
    Prompt 25;
  - GS-1022 chưa có việc — test 4 vẫn hủy GS-1022 và kiểm không có việc nào; hủy thêm GS-1023 (3 việc) để kiểm việc vẫn hiện, ghi
    chú bắt đầu "Booking đã hủy — ", trạng thái giữ nguyên, cập nhật → 409 "Booking GS-1023 đã

## 2026-12-05 — JOB: việc nhân viên, đổi trạng thái, khoá (Prompt 24)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 24 trong brief.md — làm server/test/jobs.test.js xanh, đúng 09-jobs.md; trợ lý tự kiểm và báo cáo theo mẫu.
- Giữ lại (Kept): GET /api/jobs, PATCH /api/jobs/:id.
  - Quyền trong câu truy vấn: danh sách lọc j.staff_id = $1; sửa việc khoá dòng bằng WHERE id = $1 AND staff_id = $2. Không có
    việc → 404; việc của người khác → 403 "Đây không phải việc được giao cho bạn.". Thứ tự kiểm 404 → 403 → 400 → 409.
  - Khoá theo C8, C11:
    - booking đã hủy → 409;
    - Makeup và Chụp ảnh khoá khi khách đã trả 70%;
    - Chỉnh ảnh khoá khi đã có link ảnh hoàn thiện; chỉ sang Đang làm hoặc Hoàn thành khi khách đã lưu ảnh chọn và đã trả 70%, câu
      lỗi nêu đủ điều còn thiếu; về Chưa bắt đầu được bất cứ lúc nào chưa có link.
  - Đổi trạng thái việc chỉ cập nhật bảng jobs; câu trả lời kèm {code, status} của booking để thấy booking không đổi (PO #2).
  - zod kiểm status; SQL chỉ dùng $1….
    Đồng ý các điểm trợ lý tự quyết:
  - ngày, giờ, nơi của việc đọc từ booking lúc trả lời (bảng jobs không có các cột đó), nên đổi giờ booking thì việc tự theo;
    Makeup ở "Phòng makeup", Chụp ảnh ở phòng của booking, Chỉnh ảnh không có lịch — đúng ví dụ;
  - khoá booking trước, việc sau, cùng thứ tự với luồng thanh toán và đổi giờ để tránh deadlock; server đọc mã booking của việc
    trước (không khoá);
  - lockBooking trả thêm finalLink để kiểm khoá việc Chỉnh ảnh;
  - câu 403 hợp đồng không ghi cho vai trò không phải nhân viên khi sửa việc: "Chỉ nhân viên cập nhật được việc được giao."; câu
    403 khi xem danh sách giữ đúng ví dụ.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): đọc báo cáo; kiểm git diff -- server/test docs/api trống.
- Ghi chú: trợ lý kiểm cổng 3001 trống, chỉ dừng đúng PID 590 của mình, seed lại CSDL app sau khi thử.
- Đã kiểm tra: trợ lý chạy toàn bộ test trên CSDL test (.env.test) — 0 fail; contract-check --only 09-jobs.md trên seed mới — 0
  FAIL; tôi đọc kết quả và tự kiểm git diff -- server/test docs/api trống.

## 2026-12-05 — Test: R5 chọn ảnh; R6 thứ tự bước; S5 upload; S4 ảnh (Prompt 25, 25b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 25 trong brief.md — chỉ viết server/test/r5-r6-s5-photos.test.js; trợ lý tự chạy test và báo cáo theo mẫu.
  Prompt 25b — trả lời câu hỏi về mâu thuẫn trong 03-conversations.md và siết hai chỗ trong test.
- Giữ lại (Kept): 7 test.
  - File dựng trong test: PNG 1×1 thật, JPEG nhỏ (FF D8 FF), file 5 MB + 1 byte có byte đầu PNG, fixtures/photo.jpg (HTML) gửi kèm
    image/jpeg.
  - Test 1, 2, 4 đếm file trong UPLOAD_DIR trước và sau: lần bị từ chối không để lại file; ../../index.js thêm đúng một file, tên do
    server tạo, nội dung đúng file gửi; index.js ở thư mục cha không bị tạo hay ghi đè.
  - Test 3 tải lại và so từng byte; Content-Type theo byte đầu; có X-Content-Type-Options: nosniff.
  - Giá trị chép từ ví dụ 10-photos.md: p-41, p-42; câu lỗi 400, 413, 403, 404, 409; GS-1023 có 40 ảnh, giới hạn 30; GS-1020 sau
    khi thêm link và sau khi Nhận ảnh.
  - Thêm ngoài yêu cầu:
    - test 1: sau hai lần bị từ chối ảnh kế tiếp vẫn là p-42;
    - test 4: linh xem bộ ảnh GS-1023 → 403; Hà tải ảnh vào GS-1023 không lưu file;
    - test 5: chọn ảnh lặp → 400; lưu lần hai thay hẳn danh sách cũ.
  - Hai ca chuyển từ cặp trước:
    - sau khi có link, việc Chỉnh ảnh GS-1020 → 409 (từ Cặp 8);
    - khách nhắn vào c-bao-cv đã Hoàn thành → 409 đúng câu hợp đồng (từ Cặp 3).
  - Ca suy ra, không có câu cố định trong hợp đồng: Nhận ảnh trước khi có link chỉ kiểm bắt đầu bằng "Chưa nhận ảnh được"; trả 70%
    khi chụp chưa xong hoặc chưa chọn ảnh chỉ kiểm mã CONFLICT.
- Đã sửa (Changed):
  - trợ lý phát hiện 03-conversations.md tự mâu thuẫn: dòng 228 nói tin qua POST /api/messages sau khi hội thoại Hoàn thành thì mở
    hội thoại mới, còn bảng "Tin của khách được nối vào đâu" cho tin vào hội thoại chưa Hoàn thành mới nhất (với Bảo là c-bao).
    Tôi chọn giữ bảng (A5, B2, C6; đã có test ở Cặp 3), sửa câu dòng 228 cho khớp, thêm ## Changes; test 7 siết lại: tin vào đúng
    c-bao (Prompt 25b);
  - file 5 MB + 1 byte chỉ nhận 413 TOO_LARGE như hợp đồng đã ghi, bỏ "hoặc 400" do Prompt 25 viết thừa (Prompt 25b).
- Loại bỏ (Rejected): sửa hợp đồng để khách luôn mở hội thoại mới sau khi một hội thoại Hoàn thành — trái với bảng định tuyến và
  test đã có ở Cặp 3.
- Tự làm (By hand): đọc báo cáo; quyết định cách xử lý mâu thuẫn trong hợp đồng; đối chiếu 413 TOO_LARGE với quyết định ở bước 2;
  kiểm git diff -- server/src trống trước khi commit.
- Đã kiểm tra: trợ lý chạy r5-r6-s5-photos.test.js trên CSDL test (.env.test) — đỏ 7/7, lý do 404 (chưa có endpoint ảnh);
  contract-check --only 03-conversations.md sau khi sửa câu dòng 228 — 0 FAIL; tôi đọc kết quả.

## 2026-12-05 — R5, R6, S5: ảnh, chọn ảnh, link, Nhận ảnh (Prompt 26)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 26 trong brief.md — làm server/test/r5-r6-s5-photos.test.js xanh, đúng 10-photos.md; trợ lý tự kiểm và báo cáo
  theo mẫu.
- Giữ lại (Kept): tải ảnh, mở file ảnh, chọn ảnh, thêm link, Nhận ảnh.
  - Upload:
    - multer memoryStorage giới hạn UPLOAD_MAX_BYTES, quá cỡ → 413 TOO_LARGE;
    - kiểm byte đầu JPEG/PNG trước khi ghi;
    - tên file crypto.randomUUID() + đuôi theo loại thật; kiểm đường dẫn vẫn nằm trong UPLOAD_DIR;
    - ghi với cờ wx (không ghi đè); ghi CSDL lỗi thì xoá file vừa ghi;
    - kiểm quyền trước khi đọc file (nhân viên không được giao nhận 403, không phải 413).
  - Mở file: kiểm quyền trong câu truy vấn (chủ booking, nhân viên được giao, Admin); Content-Type theo loại đã lưu; nosniff.
  - Chọn ảnh: 1 đến giới hạn của gói, không lặp, chỉ ảnh của chính booking; danh sách đã khoá → 409. Khoá khi trả 70% đã có từ cặp
    thanh toán (selection_locked), không sửa service thanh toán.
  - Thêm link: chỉ khi đã trả đủ và việc Chỉnh ảnh Hoàn thành; câu 409 nêu đủ điều còn thiếu.
  - Nhận ảnh: booking và hội thoại cùng thành Hoàn thành trong một transaction; updatedAt của hội thoại giữ nguyên (không có tin
    mới), đúng ví dụ.
  - Khoản 70% (A1): điều kiện việc chụp Hoàn thành và đã lưu ảnh chọn có từ cặp thanh toán; test R6 xác nhận.
  Đồng ý các điểm trợ lý tự quyết:
  - mã ảnh mới p- + số tiếp theo, ít nhất hai chữ số (p-41), theo README mục 5; không trùng trong cùng booking;
  - câu thông báo hợp đồng không ghi (400 thiếu file, alt quá dài, ảnh chọn lặp, link không hợp lệ; 409 booking không Đã đặt lịch
    hoặc đã hủy; các câu 403 theo vai trò);
  - multer giới hạn số phần của form (1 file, 5 trường);
  - đuôi .jpg/.png theo byte đầu, khớp ràng buộc tên file trong schema.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): đọc báo cáo; đối chiếu dạng mã ảnh với README mục 5; kiểm git diff -- server/test docs/api trống.
- Ghi chú:
  - trợ lý gửi tay thêm các ca ngoài test, đều đúng mã:
    - JSON thay multipart → 400 fields.file;
    - alt 201 ký tự → 400 fields.alt, không ghi file;
    - hai file một lần → 400 fields.file;
    - superadmin mở ảnh → 403;
    - tải ảnh vào GS-9999 → 404.
  - trợ lý kiểm cổng 3001 trống, chỉ dừng đúng PID 1758, seed lại CSDL app, xoá file thử tạm.
- Đã kiểm tra: trợ lý chạy toàn bộ test trên CSDL test (.env.test) — 0 fail; contract-check --only 10-photos.md trên seed mới — 0
  FAIL; tôi đọc kết quả và tự kiểm git diff -- server/test docs/api trống.

## 2026-12-06 — Test: R9 email nhắc lịch (Prompt 27)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 27 trong brief.md — chỉ viết server/test/r9-reminders.test.js, gọi sendDueReminders({ transport }) từ
  ../src/services/reminders.js; trợ lý tự chạy test và báo cáo theo mẫu.
- Giữ lại (Kept): 5 test:
  - R9 a due reminder is e-mailed once;
  - R9 a cancelled booking gets none;
  - R9 reschedule recomputes;
  - R9 a send failure is recorded;
  - R9 reminders belong to their customer.
  Phần chuẩn bị đi qua HTTP thật:
  - đề xuất p-1 → Linh đồng ý → tạo GS-1024 → cọc VNPay ký bằng helpers.signVnp → Đã đặt lịch;
  - GET /api/reminders ra đúng r-GS-1024 Đã lên lịch;
  - Thảo hủy → nhắc của GS-1024 biến khỏi tài khoản;
  - đổi giờ → nhắc r-GS-1024 được sửa tại chỗ (cùng id), đúng từ Cặp 6, 7.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): đọc báo cáo, liếc tên test; xác nhận bản thử trong scratchpad không nằm trong repo.
- Ghi chú:
  - file test dừng ngay khi nạp vì ../src/services/reminders.js chưa export sendDueReminders — lý do đỏ đã quy ước trong
    Prompt 27;
  - để chắc phần chuẩn bị không đỏ sớm, trợ lý chạy một bản thử ngoài repo, thay sendDueReminders bằng hàm giả ném lỗi: cả 5 test
    đều đỏ đúng ở lần gọi sendDueReminders đầu tiên;
  - tạo nhắc khi cọc thành công và sửa nhắc tại chỗ khi đổi giờ đã đúng từ Cặp 6, 7.
- Đã kiểm tra: trợ lý chạy r9-reminders.test.js trên CSDL test (.env.test) — đỏ (tests 1, fail 1): SyntaxError thiếu export
  sendDueReminders; tôi đọc kết quả.

## 2026-12-06 — R9: dịch vụ nhắc lịch, npm run reminders qua SMTP (Prompt 28, 28b, 28c)

- Công cụ: Claude CLI.
- Yêu cầu:
  - Prompt 28 — làm server/test/r9-reminders.test.js xanh, đúng 08-reminders.md;
  - Prompt 28b — kiểm gửi thư thật qua Mailpit (không sửa code);
  - Prompt 28c — lưu mã lỗi SMTP khi message rỗng, kiểm lại qua Mailpit;
- Giữ lại (Kept):
  - services/reminders.js:
    - sendDueReminders({ transport }) trả { sent, failed };
    - mỗi vòng một transaction, khoá một nhắc đến hạn bằng FOR UPDATE OF r SKIP LOCKED, gửi thư, đánh dấu Đã gửi hoặc Gửi lỗi, lặp
      đến hết; "hôm nay" từ appNow();
    - reminderEmail() dựng thư theo mẫu hợp đồng (tiêu đề, mốc, giờ chụp, "GradStudio, <phòng> — <STUDIO_ADDRESS>");
    - sendErrorText(err): lấy err.message, không có thì err.code, không có nữa thì "Lỗi gửi thư không rõ."; cắt 500 ký tự (28c).
  - db/reminders.js: claimDueReminder, markReminderSent, markReminderFailed (chỉ $1, $2); câu chọn nhắc lọc b.status <> 'Đã hủy'.
  - scripts/reminders.js: transport nodemailer từ config.smtp (auth chỉ khi có SMTP_USER), gọi sendDueReminders, in số thư gửi và
    lỗi, đóng transport và pool rồi thoát.
  - Đổi giờ (C12), hủy, GET /api/reminders không cần sửa (hold.js đã gọi scheduleReminder/removeReminders;
    listCustomerReminders lọc b.customer_id = $1 trong câu truy vấn).
  Đồng ý các điểm trợ lý tự quyết:
  - gửi thư khi vẫn giữ khoá dòng để hai lần chạy chồng nhau không gửi trùng; khoá chỉ chặn đúng nhắc đó trong lúc chờ SMTP;
  - appNow() đọc một lần ở đầu lần chạy;
  - khách không có email → Gửi lỗi, last_error "Khách không có email.", không gọi transport (hợp đồng không ghi);
  - to là email thuần, from = MAIL_FROM, thư chỉ có bản text;
  - last_error tối đa 500 ký tự, không bao giờ trả ra API;
  - sent_at theo đồng hồ thật (realNow()), chỉ việc xét đến hạn dùng APP_NOW;
  - secure: true chỉ khi SMTP_PORT là 465 (Mailpit cổng 1025 dùng SMTP thường);
  - lỗi kết nối lưu ESOCKET (mã nodemailer đặt), không đào lỗi gốc để lấy ECONNREFUSED.
- Đã sửa (Changed): khi SMTP từ chối kết nối, last_error bị ghi là chuỗi rỗng vì lỗi của nodemailer không có message. Trợ lý phát
  hiện ở 28b, tôi yêu cầu sửa ở 28c (lưu err.code khi message rỗng).
- Loại bỏ (Rejected): lệnh test --env-file=.env --env-file=.env.test (tôi đưa ra từ Prompt 17) — không chạy trên CSDL test; thay
  bằng chỉ --env-file=.env.test, với .env.test là bản đủ biến (làm ở Prompt 30, xem mục Prompt 30).
- Tự làm (By hand):
  - tải và chạy Mailpit ngoài repo; đặt SMTP_HOST=localhost, SMTP_PORT=1025 trong server/.env;
  - tạo server/.env.test (bản sao .env, đổi DATABASE_URL sang gradstudio_test); thêm .env.test vào .gitignore và commit riêng
    trước khi commit cặp này;
  - mở http://localhost:8025 xem thư nhắc GS-1024 tới linh@gradstudio.test;
  - kiểm git status không có .env.test; kiểm git diff -- server/test docs/api trống.
- Ghi chú:
  - ĐÍNH CHÍNH: từ Prompt 17 đến 28c, các dòng "trợ lý chạy … trên CSDL test (.env.test)" trong AI-LOG là không đúng.
    server/.env.test chỉ được tạo ở 28c, và lệnh --env-file=.env --env-file=.env.test vẫn dùng CSDL app vì Node 22 không cho file
    sau ghi đè biến file trước đã đặt (trợ lý phát hiện). Test đã chạy trên CSDL app gradstudio; dữ liệu app bị seed lại nhiều
    lần, không ảnh hưởng vì seed xác định. Sửa ở Prompt 30 (xem mục Prompt 30). Prompt 9–16 không bị ảnh hưởng vì DATABASE_URL đặt trong môi trường tiến
    trình.
  - Lần kiểm 28b đầu tiên Mailpit chưa cài, nhắc r-GS-1024 thành Gửi lỗi; đã cài Mailpit, seed lại và kiểm lại ở 28c.
  - Trợ lý báo server/.env.test hiện ở trạng thái ?? (chưa bị git bỏ qua); đã thêm vào .gitignore trước khi commit.
  - Mọi script tạo nhắc đến hạn để ngoài repo và đã xoá; trợ lý chỉ dừng đúng PID của mình (5424, 15044) và seed lại CSDL app sau
    mỗi lần thử.
- Đã kiểm tra:
  - 28: npm run reminders trên seed → gửi 0, lỗi 0, mã thoát 0 (seed không có nhắc đến hạn);
  - 28b: contract-check --only 08-reminders.md trên seed mới 6/6, 0 FAIL;
  - 28c:
    - toàn bộ test 61/61 pass (vẫn trên CSDL app);
    - npm run reminders lần 1 gửi 1 thư tới linh@gradstudio.test qua Mailpit, tiêu đề "GradStudio nhắc lịch GS-1024 — Makeup 13:00
      · 24/10/2026", nội dung có giờ chụp 14:00–16:00 và "GradStudio, Phòng B — 12 Đường Số 1, Quận 5, TP. Hồ Chí Minh (địa chỉ
      mẫu)"; lần 2 gửi 0 thư, Mailpit vẫn 1 thư; GET /api/reminders → r-GS-1024 Đã gửi;
    - SMTP_PORT=1 đặt trong môi trường tiến trình: gửi 0, lỗi 1; nhắc Gửi lỗi, last_error = ESOCKET, không có trong
      GET /api/reminders;
  - tôi đọc kết quả và tự xem thư trong Mailpit.

## 2026-12-06 — Test: ADMIN tài khoản admin, cài đặt; S4 superadmin (Prompt 29)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 29 trong brief.md — chỉ viết server/test/admin.test.js; trợ lý tự chạy test và báo cáo theo mẫu.
- Giữ lại (Kept): 4 test.
  - ADMIN accounts:
    - danh sách ban đầu [u-thao];
    - tạo Quân → 201 u-quan, createdAt có múi giờ, không trả mật khẩu; Quân đăng nhập ngay với role admin (kiểm cả /api/auth/me);
      danh sách thành [thao, quan];
    - kèm "role":"superadmin" → 201 u-minh, đăng nhập vẫn role admin, Minh gọi GET /api/admins → 403;
    - email trùng → 409 đúng body hợp đồng; email của khách khác hoa thường (Linh@GradStudio.test) cũng 409;
    - thiếu tên và mật khẩu 123 → 400 đúng body hợp đồng;
    - các lần bị từ chối không tạo gì; đọc CSDL: password_hash là bcrypt, không cột nào chứa mật khẩu dạng chữ.
  - ADMIN settings:
    - cài đặt ban đầu đúng hợp đồng; PUT cuối tuần đóng 21:00 → 200, đọc lại thấy giá trị mới;
    - ví dụ 400 trả đủ openingHours.weekday và reminderHoursBefore; thử từng lỗi riêng thì chỉ có đúng trường đó;
    - cài đặt không đổi sau các lần 400.
  - ADMIN reminder setting applies to new reminders only:
    - đổi sang 48 giờ → r-GS-1024 vẫn sendAt 2026-10-23T13:00:00+07:00 (C13);
    - Thảo đổi giờ chụp sang 16:00 → nhắc tính lại theo 48 giờ: 2026-10-22T15:00:00+07:00.
  - S4 superadmin endpoints:
    - Thảo gọi GET /api/admins → 403 đúng body hợp đồng; Thảo tạo Admin, đọc hoặc đổi cài đặt → 403;
    - Linh gọi cả 4 endpoint → 403; không token → 401;
    - sau cùng không có Admin mới, cài đặt như ban đầu, Quân không đăng nhập được (401).
  Đồng ý các điểm trợ lý tự quyết:
  - role trong body bị bỏ qua (201), nhất quán với cách xử lý trường lạ ở đăng nhập và hội thoại;
  - thêm email trùng khác hoa thường (11-admin.md) và nhắc tính lại theo 48 giờ khi đổi giờ (08-reminders.md);
  - Thảo đọc GET /api/settings → 403 vì hợp đồng ghi chỉ superadmin; 403 không có ví dụ chỉ kiểm mã lỗi;
  - không cần helper mới, quy trình cọc chép theo cặp R8, dùng signVnp.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand):
  - đọc báo cáo, liếc tên test;
  - tính tay nhắc 48 giờ cho ca chụp 16:00 ngày 24/10 (makeup 15:00 → 22/10 15:00);
  - xác nhận lệnh test chỉ dùng --env-file=.env.test.
- Đã kiểm tra: trợ lý chạy admin.test.js với --env-file=.env.test (CSDL gradstudio_test) — đỏ 4/4, lý do 404 (chưa có
  /api/admins, /api/settings); tôi đọc kết quả.

## 2026-12-06 — ADMIN: tài khoản admin, cài đặt hệ thống (Prompt 30, 30b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 30 trong brief.md — làm server/test/admin.test.js xanh, đúng 11-admin.md; trợ lý tự kiểm và báo cáo theo mẫu.
  Prompt 30b — kiểm đăng nhập có khớp cách lưu email chữ thường không.
- Giữ lại (Kept): GET /api/admins, POST /api/admins, GET /api/settings, PUT /api/settings. Đồng ý các điểm trợ lý tự quyết:
  - trùng id khác email (quan@gradstudio.test và quan@khac.test cùng ra u-quan) → 409 "Đã có tài khoản mã u-quan, hãy dùng email
    khác." (hợp đồng không ghi);
  - hai lần tạo cùng lúc do ràng buộc UNIQUE/khoá chính quyết định, lỗi 23505 đổi thành 409;
  - câu 403 của /api/settings "Chỉ Superadmin xem và đổi cài đặt hệ thống." (hợp đồng chỉ có câu 403 cho /api/admins);
  - câu lỗi tự viết cho openingHours (thiếu, thiếu một khung, sai dạng HH:MM); email và mật khẩu sai kiểu dùng lại câu đăng nhập;
  - một câu cho mọi lỗi của name và reminderHoursBefore, đúng câu hợp đồng; mật khẩu thiếu dùng câu "Mật khẩu tối thiểu 8 ký tự.";
  - reminderHoursBefore phải là số JSON, "24" dạng chuỗi → 400;
  - email chuyển chữ thường trước khi kiểm trùng và lưu;
  - admin mới: full_name = name, note NULL;
  - bcrypt 10 vòng như seed, hằng số khai báo riêng trong services/admin.js.
- Đã sửa (Changed): không. 30b xác nhận routes/auth.js đã bỏ khoảng trắng hai đầu và chuyển email sang chữ thường trước khi tra
  (có từ Prompt 10), nên admin tạo bằng email có chữ hoa vẫn đăng nhập được.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand):
  - đọc báo cáo; nghĩ ra ca email có chữ hoa (lưu chữ thường nhưng có thể so nguyên văn khi đăng nhập) và yêu cầu kiểm (30b);
  - chép server/.env thành server/.env.test bản đủ biến (chỉ đổi DATABASE_URL), tự chạy toàn bộ test với --env-file=.env.test
    → 65/65;
  - kiểm git diff -- server/test docs/api trống.
- Ghi chú:
  - trước bước này, server/.env.test chỉ có DATABASE_URL. Ở 30, 30b trợ lý đọc DATABASE_URL từ .env.test vào môi trường tiến
    trình rồi chạy với --env-file=.env, và đã kiểm CSDL test khác CSDL app.
  - Kết quả chạy ở Prompt 29 có thể không phải đỏ vì 404 như mục 29 ghi, mà vì server dừng do thiếu JWT_SECRET. Commit đỏ của
    Prompt 29 vẫn hợp lệ vì khi đó endpoint admin chưa có.
- Đã kiểm tra:
  - trợ lý chạy toàn bộ test trên CSDL test — 65/65 pass;
  - contract-check --only 11-admin.md trên seed mới — 0 FAIL;
  - 30b gửi tay trên CSDL app (đã seed lại): tạo admin "Quan@GradStudio.test" → 201, lưu quan@gradstudio.test; đăng nhập bằng
    "Quan@GradStudio.test", "quan@gradstudio.test", " QUAN@gradstudio.TEST " đều 200;
  - tôi tự chạy toàn bộ test với --env-file=.env.test sau khi sửa .env.test.

## 2026-12-06 — Test: S3 CORS chỉ theo CORS_ORIGIN; rà soát S1, S4 trên mọi endpoint (Prompt 31)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 31 trong brief.md — chỉ viết server/test/security.test.js, với quy ước mới createApp({ corsOrigin }); trợ lý tự
  chạy test và báo cáo theo mẫu.
- Giữ lại (Kept): 4 test.
  - S3 no CORS by default; S3 only the configured origin:
    - đúng origin nhận đúng giá trị (không phải *); preflight trả 200/204 kèm header;
    - attacker.example: GET và OPTIONS không có header, không phản chiếu origin.
  - S1 sweep:
    - ô đăng nhập: chuỗi tiêm ở email, mật khẩu, nối sau email thật → 400/401, không có token;
    - GET /api/schedule?date (tham số query duy nhất của hợp đồng): tiêm → 400 fields.date;
    - tham số lạ trên 9 danh sách (q, search, status, customerId, sort, order, limit) mang chuỗi tiêm → kết quả bằng khi không gửi;
    - 10 tham số path (:id, :code, :photoId) mang chuỗi tiêm → 400/403/404;
    - cuối test Linh vẫn đăng nhập được, danh sách booking của Bảo vẫn [GS-1020, GS-1023].
  - S4 sweep:
    - chuẩn bị: GS-1024 đã cọc qua API, Tuấn tải một ảnh xem trước;
    - 30 endpoint bảo vệ của bảng README (34 trừ health, login, catalogue, vnpay-return): không token → 401, token sai → 401;
    - các request S4 của rubric → 403/404:
      - customer2: GS-1024, trả cọc/70%, chọn ảnh, c-linh, PAY-1, bộ ảnh, nhận ảnh;
      - staff3: việc và ảnh GS-1024, đọc GS-1024;
      - linh: tạo, đổi giờ, hủy booking, thêm link;
      - thao: tạo Admin, đổi cài đặt;
      - mở ảnh: không token → 401; customer2, staff3 → 403/404; Linh (chủ) → 200 image/png;
    - danh sách chỉ có thứ người gọi được thấy (Bảo không thấy GS-1024, c-linh; Hà không thấy j-1024-*; Linh chỉ thấy [GS-1024]);
    - chụp trạng thái trước và sau rồi so bằng nhau (booking, hội thoại, việc, ảnh, nhắc, Admin, cài đặt; đọc CSDL bảng payments,
      users).
  Đồng ý các điểm trợ lý tự quyết:
  - hợp đồng không có tham số tìm kiếm, lọc, sắp xếp (chỉ date của schedule), nên không có ca "sort ngoài danh sách → 400"; thay
    bằng gửi tham số lạ, yêu cầu bị bỏ qua (hoặc 400) và kết quả không thừa;
  - preflight khi có corsOrigin phải 200/204 kèm header, vì POST JSON từ trình duyệt cần preflight;
  - thêm token sai → 401, vài request S4 ngoài rubric, và một request bắt buộc thành công (chủ booking mở ảnh);
  - đọc CSDL chỉ để đối chiếu "không đổi gì", như cặp R8.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): đọc báo cáo, liếc tên test; kiểm kết quả đỏ/xanh đúng loại.
- Ghi chú: S1, S4 xanh ngay vì đã làm ở các cặp trước (đúng như Prompt 31 dự kiến); test đỏ của commit này là S3 có corsOrigin.
- Đã kiểm tra: trợ lý chạy security.test.js với --env-file=.env.test — S3 only the configured origin đỏ (chưa có tuỳ chọn
  corsOrigin); S3 no CORS by default xanh; S1 sweep xanh; S4 sweep xanh; tôi đọc kết quả.

## 2026-12-06 — S3: CORS chỉ theo CORS_ORIGIN; rà soát S1 (Prompt 32)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 32 trong brief.md — làm server/test/security.test.js xanh; bịt lỗ S1/S4 nếu sweep tìm thấy; trợ lý tự kiểm và báo
  cáo theo mẫu.
- Giữ lại (Kept):
  - app.js: createApp({ corsOrigin }) với middleware CORS tự viết (không dùng gói cors):
    - có cấu hình thì luôn đặt Vary: Origin;
    - chỉ Origin đúng bằng corsOrigin mới nhận Access-Control-Allow-Origin;
    - OPTIONS từ origin đó trả 204 kèm method, header, Max-Age;
    - origin khác không nhận header CORS; không có corsOrigin thì không gắn middleware.
  - config.js đọc CORS_ORIGIN: trống → null; giá trị khác phải đúng một origin, sai dạng thì server dừng kèm thông báo; index.js
    truyền config.corsOrigin; .env.example thêm CORS_ORIGIN= (để trống) kèm chú thích.
  Đồng ý các điểm trợ lý tự quyết:
  - preflight trả 204 với Allow-Methods GET, POST, PUT, PATCH, OPTIONS; Allow-Headers Content-Type, Authorization;
    Max-Age 600; dừng ở middleware;
  - không có Access-Control-Allow-Credentials vì token đi trong header Authorization, không qua cookie;
  - Vary: Origin cho mọi câu trả lời khi có cấu hình, để bộ nhớ đệm không trả nhầm;
  - OPTIONS từ origin không được phép đi tiếp như bình thường, không có header CORS;
  - CORS_ORIGIN sai dạng (*, có / cuối, có đường dẫn) thì server dừng; khoảng trắng hai đầu được bỏ.
- Đã sửa (Changed): sweep S1/S4 không tìm thấy lỗ nào. Trợ lý tự rà src/db và tìm ra 4 chỗ do chính nó viết ở cặp admin
  (db/settings.js, db/users.js) ghép danh sách cột là hằng vào SQL bằng ${…}. Không tiêm được nhưng trái quy tắc của CLAUDE.md;
  đã viết thẳng danh sách cột vào câu SQL. src/db không còn ${ nào trong SQL.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): đọc báo cáo; kiểm README có endpoint DELETE không (cho danh sách method của preflight); kiểm git diff --
  server/test docs/api trống.
- Ghi chú: trợ lý thử CORS_ORIGIN với *, http://localhost:4173/, localhost:4173 → server dừng; http://localhost:4173 → nhận.
- Đã kiểm tra: trợ lý chạy toàn bộ test với --env-file=.env.test — 69/69, 0 fail; contract-check toàn bộ — 0 FAIL (từng file trên seed mới); tôi đọc kết
  quả và tự kiểm git diff -- server/test docs/api trống.

## 2026-12-06 — Khảo sát front end PA#3 so với server PA#4 (Prompt 33)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 33 trong brief.md — đọc client/, hợp đồng, rubric; báo cách gọi API, cách chạy với server thật, bảng việc phải
  sửa, chia việc vào Prompt 34–38, câu hỏi cần quyết. Không sửa file.
- Giữ lại (Kept): bảng việc phải sửa và cách chia; 13 đề xuất của trợ lý, cụ thể:
  - /thanh-toan/ket-qua công khai; ở lại trang kết quả, bỏ ?payment= và PaymentResult;
  - 401 qua AuthContext + state.notice; /chat và /chat/:id; ô chat trên /;
  - form tạo booking: makeup, thợ chụp, phòng chỉ đọc theo đề xuất, người chỉnh ảnh là ô chọn (thợ chụp), body vẫn đủ 4 trường;
  - nút khoá theo dữ liệu đang có (kể cả payments nếu booking trả về), còn lại hiện 409 của server cạnh nút;
  - ảnh tải lười bằng IntersectionObserver; giữ mock kèm ghi chú;
  - client/dist không bị .gitignore; preview cổng 4173 strictPort; tách Prompt 36 thành 36a/36b.
- Đã sửa (Changed): thêm vào đề xuất mục 6 là body vẫn gửi đủ 4 trường; mục 7 dùng mảng payments của booking nếu có.
- Loại bỏ (Rejected):
  - sửa hợp đồng để thêm trường trạng thái việc chụp và hạn thanh toán (mục 7b) — không cần, vì rubric chấm hiện lý do của server;
  - tự chuyển về /bookings/:code?payment= như PA#3 (mục 2b).
- Tự làm (By hand): quyết định 13 mục cần quyết (cùng Claude cuộc trò chuyện hướng dẫn).
- Ghi chú: các dòng cũ trong hợp đồng (README:146 về token, các dòng MOCK_MODE) sửa riêng ở Prompt 33b; font không dùng dọn ở
  Prompt 38.
- Đã kiểm tra: không có thay đổi code; tôi đọc báo cáo khảo sát.

## 2026-12-06 — Client: lớp gọi API thật, 401, dạng lỗi chung, ảnh qua blob, bỏ /test-payment (Prompt 34)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 34 trong brief.md — lớp gọi API thật qua proxy Vite, 401 về đăng nhập kèm thông báo, đọc lỗi dạng chung, ảnh có
  token tải thành blob, bỏ /test-payment, đổi "Lỗi gửi" → "Gửi lỗi"; trợ lý tự kiểm và báo cáo theo mẫu.
- Giữ lại (Kept):
  - src/api.js: apiFetchBlob dùng chung lõi với apiFetch; tuỳ chọn auth: false cho đăng nhập;
  - src/components/AuthImage.jsx: tải ảnh khi sắp vào màn hình (IntersectionObserver), huỷ request và thu hồi object URL khi rời
    màn; dùng trong Gallery.jsx, StaffPhotos.jsx;
  - AuthContext: cờ sessionExpired, hàm expireSession; RequireRole chuyển về đăng nhập kèm state.notice; Login hiện thông báo hết
    phiên; câu thông báo đặt trong context.js;
  - payments.js chỉ còn location.assign(redirectUrl); PaymentResult bỏ location.state và link /test-payment;
  - statuses.js "Gửi lỗi"; vite.config.js preview cổng 4173 strictPort; StaffPhotos hiện lỗi 413 ở ô file.
  Đồng ý các điểm trợ lý tự quyết:
  - 401 chỉ tính với request có gửi token, nên sai mật khẩu ở trang đăng nhập không bị coi là hết phiên; restore /me bị 401 chạy
    cùng đường xử lý;
  - câu thông báo 401 dùng câu trong prompt (FRONTEND.md không ghi);
  - không thêm gói npm mới;
  - ảnh trong <label> ở màn chọn ảnh chỉ hiện "Không tải được ảnh", không có nút Thử lại (nút không được nằm trong label); màn nhân
    viên có nút Thử lại.
- Đã sửa (Changed): trợ lý tự sửa trong lượt:
  - git rm làm TestPayment.jsx bị stage — đã git reset, để lại thay đổi trong thư mục làm việc;
  - hằng số câu thông báo đặt trong AuthContext.jsx vi phạm luật lint react-refresh — chuyển sang context.js;
  - chạy seed sai thư mục (client/) — chạy lại trong server/.
- Loại bỏ (Rejected): route và file /test-payment, nhánh navigate trong payments.js, location.state.paymentResult, CSS .test-banner.
- Tự làm (By hand): kiểm git diff -- server docs/api trống; bấm thử trên vite preview cổng 4173 với server thật:
  - linh sai mật khẩu → hiện câu lỗi; đúng → vào được;
  - sửa token trong Local Storage → bị chuyển về đăng nhập kèm thông báo hết phiên, đăng nhập lại về đúng trang cũ;
  - customer2 mở bộ ảnh GS-1023 → ảnh hiện khi cuộn, request /file có header Authorization;
  - tuan tải file > 5 MB → "Ảnh tối đa 5 MB." cạnh ô file;
  - /test-payment/PAY-1 → màn 404 của app.
- Ghi chú: FRONTEND.md còn nhắc /test-payment, sửa ở Prompt 38.
- Đã kiểm tra:
  - trợ lý: npm run build và npm run lint không lỗi; curl qua proxy 4173:
    - login 200/401; /me 200/401;
    - file ảnh 200 image/png kèm nosniff (customer2, Tuấn), 401 không token, 403 Linh;
    - upload 5 MB + 1 → 413 fields.file;
    - POST /api/payments/PAY-1/result → 404;
    - Origin lạ không có header CORS;
  - trợ lý dừng đúng PID 32020, 2320, seed lại;
  - tôi bấm thử như mục Tự làm.

## 2026-12-06 — Client: chuyển hướng VNPay và trang kết quả /thanh-toan/ket-qua (Prompt 35, 35b)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 35 — nút trả cọc/70% chuyển sang VNPay và khoá kèm lý do; route /thanh-toan/ket-qua gửi vnpay-return, hiện đúng
  kết quả, tải lại vẫn đúng. Prompt 35b — tạo sẵn GS-1024 Chờ cọc trên CSDL app để tôi bấm tay (không sửa file).
- Giữ lại (Kept):
  - src/pages/PaymentReturn.jsx: route công khai, một POST không token, hiện message/reason của server;
  - src/payments.js: usePendingPayment, useStartPayment trả conflict khi gặp 409;
  - src/components/PayButton.jsx: khoá kèm lý do, hiện giờ hết hạn;
  - BookingDetail.jsx: lý do khoá nút cọc, câu riêng cho cọc được bảo lưu (C1); Gallery.jsx: lý do khoá nút 70% (A1);
    format.js thêm timeOf.
  Đồng ý các điểm trợ lý tự quyết:
  - hợp đồng không có endpoint liệt kê lần thanh toán của booking → lưu payment.id vào sessionStorage, đọc GET /api/payments/:id để
    khoá nút và hiện giờ hết hạn, đọc lại khi tới expiresAt; tab khác dựa vào 409 của server;
  - điều kiện "việc chụp Hoàn thành" của khoản 70% lấy từ 409 của server, vì booking không có trường này;
  - giờ hết hạn lấy HH:MM từ chuỗi expiresAt (+07:00), không đổi múi giờ;
  - trang kết quả không đọc vnp_ResponseCode hay vnp_Amount, số tiền lấy từ payment.amount server trả; 400/404/409 không có nút
    Thử lại, chỉ lỗi mạng hoặc 500 mới có; gửi với auth: false;
  - link quay về: cọc → /bookings/:code, 70% → /bookings/:code/gallery, bị từ chối → /bookings.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): PaymentResult.jsx, xử lý ?payment= ở BookingDetail và Gallery, failedPaymentText (theo quyết định 2 ở Prompt
  33).
- Tự làm (By hand): kiểm git diff -- server docs/api trống; bấm thử VNPay sandbox thật (thẻ test NCB) trên vite preview 4173:
  - linh trả cọc GS-1024 → về /thanh-toan/ket-qua "Thanh toán thành công. Lịch chụp đã được giữ.", booking Đã đặt lịch;
  - tải lại trang kết quả → vẫn đúng kết quả;
  - Hủy trên VNPay → câu thất bại, booking vẫn Chờ cọc, nút mở lại (thử ở Prompt 36 với GS-1024 của Bảo);
  - customer2 mở GS-1023 gallery → nút 70% khoá kèm "Bạn chưa lưu danh sách ảnh chọn";
  - seed lại CSDL app sau khi thử.
- Ghi chú: ca cọc thành công nhưng giờ bị chiếm, và ca hết hạn, chưa bấm thử trên giao diện (chỉ tạo được bằng kết quả VNPay thật);
  server đã có test cho hai ca này (Cặp 7); chưa bấm thử ca bấm cọc rồi Back.
- Đã kiểm tra:
  - trợ lý: build và lint không lỗi; diff server và docs/api trống;
  - luồng GS-1024 qua proxy 4173: 201 PAY-1 → 409 đang chờ → vnpay-return 200 slotHeld true → gửi lại cùng body → 409 đã trả →
    chữ ký sai 400 → 70% 409 nêu điều thiếu;
  - vnp_ReturnUrl = http://localhost:4173/thanh-toan/ket-qua; trợ lý seed lại, xoá script tạm;
  - tôi bấm thử như mục Tự làm.

## 2026-12-06 — Client: tin từ trang dịch vụ, đề xuất "Đã thay thế", lý do trùng lịch, form tạo booking (Prompt 36, 36b)

- Công cụ: Claude CLI.
- Yêu cầu:
  - Prompt 36 — POST /api/messages từ trang dịch vụ, nhiều hội thoại, khoá hội thoại Hoàn thành, trạng thái đề xuất có Đã thay thế,
    409 kèm reasons/suggestions có nút điền giờ, form tạo booking, khoá đổi giờ/hủy kèm lý do; trợ lý làm gộp 36a và 36b (theo kế
    hoạch ở Prompt 33) trong một lượt;
  - Prompt 36b — sửa form tạo booking theo quyết định 6(a) ở Prompt 33.
- Giữ lại (Kept):
  - /chat thành danh sách hội thoại, thêm /chat/:id; MessageForm tự chọn endpoint theo có hay không conversationId (POST
    /api/messages từ trang dịch vụ, không gửi conversationId);
  - đọc lại hội thoại sau khi đề xuất và sau 409 khi trả lời đề xuất;
  - BookingForm (sau 36b):
    - người makeup (chỉ khi có makeup), thợ chụp, phòng hiện dạng chữ, lấy từ đề xuất mới nhất khách đã đồng ý; giờ makeup và giờ
      chụp hiện như trước;
    - chỉ loại buổi chụp và người chỉnh ảnh là ô chọn; người chỉnh ảnh chọn trong các thợ chụp, mặc định thợ chụp của đề xuất (C11);
    - body gửi makeupStaffId (chỉ khi có makeup), shootStaffId, roomId đúng id trong đề xuất, editStaffId từ ô chọn;
    - lỗi server trên makeupStaffId, shootStaffId, roomId hiện ở khung lỗi chung của form; lỗi trên shootType, editStaffId hiện cạnh
      ô của nó;
  - khoá nút bằng câu 409 của server khi client không biết trước điều kiện (quyết định 7).
- Đã sửa (Changed):
  - trợ lý đổi tên useSuggestion → applySuggestion cho qua lint;
  - form tạo booking ở Prompt 36 cho đổi cả 4 ô, khác quyết định 6(a) (Admin có thể chọn một giá trị chắc chắn bị 409); tôi yêu cầu
    sửa ở Prompt 36b.
- Loại bỏ (Rejected):
  - khoá "đang chờ khách trả lời" (quy tắc PA#3; nay đề xuất mới thay đề xuất cũ — A3);
  - tự chặn giờ mở cửa ở client (để server quyết, hiện lý do server trả);
  - pendingProposal.
- Tự làm (By hand):
  - quyết định 6(a) và yêu cầu sửa form (36b);
  - đối chiếu shootType trong 05-proposals.md, 06-bookings.md: đề xuất không có shootType, nên để ô chọn là đúng;
  - kiểm git diff -- server docs/api trống;
  - bấm thử trên vite preview 4173 với server thật (seed mới):
    - Bảo gửi tin ở "Hỏi studio" trên / → mở /chat/<id> có tin vừa gửi; gửi yêu cầu đặt chụp → vào cùng hội thoại; /chat có 3 hội
      thoại;
    - thao kiểm 19:00 → "Không dùng được giờ này" kèm câu giờ mở cửa; bấm gợi ý điền 18:00 vào form;
    - thao đề xuất 09:00 (Mai, Tuấn, Phòng A) rồi 10:00 → thẻ 09:00 hiện "Đã thay thế"; Bảo đồng ý đề xuất mới nhất;
    - thao mở form tạo booking: Mai, Tuấn, Phòng A hiện dạng chữ, chỉ có ô loại buổi chụp và ô người chỉnh ảnh; chọn Hà → "Đã tạo
      booking GS-1024"; nút đề xuất và nút Tạo booking khoá kèm lý do;
    - c-linh đề xuất 10:00 với Mai, Tuấn, Phòng A → 409 kèm 3 câu lý do và các giờ gợi ý;
    - /admin/bookings/GS-1023 → nút đổi giờ khoá kèm "Buổi chụp GS-1023 đã bắt đầu…";
    - VNPay sandbox với GS-1024 của Bảo: bấm Hủy trên VNPay → trang kết quả hiện câu thất bại, booking vẫn Chờ cọc 30%; trả bằng thẻ
      test NCB → "Thanh toán thành công. Lịch chụp đã được giữ.", booking Đã đặt lịch; tải lại trang kết quả → vẫn đúng kết quả
      (đây là bài bấm tay của Prompt 35, làm ở đây vì dữ liệu dựng ở 35b đã mất khi seed lại);
    - seed lại CSDL app sau khi thử.
- Ghi chú:
  - client không biết trước việc chụp đã bắt đầu hay khách đang có lần thanh toán còn hạn (booking không có trường) → khoá sau 409;
  - nút Hủy sau khi Nhận ảnh sẽ thử ở Prompt 37 (khi có nút Nhận ảnh);
  - FRONTEND.md cập nhật ở Prompt 38;
  - trợ lý seed lại CSDL app khi tự kiểm Prompt 36, làm mất GS-1024 dựng cho bài VNPay ở 35b.
- Đã kiểm tra:
  - Prompt 36: trợ lý build và lint không lỗi; diff server và docs/api trống; 21 request qua proxy 4173 đều đúng mã hợp đồng (201 tạo
    booking 3 nhân viên; 409 trùng giờ 3 reasons + 3 suggestions; 409 ngoài giờ; Đã thay thế; 409 hội thoại Hoàn thành); seed lại,
    xoá script tạm;
  - Prompt 36b: trợ lý build và lint không lỗi, diff server và docs/api trống, không chạy request thật;
  - tôi kiểm form bằng bấm tay tạo GS-1024 và bấm thử như mục Tự làm.

## 2026-12-06 — Client: việc nhân viên, ảnh, link, Nhận ảnh, "Gửi lỗi", cài đặt ngày thường/cuối tuần, Admin (Prompt 37)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 37 — việc của nhân viên (booking đã hủy, khoá C8/C11), ảnh (tải lên, chọn ảnh, link, Nhận ảnh kèm lý do khoá),
  "Gửi lỗi", Superadmin (giờ mở cửa ngày thường/cuối tuần, lỗi khoá có dấu chấm cạnh đúng ô, tạo Admin); trợ lý tự kiểm và báo cáo
  theo mẫu.
- Giữ lại (Kept):
  - lockOf và useJobBookings: màn việc đọc GET /api/bookings/:code cho mỗi mã booking một lần (Promise.allSettled), khoá trước kèm
    lý do; gặp 409 thì dùng câu của server;
  - SuperSettings hai cặp giờ (ngày thường, cuối tuần), lỗi openingHours.weekday/weekend hiện dưới đúng cặp;
  - khoá nút lưu link theo khoản 70%; nút Nhận ảnh khoá khi chưa có link.
  Đồng ý các điểm trợ lý tự quyết:
  - job không có trường thanh toán hay link (09-jobs.md) nên đọc booking; nhân viên được giao được xem booking (06-bookings.md); đọc
    lỗi thì không khoá trước, server vẫn trả 409 kèm lý do;
  - việc Chỉnh ảnh chỉ xét đã trả 70% hay chưa, vì trả được 70% thì chắc chắn đã lưu ảnh chọn (07-payments.md, A1);
  - việc Chỉnh ảnh chưa đủ điều kiện chỉ khoá Đang làm và Hoàn thành, vẫn cho về Chưa bắt đầu (C8); các khoá khác khoá cả việc;
  - điều kiện "Chỉnh ảnh Hoàn thành" khi thêm link để server báo qua 409 (10-photos.md), vì booking không có trạng thái việc;
  - nhãn "Booking đã hủy" dựa vào phần đầu note theo hợp đồng hoặc booking.status.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): form cài đặt dạng {open, close} một cặp; câu "áp dụng cho nhắc chưa gửi" (sai C13 — cài đặt chỉ áp dụng cho
  nhắc tạo mới).
- Tự làm (By hand): kiểm git diff -- server docs/api trống; bấm thử trên vite preview 4173 với server thật (seed mới):
  - tuan: việc Chỉnh ảnh GS-1023 chỉ chọn được "Chưa bắt đầu" kèm lý do; việc Chụp ảnh đổi Đang làm rồi Hoàn thành lưu được; tải PNG
    nhỏ → ảnh hiện bằng blob; file > 5 MB → lỗi cạnh ô file;
  - bao: GS-1023 chọn 5 ảnh lưu được, bỏ chọn hết → lỗi "Hãy chọn ít nhất 1 ảnh"; GS-1020 danh sách ảnh khoá, Nhận ảnh khoá kèm
    "Studio chưa gửi link…";
  - thao: GS-1023 nút lưu link khoá kèm lý do 70%; GS-1020 lưu link https được;
  - ha: việc GS-1020 khoá kèm "Đã có link…";
  - bao: GS-1020 Nhận ảnh → Hoàn thành; c-bao-cv không gửi được tin (khoá kèm lý do); thao: GS-1020 nút Hủy khoá kèm lý do (ca còn nợ
    từ Prompt 36);
  - superadmin: ngày thường 20:00–08:00 → lỗi dưới cặp giờ ngày thường; cuối tuần 21:00 → "Đã lưu cài đặt."; tạo Admin email trùng →
    lỗi ở ô Email;
  - seed lại CSDL app sau khi thử.
- Ghi chú: FRONTEND.md cập nhật ở Prompt 38.
- Đã kiểm tra:
  - trợ lý: build và lint không lỗi; không còn "Lỗi gửi"; diff server và docs/api trống; 23 request qua proxy 4173 ra đúng mã hợp
    đồng

## 2026-12-06 — Client: FRONTEND.md cho server thật, build lại dist, tổng duyệt luồng (Prompt 38)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 38 — FRONTEND.md cho server thật (cách chạy, proxy Vite, VNP_RETURN_URL, Routes, mock), build lại client, đi trọn
  luồng qua proxy, contract-check; trợ lý tự kiểm và báo cáo theo mẫu.
- Giữ lại (Kept):
  - FRONTEND.md:
    - mục 2 mới: cách chạy với server thật;
    - Routes mới (/thanh-toan/ket-qua, /chat/:id, ảnh qua blob, 401 về đăng nhập);
    - bảng Demo accounts giữ nguyên định dạng (contract-check đọc bảng này);
    - mục Not done ghi giới hạn thật;
  - mock PA#3 giữ lại kèm ghi chú.
  Đồng ý các điểm trợ lý tự quyết:
  - luồng chọn ảnh trước, trả 70% sau, vì A1 bắt khách đã lưu ảnh chọn mới trả được 70% (07-payments.md); thứ tự trong prompt của
    tôi sai, làm theo prompt sẽ nhận 409;
  - contract-check chạy từng file với --only, seed lại trước mỗi file, đúng cách máy chấm (README mục 5);
  - dist build lại trùng hash bản đã commit (các commit Prompt 34–37 đã kèm dist), dist không bị .gitignore;
  - chạy nền bằng node trực tiếp (đúng lệnh của npm start và npx vite preview) để có PID thật mà dừng cho đúng.
- Đã sửa (Changed):
  - trợ lý tự phát hiện ở Prompt 33 đã báo nhầm font "không dùng" (tokens.css có @import "./fonts.css"); đã sửa câu ở mục 6
    FRONTEND.md, không xoá font;
  - thứ tự luồng chọn ảnh/trả 70% (như trên).
- Loại bỏ (Rejected): cách chạy bằng mock làm mặc định, /test-payment, ?payment=, tài khoản "bao" trong Routes (thay bằng customer2).
- Tự làm (By hand): kiểm git diff -- server docs/api trống; tự đi trọn luồng qua giao diện trên vite preview 4173 với server thật
  (seed mới, Mailpit chạy):
  - khách vãng lai xem / → linh gửi yêu cầu đặt chụp → thao trả lời, kiểm 09:00 bị trùng, điền gợi ý 14:00, đề xuất → linh đồng ý
    → thao tạo GS-1024 (Tuấn chỉnh ảnh);
  - linh trả cọc 30% qua VNPay sandbox (thẻ test NCB) → "Thanh toán thành công. Lịch chụp đã được giữ.", Đã đặt lịch;
  - npm run reminders → /reminders Đã gửi, Mailpit có thư nhắc GS-1024;
  - mai, tuan làm việc; tuan tải ảnh; linh chọn ảnh; linh trả 70% qua VNPay; tuan chỉnh ảnh xong; thao thêm link; linh Nhận ảnh →
    GS-1024 Hoàn thành;
  - bước khởi động lại / đổi JWT_SECRET theo mục G, đã đổi lại giá trị cũ;
  - seed lại CSDL app sau khi thử.
- Ghi chú: bài kiểm gửi 1 thư nhắc thật vào Mailpit trên máy (không gửi ra ngoài).
- Đã kiểm tra:
  - trợ lý: build và lint không lỗi; dist không còn chuỗi cũ; diff server và docs/api trống;
  - 33 bước luồng qua proxy 4173 đều đúng mã; dữ liệu còn sau khi khởi động lại không seed;
  - contract-check từng file trên seed mới 118/118, 0 FAIL;
  - dừng đúng các PID, seed lại, xoá script tạm;
  - tôi tự đi trọn luồng như mục Tự làm.

## 2026-12-07 — Tools: check-each chạy contract-check từng file trên seed mới (Prompt 39)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 39 trong brief.md — tạo tools/check-each.mjs chạy contract-check từng file trên seed mới và server vừa khởi động,
  đúng cách chấm ở docs/api/README.md mục 5 và rubric; thêm đoạn hướng dẫn vào FRONTEND.md; không sửa server/, client/, docs/api/,
  tools/contract-check.mjs; trợ lý tự kiểm và báo cáo theo mẫu.
- Giữ lại (Kept):
  - tools/check-each.mjs (chỉ dùng module có sẵn của Node):
    - README.md trước, rồi docs/api/*.md theo bảng chữ cái;
    - mỗi file: npm run seed → khởi động node --env-file=.env src/index.js, ghi PID → chờ /api/health 200 → contract-check --only →
      dừng đúng PID (taskkill /T /F trên Windows) → chờ cổng trống;
    - chỉ đọc dòng PORT= của server/.env, không in nội dung khác;
    - cổng bận trước khi chạy → dừng với mã 2, không tắt tiến trình khác;
    - bảng tóm tắt cuối; mã thoát 0 (đạt), 1 (có FAIL), 2 (lỗi môi trường); Ctrl+C dừng server đang chạy rồi thoát mã 130;
  - đoạn "Kiểm hợp đồng từng file" trong FRONTEND.md, ngay dưới khối lệnh contract-check ở mục 2.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): viết script bằng PowerShell (.ps1) như kế hoạch ban đầu — đổi sang Node (.mjs) để người chấm dùng macOS/Linux
  cũng chạy được.
- Tự làm (By hand):
  - tự chạy node tools/check-each.mjs → 118/118, 12/12 file;
  - tự thử Ctrl+C giữa chừng → không còn tiến trình src/index.js nào;
  - seed lại CSDL app.
- Ghi chú: trợ lý không thử được Ctrl+C vì công cụ của nó không gửi được phím này vào cửa sổ dòng lệnh Windows; tôi thử thay.
- Đã kiểm tra:
  - trợ lý chạy cả 12 file: 118/118, 0 FAIL, mã thoát 0 (README 1/1, 01-auth 5/5, 02-catalogue 1/1, 03-conversations 17/17,
    04-schedule 6/6, 05-proposals 10/10, 06-bookings 15/15, 07-payments 15/15, 08-reminders 6/6, 09-jobs 8/8, 10-photos 26/26,
    11-admin 8/8);
  - --only 07-payments.md → 15/15, mã 0;
  - cổng bận (server thử PID 23340 ở cổng 3001) → script dừng mã 2, server thử vẫn sống, trợ lý tự tắt đúng PID đó;
  - sau khi chạy không còn tiến trình src/index.js, cổng 3001 trống, đã seed lại;
  - tôi tự chạy và thử Ctrl+C như mục Tự làm.

## 2026-12-07 — Docs: BACKEND.md đủ 10 mục theo rubric, có dẫn chứng (Prompt 40)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 40 trong brief.md — viết BACKEND.md đúng 10 mục, đúng tên và thứ tự rubric; mọi khẳng định có dẫn chứng (file, hàm,
  tên test, mã commit, dòng hợp đồng/PO); không sửa file khác; trợ lý tự kiểm và báo cáo theo mẫu.
- Giữ lại (Kept): BACKEND.md (1375 dòng) với 10 mục theo rubric (Team → Not done), gồm:
  - mục 5:
    - 5.1 bảng R1–R9, S1–S5 (cách làm, test chứng minh);
    - 5.2 request minh hoạ;
    - 5.3 thời gian (APP_NOW và đồng hồ thật);
    - 5.4 đồng thời (FOR UPDATE, SKIP LOCKED, pg_advisory_xact_lock);
    - 5.5 test viết trước (12 cặp commit) kèm đính chính .env.test;
  - mục 9: 9.1 câu trả lời của PO, 9.2 quyết định của nhóm (22 quyết định lấy từ AI-LOG và ## Changes).
  Đồng ý các điểm trợ lý tự quyết:
  - thêm request minh hoạ cho từng R/S ở 5.2 vì rubric mục 5 yêu cầu "the requests that show it";
  - R4, R8, R9 ở 5.2 chỉ minh hoạ bằng các lần bị từ chối (thành công cần chữ ký VNPay thật), phần thành công trỏ sang test;
  - S4: ca staff3 dùng j-1023-shoot, ca mở file ảnh dùng GS-1023 với linh, vì GS-1024 chưa cọc thì chưa có việc hay ảnh;
  - ghi trung thực vào mục 10: tiêu đề commit 542d693 và 1e8e83d không nói đúng nội dung; test S2 cho bí mật VNPay nằm cùng commit
    với code (fab960f), không tính là test viết trước.
- Đã sửa (Changed): trợ lý tự phát hiện và sửa trong lượt:
  - bộ chạy thử đầu dùng junction trỏ tới server/, seed.js không chạy mà vẫn thoát mã 0 (đề xuất ra p-3 thay vì p-1) — bỏ junction,
    chạy ở thư mục thật;
  - bản nháp ghi body của final-link là finalLink trong khi server nhận url — đã sửa;
  - script kiểm báo nhầm (số 5242880 bị coi là mã commit, glob bị coi là đường dẫn) — siết lại, chạy lại sạch;
  - lệnh dừng mọi tiến trình src/index.js theo mẫu bị chặn — liệt kê trước, chỉ dừng đúng PID 33304 của mình.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand):
  - đọc hết BACKEND.md; xem kỹ các chỗ trợ lý không chắc (mục 5.3, mục 8, bảng 5.5, mục 9.2, mục 10);
  - xác nhận lý do ở 5.3 đúng: APP_NOW (23/10/2026) đã ở quá khứ so với ngày thật, nên tính hạn từ APP_NOW thì vnp_ExpireDate đã qua
    và VNPay từ chối ngay;
  - quyết định 4 mục cần quyết (link PO, thẻ test NCB, UPLOAD_DIR riêng cho test, nhóm một người) và lập danh sách góp ý cho
    Prompt 41.
- Ghi chú:
  - các chỗ trợ lý tự nêu là không chắc:
    - thẻ test NCB lấy theo tài liệu VNPay sandbox công khai;
    - ghép cặp 4 và 5 ở 5.5 theo file commit thêm vào, không theo tiêu đề;
    - "Node 20.6+" suy từ cờ --env-file (đúng: cờ có từ Node 20.6);
- Đã kiểm tra:
  - git diff --stat chỉ có BACKEND.md;
  - script tạm ngoài repo (đã xoá):
    - 67/72 đường dẫn có thật (5 cái là glob và tên file ví dụ của S5);
    - 95/95 tên hàm đúng file;
    - 54/54 tên test khớp đúng chuỗi trong server/test;
    - 25/25 mã commit có trong git log;
    - 34 endpoint khớp README mục 6;
  - không giá trị nào của server/.env, .env.test xuất hiện trong BACKEND.md; email chỉ có @gradstudio.test;
  - test trên CSDL test 69/69 pass; check-each --only README.md 1/1 PASS;
  - lệnh S2: server dừng, mã thoát 1; S3: không có header Access-Control-*;
  - 14 kiểm tra ở 5.2 chạy trên seed mới, 0 FAIL ở chế độ mặc định;
  - không còn tiến trình src/index.js, đã seed lại;
  - tôi đọc hết BACKEND.md.

## 2026-12-07 — Docs: BACKEND.md đủ 10 mục theo rubric, có dẫn chứng; sửa theo góp ý (Prompt 40, 41, 41b)

- Công cụ: Claude CLI.
- Yêu cầu:
  - Prompt 40 — viết BACKEND.md đúng 10 mục, đúng tên và thứ tự rubric; mọi khẳng định có dẫn chứng (file, hàm, tên test, mã commit,
    dòng hợp đồng/PO); không sửa file khác; trợ lý tự kiểm và báo cáo theo mẫu;
  - Prompt 41 — sửa theo trả lời của tôi cho 4 mục cần quyết và rút gọn mục 5.2;
- Giữ lại (Kept): BACKEND.md (894 dòng) với 10 mục theo rubric (Team → Not done), gồm:
  - mục 5:
    - 5.1 bảng R1–R9, S1–S5;
    - 5.2 request minh hoạ: 32 request, mỗi R/S tối đa 2 request tiêu biểu, phần đã bỏ trỏ tên test;
    - 5.3 thời gian;
    - 5.4 đồng thời;
    - 5.5 test viết trước (12 cặp commit) kèm đính chính .env.test;
  - mục 9: 9.1 câu trả lời của PO (link và ngày bài PA#3, PA#4), 9.2 quyết định của nhóm.
  Đồng ý các điểm trợ lý tự quyết:
  - Prompt 40:
    - thêm request minh hoạ cho từng R/S vì rubric mục 5 yêu cầu "the requests that show it";
    - R4, R8, R9 chỉ minh hoạ bằng các lần bị từ chối (thành công cần chữ ký VNPay thật), phần thành công trỏ sang test;
    - S4: staff3 dùng j-1023-shoot, mở file ảnh dùng GS-1023 với linh;
    - ghi trung thực vào mục 10: tiêu đề commit 542d693 và 1e8e83d không nói đúng nội dung; test S2 cho bí mật VNPay nằm cùng commit
      với code (fab960f), không tính là test viết trước;
  - Prompt 41:
    - request chuẩn bị (tạo trạng thái mà seed không có) không tính vào giới hạn 2;
    - R7 giữ 3 request để thấy được "hủy nhả người và phòng";
    - R6 giữ ca "trả lại khoản đã trả → 409" vì không có test nào gửi đúng request này;
    - S4 chỉ giữ hai request không cần chuẩn bị, vì "S4 sweep" đã phủ danh sách S4 của rubric.
- Đã sửa (Changed):
  - Prompt 40, trợ lý tự phát hiện và sửa trong lượt:
    - bộ chạy thử dùng junction làm seed.js không chạy mà vẫn thoát 0 — bỏ junction;
    - body của final-link ghi finalLink thay vì url — đã sửa;
    - script kiểm báo nhầm (số bị coi là mã commit, glob bị coi là đường dẫn) — siết lại;
    - lệnh dừng mọi src/index.js theo mẫu bị chặn — chỉ dừng đúng PID 33304;
  - Prompt 41, theo trả lời và góp ý của tôi:
    - mục 8: thẻ test NCB "đã dùng được trong bài bấm tay của nhóm (AI-LOG Prompt 36, 38)";
    - mục 2: hướng dẫn tạo .env.test thêm UPLOAD_DIR=uploads-test, bỏ bước seed lại sau test;
    - mục 10: bỏ giới hạn "Test dùng chung UPLOAD_DIR";
    - mục 5.2: 84 → 32 request; tổng 1375 → 894 dòng;
    - trợ lý tự phát hiện hai dòng trỏ test sai và sửa trước khi kiểm: ca PATCH kèm price nằm trong "R3 money comes from the package";
      ca khoá danh sách ảnh sau 70% nằm trong "R6 final link and receive in order";
- Loại bỏ (Rejected): ở Prompt 41 trợ lý không sửa hai góp ý vì chưa khớp repo, kèm dẫn chứng:
  - link PO PA#3 — docs/pa3/po-decisions.md vẫn là chỗ trống (tôi chưa lưu file);
  - câu "uploads-test đã .gitignore" — git status còn ?? server/uploads-test/.
  Tôi sửa repo ở hai chỗ đó rồi mới gửi Prompt 41b.
- Tự làm (By hand):
  - đọc hết bản nháp BACKEND.md; xem kỹ các chỗ trợ lý không chắc (5.3, 8, 5.5, 9.2, 10); xác nhận lý do ở 5.3 đúng: APP_NOW (23/10/2026)
    đã ở quá khứ so với ngày thật, nên tính hạn từ APP_NOW thì vnp_ExpireDate đã qua và VNPay từ chối ngay;
  - quyết định 4 mục cần quyết; lập danh sách góp ý cho Prompt 41;
  - điền link và ngày bài PO vào docs/pa3/po-decisions.md, docs/pa4/po-decisions.md (commit riêng);
  - thêm server/uploads-test/ vào .gitignore (commit riêng); xoá dòng UPLOAD_DIR cũ trong server/.env.test, chạy lại test;
  - đọc lại các chỗ đã sửa trước khi commit.
- Ghi chú: các chỗ trợ lý tự nêu là không chắc:
  - thẻ test NCB lấy theo tài liệu VNPay sandbox công khai (đã xác nhận bằng bài bấm tay);
  - ghép cặp 4 và 5 ở 5.5 theo file commit thêm vào, không theo tiêu đề;
  - "Node 20.6+" suy từ cờ --env-file (đúng: cờ có từ Node 20.6).
- Đã kiểm tra:
  - Prompt 40:
    - 67/72 đường dẫn có thật (5 là glob và tên file ví dụ);
    - 95/95 tên hàm đúng file;
    - 54/54 tên test khớp;
    - 25/25 mã commit có trong git log;
    - 34 endpoint khớp README mục 6;
    - không lộ bí mật; test 69/69 pass;
    - check-each --only README.md 1/1 PASS; lệnh S2 dừng mã 1; S3 không có header CORS;
  - Prompt 41:
    - 32/32 request ở 5.2 chạy trên seed mới, 0 FAIL, không có dòng note;
    - 69 đường dẫn có thật; 99 tên hàm đúng file; 53/53 tên test khớp; 25/25 mã commit; 34 endpoint;
    - không lộ bí mật; dừng đúng PID, seed lại;
  - tôi chạy lại test với .env.test sau khi xoá dòng UPLOAD_DIR cũ — 69/69; đọc hết bản nháp và đọc lại các chỗ đã sửa.

## 2026-12-07 — Kiểm: chạy bản sạch như người chấm; kiểm thứ tự test viết trước (Prompt 42, 43)

- Công cụ: Claude CLI.
- Yêu cầu:
  - Prompt 42 — tạo bản sạch ngoài repo bằng git archive (chỉ file đã commit, đúng như zip nộp), làm đúng từng bước BACKEND.md mục 2 trên
    CSDL mới gradstudio_clean, gradstudio_clean_test; báo chỗ BACKEND.md sai hoặc thiếu; không sửa repo;
  - Prompt 43 — dựng lại từng cặp commit test/code bằng git worktree ngoài repo, chạy file test: commit test phải đỏ đúng lý do, commit
    code sau phải xanh; so với bảng 5.5 của BACKEND.md; không sửa repo, không đổi HEAD.
- Giữ lại (Kept): bản sạch ..\gradstudio-clean để tôi tự bấm thử; bảng kết quả từng cặp test/code của Prompt 43.
- Đã sửa (Changed): không.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): trong bản sạch ..\gradstudio-clean, tự đi luồng rút gọn trên vite preview 4173 với Mailpit:
  - linh gửi yêu cầu đặt chụp 24/10/2026 14:00;
  - thao đề xuất 14:00 (Mai, Tuấn, Phòng B), linh đồng ý, thao tạo GS-1024 (Tuấn chỉnh ảnh);
  - linh trả cọc qua VNPay sandbox (thẻ test NCB) → "Thanh toán thành công. Lịch chụp đã được giữ.";
  - npm run reminders → gửi 1 thư; Mailpit có thư nhắc GS-1024 tới linh@gradstudio.test; trang nhắc lịch hiện Đã gửi;
  - đọc báo cáo hai prompt, đối chiếu bảng của Prompt 43 với bảng 5.5 trong BACKEND.md.
- Ghi chú:
  - bí mật (mật khẩu CSDL, JWT_SECRET, VNP_*) trợ lý chép từ server/.env sang .env của bản sạch bằng script, không in ra; bản sạch và
    worktree nằm ngoài repo, không commit;
  - Prompt 43: không cặp nào đỏ sai lý do vì thiếu biến (.env.test hiện tại đủ biến cho mọi commit cũ); R9 (8556992) chỉ đỏ ở mức
    file vì thiếu export sendDueReminders, không có test tên R9 nào đỏ; thay đổi CONV trong 542d693/1e8e83d không có test đỏ trước nó;
    cặp S2 VNPay (fab960f) không có commit đỏ riêng — chạy auth.test.js của fab960f trên code 42b78f3 thì đỏ 1/8 ("S2 the server
    stops without VNPay secrets", server vẫn lắng nghe khi thiếu VNP_HASH_SECRET), ở fab960f xanh 8/8.
- Đã kiểm tra:
  - Prompt 42 (bản sạch):
    - npm ci --ignore-scripts trong server/ và client/ — mã 0 (client: npm audit báo 2 lỗ hổng, 1 critical ở cross-spawn);
    - npm run seed hai lần liên tiếp — mã 0, dữ liệu giống nhau (23 bảng);
    - npm start → /api/health 200;
    - test trên gradstudio_clean_test — 69/69 pass;
    - node tools/check-each.mjs — 118/118, 12/12 file;
    - client build + preview 4173 → GET / 200, đăng nhập linh qua proxy 200;
    - thiếu JWT_SECRET → server dừng mã 1;
    - npm run reminders trên seed — mã 0 (gửi 0 thư);
    - chỗ BACKEND.md sai/thiếu: createdb không có user nên treo (dòng 19–20); cat ../marking.env sai đường dẫn và
      nối thêm làm lặp 4 khoá VNP_* (dòng 27); không có lệnh tạo .env.test (dòng 31–32); thiếu cách cài Mailpit (dòng 35);
      docs/pa3, docs/pa4 chữ thường trong khi git lưu docs/PA3, docs/PA4 (5 chỗ); lệnh S2 chỉ chạy trên bash (dòng 640);
      file thiếu trong bản sạch: bản sửa docs/PA3/po-decisions.md và brief.md lúc đó chưa commit;
  - Prompt 43 (test viết trước):
    - 12/12 cặp commit test đỏ và commit code sau làm xanh (R9 đỏ cả file vì thiếu export sendDueReminders); cặp CONV 18b/18c:
      thay đổi "booking requests accept any valid start time" trong 542d693/1e8e83d không có test đỏ trước nó
      (conversations.test.js xanh ở cả hai commit);
    - khớp 12 cặp với bảng 5.5 của BACKEND.md; lệch: 5.5 không nói R9 chỉ đỏ ở mức file và không nói thay đổi CONV trong
      542d693/1e8e83d không có test đỏ;
    - worktree đã gỡ, thư mục tạm đã xoá, repo chính vẫn ở HEAD, git status như trước;
  - tôi tự bấm thử luồng rút gọn trên bản sạch như mục Tự làm.

## 2026-12-07 — Kiểm yêu cầu nộp; sửa đường dẫn, link PO, tiêu đề AI-LOG (Prompt 45, 46)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 45 — đối chiếu từng yêu cầu của rubric/đề PA#4 với repo, chép bảng điều chỉnh trung thực, tìm chỗ trống trong AI-LOG và
  brief (không sửa file); Prompt 46 — sửa các mục Prompt 45 tìm ra.
- Giữ lại (Kept): bảng 45 yêu cầu (đa số đạt; đạt một phần đúng như self-assessment đã tự trừ); bảng honesty adjustment.
- Đã sửa (Changed): Prompt 45 tìm ra và Prompt 46 sửa:
  - 61 đường dẫn docs/pa3, docs/pa4 sai hoa/thường so với git (docs/PA3, docs/PA4) — sẽ gãy trên máy Linux;
  - BACKEND §9.1, §10 còn ghi "chưa có link PO PA#3" trong khi file đã có link;
  - tiêu đề AI-LOG "# PA#4" thay vì "## PA#4" như rubric;
  - câu lý do (b) tiêu chí 9 trong self-assessment đã cũ; một chỗ trống dạng […] ở AI-LOG (Prompt 8).
  Trợ lý còn chỉ ra zip phải có .git — hướng dẫn nộp ban đầu dùng git archive (không có .git); đổi sang tar từ thư mục repo.
- Loại bỏ (Rejected): không sửa brief.md (giữ đúng prompt đã gửi, kể cả chỗ trống ở Prompt 34).
- Tự làm (By hand): bỏ dấu <> quanh link và ngày trong hai file po-decisions.md, commit; giữ tổng tự chấm 92 (trong ±10 theo bảng điều chỉnh);
  đóng zip bằng tar, kiểm có .git, client/dist, không có node_modules, .env, uploads.
- Đã kiểm tra: không còn "docs/pa3", "docs/pa4" chữ thường trong các file đã sửa; link trỏ đúng file; tổng điểm 92; zip kiểm bằng tar -tf.

## 2026-12-22 — AI-LOG: khôi phục PA#2/PA#3 theo tag, sửa 15 tiêu đề PA#4, đính chính (Prompt 46, 47)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 46 — rà harness cho PA#5 (không sửa file); Prompt 47 — chỉ sửa AI-LOG.md: khôi phục nguyên văn phần PA#2 theo
  tag pa2-submitted và phần PA#3 theo tag pa3-submitted, bỏ khoảng trắng đầu dòng của 15 tiêu đề PA#4, đưa tiêu đề phần PA#4 về
  đúng cấp, thêm mục này.
- Giữ lại (Kept): phần PA#2, PA#3 chép từng byte từ `git show pa2-submitted:AI-LOG.md` và `git show pa3-submitted:AI-LOG.md`;
  phần PA#4 giữ nguyên chữ, kể cả chỗ trống và chữ bị trình định dạng đổi trong các mục PA#4 đã nộp (vd. "JWT*SECRET", "VNP*\*"
  ở mục Prompt 8) — các mục đó đúng như bản đã nộp ở tag pa4-submitted, không sửa.
- Đã sửa (Changed):
  - Sự cố: một trình định dạng Markdown đã viết lại AI-LOG.md trong commit 720a415 (commit JOB, Prompt 24): đổi các mục PA#2/PA#3
    đã nộp — "## PA#3" → "# PA#3", mất chữ "<h1>" trong mục Prompt 11, "*" → "_" hoặc "\*" (j-1024-*, node:*, *slot*, *.log,
    docs/api/*.md), "+ `aria-invalid`" → "- `aria-invalid`" — và làm 15 tiêu đề mục PA#4 (Prompt 4/4b hợp đồng, Prompt 10–22c)
    bị thụt 2 dấu cách nên không còn là tiêu đề. Phát hiện khi so `git diff -w pa3-submitted HEAD -- AI-LOG.md` (Prompt 46).
  - Đã khôi phục nguyên văn phần PA#2, PA#3 theo tag; bỏ đúng 2 dấu cách đầu dòng của 15 tiêu đề, không đổi chữ nào khác.
  - Tiêu đề phần: sau khôi phục, phần PA#3 dùng "## PA#3" (như bản nộp PA#3 và như rubric PA#4 ghi "## PA#4"), nên đổi "# PA#4" →
    "## PA#4". Các tiêu đề mục trong PA#4 giữ "## <ngày> — …", cùng cấp với các mục của phần PA#3 đã nộp.
  - Đính chính mục "2026-12-07 — Kiểm yêu cầu nộp; sửa đường dẫn, link PO, tiêu đề AI-LOG (Prompt 45, 46)": mục đó được commit
    ngày 2026-12-16 (4b7280a), không phải 2026-12-07, và ghi đã đổi tiêu đề "# PA#4" và điền chỗ trống của Prompt 8, nhưng HEAD
    lúc đó chưa đổi cả hai. Tiêu đề PA#4 đổi thành "## PA#4" ở mục này; chỗ trống không điền vào mục cũ — bổ sung ngay dưới đây.
  - Bổ sung các chỗ trống […] (số dòng theo bản 4b7280a; mục cũ để nguyên):
    - dòng 28, mục "2026-11-03 — Màn 1: hero chưa khớp PA#1", trường Changed: không ghi lại kết quả (chỗ trống là câu mẫu chưa
      thay; không có commit sửa riêng — mã Màn 1 và mục này cùng vào 62c6e93);
    - dòng 883, mục "Hợp đồng: việc nhân viên, upload và file ảnh… (Prompt 5, 5b)", chạy contract-check: không ghi lại kết quả lúc
      đó (chưa có server PA#4). Lần chạy sau có ghi: --only 09-jobs.md, --only 10-photos.md trên seed mới 0 FAIL (mục Prompt 24,
      Prompt 26); check-each 09-jobs 8/8, 10-photos 26/26 (mục Prompt 39);
    - dòng 918, mục "Hợp đồng: nhắc lịch và email (Prompt 6, 6b)", chạy contract-check: không ghi lại kết quả lúc đó. Lần chạy sau:
      --only 08-reminders.md trên seed mới 6/6, 0 FAIL (mục Prompt 28); check-each 08-reminders 6/6 (mục Prompt 39);
    - dòng 954, mục "Hợp đồng: mỗi file chạy trên seed mới (Prompt 7, 7b)", contract-check với server sau Prompt 8: không ghi lại
      kết quả lúc đó. Từng file được chạy trên seed mới khi làm endpoint của file đó (mục Prompt 10–30, đều 0 FAIL); cả 12 file:
      check-each 118/118, 0 FAIL (mục Prompt 39);
    - dòng 996, mục "Server: khung server/, schema, seed, khung test (Prompt 8, 8b)", trường Tự làm: không ghi lại kết quả;
    - dòng 1013, cùng mục Prompt 8, chạy contract-check với server: không ghi lại kết quả lúc đó (server mới có GET /api/health). Lần
      đầu có ghi: --only 01-auth.md trên seed mới 0 FAIL (mục Prompt 10).
  - Lý do commit 5b523f2 (luật CLAUDE.md không đọc trọn docs/PA4/rubric.pdf): không ghi lại lý do lúc commit. Ghi nhận theo git: từ
    Prompt 13 (brief.md) mỗi prompt đã chỉ đúng phần rubric cần đọc (vd. "docs/pa4/rubric.pdf (S4)"); 5b523f2 (2026-12-06) đưa
    cách đó thành luật trong CLAUDE.md.
- Loại bỏ (Rejected): sửa chữ trong các mục PA#4 đã nộp (chỗ trống, "JWT*SECRET", "VNP*\*") — các mục đó phải giống bản nộp PA#4;
  đính chính bằng dòng mới có ngày.
- Tự làm (By hand): đọc lại các dòng bổ sung trợ lý điền theo dẫn chứng trong AI-LOG và git; đọc git diff; commit riêng AI-LOG.md.
- Ghi chú: trình định dạng không có cấu hình trong repo (chạy từ trình soạn thảo trên máy); PA#5 sẽ thêm .prettierignore có
  AI-LOG.md trước khi bật formatter check.
- Đã kiểm tra: script so byte — phần đầu file đến hết phần PA#3 bằng đúng `git show pa3-submitted:AI-LOG.md`, trong đó phần PA#2
  bằng đúng `git show pa2-submitted:AI-LOG.md`; phần PA#4 so với HEAD chỉ khác 15 dòng tiêu đề (2 dấu cách đầu dòng), dòng
  "## PA#4" và mục này; git diff --stat chỉ AI-LOG.md (ngoài brief.md đã sửa sẵn từ trước, không đụng).

## 2026-12-22 — Luật mới cho CLAUDE.md rút từ sự cố, mỗi luật một commit (Prompt 48)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 48 trong brief.md — thêm 6 luật vào CLAUDE.md, mỗi luật 1–2 dòng, cụ thể cho GradStudio; làm từng luật, dừng sau mỗi luật
  để tôi đọc diff và commit riêng.
- Giữ lại (Kept): 6 luật, mỗi luật một commit:
  - a87c2d1 — mục "Lệnh" ở đầu file: format:check, lint, test (trùng với HARNESS.md);
  - 595e6c2 — Never: không export hằng/hàm/hook khác component từ file .jsx có component (sự cố A: luật react-refresh/only-export-components
    của ESLint bắt lặp lại ở Prompt 10, 14, 15, 34 — ee0db5c, 549c440, bfbc026, fefaebb);
  - 7e8d209 — Never (server): chỉ chạy test với --env-file=.env.test; không npm test (đọc .env), không --env-file=.env --env-file=.env.test;
    không chạy seed hay test trên CSDL app, seed CSDL app là việc của tôi (sự cố G: Prompt 17–28c test chạy nhầm trên CSDL app; 0a01db2);
  - 1f385d7 — Never: không chạy trình định dạng trên AI-LOG.md, brief.md; không sửa mục AI-LOG cũ (kể cả chỗ trống), đính chính là mục
    mới có ngày ở cuối file (sự cố H: 720a415, khôi phục ở f1c1d30);
  - 499bedf — Never: không git commit, push, tag; không gửi email qua SMTP ngoài localhost:1025 (Mailpit); không gọi VNPay ngoài sandbox
    (sandbox.vnpayment.vn), chỉ thẻ test (cổng người);
  - f92d568 — Never (server): thiếu hoặc trống JWT_SECRET, VNP_TMN_CODE, VNP_HASH_SECRET (và VNP_URL, VNP_RETURN_URL) thì server dừng
    khi khởi động, báo tên biến (sự cố I: fab960f).
- Đã sửa (Changed): trợ lý viết khác yêu cầu ở vài chỗ, tôi đồng ý và commit nguyên văn:
  - luật 1: chưa có script ở gốc repo nên ghi lệnh hiện tại theo thư mục (lint `cd client && npm run lint`; test `cd server && node
    --env-file=.env.test …`), đánh dấu format:check "chưa có" và "sẽ đổi thành npm run … từ gốc"; thêm lệnh hợp đồng `node tools/check-each.mjs`
    (ngoài yêu cầu, là gate bắt sự cố B);
  - luật 2: thêm "hook" (Prompt 10: AuthContext.jsx export cả hook) và hai file .js có thật để đặt code (format.js, auth/context.js);
  - luật 3: nêu rõ hai cách đã chạy nhầm trên CSDL app (npm test; --env-file=.env --env-file=.env.test);
  - luật 4: "không chạy trình định dạng" thay cho "không định dạng lại" để gồm cả Prettier sắp thêm; thêm "kể cả chỗ trống";
  - luật 6: sửa dòng JWT_SECRET có sẵn trong Never (server) thay vì thêm dòng trùng ý; thêm VNP_URL, VNP_RETURN_URL vì config.js bắt buộc cả
    hai (đối chiếu server/src/config.js: required() dừng khi biến thiếu hoặc chỉ có khoảng trắng).
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): chọn 6 luật từ danh sách sự cố của Prompt 46; đọc diff từng luật; tự commit 6 lần (chưa push — repo chưa có remote).
- Ghi chú:
  - lúc commit luật 1 chưa có script gốc: mục "Lệnh" ghi lệnh theo thư mục và ghi rõ sẽ đổi khi thêm script gốc.
  - commit f1c1d30 (brief + AI-LOG, Prompt 47) do trợ lý chạy theo yêu cầu của tôi, trước luật không commit ở 499bedf.
  - trợ lý đề xuất chặn bằng máy (deny Bash(git commit:*), Bash(git push:*) trong .claude/settings.json của dự án) — chưa làm.
- Đã kiểm tra: git log f1c1d30..HEAD có đúng 6 commit, mỗi commit chỉ đổi CLAUDE.md (git show --stat); git diff f1c1d30 HEAD --stat chỉ
  CLAUDE.md (+14 −1); file vẫn đọc được trong 2 phút (69 dòng).

## 2026-12-22 — Gate: thêm Prettier format check (Prompt 49)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 49 trong brief.md — chỉ tạo package.json, package-lock.json ở gốc, .prettierrc.json, .prettierignore; không chạy
  prettier --write, không sửa code; kiểm prettier không có install script; chạy npm run format:check và ghi lần đỏ đầu tiên.
- Giữ lại (Kept):
  - package.json gốc: "private": true; prettier ghim 3.10.3; scripts format:check / format:write (client/src server/src server/scripts
    tools/check-each.mjs), lint (npm --prefix client run lint), test (npm --prefix server test);
  - package-lock.json sinh bằng npm install --package-lock-only --ignore-scripts;
  - .prettierrc.json: singleQuote, printWidth 120; client/** semi false; server/**, tools/** semi true;
  - .prettierignore đúng danh sách của prompt; .gitignore không sửa (node_modules/ đã có).
- Đã sửa (Changed):
  - trợ lý thử 6 tổ hợp trailingComma (all/es5/none) × arrowParens (always/avoid) bằng --list-different (không ghi file): mặc định
    all/always ít file lệch nhất (client 26, server 36; các tổ hợp khác tới 46) → .prettierrc.json không thêm tuỳ chọn nào khác;
  - trợ lý thêm **/node_modules/ vào .prettierignore và viết server/uploads*/ (thư mục).
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): đọc diff, commit 06be3b8 (chỉ 4 file của gate). Message của 06be3b8 còn chữ "<N>" chưa thay bằng số — số thật
  là 62 (xem Đã kiểm tra).
- Ghi chú:
  - server/test/ nằm trong .prettierignore vì CLAUDE.md không cho sửa test;
  - Prettier đòi LF; máy checkout ra CRLF sẽ thấy lệch gần hết file. Trợ lý đề xuất .gitattributes (* text=auto eol=lf) — chưa làm;
  - commit AI-LOG + brief cho Prompt 49 do trợ lý chạy vì tôi yêu cầu rõ, dù CLAUDE.md (499bedf) ghi trợ lý không commit.
- Đã kiểm tra:
  - npm view prettier scripts → rỗng; package-lock.json gốc không có "hasInstallScript"; npm ci --ignore-scripts → mã 0;
  - npm run format:check → mã 1, "Code style issues found in 62 files" trên 117 file trong phạm vi: client/src 26 (18 jsx, 6 css,
    2 js, vd. components/admin/BookingForm.jsx, components/MessageList.jsx), server/src 33, server/scripts 2 (gồm seed.js),
    tools/check-each.mjs 1. Đây là lần đỏ thật đầu tiên của gate; chưa sửa để xanh;
  - git status trước commit 06be3b8: chỉ 4 file mới của gate; không file code nào đổi.

## 2026-12-22 — Gate: CI chạy format check, lint, test trên mỗi lần push (Prompt 50)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 50 trong brief.md — chỉ tạo .github/workflows/ci.yml: on push và pull_request; PostgreSQL 17 làm service; biến môi
  trường giả; npm ci --ignore-scripts ở gốc, client/, server/; cp server/.env.example server/.env; rồi đúng các lệnh từ gốc
  npm run format:check, npm run lint, npm test, mỗi lệnh một step; không continue-on-error, không || true.
- Giữ lại (Kept):
  - job gates trên ubuntu-latest; service postgres:17 (POSTGRES_DB=gradstudio_test, cổng 5432, health check pg_isready);
  - setup-node 22, cache npm theo cả ba package-lock.json; 3 step npm ci --ignore-scripts; step tạo server/.env; 3 step gate;
  - env của job, đều là giá trị giả: DATABASE_URL tới service postgres, JWT_SECRET "ci-only-fake-…" (49 ký tự), VNP_TMN_CODE,
    VNP_HASH_SECRET giả, VNP_URL sandbox, VNP_RETURN_URL http://localhost:4173/thanh-toan/ket-qua, UPLOAD_DIR=uploads-test,
    SMTP localhost:1025; APP_NOW, MAIL_FROM, PORT, JWT_EXPIRES_IN, UPLOAD_MAX_BYTES, PAYMENT_TTL_MINUTES như .env.example.
- Đã sửa (Changed): trợ lý đặt thêm, ngoài danh sách của prompt:
  - STUDIO_ADDRESS như .env.example, vì r9-reminders.test.js kiểm APP_NOW và STUDIO_ADDRESS đúng giá trị của .env.example;
  - CORS_ORIGIN rỗng, vì test S3 cần app mặc định không có header CORS; SMTP_USER, SMTP_PASS rỗng.
- Loại bỏ (Rejected): thêm `if: ${{ !cancelled() }}` cho step Lint và Test để cả ba gate cùng báo khi format đỏ (trợ lý đề xuất, ngoài
  yêu cầu) — chưa làm.
- Tự làm (By hand): commit e7cf8c5 (chỉ .github/workflows/ci.yml, message "CI: run format check, lint and tests on every push"); tạo repo
  GitHub, thêm remote origin, push master.
- Ghi chú:
  - hai test S2 tự chạy src/index.js với {...process.env}, không --env-file, nên trong CI thấy đúng biến của job;
  - lần chạy Actions đầu tiên (run 51089344356, commit e7cf8c5, 2026-12-22) đỏ đúng như dự kiến: step "Format check (npm run
    format:check)" failure vì 62 file chưa định dạng (Prompt 49); step Lint và Test bị bỏ qua (skipped) nên lần này chưa biết test
    có xanh trên CI không.
- Đã kiểm tra: parse ci.yml bằng gói yaml (cài tạm ngoài repo) — hợp lệ, on push và pull_request, 9 step đúng tên; config.js đọc 19
  biến, env của job có đủ 19, không thiếu, không thừa; không có continue-on-error hay || true; trạng thái run và từng step đọc từ
  GitHub API (actions/runs, jobs).

## 2026-12-22 — Format: áp dụng Prettier, thay đổi cơ học (Prompt 51)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 51 trong brief.md — ở gốc chạy npm run format:write, không sửa gì khác; sau đó format:check, lint, test trong server/
  với --env-file=.env.test (cùng số test pass như trước), npm run build trong client/; chứng minh không đổi logic, server/test/ không đổi.
- Giữ lại (Kept): npm run format:write → mã 0; 58 file đổi nội dung (client/src, server/src, server/scripts, tools/check-each.mjs),
  +1225 −442 dòng; server/test/, docs/, mock/, client/dist không đổi.
- Đã sửa (Changed):
  - lần chạy test mốc đầu tiên (trước khi định dạng) đỏ 67/69, cả 67 đều ECONNREFUSED: service postgresql-x64-17 đang Stopped (khởi
    động Manual). Trợ lý dừng, chưa chạy format:write, báo tôi khởi động PostgreSQL; chạy lại mốc 69/69 rồi mới định dạng;
  - trợ lý build client vào thư mục tạm (npm run build -- --outDir …) thay vì client/dist (đang được track), cả trước và sau khi định
    dạng, để so output.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): khởi động PostgreSQL 17 (Start-Service postgresql-x64-17, quyền admin); đọc diff; commit riêng các file đã định dạng.
- Ghi chú:
  - local báo 62 file, CI (run 51089344356) báo 58: 8 file trong server/ là CRLF ở bản làm việc trên máy (index lưu LF), 4 trong số đó
    chỉ lệch vì CRLF. Sau format:write các file này về LF; git status hiện 62 file đổi nhưng git diff chỉ 58 file có nội dung;
  - message commit 142fee1 ghi "Prompt 51" nhưng nội dung là mục Prompt 50 (CI); Prompt 51 là mục này.
- Đã kiểm tra:
  - npm run format:check → mã 0 ("All matched files use Prettier code style!"); npm run lint → mã 0;
  - test server trước và sau: 69/69 pass, tên và kết quả từng test giống hệt (so dòng ok/not ok);
  - npm run build → mã 0; CSS build giống hệt từng byte; JS khác đúng một chỗ: CustomerChat.jsx `Tin mới gửi từ{' '}<Link>` → `Tin mới
    gửi từ <Link>` (children ["…gửi từ", " ", Link] → ["…gửi từ ", Link]), chữ hiển thị như cũ;
  - git diff --stat -- server/test trống.

## 2026-12-22 — Test: S2 phân biệt server tự thoát với thoát do test kill, lỗi chỉ hiện trên Linux/CI (Prompt 52)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 52 trong brief.md — CI lần 2 (a743800) đỏ ở hai test "S2 the server stops without JWT_SECRET" và "S2 the server stops
  without VNPay secrets" ("server đã thoát (mã 0)", "0 !== null", ~2147 ms). Xác nhận giả thuyết SIGTERM; nếu đúng chỉ sửa
  server/test/auth.test.js, đúng hai test đó, tối thiểu; chứng minh test vẫn đỏ được; không sửa server/src/, không .skip, không nới thời gian.
- Giữ lại (Kept):
  - nguyên nhân: spawnSync(…, { timeout }) (auth.test.js dòng 229, 259) hết giờ thì gửi killSignal mặc định SIGTERM; server/src/index.js
    dòng 26–27 bắt SIGINT/SIGTERM, shutdown() (dòng 17–24) đóng server rồi process.exit(0). Windows tắt ngang → status null; Linux → 0.
    Test cũ đòi status === null (dòng 248, 272) nên chỉ đỏ trên CI;
  - sửa: hàm assertAliveUntilKilled(res) dùng chung cho hai ca hợp lệ — killedByTest = res.error?.code === 'ETIMEDOUT' (cờ Node đặt khi
    chính nó kill vì hết giờ) phải đúng; mã thoát sau kill là null hoặc 0. Ca thiếu biến và ca "short" giữ nguyên assertion.
- Đã sửa (Changed): prompt gợi ý đặt cờ killedByTest ngay trước khi test kill; spawnSync tự kill nên không có chỗ đặt cờ — trợ lý dùng
  error ETIMEDOUT làm cờ (server tự thoát trước hạn thì Node không đặt ETIMEDOUT).
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): đọc log CI lần 2, viết giả thuyết; đọc diff; yêu cầu trợ lý commit (test riêng, lý do trong message; rồi AI-LOG +
  brief) và push — trợ lý chạy commit và push theo yêu cầu rõ của tôi, dù CLAUDE.md (499bedf) ghi trợ lý không commit, push.
- Ghi chú:
  - CI lần 2 (run 51096161609, a743800): Format check success (gate format từ đỏ ở run 51089344356 sang xanh sau a743800), Lint success,
    Test failure — lần đầu test chạy trên CI và đỏ thật;
  - đây là sửa một test: CLAUDE.md cấm sửa test, lần này tôi yêu cầu rõ. Điều kiện mã thoát nới từ "null" thành "null hoặc 0", bù lại
    vẫn đòi server còn sống tới lúc bị kill; lý do ghi trong message commit (rubric: nới gate phải có lý do);
  - trợ lý không chạy thử được trên Linux ở máy này (Docker daemon không chạy, WSL không có Node) — phía Linux dựa vào log CI; lần push
    sau xác nhận.
- Đã kiểm tra:
  - script nhỏ ngoài repo trên Windows: spawnSync timeout 2000 ms với tiến trình còn sống → status null, signal SIGTERM, error ETIMEDOUT;
    tiến trình tự process.exit(0) → status 0, error undefined;
  - trong server/: --env-file=.env.test test/auth.test.js → 8/8 pass; toàn bộ test → 69/69 pass, 0 fail;
  - chứng minh còn đỏ: bản sao server/ trong scratchpad (node_modules qua junction), thêm process.exit(0) sau dòng log "lắng nghe" →
    auth.test.js mã 1, 6 pass 2 fail, cả hai S2 báo "server đã tự thoát trước khi test kill (mã 0)"; đã gỡ junction và xoá bản sao;
  - git diff trong server/, client/, tools/ chỉ server/test/auth.test.js (+10 −4).

## 2026-12-25 — Gate: ESLint cho server, cấm template literal có biểu thức trong query() (Prompt 53)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 53 trong brief.md — hai phần, dừng giữa hai phần. Phần 1: thêm ESLint cho server/src, server/scripts, nối vào npm run
  lint ở gốc, để gate đỏ thật, chứng minh luật SQL bắt được sự cố F (1158f25). Phần 2 (sau khi tôi gõ "tiếp"): sửa cho xanh, không thêm
  eslint-disable, không tắt luật. Không sửa server/test/, client/, docs/.
- Giữ lại (Kept):
  - server/eslint.config.js: js.configs.recommended, globals.node, no-unused-vars (argsIgnorePattern ^_), hai selector
    no-restricted-syntax cho query(`…${}`) và x.query(`…${}`);
  - server/package.json: script "lint": "eslint src scripts"; ghim eslint 10.15.0, @eslint/js 10.0.1, globals 17.14.0 (đúng bản client
    đang cài); lint ở gốc chạy client rồi server; ci.yml không đổi (đã có npm ci --ignore-scripts ở server/ và step Lint);
  - middleware/error.js: bỏ dòng eslint-disable-next-line (phần 1), next → _next (phần 2; vẫn đủ 4 tham số để Express nhận ra error
    handler).
- Đã sửa (Changed): phần 1 lộ thêm một lỗi ngoài dự kiến của prompt: services/proposals.js dòng 133, customerId tách ra để không trả về
  client nhưng không dùng. Đổi tên thành _customerId không hết lỗi (argsIgnorePattern chỉ áp dụng cho tham số hàm), nên trợ lý giữ
  nguyên cấu hình, sửa code: chép object rồi delete answered.customerId; dữ liệu trả về như cũ.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): commit phần 1 e84c347; gõ "tiếp" cho phần 2.
- Ghi chú:
  - message commit e84c347 chỉ nêu lỗi next; lần đỏ thật có 2 lỗi (thêm customerId ở proposals.js);
  - server/test/ không lint: sửa lỗi lint ở đó là sửa test, trái CLAUDE.md;
  - giới hạn của luật SQL: chỉ bắt template viết trực tiếp trong query(…); không bắt query('…' + x) hay chuỗi ghép sẵn vào biến. Grep
    nhanh server/src, server/scripts không thấy chỗ nào như vậy;
  - npm ci cảnh báo EBADENGINE: hashery, hookified (phụ thuộc gián tiếp) cần Node ≥ 22.18, máy này 22.14.0; ESLint vẫn chạy;
  - lúc ghi mục này phần 2 chưa commit; chưa kiểm kết quả CI của gate này.
- Đã kiểm tra:
  - package-lock.json của server có 0 "hasInstallScript"; eslint, @eslint/js không có install script; globals có "prepare" (không chạy khi
    cài từ registry); npm ci --ignore-scripts → mã 0;
  - phần 1: npm run lint ở gốc → mã 1, 2 lỗi no-unused-vars (error.js 41:45 next; proposals.js 133:13 customerId); client sạch;
  - luật SQL trên aafde8a (worktree tạm ngoài repo, đã gỡ): mã 1, 4 lỗi no-restricted-syntax — db/settings.js dòng 16, 23; db/users.js
    dòng 39, 57; không báo các template không có biểu thức;
  - phần 2: npm run lint → mã 0; npm run format:check → mã 0; toàn bộ test với --env-file=.env.test → 69/69 pass, 0 fail.

## 2026-12-25 — npm test chọn .env.test hoặc .env; mục Lệnh khớp script gốc (Prompt 53b)

- Công cụ: Claude CLI; đề xuất ban đầu từ Claude (cuộc trò chuyện hướng dẫn).
- Yêu cầu: Prompt 53b — sửa mâu thuẫn trong CLAUDE.md (luật cấm npm test vì đọc .env, nhưng gate và CI chạy npm test); mục Lệnh theo script gốc;
  BACKEND.md khớp.
- Giữ lại (Kept):
  - a498bad: server/scripts/test.js — có server/.env.test thì dùng, không thì .env, in tên file đang dùng, thiếu cả hai thì mã 1; CI chép
    .env.example thành server/.env (đường của máy chấm);
  - 4953e02: CLAUDE.md mục Lệnh và luật test (viết theo c2854d2, trước khi có scripts/test.js).
- Đã sửa (Changed): sự cố — đề xuất đầu (c2854d2: script test chỉ đọc .env.test, CI chép thành .env.test) làm npm test hỏng trên bản sạch của máy
  chấm, vốn chỉ chép .env.example thành server/.env ("node: .env.test: not found", mã 9); CI không bắt được vì tự tạo .env.test. Trợ lý không
  báo ở Phần 1 dù BACKEND.md:49 đã ghi máy chấm đọc .env; chỉ phát hiện khi đọc BACKEND.md:49 và rubric PA#4 trước khi làm Phần 3, dựng lại bằng
  thư mục tạm với file env giả. Sửa ở a498bad bằng wrapper; CI quay về thử đường của máy chấm.
- Loại bỏ (Rejected):
  - đề xuất của trợ lý "dùng .env chỉ khi CSDL rỗng" — máy chấm có thể đã chạy seed trước npm test;
  - hai cờ --env-file-if-exists — trên Node 22.14 file đứng sau thắng, đảo nhầm thứ tự là test chạy vào CSDL app.
- Tự làm (By hand): chọn bỏ điều kiện CSDL rỗng; commit ba lần, push; kiểm zip không có server/.env.test.
- Ghi chú:
  - c2854d2 chưa nằm trong bản nộp nào (PA#4 nộp ở pa4-submitted, script cũ đọc .env);
  - rủi ro còn lại: nếu mất server/.env.test, npm test dùng .env và xoá CSDL app (dữ liệu seed thì chạy lại seed là có, dữ liệu tự
    tạo thêm thì mất);
  - lúc ghi mục này chưa làm: BACKEND.md (Phần 3), và cập nhật CLAUDE.md theo a498bad (dòng .env → .env.test, rủi ro ở trên).
- Đã kiểm tra:
  - máy này (có .env.test): npm test ở gốc in "npm test: dùng .env.test", 69 pass, 0 fail;
  - bản sao ngoài repo chỉ có .env trỏ gradstudio_test: in "dùng .env", 69 pass, 0 fail;
  - không có cả hai file: mã 1;
  - một test cố ý đỏ trong thư mục tạm: npm test mã 1 (gate không nuốt lỗi);
  - CSDL app không đổi (4 booking, OID bảng bookings giữ nguyên 876087);
  - lint, format:check mã 0;
  - CI (đọc từ GitHub API): c2854d2 run 51803165907 xanh dù npm test hỏng trên máy chấm; a498bad run 51805452294 xanh cả Format check, Lint,
    Test, chạy bằng server/.env.

## 2026-12-25 — Đính chính và bổ sung mục Prompt 53 (ESLint cho server)

- Phần 2 đã commit: 95bf39b. Message chỉ nêu đổi next → _next; commit còn sửa services/proposals.js (customerId).
- Kết quả CI, lúc ghi mục Prompt 53 chưa kiểm (đọc từ GitHub API):
  - e84c347, run 51801356916: đỏ đúng ở step Lint (Format check xanh, Test bị bỏ qua) — lần đỏ thật của gate trên CI;
  - 95bf39b, run 51801911917: xanh cả Format check, Lint, Test.
- Message commit 8f846bf ghi "Prompt 54" nhưng nội dung là mục Prompt 53; không có Prompt 54.

## 2026-12-25 — Docs: HARNESS.md đủ 7 mục theo rubric PA#5 (Prompt 54)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 54 trong brief.md — đọc rubric PA#5, CLAUDE.md, AI-LOG, cấu hình các gate, lịch sử git; chỉ tạo HARNESS.md; mọi commit và
  lần chạy CI phải có thật; chỗ yếu ghi thật; không commit.
- Giữ lại (Kept): HARNESS.md 7 mục: bảng gate kèm một lần đỏ của mỗi gate; cách chạy từ bản sạch; timeline đủ 12 commit của CLAUDE.md lúc
  đó; 6 sự cố (C, A, I, F, S2, c2854d2); cổng người; việc sẽ làm khác.
- Đã sửa (Changed): trợ lý làm khác prompt ở các chỗ sau, có báo lại:
  - số Prompt theo tiêu đề mục AI-LOG, vì số trong prompt lệch (S2 là Prompt 52, luật là Prompt 48, ESLint là Prompt 53);
  - thêm sự cố I (biến VNPay tuỳ chọn, 42b78f3 → fab960f); G và H để bảng riêng, vì lệnh sai ở G do tôi đưa ra, còn H do trình định dạng
    trên máy;
  - prompt bảo dẫn kết quả quét bí mật ở Prompt 47, nhưng AI-LOG không ghi kết quả nào; trợ lý quét lại và dẫn lần quét mới;
  - không ghi "repo private": GitHub API trả visibility public.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): chưa làm lúc ghi mục này: điền các chỗ <URL …> và hai chỗ <lý do> trong HARNESS.md.
- Ghi chú:
  - sự cố mới tìm ra khi chạy thử mục 3: clone thường 138c358 trên Windows (core.autocrlf=true) thì format:check đỏ 108 file. Rủi ro này
    đã nêu ở Prompt 49 nhưng để lại chưa làm. Sửa ở Prompt 55;
  - đính chính mục Prompt 46, 47: mất chữ "<h1>" và đổi "## PA#3" → "# PA#3" đã có từ 64186ad, không phải do 720a415. Phần của 720a415 là
    "*slot*" → "_slot_", "JWT_SECRET" → "JWT*SECRET" và ngắt lại dòng;
  - đính chính mục Prompt 51: a743800 là +1217 −442 dòng, không phải +1225 −442;
  - mục đính chính Prompt 53 ghi "không có Prompt 54" là đúng lúc đó; từ mục này, Prompt 54 là HARNESS.md.
- Đã kiểm tra:
  - 39 mã commit trong HARNESS.md đều có trong master; timeline khớp git log --follow -- CLAUDE.md; commit sửa có đúng file được nêu;
  - contract-check chạy lại trên bản cũ: f0a643d có 13 ví dụ ngoài bảng endpoint, 3579dea có 0;
  - bản clone sạch của 138c358, .env chép từ .env.example và chỉ đổi DATABASE_URL: lint mã 0, npm test 69/69; format:check mã 1 (108 file);
    clone với -c core.autocrlf=false thì format:check mã 0;
  - so JWT_SECRET, VNP_TMN_CODE, VNP_HASH_SECRET và mật khẩu CSDL thật trên máy với git log --all -p: không giá trị nào xuất hiện.

## 2026-12-25 — Gate: .gitattributes eol=lf; luật và tài liệu khớp npm test; cập nhật HARNESS.md (Prompt 55)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 55 trong brief.md — 4 phần: .gitattributes; hai luật CLAUDE.md, mỗi luật một commit; BACKEND.md; cập nhật HARNESS.md
  (không commit).
- Giữ lại (Kept):
  - 575d2a1: .gitattributes "* text=auto eol=lf" và các đuôi nhị phân;
  - 036dc99: luật npm test dùng .env.test nếu có, không thì .env; không chạy khi chỉ có .env của CSDL app;
  - 83d3b52: luật không đổi gate mà chưa chạy lại trên bản clone thường (sự cố c2854d2 và CRLF);
  - cf5d896: BACKEND.md, bước chạy test và câu cuối đính chính .env.test ở 5.5. Đây cũng là phần còn nợ của Prompt 53b;
  - HARNESS.md: clone thường ở mục 3, hai dòng timeline mới (14 commit), sự cố 7 (CRLF), dòng đổi visibility repo.
- Đã sửa (Changed): git add --renormalize . đưa cả brief.md đang sửa vào staging; trợ lý bỏ staging, nội dung giữ nguyên.
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): yêu cầu trợ lý tự commit sau Phần 1. Bốn commit trên do trợ lý chạy theo yêu cầu rõ của tôi, dù CLAUDE.md
  (499bedf) ghi trợ lý không commit; từ Phần 2 không dừng sau từng luật như prompt ghi.
- Ghi chú:
  - lúc ghi mục này các commit từ 138c358 đến cf5d896 chưa push, nên CI chưa chạy với .gitattributes; HARNESS.md chưa commit;
  - còn thiếu: checks/ci-runs.png, checks/gates-final.txt, tag final.
- Đã kiểm tra:
  - clone thường trên Windows: trước .gitattributes format:check mã 1, 108 file đỏ, 287 file CRLF trên đĩa; sau: mã 0, 0 file CRLF;
    renormalize không đổi file nào vì xuống dòng;
  - clone thường của cf5d896 theo HARNESS.md mục 3: npm ci ở ba nơi mã 0; format:check mã 0; lint mã 0; npm test in "dùng .env", 69/69 pass;
  - 43 mã commit trong HARNESS.md có trong master; lệnh mục 3 trùng CLAUDE.md và ci.yml.
