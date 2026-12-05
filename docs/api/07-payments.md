# Payments — cọc 30%, phần còn lại 70% qua cổng thanh toán thử

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Booking: xem `06-bookings.md`. Mọi số tiền là số nguyên, đơn vị đồng (VND).

## Luồng thanh toán

1. Khách tạo một **lần thanh toán** cho một khoản (`POST /api/bookings/:code/payments`). Máy chủ trả `redirectUrl`.
2. Front end chuyển khách tới `redirectUrl`. Ở PA#3 đây là một route của app, `/test-payment/<id>`, ghi rõ là **thanh toán thử**, có hai nút: thanh toán thành công và thanh toán thất bại.
3. Trang thanh toán thử gửi kết quả (`POST /api/payments/:id/result`) rồi đưa khách về booking.
4. Ở PA#4 chỉ đổi đích của `redirectUrl` sang cổng thật (chế độ sandbox); kết quả do cổng báo về máy chủ. Front end vẫn đọc trạng thái qua `GET /api/payments/:id`.

## Quy tắc chung

- **Khoản tiền** (`kind`): `deposit` = `booking.deposit` (30%), `remainder` = `booking.remainder` (70%). Số tiền do máy chủ lấy từ booking; body không có trường tiền.
- **Mã lần thanh toán** tăng dần, cố định: `PAY-1`, `PAY-2`, `PAY-3`, …
- **Được tạo khi:**
  - `deposit`: booking `Chờ cọc 30%` và khoản cọc `Chưa thanh toán`;
  - `remainder`: booking `Đã đặt lịch`, khoản cọc `Đã thanh toán`, khách đã lưu danh sách ảnh chọn (ít nhất 1 ảnh, `10-photos.md`), và khoản còn lại `Chưa thanh toán`.
  - Khoản đã `Đã thanh toán` → `409` (PO #7). Booking `Đã hủy` hoặc `Hoàn thành` → `409`.
- **Thất bại** (PO #7): lần thanh toán → `Thất bại`; booking **giữ nguyên** trạng thái và khoản vẫn `Chưa thanh toán`. Câu trả lời có `message` để hiển thị:
  `"Thanh toán không thành công, booking vẫn chờ cọc."` (cọc) hoặc `"Thanh toán không thành công, booking vẫn chờ thanh toán 70%."` (phần còn lại). Khách thử lại bằng cách tạo một lần thanh toán mới; **không giới hạn** số lần.
- **Cọc thành công:** lần thanh toán → `Thành công`, khoản cọc → `Đã thanh toán`. Máy chủ **kiểm tra lại người và phòng** ở giờ của booking (như `POST /api/schedule/check`, không tính chính booking này):
  - còn trống → booking `Đã đặt lịch`, **giữ chỗ**, giao việc cho nhân viên (`09-jobs.md`), tạo nhắc lịch (`08-reminders.md`); `slotHeld` = `true`, `reason` = `null`.
  - **đã bị chiếm** (PO #8, R4) — ví dụ hai khách cùng chờ cọc một giờ và khách kia cọc trước: lần thanh toán vẫn `Thành công` và khoản cọc vẫn ghi `Đã thanh toán` (khoản đã nhận được ghi lại), nhưng booking **vẫn `Chờ cọc 30%`**, không giữ chỗ, không giao việc, không tạo nhắc lịch; `slotHeld` = `false`, `reason` nêu lý do bằng chữ (ví dụ `"Tuấn đã có lịch 14:00–16:00 (GS-1025) — giờ này không còn trống."`). Hệ thống không tự hoàn tiền: Admin liên hệ khách, hoàn cọc ngoài hệ thống, hoặc hủy booking (`Đã hủy`) rồi tạo booking mới ở giờ khác. Trường hợp này không có ví dụ chạy được trên mock.
- **Phần còn lại thành công:** khoản còn lại → `Đã thanh toán`; booking **vẫn `Đã đặt lịch`** (chỉ Nhận ảnh mới chuyển `Hoàn thành`); danh sách ảnh đã chọn bị khoá (PO #9, `10-photos.md`).

### Đối tượng `payment`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | `PAY-<n>` |
| `bookingCode` | string | |
| `kind` | string | `deposit` hoặc `remainder` |
| `amount` | integer | số tiền của khoản |
| `status` | string | `Chờ thanh toán`, `Thành công`, `Thất bại` |

## POST /api/bookings/:code/payments

Tạo một lần thanh toán và nhận địa chỉ cổng thanh toán (G7 cọc, G9 phần còn lại).

**Ai được gọi:** `customer` là chủ booking.

**Tham số path:** `code` — string, mã booking.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `kind` | string | có | `deposit` hoặc `remainder` |

Gửi kèm `price`, `deposit`, `remainder`, `paid` hoặc `amount` → `400` trên trường đó (README mục 3, *Trường giá*).

**Thành công — `201 Created`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `payment` | object | `payment` vừa tạo, `Chờ thanh toán` |
| `redirectUrl` | string | `/test-payment/<id>` — route của app (PA#3) |

**Lỗi** — thứ tự `401` → `403` (vai trò) → `404` → `403` (không phải chủ) → `400` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `kind` thiếu, không phải string, hoặc khác `deposit`/`remainder` | `kind` |
| 400 | `VALIDATION` | có trường tiền trong body | tên trường đó |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer`, hoặc khách không phải chủ booking | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 409 | `CONFLICT` | booking `Đã hủy` hoặc `Hoàn thành` | `{}` |
| 409 | `CONFLICT` | khoản đó đã `Đã thanh toán` | `{}` |
| 409 | `CONFLICT` | `deposit` khi booking không `Chờ cọc 30%` | `{}` |
| 409 | `CONFLICT` | `remainder` khi booking không `Đã đặt lịch`, cọc chưa trả, hoặc chưa chọn ảnh | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Linh tạo lần thanh toán cọc cho GS-1024

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"id": "PAY-1", "bookingCode": "GS-1024", "kind": "deposit", "amount": 540000, "status": "Chờ thanh toán"},
 "redirectUrl": "/test-payment/PAY-1"}
```

## GET /api/payments/:id

Một lần thanh toán — trang thanh toán thử và trang kết quả đọc trạng thái ở đây.

**Ai được gọi:** `customer` là chủ booking của lần thanh toán.

**Tham số path:** `id` — string, ví dụ `PAY-1`.

**Thành công — `200 OK`:** `{"payment": payment}`.

**Lỗi** — thứ tự `401` → `403` (vai trò) → `404` → `403` (không phải chủ):

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer`, hoặc không phải chủ booking | `{}` |
| 404 | `NOT_FOUND` | không có lần thanh toán với `id` đó | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: PAY-1 đang chờ

```http
GET /api/payments/PAY-1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment": {"id": "PAY-1", "bookingCode": "GS-1024", "kind": "deposit", "amount": 540000, "status": "Chờ thanh toán"}}
```

## POST /api/payments/:id/result

Trang cổng thanh toán thử gửi kết quả của một lần thanh toán.

**Ai được gọi:** `customer` là chủ booking — trang `/test-payment/<id>` chạy trong app với token của khách. (PA#4: cổng thật báo kết quả cho máy chủ; endpoint này chỉ còn cho chế độ thử.)

**Tham số path:** `id` — string, ví dụ `PAY-1`.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `outcome` | string | có | `success` hoặc `failed` |

**Thành công — `200 OK`** (cả khi `outcome` = `failed`):

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `payment` | object | `payment` sau khi có kết quả (`Thành công` hoặc `Thất bại`) |
| `booking` | object | `{code, status, payments}` của booking sau kết quả; `payments` như `06-bookings.md` |
| `slotHeld` | boolean | booking có đang giữ chỗ sau kết quả không (`true` khi `Đã đặt lịch`) |
| `reason` | string hoặc null | chỉ khi cọc thành công nhưng giờ đã bị chiếm (PO #8): lý do bằng chữ; còn lại `null` |
| `message` | string | câu hiển thị cho khách (xem *Quy tắc chung*) |

**Lỗi** — thứ tự `401` → `403` (vai trò) → `404` → `403` (không phải chủ) → `400` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `outcome` thiếu, không phải string, hoặc khác `success`/`failed` | `outcome` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer`, hoặc không phải chủ booking | `{}` |
| 404 | `NOT_FOUND` | không có lần thanh toán với `id` đó | `{}` |
| 409 | `CONFLICT` | lần thanh toán đã có kết quả (`Thành công` hoặc `Thất bại`) | `{}` |
| 409 | `CONFLICT` | `success` cho một khoản đã `Đã thanh toán` qua lần khác, hoặc booking đã `Đã hủy` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: cọc thất bại — booking vẫn chờ cọc

```http
POST /api/payments/PAY-1/result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome": "failed"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment": {"id": "PAY-1", "bookingCode": "GS-1024", "kind": "deposit", "amount": 540000, "status": "Thất bại"},
 "booking": {"code": "GS-1024", "status": "Chờ cọc 30%",
   "payments": {"deposit": {"amount": 540000, "status": "Chưa thanh toán"}, "remainder": {"amount": 1260000, "status": "Chưa thanh toán"}}},
 "slotHeld": false, "reason": null,
 "message": "Thanh toán không thành công, booking vẫn chờ cọc."}
```

### Ví dụ: gửi kết quả lần hai

```http
POST /api/payments/PAY-1/result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome": "success"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Lần thanh toán PAY-1 đã có kết quả. Hãy tạo lần thanh toán mới.", "fields": {}}}
```

### Ví dụ: thử lại — tạo lần thanh toán mới

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"id": "PAY-2", "bookingCode": "GS-1024", "kind": "deposit", "amount": 540000, "status": "Chờ thanh toán"},
 "redirectUrl": "/test-payment/PAY-2"}
```

### Ví dụ: cọc thành công — GS-1024 Đã đặt lịch, giữ chỗ

```http
POST /api/payments/PAY-2/result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome": "success"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment": {"id": "PAY-2", "bookingCode": "GS-1024", "kind": "deposit", "amount": 540000, "status": "Thành công"},
 "booking": {"code": "GS-1024", "status": "Đã đặt lịch",
   "payments": {"deposit": {"amount": 540000, "status": "Đã thanh toán"}, "remainder": {"amount": 1260000, "status": "Chưa thanh toán"}}},
 "slotHeld": true, "reason": null,
 "message": "Thanh toán thành công. Lịch chụp đã được giữ."}
```

### Ví dụ: cọc đã trả thì không trả lại

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khoản cọc 30% của GS-1024 đã được thanh toán.", "fields": {}}}
```

### Ví dụ: loại khoản không hợp lệ

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "full"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"kind": "Chọn cọc 30% hoặc phần còn lại 70%."}}}
```

### Ví dụ: khách khác không thanh toán được

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền thanh toán booking này.", "fields": {}}}
```

### Ví dụ: chưa chọn ảnh thì chưa trả phần còn lại

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "remainder"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Bạn chưa chọn ảnh, chưa thanh toán được phần còn lại 70%.", "fields": {}}}
```

## Changes

- 2026-12-05 — Ví dụ: tên tài khoản trong `Authorization: Bearer` đổi từ `bao` thành `customer2` (1 chỗ); vẫn là tài khoản Hồ Gia Bảo (`u-bao`), chỉ đổi tên trong ví dụ. Lý do: rubric PA#4 mục *Demo accounts* đặt tên `customer2` cho khách thứ hai; không có mã PO nào quy định.
