# Brief — PA#3

> Ghi chú đọc: một số prompt nhắc tới prompt khác theo cách đánh số của bản hướng dẫn tôi dùng lúc soạn,
> lệch 2 so với số trong file này: "Prompt 11" (quy tắc form) = Prompt 13 ở đây; "Prompt 12" (đề xuất giờ) = Prompt 14;
> "Prompt 13" (kết quả thanh toán) = Prompt 15. Nội dung các prompt giữ nguyên như đã gửi.

## Quy tắc

Áp dụng cho mọi prompt bên dưới (đã ghi trong CLAUDE.md, trợ lý đọc trước mỗi yêu cầu):

- Hợp đồng `docs/api/` là nguồn sự thật. Chỉ gọi endpoint có trong bảng của `docs/api/README.md`;
  thiếu endpoint thì dừng và báo, không tự đặt.
- Không sửa `docs/api/` hay `mock/` khi prompt không yêu cầu rõ.
- Front end chỉ gọi đường dẫn tương đối `/api/...`.
- Không viết dữ liệu cứng trong component; mọi màn tải dữ liệu có trạng thái đang tải, lỗi + Thử lại, rỗng.
- React + Vite + React Router, CSS thuần; không thêm thư viện khi chưa hỏi.
- Quy tắc responsive và semantic của PA#2: 360/768/1280 không cuộn ngang, nút >= 44px, landmark,
  một `<h1>` mỗi màn, `<button>` cho hành động, `<a href>` cho chuyển màn, `<label>` cho mọi ô nhập.
- Không demo control, không ảnh người thật.
- Hoàn thành khi: đi được bước G tương ứng; route mở trực tiếp và reload vẫn đúng;
  mock ở 4 chế độ normal/slow/error/empty; 3 chiều rộng; contract-check 0 FAIL.

## Prompt 1 — Hợp đồng: README và auth

Đọc CLAUDE.md, docs/pa3/rubric.pdf (mục "The contract — docs/api/"), docs/pa3/brief.pdf,
docs/pa3/po-decisions.md và tools/contract-check-README.md.

Chỉ tạo/sửa: docs/api/README.md, docs/api/01-auth.md và mục "## 3. Demo accounts" trong FRONTEND.md.
KHÔNG tạo mock/ hay client/.

docs/api/README.md gồm:
1. Base path /api.
2. Xác thực: Authorization: Bearer <token>, token từ POST /api/auth/login.
3. Một dạng lỗi chung: {"error": {"code", "message", "fields"}} với code VALIDATION 400,
   UNAUTHENTICATED 401, FORBIDDEN 403, NOT_FOUND 404, CONFLICT 409, SERVER 500.
4. Mục "Status values": hội thoại (Chưa trả lời, Đang tư vấn, Đã chốt lịch, Hoàn thành — tự chuyển),
   booking (Chờ cọc 30%, Đã đặt lịch, Hoàn thành, Đã hủy), việc (Chưa bắt đầu, Đang làm, Hoàn thành),
   khoản thanh toán (Chưa thanh toán, Đã thanh toán).
5. Bảng endpoint, cột: Method | Path | Vai trò | Bước | File — đúng 31 dòng như danh sách tôi dán dưới đây.
   [dán bảng 31 endpoint ở bước 1.1]

docs/api/01-auth.md: POST /api/auth/login và GET /api/auth/me. Mỗi endpoint ghi: ai được gọi,
body (kiểu, bắt buộc, giới hạn), câu trả lời thành công, mọi câu trả lời lỗi.
Ví dụ theo đúng định dạng contract-check (khối ```http request rồi khối ```http answer), theo thứ tự:
linh đăng nhập 200 → sai mật khẩu 401 → thiếu email 400 (fields.email) → me với {{token:linh}} 200 →
me không token 401. Token dạng "token-<userId>", trong ví dụ viết "token": "…".
Cuối file có "## Changes" (trống).

FRONTEND.md mục "## 3. Demo accounts": bảng cột Name in examples | Role | E-mail | Password
với linh, bao (customer), thao (admin), mai, tuan (staff), superadmin — email <tên>@gradstudio.test,
mật khẩu <tên>-demo.

Không đặt thêm endpoint nào ngoài bảng. Trả về toàn bộ file, kèm một dòng tóm tắt cho mỗi quyết định
bạn phải tự chọn (tôi sẽ duyệt).

## Prompt 2 — Hợp đồng: catalogue và hội thoại

Đọc CLAUDE.md, docs/api/README.md, docs/api/01-auth.md, docs/pa3/po-decisions.md và
tools/contract-check-README.md.

Chỉ tạo 2 file: docs/api/02-catalogue.md và docs/api/03-conversations.md.
Không sửa file nào khác. Không tạo mock/ hay client/.

ENDPOINT (đúng các dòng có File = 02-catalogue.md hoặc 03-conversations.md trong bảng README):
- GET  /api/catalogue                    — công khai, không cần token
- GET  /api/conversations                — khách: chỉ của mình; admin: tất cả
- GET  /api/conversations/:id            — khách chủ hội thoại, admin
- POST /api/conversations/:id/messages   — khách chủ hội thoại, admin
- POST /api/booking-requests             — khách
Mỗi endpoint ghi: ai được gọi; tham số path/query; body (kiểu, bắt buộc, giới hạn); câu trả lời thành công;
mọi lỗi áp dụng (400 theo từng trường, 401, 403, 404, 409) theo dạng lỗi chung trong README.

QUY TẮC NGHIỆP VỤ:
- Trạng thái hội thoại TỰ CHUYỂN (quyết định PO số 4): Chưa trả lời → Đang tư vấn khi admin trả lời lần đầu;
  → Đã chốt lịch khi khách đồng ý giờ đề xuất; → Hoàn thành khi booking gắn với nó thành Hoàn thành.
  KHÔNG có endpoint đặt trạng thái hội thoại. Response gửi tin phải trả trạng thái hội thoại hiện tại.
- Tin nhắn: text 1–1000 ký tự.
- Yêu cầu đặt chụp: shootType (bắt buộc), packageId (bắt buộc), date YYYY-MM-DD (bắt buộc),
  shootStart HH:MM (bắt buộc, là giờ bắt đầu CHỤP; makeup 60 phút trước nếu có), extras (mảng, tùy chọn:
  "makeup", "costume"), note (tùy chọn, ≤ 500 ký tự). Yêu cầu được gắn vào hội thoại của khách
  và hiện trong đó như một tin nhắn loại "request".
- Extras KHÔNG có giá (quyết định PO số 6).

DỮ LIỆU BAN ĐẦU CỦA MOCK:
- Catalogue (ảnh mẫu là hình minh hoạ, KHÔNG ảnh người thật; có alt):
  Kỷ yếu lớp — từ 350.000đ/người; Tốt nghiệp — từ 1.800.000đ, có "Gói Tốt nghiệp Premium"
  (id pkg-tn-premium, 2 giờ, 30 ảnh chỉnh, 1800000); Chân dung/CV — từ 690.000đ.
  Extras: Makeup (60 phút trước giờ chụp), Thuê áo cử nhân — không có giá. 3–4 đánh giá của khách.
- Hội thoại:
  c-linh: Nguyễn Thùy Linh, Đang tư vấn — tin 1 của Linh "Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?",
          tin 2 của studio "Để mình kiểm tra lịch cho bạn nhé".
  c-khoa: Trần Minh Khoa, Chưa trả lời — "Chụp chân dung CV mất bao lâu ạ?"
  c-han:  Lê Ngọc Hân, Chưa trả lời — "Gói gia đình 4 người giá sao ạ?"
  c-trang: Đỗ Thu Trang, Đã chốt lịch (gắn booking GS-1022).
  c-bao:  Hồ Gia Bảo · Lớp 12A3, Đã chốt lịch (gắn booking GS-1023).
  c-hoanganh: Phạm Hoàng Anh, Hoàn thành (gắn booking GS-1021).

VÍ DỤ — đúng thứ tự này, trạng thái nối tiếp từ 01-auth.md:
02-catalogue.md:
  1. GET /api/catalogue không token → 200.
03-conversations.md:
  1. linh: GET /api/conversations → 200, chỉ có c-linh.
  2. thao: GET /api/conversations → 200, đủ 6 hội thoại, mỗi cái có status.
  3. thao: GET /api/conversations/c-linh → 200, có 2 tin nhắn.
  4. thao: POST /api/conversations/c-khoa/messages "Khoảng 45 phút bạn nhé." → 201, c-khoa thành Đang tư vấn.
  5. thao: POST /api/conversations/c-linh/messages "Mai bận buổi sáng, mình đang xem giờ khác cho bạn." → 201, c-linh vẫn Đang tư vấn.
  6. linh: POST /api/conversations/c-linh/messages "Dạ em chờ ạ." → 201.
  7. linh: POST /api/conversations/c-linh/messages với text "" → 400, fields.text.
  8. linh: POST /api/booking-requests (Tốt nghiệp cá nhân, pkg-tn-premium, 2026-10-24, 09:00, ["makeup"]) → 201,
     gắn vào c-linh.
  9. linh: POST /api/booking-requests thiếu date → 400, fields.date.
  10. linh: GET /api/conversations/c-han → 403.
  11. thao: GET /api/conversations/c-khong-co → 404.
  12. GET /api/conversations không token → 401.

ĐỊNH DẠNG: đúng như contract-check README — khối ```http request rồi khối ```http answer;
{{token:<tên>}} theo bảng Demo accounts trong FRONTEND.md; "…" CHỈ trong khối answer, KHÔNG trong body request;
id và giờ gửi cố định để mock trả được (thời gian dạng "2026-10-22T17:20:00+07:00").
Cuối mỗi file có "## Changes" (trống).

Không đặt thêm endpoint ngoài bảng. Trả về toàn bộ 2 file, kèm danh sách điểm bạn tự quyết
(tên trường, giới hạn) để tôi duyệt.

## Prompt 3 — Hợp đồng: kiểm tra trùng lịch và đề xuất giờ

Đọc CLAUDE.md, docs/api/README.md, các file docs/api/01–03, docs/pa3/po-decisions.md và
tools/contract-check-README.md.

Chỉ tạo 2 file: docs/api/04-schedule.md và docs/api/05-proposals.md. Không sửa file nào khác.

ENDPOINT:
- GET  /api/schedule?date=YYYY-MM-DD          — admin: lịch nhân viên và phòng trong ngày
- POST /api/schedule/check                    — admin: kiểm tra trùng cho một giờ
- POST /api/conversations/:id/proposals       — admin: đề xuất giờ trong chat
- POST /api/proposals/:id/answer              — khách chủ hội thoại: đồng ý hoặc từ chối
Mỗi endpoint ghi đủ: ai được gọi, tham số, body (kiểu, bắt buộc, giới hạn), thành công, mọi lỗi áp dụng.

QUY TẮC NGHIỆP VỤ:
- Kiểm tra trùng CHỈ theo người và phòng, không kiểm tra trang phục (quyết định PO số 10).
- shootStart là giờ bắt đầu CHỤP; gói pkg-tn-premium chụp 2 giờ; có extra "makeup" thì makeup 60 phút ngay trước.
- Kết quả check luôn trả 200: { clash: true|false, reasons: [chuỗi tiếng Việt nói rõ ai/phòng nào bận
  khung nào], suggestions: [giờ trống thay thế, mỗi cái có makeup {start,end,staff}, shoot {start,end,staff,room}] }.
  Lý do bằng CHỮ, không chỉ cờ màu.
- Proposal có trạng thái: Chờ khách trả lời, Đã đồng ý, Đã từ chối. Đề xuất được thêm vào chat như tin loại "proposal".
- Khách đồng ý → hội thoại thành Đã chốt lịch (quyết định PO số 4). Từ chối → hội thoại giữ nguyên.
- Trả lời một proposal không còn "Chờ khách trả lời" → 409.
- Giờ phải nằm trong giờ mở cửa 08:00–20:00 → ngoài khung là 400.

DỮ LIỆU BAN ĐẦU CỦA MOCK (ngày 24/10/2026):
- Nhân viên: u-mai (Mai, makeup), u-tuan (Tuấn, thợ chụp), u-ha (Hà, thợ chụp).
- Phòng: room-a (Phòng A), room-b (Phòng B).
- Bận: Mai 08:00–12:00 "Makeup Kỷ yếu 12A3 · GS-1023"; Tuấn 10:00–12:00 "Chụp Kỷ yếu 12A3 · GS-1023";
  Phòng A 10:00–12:00 "GS-1023"; Hà 09:00–11:00 "Gia đình · Nguyễn"; Phòng A 15:00–17:00 "Cặp đôi".
- Vì vậy chụp 09:00 (makeup 08:00–09:00) trùng vì Mai bận 08:00–12:00; chụp 14:00 (makeup 13:00–14:00 Mai,
  chụp 14:00–16:00 Tuấn, Phòng B) không trùng.

VÍ DỤ — đúng thứ tự, nối tiếp 01–03:
04-schedule.md:
  1. thao: GET /api/schedule?date=2026-10-24 → 200, mỗi nhân viên/phòng có danh sách khung bận kèm nhãn đầy đủ.
  2. thao: POST /api/schedule/check {date 2026-10-24, shootStart 09:00, packageId pkg-tn-premium, extras ["makeup"],
     staffIds ["u-mai","u-tuan"], roomId "room-b"} → 200, clash true, reasons "Mai bận 08:00–12:00 (GS-1023)…",
     suggestions có 14:00.
  3. thao: cùng body nhưng shootStart 14:00 → 200, clash false, reasons [], suggestions [].
  4. thao: shootStart 22:00 → 400, fields.shootStart.
  5. linh: POST /api/schedule/check → 403.
05-proposals.md:
  1. thao: POST /api/conversations/c-linh/proposals {date 2026-10-24, shootStart 14:00, packageId pkg-tn-premium,
     extras ["makeup"], staffIds ["u-mai","u-tuan"], roomId "room-b"} → 201, proposal id "p-1",
     Chờ khách trả lời; tin trong chat "14:00 còn lịch nha Linh. Makeup 13:00–14:00, chụp 14:00–16:00. Bạn chốt giờ này không?"
  2. thao: POST /api/bookings {conversationId c-linh, proposalId p-1, packageId pkg-tn-premium,
     shootType "Tốt nghiệp cá nhân", extras ["makeup"]} → 409 "Khách chưa đồng ý giờ đề xuất".
     (Endpoint này thuộc 06-bookings.md, ví dụ lỗi đặt ở đây vì phải chạy TRƯỚC khi khách đồng ý.)
  3. thao: POST /api/proposals/p-1/answer → 403 (chỉ khách trả lời).
  4. linh: POST /api/proposals/p-1/answer {answer "maybe"} → 400, fields.answer.
  5. linh: POST /api/proposals/p-1/answer {answer "accept"} → 200, proposal Đã đồng ý, hội thoại c-linh Đã chốt lịch,
     chat thêm "Dạ em chốt lịch 14:00 ạ."
  6. linh: POST /api/proposals/p-1/answer {answer "accept"} → 409.
Ghi trong phần mô tả: answer "decline" → proposal Đã từ chối, hội thoại không đổi, admin đề xuất giờ khác.

ĐỊNH DẠNG: như contract-check README; {{token:<tên>}}; "…" chỉ trong khối answer; giá trị cố định.
Cuối mỗi file có "## Changes" (trống).

Không đặt thêm endpoint ngoài bảng. Trả về toàn bộ 2 file, kèm danh sách điểm bạn tự quyết.

## Prompt 4 - Hợp đồng: booking (tạo, xem, đổi giờ, hủy)

Đọc CLAUDE.md, docs/api/README.md, các file docs/api/01–05, docs/pa3/po-decisions.md và
tools/contract-check-README.md.

Chỉ tạo 1 file: docs/api/06-bookings.md. Không sửa file nào khác.

ENDPOINT:
- POST  /api/bookings                — admin: tạo booking từ hội thoại đã chốt
- GET   /api/bookings                — khách: chỉ của mình; admin: tất cả, kèm trạng thái thanh toán
- GET   /api/bookings/:code          — khách chủ booking, admin, nhân viên được giao
- PATCH /api/bookings/:code          — admin: đổi ngày/giờ
- POST  /api/bookings/:code/cancel   — admin: hủy
Mỗi endpoint ghi đủ: ai được gọi, tham số, body (kiểu, bắt buộc, giới hạn), thành công, mọi lỗi áp dụng.

QUY TẮC NGHIỆP VỤ (quyết định PO):
- Số 6: body POST /api/bookings KHÔNG có price. Giá = giá gói do máy chủ tính; deposit = 30%, remainder = 70%.
  Gửi kèm price → 400, fields.price "Giá do hệ thống tính theo gói". Extras chỉ ghi lại, không có giá.
- Tạo booking cần proposal Đã đồng ý của chính hội thoại đó; hội thoại đã có booking → 409.
  Booking mới: Chờ cọc 30%, gắn conversationId, CHƯA giữ chỗ (chỉ giữ khi cọc thành công).
- Số 5: PATCH đổi giờ không cần khách đồng ý lại; kiểm tra trùng ở giờ mới, trùng → 409 kèm reasons và
  suggestions như /api/schedule/check; trạng thái booking giữ nguyên; nhắc lịch và việc liên quan được tính lại.
  Booking Hoàn thành hoặc Đã hủy → 409.
- Số 3: chỉ admin hủy (khách gọi → 403); chỉ khi Chờ cọc 30% hoặc Đã đặt lịch; Hoàn thành hoặc Đã hủy → 409.
  Hủy xong: trạng thái Đã hủy, nhả người và phòng, xóa nhắc lịch; response vẫn có khoản đã thu (paid);
  không có trạng thái hoàn tiền.
- Booking trả về: code, status, customer {id,name}, conversationId, package {id,name,durationHours,editedPhotos},
  shootType, extras, date, makeup {start,end,staff} hoặc null, shoot {start,end,staff,room},
  price, deposit, remainder, paid, payments { deposit {amount,status}, remainder {amount,status} }
  (status: Chưa thanh toán / Đã thanh toán), finalLink (null nếu chưa có).

DỮ LIỆU BAN ĐẦU CỦA MOCK:
- GS-1021: Phạm Hoàng Anh, Chân dung/CV, Hoàn thành, đã trả đủ, hội thoại c-hoanganh.
- GS-1022: Đỗ Thu Trang, pkg-tn-premium, 2026-10-25 shootStart 10:00, Chờ cọc 30%, paid 0, hội thoại c-trang.
- GS-1023: Hồ Gia Bảo · Lớp 12A3, Kỷ yếu lớp (35 học sinh, 30 ảnh chỉnh), 2026-10-24, makeup 08:00–12:00 Mai,
  chụp 10:00–12:00 Tuấn Phòng A, Đã đặt lịch, cọc đã trả, phần còn lại chưa trả, hội thoại c-bao.
- GS-1024: CHƯA có — được tạo ở ví dụ 1 dưới đây.

VÍ DỤ — đúng thứ tự, nối tiếp 01–05 (c-linh đã Đã chốt lịch, p-1 Đã đồng ý):
  1. thao: POST /api/bookings {conversationId c-linh, proposalId p-1, packageId pkg-tn-premium,
     shootType "Tốt nghiệp cá nhân", extras ["makeup"]} → 201, code GS-1024, Chờ cọc 30%,
     price 1800000, deposit 540000, remainder 1260000, makeup 13:00–14:00 Mai, chụp 14:00–16:00 Tuấn Phòng B.
  2. thao: POST lại cho c-linh → 409.
  3. thao: POST có kèm "price": 1500000 → 400, fields.price. (Dùng c-khoa để không trùng lỗi 409.)
  4. linh: GET /api/bookings → 200, chỉ GS-1024.
  5. thao: GET /api/bookings → 200, đủ GS-1021…GS-1024 kèm payments.
  6. linh: GET /api/bookings/GS-1024 → 200.
  7. bao: GET /api/bookings/GS-1024 → 403.
  8. thao: GET /api/bookings/GS-9999 → 404.
  9. thao: PATCH /api/bookings/GS-1024 {date 2026-10-24, shootStart 10:00} → 409, reasons (Mai bận, Tuấn bận).
  10. thao: PATCH /api/bookings/GS-1022 {date 2026-10-25, shootStart 15:00} → 200, vẫn Chờ cọc 30%, giờ mới.
  11. thao: POST /api/bookings/GS-1022/cancel → 200, Đã hủy, paid 0.
  12. thao: POST /api/bookings/GS-1021/cancel → 409.
  13. linh: POST /api/bookings/GS-1024/cancel → 403.

ĐỊNH DẠNG: như contract-check README; {{token:<tên>}}; "…" chỉ trong khối answer; giá trị cố định.
Cuối file có "## Changes" (trống).

Không đặt thêm endpoint ngoài bảng. Trả về toàn bộ file, kèm danh sách điểm bạn tự quyết.

## Prompt 4b — Hợp đồng: sửa 6 điểm lệch sau 06-bookings

Đồng ý phần bạn tự quyết trong 06-bookings.md. Quyết định cho 6 điểm:

1. Thêm vào bảng endpoint của docs/api/README.md: GET /api/bookings, GET /api/bookings/:code,
   PATCH /api/bookings/:code, POST /api/bookings/:code/cancel (Vai trò, Bước, File đúng như 06-bookings.md).
   Đổi cột File của POST /api/bookings thành 06-bookings.md. Sau đó ĐỐI CHIẾU toàn bộ bảng với danh sách
   31 endpoint trong Prompt 1 của brief.md: liệt kê dòng nào còn thiếu hoặc thừa và thêm các dòng còn thiếu
   (kể cả của 07–11 chưa viết, cột File ghi tên file sẽ viết).
2. README mục 3 (dạng lỗi): ghi rõ lỗi 409 trùng lịch có thêm error.reasons (mảng chuỗi) và
   error.suggestions (cùng dạng suggestions của /api/schedule/check). Áp dụng cho PATCH /api/bookings/:code
   và POST /api/conversations/:id/proposals (sửa 05-proposals.md nếu đang khác).
3. 02-catalogue.md: gói Kỷ yếu thành giá trọn gói — id pkg-ky-yeu-lop, tên "Gói Kỷ yếu lớp · 35 học sinh",
   120 phút, 30 ảnh chỉnh, price 12250000. Thẻ dịch vụ Kỷ yếu lớp vẫn hiển thị "từ 350.000đ/người".
   Không thêm trường headcount.
4. GS-1023 dùng đúng gói trên: price 12250000, deposit 3675000, remainder 8575000.
   customer.name "Hồ Gia Bảo" ở mọi file (hội thoại c-bao cũng vậy); "Lớp 12A3" nằm trong tên gói/ghi chú.
5. Thống nhất thời lượng là durationMinutes ở mọi file (catalogue, bookings và mọi chỗ khác); bỏ durationHours.
6. Trường giá: ở cả POST /api/booking-requests (03-conversations.md) và POST /api/bookings (06-bookings.md),
   gửi kèm price, deposit, remainder hoặc paid → 400, fields.<tên trường> = "Giá do hệ thống tính theo gói."
   Ghi quy tắc này một lần trong README.

Chỉ sửa: docs/api/README.md, 02-catalogue.md, 03-conversations.md, 05-proposals.md, 06-bookings.md.
Chưa có code front end nên KHÔNG cần thêm dòng vào ## Changes.
Sau khi sửa: chạy node tools/contract-check.mjs (chưa có mock, chỉ xem lỗi cấu trúc) và in kết quả;
in git diff --stat. Không commit.

## Prompt 5 — Hợp đồng: thanh toán và nhắc lịch

Đọc CLAUDE.md, docs/api/README.md, các file docs/api/01–06, docs/pa3/po-decisions.md và
tools/contract-check-README.md.

Tạo 2 file: docs/api/07-payments.md và docs/api/08-reminders.md.
ĐƯỢC PHÉP sửa duy nhất mục "Status values" trong docs/api/README.md để thêm:
trạng thái lần thanh toán (Chờ thanh toán, Thành công, Thất bại) và trạng thái email nhắc lịch
(Đã lên lịch, Đã gửi, Lỗi gửi). Không sửa phần nào khác, không sửa file nào khác.

ENDPOINT:
- POST /api/bookings/:code/payments    — khách chủ booking: tạo một lần thanh toán, nhận địa chỉ cổng thử
- GET  /api/payments/:id               — khách chủ booking
- POST /api/payments/:id/result        — trang cổng thanh toán thử gửi kết quả
- GET  /api/reminders                  — khách: nhắc lịch của mình
Mỗi endpoint ghi đủ: ai được gọi, tham số, body (kiểu, bắt buộc, giới hạn), thành công, mọi lỗi áp dụng.

QUY TẮC NGHIỆP VỤ:
- Body tạo thanh toán: kind = "deposit" | "remainder". Response 201:
  { payment {id, bookingCode, kind, amount, status "Chờ thanh toán"}, redirectUrl "/test-payment/<id>" }.
  redirectUrl là một route trong app (cổng thử); PA#4 chỉ thay đích của redirect.
- Mã thanh toán tăng dần, cố định: PAY-1, PAY-2, PAY-3…
- deposit chỉ khi booking Chờ cọc 30%; remainder chỉ khi Đã đặt lịch, đã chọn ảnh và cọc đã trả;
  khoản đã Đã thanh toán → 409 (quyết định PO số 7). Booking Đã hủy → 409.
- Body kết quả: outcome = "success" | "failed". Một lần thanh toán đã có kết quả → 409.
- Thất bại (số 7): payment Thất bại, booking GIỮ NGUYÊN trạng thái; response có message
  "Thanh toán không thành công, booking vẫn chờ cọc" (hoặc "…vẫn chờ thanh toán 70%"); thử lại không giới hạn.
- Cọc thành công: máy chủ kiểm tra lại người và phòng; còn trống → booking Đã đặt lịch, giữ chỗ, giao việc,
  tạo nhắc lịch. Response: { payment, booking {code,status,payments}, slotHeld: true, reason: null }.
- Số 8: nếu kiểm tra lại thấy giờ đã bị chiếm → payment vẫn Thành công (khoản đã nhận được ghi),
  booking VẪN Chờ cọc 30%, slotHeld false, reason nêu lý do. Ghi rõ trường hợp này trong phần mô tả
  (không cần ví dụ chạy được).
- Remainder thành công: remainder Đã thanh toán, booking vẫn Đã đặt lịch (chỉ Nhận ảnh mới chuyển Hoàn thành),
  danh sách ảnh đã chọn bị khóa (số 9).
- Nhắc lịch: tạo khi booking Đã đặt lịch; gửi trước mốc sớm nhất theo cài đặt (24 giờ); kênh email và tài khoản.
  Mỗi nhắc lịch: id, bookingCode, milestone (vd "Makeup 13:00 · 24/10/2026"), sendAt, channels, emailStatus.
  Booking Đã hủy → không còn nhắc lịch (số 3).

DỮ LIỆU BAN ĐẦU CỦA MOCK: GS-1023 (bao) đã có một nhắc lịch, emailStatus "Đã gửi".

VÍ DỤ — đúng thứ tự, nối tiếp 01–06 (GS-1024 đang Chờ cọc 30%):
07-payments.md:
  1. linh: POST /api/bookings/GS-1024/payments {kind "deposit"} → 201, PAY-1, 540000, redirectUrl "/test-payment/PAY-1".
  2. linh: GET /api/payments/PAY-1 → 200, Chờ thanh toán.
  3. linh: POST /api/payments/PAY-1/result {outcome "failed"} → 200, Thất bại, booking Chờ cọc 30%, có message.
  4. linh: POST /api/payments/PAY-1/result {outcome "success"} → 409 (đã có kết quả).
  5. linh: POST /api/bookings/GS-1024/payments {kind "deposit"} → 201, PAY-2.
  6. linh: POST /api/payments/PAY-2/result {outcome "success"} → 200, booking Đã đặt lịch, slotHeld true.
  7. linh: POST /api/bookings/GS-1024/payments {kind "deposit"} → 409 (đã trả cọc).
  8. linh: POST /api/bookings/GS-1024/payments {kind "full"} → 400, fields.kind.
  9. bao: POST /api/bookings/GS-1024/payments {kind "deposit"} → 403.
  10. linh: POST /api/bookings/GS-1024/payments {kind "remainder"} → 409 (chưa chọn ảnh).
08-reminders.md:
  1. linh: GET /api/reminders → 200, nhắc lịch cho GS-1024 (Makeup 13:00 · 24/10/2026, gửi 23/10 13:00,
     kênh email và tài khoản, Đã lên lịch).
  2. bao: GET /api/reminders → 200, nhắc lịch GS-1023 Đã gửi.
  3. thao: GET /api/reminders → 403.

ĐỊNH DẠNG: như contract-check README; {{token:<tên>}}; "…" chỉ trong khối answer; giá trị cố định.
Cuối mỗi file có "## Changes" (trống).

Không đặt thêm endpoint ngoài bảng. Trả về 2 file mới và đoạn đã sửa trong README, kèm danh sách điểm bạn tự quyết.

## Prompt 6 — Hợp đồng: việc được giao, ảnh và superadmin

Đọc CLAUDE.md, docs/api/README.md, các file docs/api/01–08, docs/pa3/po-decisions.md và
tools/contract-check-README.md.

Chỉ tạo 3 file: docs/api/09-jobs.md, docs/api/10-photos.md, docs/api/11-admin.md. Không sửa file nào khác.

ENDPOINT:
- GET   /api/jobs                           — nhân viên: việc của mình
- PATCH /api/jobs/:id                       — nhân viên: cập nhật việc của mình
- POST  /api/bookings/:code/photos          — nhân viên được giao: upload ảnh xem trước (multipart)
- GET   /api/bookings/:code/photos          — khách chủ booking, nhân viên được giao, admin
- PUT   /api/bookings/:code/selection       — khách chủ booking: lưu danh sách ảnh chọn
- PUT   /api/bookings/:code/final-link      — admin: thêm link file hoàn thiện
- POST  /api/bookings/:code/receive         — khách chủ booking: Nhận ảnh
- GET   /api/admins, POST /api/admins       — superadmin
- GET   /api/settings, PUT /api/settings    — superadmin
Mỗi endpoint ghi đủ: ai được gọi, tham số, body (kiểu, bắt buộc, giới hạn), thành công, mọi lỗi áp dụng.

QUY TẮC NGHIỆP VỤ (quyết định PO):
- Số 2: việc có 3 trạng thái Chưa bắt đầu / Đang làm / Hoàn thành, dùng cho makeup, chụp ảnh, chỉnh ảnh.
  Nhân viên chỉ cập nhật việc của mình (việc người khác → 403). Đổi trạng thái việc KHÔNG đổi trạng thái booking.
  Mỗi việc: id, bookingCode, kind (Makeup / Chụp ảnh / Chỉnh ảnh), date, start, end, place, customer, note, status.
- Upload: field "file", chỉ image/jpeg hoặc image/png, tối đa 5 MB; sai loại hoặc quá lớn → 400, fields.file.
- Gallery trả: { limit (số ảnh của gói), selected: [photoId], locked: true|false, photos: [{id, url, alt}] }.
- Số 9: selection là { photoIds: [...] }, tối đa = limit (vượt → 400); đổi được cho tới khi phần còn lại
  Đã thanh toán; sau đó → 409.
- final-link: { url } bắt buộc, phải là https://… → sai → 400.
- Nhận ảnh: chỉ khi phần còn lại Đã thanh toán VÀ đã có finalLink, nếu không → 409. Thành công →
  booking Hoàn thành, hội thoại gắn với nó Hoàn thành (số 4). Đã Hoàn thành → 409.
- Số 1: superadmin chỉ xem danh sách và tạo admin; KHÔNG có sửa, xóa, khóa.
  Tạo admin: name (1–100), email (định dạng email, chưa tồn tại, trùng → 409), password (≥ 8 ký tự).
- Cài đặt: { openingHours {open "HH:MM", close "HH:MM"}, reminderHoursBefore (số nguyên 1–168) };
  close phải sau open, nếu không → 400.

DỮ LIỆU BAN ĐẦU CỦA MOCK:
- Việc: j-1023-makeup (Mai, GS-1023, Makeup 08:00–12:00), j-1023-shoot (Tuấn, GS-1023, Chụp ảnh 10:00–12:00 Phòng A),
  j-1023-edit (Tuấn, GS-1023, Chỉnh ảnh) — tất cả Chưa bắt đầu. Sau ví dụ cọc ở 07-payments, GS-1024 có thêm
  j-1024-makeup (Mai 13:00–14:00), j-1024-shoot (Tuấn 14:00–16:00 Phòng B), j-1024-edit (Tuấn).
- Ảnh GS-1023: 40 ảnh xem trước p-01 … p-40 (ảnh minh hoạ, có alt), limit 30, chưa chọn, chưa khóa.
- Admin: u-thao (Thảo, thao@gradstudio.test). Cài đặt: 08:00–20:00, reminderHoursBefore 24.

VÍ DỤ — đúng thứ tự, nối tiếp 01–08:
09-jobs.md:
  1. mai: GET /api/jobs → 200, j-1023-makeup và j-1024-makeup.
  2. tuan: GET /api/jobs → 200, các việc của Tuấn.
  3. tuan: PATCH /api/jobs/j-1023-shoot {status "Đang làm"} → 200; booking GS-1023 vẫn Đã đặt lịch.
  4. tuan: PATCH /api/jobs/j-1023-makeup {status "Đang làm"} → 403.
  5. tuan: PATCH /api/jobs/j-1023-shoot {status "Xong"} → 400, fields.status.
  6. linh: GET /api/jobs → 403.
10-photos.md (upload viết bằng khối ```sh một lệnh curl, dùng {{file:<tên>:<cỡ>}}):
  1. tuan: upload anh-41.png 300KB type=image/png vào GS-1023 → 201, photo p-41.
  2. tuan: upload bao-gia.pdf 200KB type=application/pdf → 400, fields.file.
  3. tuan: upload anh-lon.png 6MB → 400, fields.file.
  4. bao: GET /api/bookings/GS-1023/photos → 200, limit 30, selected [], locked false.
  5. bao: PUT selection với 31 ảnh (p-01…p-31) → 400, fields.photoIds.
  6. bao: PUT selection với 30 ảnh (p-01…p-30) → 200.
  7. bao: POST /api/bookings/GS-1023/receive → 409 (chưa trả phần còn lại, chưa có link).
  8. bao: POST /api/bookings/GS-1023/payments {kind "remainder"} → 201, PAY-3, redirectUrl "/test-payment/PAY-3".
  9. bao: POST /api/payments/PAY-3/result {outcome "success"} → 200, remainder Đã thanh toán, booking vẫn Đã đặt lịch.
  10. bao: PUT selection (p-02…p-31) → 409 (đã khóa).
  11. thao: PUT /api/bookings/GS-1023/final-link {url "ftp://abc"} → 400, fields.url.
  12. thao: PUT /api/bookings/GS-1023/final-link {url "https://drive.example.com/gradstudio/GS-1023"} → 200.
  13. linh: GET /api/bookings/GS-1023/photos → 403.
  14. bao: POST /api/bookings/GS-1023/receive → 200, booking Hoàn thành, hội thoại c-bao Hoàn thành.
  15. bao: POST /api/bookings/GS-1023/receive → 409.
11-admin.md:
  1. superadmin: GET /api/admins → 200, có u-thao.
  2. superadmin: POST /api/admins {name "Nguyễn Minh Quân", email "quan@gradstudio.test", password "quan-demo-2026"} → 201.
  3. superadmin: POST lại cùng email → 409.
  4. superadmin: POST thiếu name, password "123" → 400, fields.name và fields.password.
  5. thao: GET /api/admins → 403.
  6. superadmin: GET /api/settings → 200.
  7. superadmin: PUT /api/settings {openingHours {open "08:00", close "21:00"}, reminderHoursBefore 24} → 200.
  8. superadmin: PUT /api/settings {openingHours {open "20:00", close "08:00"}, reminderHoursBefore 0} → 400,
     fields.openingHours và fields.reminderHoursBefore.

ĐỊNH DẠNG: như contract-check README; {{token:<tên>}}; "…" chỉ trong khối answer (body request phải gửi được,
kể cả mảng 30/31 photoIds viết đủ); giá trị cố định. Cuối mỗi file có "## Changes" (trống).

Không đặt thêm endpoint ngoài bảng. Trả về toàn bộ 3 file, kèm danh sách điểm bạn tự quyết.

## Prompt 7 — Hợp đồng: bổ sung 15 dòng bảng endpoint

ok thêm 15 dòng vào bảng rồi commit

(Ngữ cảnh: sau Prompt 6, trợ lý báo 15 endpoint của 07–11 chưa có trong bảng endpoint của docs/api/README.md
vì Prompt 5 và 6 không cho sửa bảng; 16 + 15 = 31 dòng.)


## Prompt 8: Khung mock và các endpoint 01–05

Đọc CLAUDE.md, toàn bộ docs/api/ (README.md và 01–11), docs/pa3/po-decisions.md,
docs/pa3/rubric.pdf mục "The mock — mock/server.mjs", và tools/contract-check-README.md.

Tạo mock/server.mjs và mock/data/*.json. KHÔNG sửa docs/api/, CLAUDE.md, FRONTEND.md hay file nào khác.
Nếu hợp đồng thiếu hoặc mâu thuẫn, DỪNG và báo cho tôi, không tự sửa hợp đồng.

YÊU CẦU CHUNG CỦA MOCK (rubric):
- Chạy bằng: node mock/server.mjs. CHỈ dùng module có sẵn của Node (node:http, node:fs, node:path, node:url…).
  Không package.json, không npm install, không import thư viện ngoài.
- Port lấy từ biến PORT, mặc định 3001.
- Khi khởi động đọc toàn bộ mock/data/*.json vào bộ nhớ; mọi thay đổi chỉ giữ trong bộ nhớ;
  khởi động lại thì về đúng dữ liệu ban đầu. Dữ liệu ban đầu kể đúng câu chuyện trong hợp đồng
  (c-linh Đang tư vấn, Mai bận 08:00–12:00 ngày 24/10, GS-1021/1022/1023, chưa có GS-1024…).
- MOCK_MODE:
  normal (mặc định): trả lời sau khoảng 150 ms;
  slow: sau 2 giây;
  error: mọi request TRỪ POST /api/auth/login trả 500 theo dạng lỗi chung (code SERVER);
  empty: MỌI mảng trong câu trả lời thành [], kể cả mảng nằm trong object (vd. messages của một hội thoại);
         object đơn lẻ vẫn trả bình thường. Áp dụng khi trả lời, không xóa dữ liệu trong bộ nhớ.
- Đăng nhập: chấp nhận đúng các tài khoản trong bảng Demo accounts của FRONTEND.md; token dạng
  "token-<userId>" để VẪN DÙNG ĐƯỢC sau khi mock khởi động lại. Các request khác đọc header
  Authorization: Bearer <token> để biết ai gọi; thiếu hoặc sai token → 401; sai vai trò → 403,
  đúng cột Vai trò trong bảng endpoint của README.
- In ra console một dòng cho mỗi request: method, path, status (vd. "GET /api/bookings 200").
- Đường dẫn không có trong bảng endpoint → 404 theo dạng lỗi chung.
- Mọi câu trả lời là JSON, header Content-Type: application/json; charset=utf-8.

PHẠM VI PROMPT NÀY: khung server ở trên, toàn bộ dữ liệu ban đầu (cho cả 01–11), và các endpoint của
01-auth.md, 02-catalogue.md, 03-conversations.md, 04-schedule.md, 05-proposals.md — đúng body, đúng
câu trả lời, đúng thứ tự kiểm tra lỗi, đúng chuyển trạng thái tự động của hội thoại (PO #4).
Endpoint của 06–11 tạm trả 501 theo dạng lỗi chung; sẽ làm ở prompt sau.
Tổ chức code để dễ thêm endpoint: một bảng route (method + mẫu path → handler), helper đọc body JSON,
helper trả lỗi, helper áp dụng MOCK_MODE.

KIỂM TRA TRƯỚC KHI BÁO XONG:
1. Khởi động mock mới, chạy: node tools/contract-check.mjs
   Mọi ví dụ của README.md và 01–05 phải PASS (06–11 FAIL là bình thường ở prompt này). In kết quả.
2. In: git diff --stat (chỉ có mock/), và git diff -- docs/api (phải trống).
3. Chứng minh không có import ngoài node:* trong mock/server.mjs.
Không commit.

## Prompt 9: Các endpoint 06–11

Đọc CLAUDE.md, docs/api/ (README.md và 06–11), docs/pa3/po-decisions.md, mock/server.mjs và mock/data/.

Chỉ sửa mock/server.mjs và mock/data/*.json. KHÔNG sửa docs/api/ hay file nào khác.
Hợp đồng thiếu hoặc mâu thuẫn thì DỪNG và báo, không tự sửa hợp đồng.

Làm các endpoint của 06-bookings.md, 07-payments.md, 08-reminders.md, 09-jobs.md, 10-photos.md, 11-admin.md —
đúng body, đúng câu trả lời, đúng thứ tự kiểm tra lỗi, đúng các quyết định PO:
- Booking: giá = giá gói do server tính, gửi kèm price/deposit/remainder/paid → 400 (PO #6);
  tạo cần proposal Đã đồng ý; PATCH đổi giờ kiểm tra trùng (409 kèm reasons/suggestions), giữ trạng thái (PO #5);
  hủy chỉ admin, chỉ khi Chờ cọc 30% hoặc Đã đặt lịch, nhả người/phòng, xóa nhắc lịch, giữ khoản đã thu (PO #3).
- Thanh toán: mã PAY-1, PAY-2… tăng dần; redirectUrl "/test-payment/<id>"; failed giữ nguyên booking,
  có message (PO #7); deposit success kiểm tra lại người/phòng → Đã đặt lịch, tạo việc được giao và nhắc lịch
  (hoặc slotHeld false + reason nếu giờ đã bị chiếm, PO #8); khoản đã trả → 409; remainder chỉ khi đã chọn ảnh.
- Việc: chỉ việc của mình (403), 3 trạng thái, không đổi trạng thái booking (PO #2).
- Ảnh: upload multipart field "file" — tự đọc multipart bằng Buffer (không thư viện), kiểm tra
  Content-Type của phần file (image/jpeg, image/png) và kích thước ≤ 5 MB, sai → 400 fields.file;
  nội dung ảnh không cần lưu, chỉ thêm một ảnh mới vào danh sách (p-41…).
  Selection ≤ limit, khóa sau khi remainder Đã thanh toán → 409 (PO #9).
  Nhận ảnh chỉ khi remainder đã trả và có finalLink → booking Hoàn thành, hội thoại Hoàn thành (PO #4).
- Superadmin: chỉ xem và tạo admin (PO #1), admin mới đăng nhập được ngay; cài đặt có kiểm tra 400.

KIỂM TRA TRƯỚC KHI BÁO XONG:
1. Khởi động mock MỚI, chạy node tools/contract-check.mjs → 0 FAIL, in toàn bộ kết quả.
2. Chạy lại contract-check lần 2 sau khi KHỞI ĐỘNG LẠI mock → vẫn 0 FAIL (chứng minh dữ liệu về như ban đầu).
3. In git diff --stat (chỉ mock/) và git diff -- docs/api (phải trống).
Không commit.

## Prompt 10: khung app và G2 (đăng nhập, đăng xuất, phân quyền)

Đọc CLAUDE.md, docs/api/README.md, docs/api/01-auth.md, FRONTEND.md (Demo accounts),
docs/pa3/rubric.pdf (mục "What you build", tiêu chí 2, 3, 4) và docs/pa3/brief.pdf (mục Fix these).

Làm khung app trong client/ và bước G2. Chỉ sửa trong client/ (và FRONTEND.md mục 4, 6 như bên dưới).
KHÔNG sửa docs/api/ hay mock/. KHÔNG thêm thư viện nào ngoài react, react-dom, react-router-dom.
Chỉ gọi endpoint của 01-auth.md. Thiếu gì thì dừng và báo.

1. Dọn trang mẫu của Vite (logo, App.css, counter).
2. client/vite.config.js: chuyển tiếp /api tới http://localhost:3001 ở CẢ server.proxy VÀ preview.proxy.
3. CSS thuần trong client/src/styles/: lấy biến màu, thang khoảng cách --s-1…--s-8, breakpoint 768/1280,
   kiểu nút và form từ css/style.css của PA#2 (gốc repo). Không dùng ảnh người thật.
4. client/src/api.js: hàm apiFetch(path, options) — chỉ đường dẫn tương đối /api/...; tự gắn
   Authorization: Bearer <token> khi đã đăng nhập; gửi/nhận JSON; lỗi đọc theo dạng lỗi chung trong README
   và ném ApiError {status, code, message, fields, reasons, suggestions}.
5. AuthContext + hook useAuth(): user, token, login(email, password), logout().
   Token lưu localStorage; khi tải lại trang thì gọi GET /api/auth/me để khôi phục user; 401 thì xóa token.
   logout xóa user, token và localStorage.
6. Hook useApiData(path) trả {data, loading, error, retry} — gửi đúng MỘT request mỗi lần tải;
   retry tải lại không reload trang. Component <DataState> hiển thị: đang tải (có chữ, role="status"),
   lỗi (thông báo + nút "Thử lại"), rỗng (thông báo do màn truyền vào). Mọi màn sau này đều dùng hai thứ này.
7. Router (BrowserRouter) và layout chung: header (logo là link về trang chủ, nav theo vai trò, tên người dùng,
   nút Đăng xuất), main, footer. Mỗi màn có đúng một <h1>.
   - <RequireRole roles={[...]}>: chưa đăng nhập → /login?next=<đường dẫn hiện tại>, đăng nhập xong quay lại đúng
     đường dẫn đó; sai vai trò → màn "Bạn không có quyền xem trang này" kèm link về trang chủ của vai trò.
   - Đường dẫn lạ → màn 404 kèm link về trang chủ.
   - Trang chủ sau đăng nhập theo vai trò: customer → /bookings, admin → /admin/conversations,
     staff → /staff/jobs, superadmin → /superadmin/admins. Tạm thời mỗi trang này chỉ có <h1> và một câu
     "Màn này làm ở bước Gx" — sẽ thay ở các prompt sau. KHÔNG có dữ liệu viết cứng.
   - Trang / (catalogue, G1) tạm thời là <h1> GradStudio và link Đăng nhập — làm ở prompt sau.
   - Không có demo control: đổi vai trò chỉ bằng đăng xuất rồi đăng nhập.
8. Màn /login (G2): một ô email (type="email") và một ô mật khẩu, mỗi ô có <label> hiển thị, một nút submit.
   Kiểm tra trước khi gửi theo 01-auth.md; từ lần gửi đầu, lỗi hiện cạnh từng ô và gắn aria-describedby;
   lỗi 400 từ API hiện đúng ở ô tương ứng; 401 hiện "Email hoặc mật khẩu không đúng"; giữ nguyên dữ liệu đã nhập;
   nút submit bị khóa và hiện "Đang đăng nhập…" khi đang chờ.
9. FRONTEND.md: mục 4 Routes — bảng (Đường dẫn | Vai trò | Bước | Endpoint) cho các route vừa có;
   mục 6 Libraries — react-router-dom (routing), không thư viện form, CSS thuần.

Hoàn thành khi:
- npm run dev: đăng nhập được cả 6 tài khoản demo, mỗi vai trò về đúng trang chủ, đăng xuất về /;
- reload ở trang chủ vai trò vẫn đăng nhập; mở thẳng /admin/conversations khi chưa đăng nhập → /login → quay lại;
  linh mở /admin/conversations → màn không có quyền; /abc → 404;
- MOCK_MODE=slow: khôi phục phiên hiện trạng thái đang tải; MOCK_MODE=error: đăng nhập vẫn được;
- npm run build và npx vite preview chạy được, /api vẫn tới mock;
- 360/768/1280 không cuộn ngang, nút >= 44px.
In git diff --stat và git diff -- docs/api mock (phải trống). Không commit.

## Prompt 11: font tự chứa có chữ tiếng Việt

Lỗi hiển thị: <h1> của màn "Bạn không có quyền xem trang này" hiện "quyê ̀n" — dấu huyền tách khỏi chữ ê.
Mã nguồn đã đúng NFC (đã quét, không có U+0300–U+036F). Nguyên nhân: font của tiêu đề không có chữ tiếng Việt
dựng sẵn, Chrome tách chữ thành ê + dấu rời.

Yêu cầu:
1. Cho tôi biết font-family hiện tại của tiêu đề và thân bài, và font được nạp từ đâu (Google Fonts / hệ thống).
2. Dùng font có đủ bộ chữ tiếng Việt và TỰ CHỨA trong app: file .woff2 (subset latin + vietnamese) đặt trong
   client/src/assets/fonts/, khai báo @font-face với font-display: swap. Không nạp font qua mạng
   (khi chấm, mọi địa chỉ ngoài localhost bị chặn). Không thêm package npm.
   Nếu cần tải file font, hãy cho tôi đường dẫn tải và tên file để tôi tự tải về, đừng tự tạo file nhị phân.
3. Font dự phòng trong font-family cũng phải có tiếng Việt: "Noto Serif", "Times New Roman", "DejaVu Serif", serif
   cho tiêu đề; tương tự cho thân bài.
4. Áp dụng cho mọi tiêu đề và nút, không riêng màn này.
Chỉ sửa client/src/styles/ (hoặc index.css) và thêm file font. Không sửa docs/api/, mock/.
Kiểm tra: npm run build rồi npx vite preview; tắt mạng; các chữ "quyền", "Đã chốt lịch", "Hoàn thành",
"Chờ cọc 30%", "Nhận ảnh" hiển thị đúng ở <h1> và nút. In git diff --stat.


## Prompt 12: G1, trang chủ và catalogue

Đọc CLAUDE.md, docs/api/README.md, docs/api/02-catalogue.md, docs/pa3/rubric.pdf (G1, tiêu chí 1, 3, 6)
và docs/pa3/brief.pdf (mục Fix these).

QUY TẮC CHUNG: chỉ sửa trong client/ và FRONTEND.md mục 4. KHÔNG sửa docs/api/ hay mock/.
Chỉ gọi endpoint của file hợp đồng nêu trong prompt; thiếu thì DỪNG và báo. Dùng apiFetch, useAuth,
useApiData, <DataState> có sẵn. Không dữ liệu viết cứng. Không thêm thư viện. Tiếng Việt dạng NFC.
Mỗi màn một <h1>, landmark đủ, <button> cho hành động, <Link> cho chuyển màn, nút/link >= 44px ở 360px.

Làm route "/" (G1, công khai, không cần đăng nhập) — thay trang tạm hiện tại:
- Gọi DUY NHẤT GET /api/catalogue (một request), hiển thị qua <DataState>:
  đang tải / lỗi + Thử lại / rỗng (mỗi danh sách rỗng có câu riêng, vd. "Chưa có đánh giá nào").
- Phần giới thiệu ngắn studio, <h1> là tên studio hoặc câu giới thiệu.
- Dịch vụ (<h2>): mỗi dịch vụ một thẻ <article> với <h3>, giá "từ …" và các gói của nó
  (tên gói, thời lượng từ durationMinutes, số ảnh chỉnh, giá). Định dạng tiền "1.800.000đ" bằng
  Intl.NumberFormat('vi-VN'). Kỷ yếu lớp hiển thị "từ 350.000đ/người" như hợp đồng trả.
- Dịch vụ thêm (<h2>): makeup, thuê áo cử nhân — KHÔNG có giá (quyết định PO số 6).
- Ảnh mẫu (<h2>): ảnh minh hoạ từ API, có alt; không ảnh người thật.
- Đánh giá (<h2>): danh sách đánh giá từ API.
- Quy trình (<h2>): Hỏi → Chốt giờ trong chat → Đặt cọc 30% để giữ lịch → Chụp → Chọn ảnh, trả 70% → Nhận ảnh.
  Chỉ nói "giữ lịch" ở bước ĐẶT CỌC THÀNH CÔNG, không ở bước chốt giờ (Fix these: hứa quá sớm).
- Hai lời mời hành động là <Link>: "Chat với studio" → /chat, "Gửi yêu cầu đặt chụp" → /booking-request.
  Chưa đăng nhập thì RequireRole tự chuyển sang /login?next=… (hai route này làm ở Prompt 11; tạm thời
  chúng có thể là trang tạm của Prompt 9 — không link tới #).
- KHÔNG có khung chat nổi đè lên trang.
- Header công khai: logo về "/", link "Đăng nhập" khi chưa đăng nhập; đã đăng nhập thì nav theo vai trò.
- Bố cục: 360px một cột; 768px thẻ dịch vụ 2 cột; 1280px 3 cột, nội dung tối đa khoảng 1200px.

FRONTEND.md mục 4: thêm dòng "/" | công khai | G1 | GET /api/catalogue.

Hoàn thành khi: mở "/" khi chưa đăng nhập thấy đủ 5 phần từ API; log mock đúng MỘT GET /api/catalogue
(kiểm bằng npx vite preview); MOCK_MODE slow hiện đang tải, error hiện lỗi + Thử lại (về normal, Thử lại
tải được không reload), empty hiện câu rỗng cho từng danh sách; 360/768/1280 không cuộn ngang.
In git diff --stat và git diff -- docs/api mock (phải trống). Không commit.

## Prompt 13: G3–G4, khách hỏi và admin trả lời

Đọc CLAUDE.md, docs/api/README.md, docs/api/02-catalogue.md, docs/api/03-conversations.md,
docs/pa3/po-decisions.md (số 4, 6), docs/pa3/rubric.pdf (G3, G4, tiêu chí 2, 3, 4).

QUY TẮC CHUNG: chỉ sửa trong client/ và FRONTEND.md mục 4. KHÔNG sửa docs/api/ hay mock/.
Chỉ gọi endpoint của 02 và 03; thiếu thì DỪNG và báo. Dùng apiFetch, useAuth, useApiData, <DataState>.
Không dữ liệu viết cứng. Không thêm thư viện. Tiếng Việt NFC. Một <h1> mỗi màn, landmark, nút >= 44px.

QUY TẮC FORM (mọi form trong prompt này): mỗi ô có <label> hiển thị; kiểm tra theo giới hạn trong hợp đồng
trước khi gửi; từ lần gửi đầu, lỗi hiện CẠNH từng ô, gắn aria-describedby; lỗi 400 từ API hiện đúng ô
theo error.fields; giữ nguyên dữ liệu đã nhập sau lỗi; nút gửi bị khóa và đổi chữ khi đang chờ.
Sau khi gửi thành công, màn cập nhật từ câu trả lời của API, không reload trang.

1. /chat — khách (customer), G3:
   - GET /api/conversations lấy hội thoại của khách, rồi GET /api/conversations/:id lấy tin nhắn.
   - Hiện trạng thái hội thoại (chỉ đọc, đúng tên: Chưa trả lời, Đang tư vấn, Đã chốt lịch, Hoàn thành).
   - Tin nhắn là <ol>, mỗi tin ghi người gửi và giờ (<time>); tin loại "request" hiển thị thành thẻ tóm tắt
     yêu cầu (loại buổi chụp, gói, ngày, giờ, dịch vụ thêm); tin loại "proposal" để Prompt 12 làm.
   - Form gửi tin: <label> "Tin nhắn", 1–1000 ký tự → POST /api/conversations/:id/messages.
   - Link "Gửi yêu cầu đặt chụp" → /booking-request.
   - Rỗng: "Chưa có tin nhắn nào. Hãy hỏi studio về gói bạn quan tâm."
   - Chat là nội dung chính của trang, không phải khung nổi; ở 360px không che gì.
2. /booking-request — khách, G3:
   - GET /api/catalogue để lấy loại buổi chụp, gói, dịch vụ thêm cho các ô chọn.
   - Form: Loại buổi chụp (select), Gói (select), Ngày (type="date"), Giờ bắt đầu chụp (type="time"),
     Dịch vụ thêm (checkbox trong <fieldset> có <legend>), Ghi chú (textarea ≤ 500).
     KHÔNG có ô giá; hiển thị giá gói chỉ để đọc (lấy từ catalogue).
   - POST /api/booking-requests; thành công → chuyển sang /chat, yêu cầu vừa gửi hiện trong hội thoại.
3. /admin/conversations — admin, G4:
   - GET /api/conversations; danh sách mỗi hội thoại: tên khách, tin cuối, thời gian, trạng thái bằng CHỮ.
   - Lọc theo trạng thái bằng các nút/link "Tất cả / Chưa trả lời / Đang tư vấn / Đã chốt lịch / Hoàn thành"
     (lọc trên dữ liệu đã tải, không có số đếm viết cứng).
   - Mỗi hội thoại là <Link> tới /admin/conversations/:id.
4. /admin/conversations/:id — admin, G4 (Prompt 12 sẽ thêm kiểm tra trùng, đề xuất, form booking vào màn này):
   - GET /api/conversations/:id; tin nhắn như màn khách; trạng thái chỉ đọc — KHÔNG có ô đổi trạng thái (PO số 4).
   - Form trả lời → POST /api/conversations/:id/messages; trạng thái mới lấy từ câu trả lời
     (vd. Chưa trả lời → Đang tư vấn khi trả lời lần đầu).
   - Mở thẳng /admin/conversations/c-linh sau khi đăng nhập phải hiện đủ, không cần bấm từ danh sách.
5. Nav theo vai trò: khách có "Dịch vụ", "Chat với studio", "Lịch chụp của tôi"; admin có "Hội thoại".

FRONTEND.md mục 4: thêm /chat, /booking-request, /admin/conversations, /admin/conversations/c-linh
(vai trò, G3/G4, endpoint gọi).

Hoàn thành khi: linh gửi tin và gửi yêu cầu, thấy ngay trong /chat; thao thấy c-linh trong danh sách,
mở và trả lời; thao trả lời c-khoa thì c-khoa thành Đang tư vấn; gửi form trống/sai hiện lỗi cạnh ô;
bấm gửi hai lần nhanh chỉ một request trong log mock; mở thẳng từng route và reload; MOCK_MODE slow/error/empty;
360/768/1280. In git diff --stat và git diff -- docs/api mock (phải trống). Không commit.

## Prompt 14: G5–G6, kiểm tra trùng, đề xuất giờ, tạo booking

Đọc CLAUDE.md, docs/api/README.md, 02-catalogue.md, 03-conversations.md, 04-schedule.md, 05-proposals.md,
06-bookings.md (phần POST /api/bookings), docs/pa3/po-decisions.md (số 4, 6, 10),
docs/pa3/rubric.pdf (G5, G6, Fix these), docs/pa3/brief.pdf (Fix these).

QUY TẮC CHUNG: chỉ sửa trong client/ và FRONTEND.md mục 4. KHÔNG sửa docs/api/ hay mock/.
Chỉ gọi endpoint của 02–06; thiếu thì DỪNG và báo. Dùng apiFetch, useAuth, useApiData, <DataState>.
Không dữ liệu viết cứng. Không thêm thư viện. Tiếng Việt NFC. Một <h1> mỗi màn, landmark, nút >= 44px.
QUY TẮC FORM: như Prompt 11 (label hiển thị, lỗi cạnh từng ô + aria-describedby, lỗi 400 theo error.fields,
giữ dữ liệu, khóa nút khi đang gửi, cập nhật từ câu trả lời của API không reload).

Mở rộng /admin/conversations/:id (admin). Cả trang cuộn bình thường, KHÔNG có cột cuộn riêng
(Fix these: form bị cắt). Thứ tự ở 360px: chat → kiểm tra trùng và gợi ý → form Booking mới → lịch tài nguyên;
1280px có thể 2–3 cột nhưng không cột nào cuộn riêng.

1. Lịch tài nguyên (G5): GET /api/schedule?date=<ngày của yêu cầu/đề xuất gần nhất, mặc định 2026-10-24>;
   ô chọn ngày để xem ngày khác. Hiển thị bằng <table> có <caption>, hàng là nhân viên/phòng, mỗi khung bận ghi
   ĐỦ CHỮ (giờ + nhãn, vd. "08:00–12:00 Makeup Kỷ yếu 12A3 · GS-1023") — không cắt chữ, không chỉ tô màu.
   Bảng nằm trong khung cuộn ngang riêng ở 360px; chữ xuống dòng, không dùng "…".
2. Kiểm tra trùng (G5): form gồm Ngày, Giờ bắt đầu chụp, Gói, Dịch vụ thêm, Thợ makeup, Thợ chụp, Phòng
   (các lựa chọn lấy từ API: catalogue và lịch tài nguyên) → POST /api/schedule/check.
   Kết quả bằng CHỮ trong một vùng aria-live: "Trùng lịch" hoặc "Không trùng", từng lý do (vd. "Mai bận
   08:00–12:00"), và các giờ trống gợi ý. Mỗi giờ gợi ý (và kết quả không trùng) có nút "Đề xuất giờ này cho khách"
   → POST /api/conversations/:id/proposals → đề xuất hiện ngay trong chat.
   409 trùng lịch từ API: hiện error.reasons và error.suggestions bằng chữ.
3. Đề xuất trong chat: tin loại "proposal" hiển thị thẻ: ngày, makeup (giờ, người), chụp (giờ, người, phòng),
   trạng thái đề xuất (Chờ khách trả lời / Đã đồng ý / Đã từ chối).
4. Form Booking mới (G6): hội thoại, loại buổi chụp, gói, dịch vụ thêm, giờ theo đề xuất đã đồng ý.
   Giá chỉ để ĐỌC (giá gói từ catalogue, cọc 30%, còn lại 70%) — KHÔNG có ô nhập giá (PO số 6).
   Nút "Tạo booking" BỊ KHÓA khi chưa có đề xuất Đã đồng ý, và ngay cạnh nút ghi lý do bằng chữ:
   "Khách chưa đồng ý giờ đề xuất — chưa tạo booking được." (gắn aria-describedby).
   Khi khách đã đồng ý → nút mở → POST /api/bookings → hiện "Đã tạo booking GS-1024 · Chờ cọc 30%" kèm
   <Link> tới /admin/bookings/GS-1024 (route làm ở Prompt 16, tạm có thể là trang tạm — không link tới #).
   409/400 từ API hiện bằng chữ.
5. Phía khách /chat (G6): thẻ đề xuất đang "Chờ khách trả lời" có hai nút "Đồng ý giờ này" và "Từ chối"
   → POST /api/proposals/:id/answer {answer "accept"|"decline"}. Sau khi trả lời, thẻ và trạng thái hội thoại
   cập nhật từ câu trả lời (Đồng ý → Đã chốt lịch). Không có nút "mô phỏng" nào.
6. Trạng thái hội thoại luôn chỉ đọc, đổi tự động theo API (PO số 4).
7. Không có demo control. Đổi vai trò = đăng xuất rồi đăng nhập.

FRONTEND.md mục 4: cập nhật dòng /admin/conversations/c-linh (G4–G6, thêm endpoint 04, 05, 06) và /chat (G3, G6).

Hoàn thành khi (mock vừa khởi động): thao mở c-linh, kiểm tra 09:00 → thấy "Mai bận 08:00–12:00" và gợi ý 14:00
bằng chữ; đề xuất 14:00; "Tạo booking" khóa kèm lý do; đăng xuất, linh mở /chat, đồng ý; đăng xuất, thao mở lại
c-linh: hội thoại Đã chốt lịch, "Tạo booking" mở, tạo được GS-1024 Chờ cọc 30% giá 1.800.000đ;
thử "Từ chối" trên một đề xuất khác thì hội thoại giữ nguyên; lịch tài nguyên đọc được đủ chữ ở 360/768/1280;
MOCK_MODE slow/error/empty; mở thẳng và reload. In git diff --stat và git diff -- docs/api mock (phải trống).
Không commit.

## Prompt 15: G7, lịch chụp của tôi, thanh toán thử, nhắc lịch

Đọc CLAUDE.md, docs/api/README.md, 06-bookings.md, 07-payments.md, 08-reminders.md,
docs/pa3/po-decisions.md (số 3, 7, 8), docs/pa3/rubric.pdf (G7, đoạn "Payments go through a test gateway",
FRONTEND.md mục Routes).

QUY TẮC CHUNG: chỉ sửa trong client/ và FRONTEND.md mục 4. KHÔNG sửa docs/api/ hay mock/.
Chỉ gọi endpoint của 06, 07, 08; thiếu thì DỪNG và báo. Dùng apiFetch, useAuth, useApiData, <DataState>.
Không dữ liệu viết cứng. Không thêm thư viện. Tiếng Việt NFC. Một <h1> mỗi màn, landmark, nút >= 44px.
Nút gửi khóa khi đang chờ; cập nhật từ câu trả lời của API, không reload.

1. /bookings — khách, G7 (trang chủ của khách): GET /api/bookings; mỗi booking: mã, gói, ngày, trạng thái bằng
   CHỮ (Chờ cọc 30% có thể hiện "Đã thống nhất lịch · Chờ cọc 30%"; Đã đặt lịch; Hoàn thành; Đã hủy),
   <Link> tới /bookings/:code. Rỗng: "Bạn chưa có lịch chụp nào." kèm link "Chat với studio".
   Lọc Tất cả / Chờ cọc / Đã đặt lịch / Hoàn thành / Đã hủy trên dữ liệu đã tải.
2. /bookings/:code — khách chủ booking, G7: GET /api/bookings/:code. Hiện: gói, loại buổi chụp, dịch vụ thêm,
   ngày, mốc makeup (giờ, người) và chụp (giờ, người, phòng) dạng timeline <ol>; giá, cọc 30%, còn lại 70%,
   đã thu (paid), trạng thái từng khoản (Chưa thanh toán / Đã thanh toán). Đã hủy: hiện khoản đã thu và câu
   "Việc hoàn cọc do studio liên hệ trực tiếp." — không có nút thanh toán, không trạng thái hoàn tiền (PO số 3).
   Khách KHÔNG có nút hủy; có câu "Muốn hủy hoặc đổi lịch, hãy nhắn studio" + link /chat.
3. Thanh toán cọc: khi booking Chờ cọc 30% và cọc Chưa thanh toán → nút "Thanh toán cọc 30% (540.000đ)"
   → POST /api/bookings/:code/payments {kind "deposit"} → điều hướng tới redirectUrl trong câu trả lời
   (useNavigate, không reload). Đã trả cọc thì không còn nút. 409 hiện bằng chữ.
4. /test-payment/:id — trang cổng thanh toán thử (khách chủ booking): GET /api/payments/:id.
   Tiêu đề và câu ghi rõ "Cổng thanh toán thử nghiệm — không trừ tiền thật". Hiện mã giao dịch, booking, khoản,
   số tiền. Hai nút "Thanh toán thành công" và "Thanh toán thất bại" → POST /api/payments/:id/result
   {outcome}. Xong → điều hướng về /bookings/:code?payment=<id> (khoản cọc) — giữ đúng kiểu redirect
   và trả kết quả như cổng thật, để PA#4 chỉ thay đích đến. Giao dịch đã có kết quả (409) hoặc không tồn tại (404):
   hiện thông báo và link về booking, không để trang trắng.
5. Kết quả trên /bookings/:code?payment=<id>: đọc GET /api/payments/:id và hiện thông báo trong vùng aria-live:
   - thất bại: "Thanh toán không thành công, booking vẫn chờ cọc." + nút "Thử lại" (tạo lần thanh toán mới,
     không giới hạn số lần — PO số 7);
   - thành công và booking Đã đặt lịch: "Đặt cọc thành công — lịch đã được giữ.";
   - thành công nhưng slotHeld false: hiện reason từ API, booking vẫn Chờ cọc 30% (PO số 8).
   Mở thẳng đường dẫn này (kể cả sau reload) vẫn hiện đúng thông báo.
6. /reminders — khách, G7: GET /api/reminders; mỗi nhắc lịch: booking, mốc (vd. "Makeup 13:00 · 24/10/2026"),
   thời điểm gửi, kênh (email, tài khoản), trạng thái email bằng chữ (Đã lên lịch / Đã gửi / Lỗi gửi).
   Rỗng: "Chưa có nhắc lịch nào. Nhắc lịch được tạo sau khi đặt cọc thành công."
7. Nav của khách: thêm "Nhắc lịch".

FRONTEND.md mục 4: /bookings (G7); /bookings/GS-1024 (G7, after G6); /test-payment/PAY-1 (G7, after G7 —
có sau khi bấm Thanh toán cọc); /bookings/GS-1024?payment=PAY-1 (G7, after G7); /reminders (G7); kèm endpoint.

Hoàn thành khi (sau khi đã tạo GS-1024 theo Prompt 12): linh mở /bookings, GS-1024 Chờ cọc 30%, giá 1.800.000đ,
cọc 540.000đ, còn lại 1.260.000đ; thanh toán → trang thử → Thất bại → về booking, thông báo + Thử lại, vẫn Chờ cọc;
Thử lại → Thành công → Đã đặt lịch, không còn nút cọc; /reminders có nhắc lịch GS-1024 kèm trạng thái email;
mở thẳng /test-payment/PAY-9 → thông báo, không trắng; reload ở mọi màn; MOCK_MODE slow/error/empty; 360/768/1280.
In git diff --stat và git diff -- docs/api mock (phải trống). Không commit.

## Prompt 16: G8, việc của nhân viên và upload ảnh xem trước

Đọc CLAUDE.md, docs/api/README.md, 06-bookings.md (GET /api/bookings/:code), 09-jobs.md, 10-photos.md
(upload và GET photos), docs/pa3/po-decisions.md (số 2), docs/pa3/rubric.pdf (G8, tiêu chí 4).

QUY TẮC CHUNG: chỉ sửa trong client/ và FRONTEND.md mục 4. KHÔNG sửa docs/api/ hay mock/.
Chỉ gọi endpoint của 06, 09, 10; thiếu thì DỪNG và báo. Dùng apiFetch, useAuth, useApiData, <DataState>.
Không dữ liệu viết cứng. Không thêm thư viện. Tiếng Việt NFC. Một <h1> mỗi màn, landmark, nút >= 44px.
QUY TẮC FORM: như Prompt 11.

1. /staff/jobs — nhân viên (staff), G8, trang chủ của nhân viên: GET /api/jobs.
   Mỗi việc một <article>: loại việc (Makeup / Chụp ảnh / Chỉnh ảnh), ngày, giờ, nơi (phòng), khách, mã booking,
   ghi chú, trạng thái bằng chữ. Nhóm theo ngày, sắp theo giờ.
   Đổi trạng thái: <select> có <label> "Trạng thái" (Chưa bắt đầu / Đang làm / Hoàn thành) + nút "Lưu"
   → PATCH /api/jobs/:id; cập nhật từ câu trả lời. Đổi trạng thái việc KHÔNG nói gì về trạng thái booking (PO số 2).
   Việc Chụp ảnh / Chỉnh ảnh có <Link> "Thêm ảnh xem trước" → /staff/bookings/:code/photos.
   Rỗng: "Bạn chưa có việc nào được giao."
2. /staff/bookings/:code/photos — nhân viên được giao, G8:
   GET /api/bookings/:code (thông tin buổi chụp) và GET /api/bookings/:code/photos (ảnh đã có).
   Form upload: <label> "Ảnh xem trước (JPG hoặc PNG, tối đa 5 MB)", input type="file"
   accept="image/jpeg,image/png". KIỂM TRA TRƯỚC KHI GỬI theo giới hạn trong 10-photos.md: sai loại hoặc quá 5 MB
   → lỗi cạnh ô, KHÔNG gửi request. Hợp lệ → POST /api/bookings/:code/photos bằng FormData field "file"
   (không đặt Content-Type tay). 400 từ API hiện ở ô file. Thành công → ảnh mới hiện trong danh sách.
   Danh sách ảnh: lưới ảnh có alt, ghi số ảnh. Rỗng: "Chưa có ảnh xem trước."
   403 (không được giao): hiện "Bạn không được giao buổi chụp này."
3. Nav của nhân viên: "Việc của tôi".

FRONTEND.md mục 4: /staff/jobs (G8, mai và tuan); /staff/bookings/GS-1023/photos (G8, tuan); kèm endpoint.

Hoàn thành khi: mai thấy việc makeup GS-1023 (và GS-1024 sau G7); tuan đổi việc chụp GS-1023 sang Đang làm,
reload vẫn Đang làm; tuan chọn file PDF hoặc ảnh > 5 MB → lỗi cạnh ô, log mock KHÔNG có request;
tuan upload PNG nhỏ → ảnh mới xuất hiện; mai mở /staff/bookings/GS-1023/photos → đúng theo API (403 hoặc được xem);
MOCK_MODE slow/error/empty; mở thẳng và reload; 360/768/1280.
In git diff --stat và git diff -- docs/api mock (phải trống). Không commit.

## Prompt 17: G9, gallery, chọn ảnh, trả 70%, Nhận ảnh

Đọc CLAUDE.md, docs/api/README.md, 06-bookings.md, 07-payments.md, 10-photos.md,
docs/pa3/po-decisions.md (số 4, 7, 9), docs/pa3/rubric.pdf (G9, tiêu chí 4).

QUY TẮC CHUNG: chỉ sửa trong client/ và FRONTEND.md mục 4. KHÔNG sửa docs/api/ hay mock/.
Chỉ gọi endpoint của 06, 07, 10; thiếu thì DỪNG và báo. Dùng apiFetch, useAuth, useApiData, <DataState>.
Không dữ liệu viết cứng. Không thêm thư viện. Tiếng Việt NFC. Một <h1> mỗi màn, landmark, nút >= 44px.
Dùng lại trang /test-payment/:id và cách hiện kết quả thanh toán của Prompt 13.

1. /bookings/:code/gallery — khách chủ booking, G9: GET /api/bookings/:code và GET /api/bookings/:code/photos.
   Từ /bookings/:code có <Link> "Xem và chọn ảnh" khi booking Đã đặt lịch hoặc Hoàn thành.
2. Chọn ảnh: lưới ảnh, mỗi ảnh là một checkbox có <label> (ảnh có alt + "Chọn ảnh p-01"), trong <fieldset>
   có <legend>. Bộ đếm "Đã chọn x/30" trong vùng aria-live (30 = limit từ API, không viết cứng).
   Vượt limit → lỗi bằng chữ, không gửi. Nút "Lưu ảnh đã chọn" → PUT /api/bookings/:code/selection;
   400/409 hiện bằng chữ. Được đổi lại cho tới khi trả xong 70% (PO số 9).
   Khi locked = true: checkbox bị khóa và ghi rõ "Danh sách ảnh đã khóa vì bạn đã thanh toán 70%."
3. Trả 70%: khi cọc đã trả, phần còn lại Chưa thanh toán và đã lưu ảnh chọn → nút
   "Thanh toán 70% còn lại (1.260.000đ hoặc số tiền theo API)" → POST /api/bookings/:code/payments {kind "remainder"}
   → redirectUrl → /test-payment/:id → kết quả về /bookings/:code/gallery?payment=<id>.
   Chưa lưu ảnh: nút khóa kèm lý do "Hãy lưu ảnh đã chọn trước khi thanh toán."
   Thất bại: "Thanh toán không thành công, booking vẫn chờ thanh toán 70%." + nút Thử lại (PO số 7).
   Sửa trang /test-payment/:id để quay về đúng nơi theo loại khoản: deposit → /bookings/:code?payment=<id>,
   remainder → /bookings/:code/gallery?payment=<id>.
4. Nhận ảnh: khi có finalLink, hiện link file (mở tab mới, rel="noopener"). Nút "Nhận ảnh" → POST
   /api/bookings/:code/receive → booking Hoàn thành; hiện "Đã nhận ảnh — buổi chụp Hoàn thành."
   Khi chưa đủ điều kiện, nút khóa và ghi lý do: "Cần thanh toán 70% còn lại" và/hoặc
   "Studio chưa gửi link file hoàn thiện". 409 hiện bằng chữ.
5. Rỗng (MOCK_MODE empty): "Studio chưa đưa ảnh xem trước lên."

FRONTEND.md mục 4: /bookings/GS-1023/gallery (G9, bao); /bookings/GS-1023/gallery?payment=PAY-3 (G9, after G9 —
có sau khi bấm thanh toán 70%); kèm endpoint.

Hoàn thành khi (mock vừa khởi động, đăng nhập bao): chọn 31 ảnh → lỗi, không gửi; chọn 30, lưu; thanh toán 70% →
Thất bại → thông báo + Thử lại → Thành công → danh sách khóa; đăng xuất, thao thêm link file (tạm qua đúng endpoint
nếu màn G10 chưa có — hoặc kiểm bước này sau Prompt 16); bao bấm Nhận ảnh → Hoàn thành, và hội thoại c-bao
Hoàn thành; mở thẳng và reload; MOCK_MODE slow/error/empty; 360/768/1280.
In git diff --stat và git diff -- docs/api mock (phải trống). Không commit.

## Prompt 18: G10, admin quản lý booking

Đọc CLAUDE.md, docs/api/README.md, 04-schedule.md, 06-bookings.md, 10-photos.md (final-link),
docs/pa3/po-decisions.md (số 3, 5, 6), docs/pa3/rubric.pdf (G10, tiêu chí 4).

QUY TẮC CHUNG: chỉ sửa trong client/ và FRONTEND.md mục 4. KHÔNG sửa docs/api/ hay mock/.
Chỉ gọi endpoint của 04, 06, 10; thiếu thì DỪNG và báo. Dùng apiFetch, useAuth, useApiData, <DataState>.
Không dữ liệu viết cứng. Không thêm thư viện. Tiếng Việt NFC. Một <h1> mỗi màn, landmark, nút >= 44px.
QUY TẮC FORM: như Prompt 11.

1. /admin/bookings — admin, G10: GET /api/bookings. Bảng (<table>, <caption>, trong khung cuộn ngang ở 360px):
   mã, khách, gói, ngày, trạng thái booking, cọc (Chưa thanh toán / Đã thanh toán), còn lại, đã thu.
   Mã là <Link> tới /admin/bookings/:code. Lọc theo trạng thái trên dữ liệu đã tải.
   Rỗng: "Chưa có booking nào."
2. /admin/bookings/:code — admin, G10: GET /api/bookings/:code. Hiện đủ thông tin như màn khách
   (gói, mốc, người, phòng, giá, các khoản, đã thu, link hội thoại /admin/conversations/:conversationId).
3. Đổi lịch (PO số 5): form Ngày + Giờ bắt đầu chụp → PATCH /api/bookings/:code. Không cần khách đồng ý lại.
   409 trùng lịch: hiện error.reasons và error.suggestions bằng chữ; mỗi gợi ý có nút "Dùng giờ này" điền vào form.
   Thành công: mốc mới hiện ngay, trạng thái booking giữ nguyên. Booking Hoàn thành/Đã hủy: form khóa kèm lý do.
4. Hủy booking (PO số 3): chỉ hiện khi Chờ cọc 30% hoặc Đã đặt lịch. Bấm "Hủy booking" → hiện bước xác nhận
   ngay trên trang (câu cảnh báo + nút "Xác nhận hủy" và "Không hủy") → POST /api/bookings/:code/cancel.
   Thành công: trạng thái Đã hủy, vẫn hiện khoản đã thu, ghi "Hoàn cọc (nếu có) studio tự xử lý ngoài hệ thống."
   409 hiện bằng chữ.
5. Link file hoàn thiện: form <label> "Link file ảnh hoàn thiện" (type="url", phải https://) →
   PUT /api/bookings/:code/final-link; 400 hiện ở ô. Đã có link thì hiện link và cho sửa.
6. Form Booking mới ở Prompt 12: link sau khi tạo booking trỏ đúng /admin/bookings/:code.
7. Nav của admin: "Hội thoại", "Booking".

FRONTEND.md mục 4: /admin/bookings (G10); /admin/bookings/GS-1023 (G10); /admin/bookings/GS-1024 (G10, after G6);
kèm endpoint.

Hoàn thành khi: thao thấy GS-1021…GS-1023 (và GS-1024 sau G6) kèm trạng thái thanh toán; đổi GS-1024 sang 10:00
→ lý do trùng bằng chữ + gợi ý; đổi GS-1022 sang 25/10 15:00 thành công, vẫn Chờ cọc 30%; hủy GS-1022 → Đã hủy,
còn hiện đã thu; GS-1021 không có nút hủy; thêm link file GS-1023 với "ftp://…" → lỗi ở ô, với https → lưu;
mở thẳng và reload; MOCK_MODE slow/error/empty; 360/768/1280.
In git diff --stat và git diff -- docs/api mock (phải trống). Không commit.

## Prompt 19: G11, superadmin

Đọc CLAUDE.md, docs/api/README.md, docs/api/11-admin.md, docs/pa3/po-decisions.md (số 1),
docs/pa3/rubric.pdf (G11, tiêu chí 4).

QUY TẮC CHUNG: chỉ sửa trong client/ và FRONTEND.md mục 4. KHÔNG sửa docs/api/ hay mock/.
Chỉ gọi endpoint của 11; thiếu thì DỪNG và báo. Dùng apiFetch, useAuth, useApiData, <DataState>.
Không dữ liệu viết cứng. Không thêm thư viện. Tiếng Việt NFC. Một <h1> mỗi màn, landmark, nút >= 44px.
QUY TẮC FORM: như Prompt 11.

1. /superadmin/admins — superadmin, G11, trang chủ của superadmin: GET /api/admins.
   Danh sách admin (tên, email, ngày tạo). KHÔNG có nút sửa, xóa, khóa (PO số 1).
   Form "Tạo tài khoản Admin": Họ tên (1–100), Email (type="email"), Mật khẩu (≥ 8 ký tự, type="password")
   → POST /api/admins. 400: lỗi theo từng ô; 409 email trùng: lỗi ở ô Email. Thành công: admin mới hiện ngay
   trong danh sách, form được làm trống, thông báo "Đã tạo tài khoản Admin …" trong vùng aria-live.
   Rỗng: "Chưa có tài khoản Admin nào."
2. /superadmin/settings — superadmin, G11: GET /api/settings.
   Form: Giờ mở cửa, Giờ đóng cửa (type="time"), "Gửi nhắc lịch trước buổi chụp (giờ)" (type="number", 1–168)
   → PUT /api/settings. Kiểm tra trước khi gửi: giờ đóng sau giờ mở, số giờ trong khoảng; 400 theo từng ô.
   Thành công: "Đã lưu cài đặt."
3. Nav của superadmin: "Tài khoản Admin", "Cài đặt".

FRONTEND.md mục 4: /superadmin/admins (G11); /superadmin/settings (G11); kèm endpoint.

Hoàn thành khi: superadmin thấy Thảo; tạo admin mới → hiện ngay; tạo lại cùng email → lỗi ở ô Email; mật khẩu "123"
→ lỗi ở ô; đăng xuất, đăng nhập bằng admin vừa tạo → vào /admin/conversations; đổi giờ đóng cửa 21:00 → lưu,
reload vẫn 21:00; giờ đóng trước giờ mở → lỗi ở ô; thao mở /superadmin/admins → màn không có quyền;
MOCK_MODE slow/error/empty; 360/768/1280.
In git diff --stat và git diff -- docs/api mock (phải trống). Không commit.