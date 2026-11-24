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

