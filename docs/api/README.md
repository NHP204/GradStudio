# GradStudio API — hợp đồng

Đây là nguồn sự thật duy nhất cho mọi request giữa `client/` và máy chủ (mock ở PA#3, Express ở PA#4).
Mỗi tài nguyên có một file riêng trong `docs/api/`; bảng ở mục 6 chỉ tới file đó.

## 1. Base path

Mọi endpoint bắt đầu bằng `/api`. Front end chỉ gọi đường dẫn tương đối (`/api/...`), không bao giờ `http://localhost:3001/...`.

Body của request và câu trả lời là JSON (`Content-Type: application/json`), trừ khi file của endpoint ghi khác (upload `multipart/form-data`).

## 2. Xác thực

- Lấy token bằng `POST /api/auth/login` (xem `01-auth.md`).
- Mọi request cần đăng nhập gửi header:

  ```text
  Authorization: Bearer <token>
  ```

- Ở PA#3 token có dạng `token-<userId>`, ví dụ `token-u-linh`. Token vẫn dùng được sau khi mock khởi động lại.
- Thiếu header, header sai dạng hoặc token không ứng với tài khoản nào → `401 UNAUTHENTICATED`.
- Token hợp lệ nhưng vai trò không được gọi endpoint đó (cột *Vai trò* ở mục 6) → `403 FORBIDDEN`.
- Endpoint có vai trò *Khách vãng lai* không cần header.

Vai trò trong trường `role`: `customer`, `admin`, `staff`, `superadmin`.

## 3. Dạng lỗi chung

Mọi câu trả lời lỗi của toàn bộ API có đúng một dạng:

```json
{
  "error": {
    "code": "VALIDATION",
    "message": "Dữ liệu chưa hợp lệ.",
    "fields": {"email": "Vui lòng nhập email."}
  }
}
```

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `error.code` | string | một trong các mã ở bảng dưới |
| `error.message` | string | câu tiếng Việt hiển thị được cho người dùng |
| `error.fields` | object | luôn có; với `VALIDATION` mỗi khoá là tên trường của body/query, giá trị là thông báo cho trường đó; các mã khác là `{}` |

| `code` | HTTP | Khi nào |
|---|---|---|
| `VALIDATION` | 400 Bad Request | body/query thiếu trường bắt buộc, sai kiểu, vượt giới hạn, hoặc body không phải JSON |
| `UNAUTHENTICATED` | 401 Unauthorized | chưa đăng nhập, token sai; hoặc sai email/mật khẩu khi đăng nhập |
| `FORBIDDEN` | 403 Forbidden | đã đăng nhập nhưng vai trò hoặc chủ sở hữu không khớp |
| `NOT_FOUND` | 404 Not Found | không có tài nguyên với id đó, hoặc đường dẫn không có trong bảng |
| `CONFLICT` | 409 Conflict | hành động trái trạng thái hiện tại (trùng lịch, đã thanh toán, đã khoá…) |
| `TOO_LARGE` | 413 Payload Too Large | file tải lên vượt giới hạn (ảnh xem trước: 5 MB); `fields.file` nêu giới hạn (`10-photos.md`) |
| `SERVER` | 500 Internal Server Error | lỗi máy chủ; mock trả lỗi này cho mọi request trừ đăng nhập khi `MOCK_MODE=error` |

**409 trùng lịch hoặc ngoài giờ mở cửa.** Khi một thao tác bị từ chối vì người hoặc phòng bận, hoặc vì lịch nằm ngoài giờ mở cửa (C4), `error` có thêm hai trường (ngoài `code`, `message`, `fields`):

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `error.reasons` | array of string | câu tiếng Việt, như `reasons` của `POST /api/schedule/check`: câu giờ mở cửa (ví dụ `"Thứ Bảy studio mở 07:30–20:00 — khung chụp 19:00–21:00 nằm ngoài giờ mở cửa."`) đứng trước, rồi mỗi người/phòng bận một câu |
| `error.suggestions` | array | giờ trống thay thế, cùng dạng `suggestions` của `POST /api/schedule/check` (`04-schedule.md`) |

Áp dụng cho `POST /api/conversations/:id/proposals` (`05-proposals.md`), `PATCH /api/bookings/:code` (`06-bookings.md`), và `POST /api/bookings` khi giờ của đề xuất nằm ngoài giờ mở cửa hiện tại (`suggestions` = `[]`). Giờ mở cửa tách ngày thường và cuối tuần (`11-admin.md`); khung giờ là nửa mở `[start, end)`; không chặn lịch trong quá khứ (`04-schedule.md`). Mọi lỗi khác, kể cả 409 khác, chỉ có `code`, `message`, `fields`.

**Trường giá.** Giá do máy chủ tính theo gói (PO #6, R3). Body của `POST /api/booking-requests`, `POST /api/bookings` và `PATCH /api/bookings/:code` không nhận `price`, `deposit`, `remainder`, `paid`: gửi kèm trường nào → `400 VALIDATION`, `fields.<tên trường>` = `"Giá do hệ thống tính theo gói."`. Body của `POST /api/bookings/:code/payments` cũng không nhận các trường đó và `amount`: số tiền gửi VNPay lấy từ booking.

Mã thành công: `200 OK` cho đọc và cập nhật, `201 Created` khi tạo mới.

## 4. Status values

Giá trị trạng thái được gửi đúng nguyên văn chuỗi tiếng Việt dưới đây (có dấu, có khoảng trắng). Front end hiển thị đúng chuỗi này, không tự đổi tên.

**Hội thoại** (`conversation.status`) — hệ thống tự chuyển, Admin không đặt tay (PO #4):

| Giá trị | Khi nào |
|---|---|
| `Chưa trả lời` | khách vừa gửi tin, Admin chưa trả lời |
| `Đang tư vấn` | Admin trả lời lần đầu; hoặc quay về từ `Đã chốt lịch` khi hội thoại chưa có booking và Admin gửi đề xuất mới (C5) |
| `Đã chốt lịch` | khách đồng ý giờ đề xuất mới nhất; giữ nguyên tới khi booking gắn với hội thoại thành Hoàn thành, kể cả khi booking đó `Đã hủy` (A2). Ngoại lệ duy nhất: chưa có booking và Admin gửi đề xuất mới → `Đang tư vấn` (C5) |
| `Hoàn thành` | booking gắn với hội thoại thành `Hoàn thành` (sau Nhận ảnh) |

Một hội thoại gắn tối đa một booking (A2); một khách có thể có nhiều hội thoại (C6). Tin của khách được nối vào hội thoại nào: `03-conversations.md`, *Quy tắc chung*.

**Đề xuất giờ** (`proposal.status`, `05-proposals.md`) — đề xuất mới thay đề xuất cũ; chỉ đề xuất mới nhất trả lời được (B3):

| Giá trị | Khi nào |
|---|---|
| `Chờ khách trả lời` | Admin vừa tạo |
| `Đã đồng ý` | khách trả lời `accept` |
| `Đã từ chối` | khách trả lời `decline`; hội thoại giữ `Đang tư vấn` (A3) |
| `Đã thay thế` | Admin tạo đề xuất mới trong cùng hội thoại khi đề xuất này còn `Chờ khách trả lời` hoặc đã `Đã đồng ý` mà chưa có booking (B3, C5); trả lời nó → `409` |

**Booking** (`booking.status`):

| Giá trị | Khi nào |
|---|---|
| `Chờ cọc 30%` | Admin vừa tạo booking; chưa giữ chỗ |
| `Đã đặt lịch` | cọc 30% thành công và kiểm tra lại tài nguyên không trùng; giữ chỗ |
| `Hoàn thành` | khách bấm Nhận ảnh khi đã trả đủ và có link ảnh hoàn thiện (R6) |
| `Đã hủy` | Admin hủy khi booking đang `Chờ cọc 30%` hoặc `Đã đặt lịch` (PO #3) |

Chỉ các bước trên đổi trạng thái booking: `Chờ cọc 30%` → `Đã đặt lịch` qua cọc thành công hoặc đổi giờ theo C1 (`06-bookings.md`, `07-payments.md`); `Đã đặt lịch` → `Hoàn thành` qua Nhận ảnh. Trả 70% chỉ khi việc Chụp ảnh `Hoàn thành` và đã lưu ảnh chọn (A1); thêm link ảnh hoàn thiện chỉ khi đã trả đủ và việc Chỉnh ảnh `Hoàn thành` (C11). Mọi bước nhảy trạng thái khác → `409` (R6).

**Việc được giao** (`job.status`) — dùng chung cho makeup, chụp ảnh, chỉnh ảnh (PO #2):

| Giá trị |
|---|
| `Chưa bắt đầu` |
| `Đang làm` |
| `Hoàn thành` |

**Khoản thanh toán của booking** (`booking.payments.deposit.status`, `booking.payments.remainder.status`) — cho từng khoản cọc 30% và còn lại 70%:

| Giá trị |
|---|
| `Chưa thanh toán` |
| `Đã thanh toán` |

**Lần thanh toán** (`payment.status`, `07-payments.md`) — một lần khách mở cổng thanh toán cho một khoản; một khoản có thể có nhiều lần (thử lại sau thất bại):

| Giá trị | Khi nào |
|---|---|
| `Chờ thanh toán` | vừa tạo, chưa có kết quả từ VNPay, chưa quá `expiresAt` (15 phút theo đồng hồ thật, C2) |
| `Thành công` | kết quả VNPay có chữ ký đúng báo thành công; khoản tương ứng của booking thành `Đã thanh toán` |
| `Thất bại` | kết quả VNPay có chữ ký đúng báo thất bại (kể cả khách bấm Hủy), **hoặc** quá `expiresAt` mà chưa có kết quả (C2); booking giữ nguyên (PO #7) |

**Email nhắc lịch** (`reminder.emailStatus`, `08-reminders.md`):

| Giá trị | Khi nào |
|---|---|
| `Đã lên lịch` | nhắc lịch đã tạo, hiện trong tài khoản, email chưa gửi — kể cả khi `sendAt` đã qua mà chưa tới lần chạy `npm run reminders` kế tiếp (C12) |
| `Đã gửi` | email đã gửi đi; mỗi nhắc gửi đúng một lần (R9) |
| `Gửi lỗi` | gửi email không thành công; nhắc vẫn hiện trong tài khoản, không tự gửi lại (C13) |

## 5. Thứ tự file

`contract-check` gửi file này trước, rồi các file khác theo thứ tự chữ cái, từ trên xuống. Các file được đánh số (`01-auth.md`, `02-…`) theo thứ tự của luồng G1–G11.

**Mỗi file chạy trên seed mới** (PA#4): máy chấm chạy `npm run seed` và khởi động lại server trước mỗi file. Vì vậy mỗi file tự đủ: ví dụ nào cần trạng thái mà seed không có thì file đó **bắt đầu bằng các request tạo trạng thái ấy qua API** (mục *Chuẩn bị trạng thái* ở đầu file, mỗi request có câu trả lời), và dòng `## Changes` của file ghi rõ. Bước chỉ cổng thanh toán tạo được (kết quả VNPay có chữ ký) không tạo bằng request được: file thể hiện bước đó bằng các lần bị từ chối và ghi rõ.

**Mã do máy chủ tạo, trên seed mới** — để các file viết sẵn được đường dẫn:
- seed **không có đề xuất giờ nào**: đề xuất đầu tiên tạo qua API là `p-1`, tiếp theo `p-2`, …;
- booking mới tiếp theo là `GS-1024` (số sau mã lớn nhất của seed, `GS-1023`);
- seed **không có lần thanh toán nào**: lần đầu tiên là `PAY-1` (`07-payments.md`);
- việc tạo khi booking sang `Đã đặt lịch` có `id` `j-<số booking>-makeup`, `-shoot`, `-edit` (`09-jobs.md`).
- tin nhắn mới trong hội thoại `c-<x>` có `id` `m-<x>-<số tiếp theo>` (seed: `c-linh` có `m-linh-1`, `m-linh-2`, nên tin đầu tiên tạo qua API là `m-linh-3`); seed không có yêu cầu đặt chụp nào, yêu cầu đầu tiên là `br-1`;
- ảnh tải lên lấy số tiếp theo của booking (GS-1023: `p-41`, `p-42`, …); Admin mới có `id` `u-<phần trước @ của email>`.

**Giá trị trong khối answer** là đúng những gì máy chủ trả khi file đó **chạy một mình trên seed mới** (không theo lần chạy nối tiếp nhiều file). Giá trị máy chủ tự tạo mà không đoán chắc được — thời điểm tạo (`sentAt`, `createdAt`, `answeredAt`, `updatedAt` của thứ vừa tạo/đổi), `expiresAt`, `redirectUrl`, `vnp_TxnRef`, `id` của hội thoại mới và tin trong hội thoại mới, câu `message` có chứa giờ hết hạn — ghi `…`.

Dữ liệu ban đầu dùng trong các ví dụ: GS-1020…GS-1023, các hội thoại `c-linh`, `c-khoa`, `c-han`, `c-trang`, `c-bao`, `c-bao-cv`, `c-hoanganh` (`03-conversations.md`, `06-bookings.md`, `10-photos.md`). GS-1024 **không** có trong seed.

## 6. Bảng endpoint

34 endpoint. "chủ" = chỉ khách là chủ hội thoại / booking của tài nguyên đó.

| Method | Path | Vai trò | Bước | File |
|---|---|---|---|---|
| `GET` | `/api/health` | Khách vãng lai (không cần token; dùng để kiểm server đã chạy) | — | [README.md](README.md) mục 7 |
| `POST` | `/api/auth/login` | Khách vãng lai | G2 | [01-auth.md](01-auth.md) |
| `GET` | `/api/auth/me` | customer, admin, staff, superadmin | G2 | [01-auth.md](01-auth.md) |
| `GET` | `/api/catalogue` | Khách vãng lai | G1 | [02-catalogue.md](02-catalogue.md) |
| `GET` | `/api/conversations` | customer (của mình), admin | G3, G4 | [03-conversations.md](03-conversations.md) |
| `GET` | `/api/conversations/:id` | customer (chủ), admin | G3, G4 | [03-conversations.md](03-conversations.md) |
| `POST` | `/api/conversations/:id/messages` | customer (chủ), admin | G3, G4 | [03-conversations.md](03-conversations.md) |
| `POST` | `/api/messages` | customer | G3 | [03-conversations.md](03-conversations.md) |
| `POST` | `/api/booking-requests` | customer | G3 | [03-conversations.md](03-conversations.md) |
| `GET` | `/api/schedule` | admin | G5 | [04-schedule.md](04-schedule.md) |
| `POST` | `/api/schedule/check` | admin | G5 | [04-schedule.md](04-schedule.md) |
| `POST` | `/api/conversations/:id/proposals` | admin | G5 | [05-proposals.md](05-proposals.md) |
| `POST` | `/api/proposals/:id/answer` | customer (chủ) | G6 | [05-proposals.md](05-proposals.md) |
| `POST` | `/api/bookings` | admin | G6 | [06-bookings.md](06-bookings.md) |
| `GET` | `/api/bookings` | customer (của mình), admin | G7, G10 | [06-bookings.md](06-bookings.md) |
| `GET` | `/api/bookings/:code` | customer (chủ), admin, staff (được giao) | G7, G10 | [06-bookings.md](06-bookings.md) |
| `PATCH` | `/api/bookings/:code` | admin | G10 | [06-bookings.md](06-bookings.md) |
| `POST` | `/api/bookings/:code/cancel` | admin | G10 | [06-bookings.md](06-bookings.md) |
| `POST` | `/api/bookings/:code/payments` | customer (chủ) | G7, G9 | [07-payments.md](07-payments.md) |
| `GET` | `/api/payments/:id` | customer (chủ) | G7, G9 | [07-payments.md](07-payments.md) |
| `POST` | `/api/payments/vnpay-return` | Khách vãng lai (không cần token; chữ ký VNPay là bằng chứng) | G7, G9 | [07-payments.md](07-payments.md) |
| `GET` | `/api/reminders` | customer (của mình) | G7 | [08-reminders.md](08-reminders.md) |
| `GET` | `/api/jobs` | staff (của mình) | G8 | [09-jobs.md](09-jobs.md) |
| `PATCH` | `/api/jobs/:id` | staff (được giao) | G8 | [09-jobs.md](09-jobs.md) |
| `POST` | `/api/bookings/:code/photos` | staff (được giao) | G8 | [10-photos.md](10-photos.md) |
| `GET` | `/api/bookings/:code/photos` | customer (chủ), staff (được giao), admin | G8, G9 | [10-photos.md](10-photos.md) |
| `GET` | `/api/bookings/:code/photos/:photoId/file` | customer (chủ), staff (được giao), admin | G8, G9 | [10-photos.md](10-photos.md) |
| `PUT` | `/api/bookings/:code/selection` | customer (chủ) | G9 | [10-photos.md](10-photos.md) |
| `PUT` | `/api/bookings/:code/final-link` | admin | G10 | [10-photos.md](10-photos.md) |
| `POST` | `/api/bookings/:code/receive` | customer (chủ) | G9 | [10-photos.md](10-photos.md) |
| `GET` | `/api/admins` | superadmin | G11 | [11-admin.md](11-admin.md) |
| `POST` | `/api/admins` | superadmin | G11 | [11-admin.md](11-admin.md) |
| `GET` | `/api/settings` | superadmin | G11 | [11-admin.md](11-admin.md) |
| `PUT` | `/api/settings` | superadmin | G11 | [11-admin.md](11-admin.md) |

## 7. Kiểm tra server

### GET /api/health

Cho biết server đã chạy và kết nối được CSDL. Script chấm chạy từng file trên seed mới gọi endpoint này để chờ server sẵn sàng sau khi khởi động lại.

**Ai được gọi:** mọi người, không cần `Authorization`.

**Tham số:** không có. **Body:** không có.

**Thành công — `200 OK`:** `{"status": "ok"}`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 500 | `SERVER` | server chạy nhưng không kết nối được CSDL | `{}` |

### Ví dụ: server đã chạy

```http
GET /api/health
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status": "ok"}
```

## Changes

- 2026-11-24 — Bảng endpoint: thêm 10 dòng cho các endpoint đã mô tả trong 02–05 và `POST /api/bookings`. Lý do: contract-check FAIL mọi ví dụ có endpoint không nằm trong bảng. Chưa có front end gọi các endpoint này.
- 2026-12-05 — Mục 4, Hội thoại: `Đã chốt lịch` giữ nguyên kể cả khi booking `Đã hủy`, ngoại lệ C5 (chưa có booking + Admin gửi đề xuất mới → `Đang tư vấn`); thêm câu "một hội thoại gắn tối đa một booking, một khách có thể có nhiều hội thoại". Lý do: PO PA#4 A2, C5, C6.
- 2026-12-05 — Mục 4: thêm mục **Đề xuất giờ** (`proposal.status`) với 4 giá trị, có giá trị mới `Đã thay thế`; bảng này trước chỉ có trong `05-proposals.md`. Lý do: PO PA#4 A3, B3, C5.
- 2026-12-05 — Mục 6: thêm `POST /api/messages` (customer, G3) — khách gửi tin chat từ trang dịch vụ, không chọn hội thoại; 31 → 32 endpoint. Lý do: PO PA#4 A5, B2, C6. Quyết định của nhóm khi áp dụng A5/C6 (không phải nguyên văn PO): tách endpoint riêng cho tin không chọn hội thoại; `POST /api/booking-requests` giữ nguyên, không có `conversationId`.
- 2026-12-05 — Mục 3: "409 trùng lịch" mở rộng thành "409 trùng lịch hoặc ngoài giờ mở cửa"; `reasons` có câu giờ mở cửa bằng chữ đứng trước; áp dụng thêm cho `POST /api/bookings` (chỉ giờ mở cửa, `suggestions` = `[]`); ghi khung nửa mở, giờ mở cửa tách ngày thường/cuối tuần, không chặn lịch quá khứ. Lý do: PO PA#4 C4.
- 2026-12-05 — Mục 6: **bỏ** `POST /api/payments/:id/result` (cổng thanh toán thử), **thêm** `POST /api/payments/vnpay-return` (không cần token, chữ ký VNPay là bằng chứng); vẫn 32 endpoint. Lý do: rubric PA#4 R8 (cổng thật ở chế độ sandbox, máy chủ xác nhận bằng chữ ký); quyết định của nhóm (đã chốt) về việc không cần token.
- 2026-12-05 — Mục 4, *Lần thanh toán*: `Chờ thanh toán` có hạn 15 phút theo đồng hồ thật; `Thất bại` gồm cả quá hạn mà chưa có kết quả; kết quả chỉ tính khi chữ ký VNPay đúng. Mục 3, *Trường giá*: body tạo lần thanh toán không nhận trường tiền và `amount`. Lý do: PO PA#4 C2; rubric PA#4 R3, R8.
- 2026-12-05 — Mục 3: thêm mã lỗi `TOO_LARGE` → `413 Payload Too Large` (upload ảnh quá 5 MB, `fields.file`). Lý do: rubric PA#4 S5 (413 hoặc 400); quyết định của nhóm (đã chốt) dùng mã riêng.
- 2026-12-05 — Mục 4, Booking: ghi rõ các bước đổi trạng thái hợp lệ (cọc / đổi giờ C1, Nhận ảnh khi đã trả đủ và có link), điều kiện trả 70% và thêm link; mọi bước nhảy khác → `409`. Lý do: rubric PA#4 R6; PO PA#4 A1, C1, C11.
- 2026-12-05 — Mục 6: thêm `GET /api/bookings/:code/photos/:photoId/file` (customer chủ, staff được giao, admin); 32 → 33 endpoint. Lý do: rubric PA#4 S4, S5 (file ảnh chỉ người được phép mở, luôn trả kiểu ảnh).
- 2026-12-05 — Mục 4, *Email nhắc lịch*: đổi `Lỗi gửi` → `Gửi lỗi`; `Đã lên lịch` gồm cả nhắc đã đến hạn mà chưa tới lần chạy `npm run reminders` kế tiếp; `Đã gửi` chỉ một lần; `Gửi lỗi` không tự gửi lại. Lý do: PO PA#4 C12, C13; rubric R9.
- 2026-12-05 — Mục 5: ghi rõ máy chấm seed lại và khởi động lại server trước mỗi file, mỗi file tự tạo trạng thái thiếu qua API ở đầu file; mã do máy chủ tạo trên seed mới (đề xuất bắt đầu `p-1`, booking mới `GS-1024`, lần thanh toán `PAY-1`, `id` việc `j-<số>-…`); seed không có đề xuất và lần thanh toán nào. Lý do: rubric PA#4 (chấm mỗi file trên seed mới; bước chỉ cổng tạo được thể hiện bằng lần bị từ chối).
- 2026-12-05 — Mục 5: thêm quy ước `id` tin nhắn (`m-<x>-<số tiếp theo>`), yêu cầu đặt chụp (`br-1`…), ảnh tải lên, Admin mới; ghi rõ giá trị trong khối answer là của file chạy một mình trên seed mới, giá trị không đoán chắc được ghi `…`. Lý do: rubric PA#4 (seed lại trước mỗi file; ví dụ phải đúng câu trả lời của server).
- 2026-12-05 — Mục 6: thêm `GET /api/health` (Khách vãng lai, không cần token) — endpoint kiểm tra server đã chạy, để script chạy từng file trên seed mới chờ server sẵn sàng sau khi khởi động lại; 33 → 34 endpoint. Thêm mục 7 *Kiểm tra server* với ví dụ `GET /api/health` → `200` `{"status": "ok"}` (đúng body server trả). Lý do: rubric PA#4 — máy chấm seed lại và khởi động lại server trước mỗi file.
