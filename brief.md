# Brief — PA#3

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