# Photos — ảnh xem trước, chọn ảnh, link file, Nhận ảnh

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Booking: `06-bookings.md`. Thanh toán: `07-payments.md`.

## Quy tắc chung

- **Ảnh xem trước** do nhân viên được giao trong booking (có ít nhất một việc của booking, `09-jobs.md`) tải lên, khi booking `Đã đặt lịch`.
- **Giới hạn chọn** (`limit`) = `editedPhotos` của gói (GS-1023: 30).
- **Chọn ảnh** (PO #9): khách lưu cả danh sách mỗi lần, đổi được nhiều lần, tối đa `limit` ảnh, cho tới khi phần còn lại 70% `Đã thanh toán`. Sau đó danh sách **bị khoá** (`locked: true`); đổi → `409`.
- **Link file hoàn thiện:** Admin thêm hoặc thay khi booking chưa `Đã hủy`.
- **Nhận ảnh:** khách bấm khi phần còn lại `Đã thanh toán` **và** booking đã có `finalLink`. Thành công → booking `Hoàn thành`, hội thoại gắn với booking `Hoàn thành` (PO #4).
- Ảnh mẫu trong mock là hình minh hoạ, không ảnh người thật; mỗi ảnh có `alt`.
- **Trả 70%** cần kết quả thành công có chữ ký thật của VNPay (`07-payments.md`), nên trong file này chỉ thể hiện bằng các lần bị từ chối. Các ví dụ cần booking đã trả đủ (khoá ảnh, thêm link, Nhận ảnh) dùng **GS-1020** của dữ liệu ban đầu.

### Dữ liệu ban đầu dùng trong file này

Ngoài GS-1023 (Bảo, Kỷ yếu lớp, `Đã đặt lịch`, cọc `Đã thanh toán`, 70% `Chưa thanh toán`, 40 ảnh `p-01`…`p-40`, chưa chọn ảnh), dữ liệu ban đầu có **GS-1020** — booking thứ hai của `customer2` (Hồ Gia Bảo), đã trả đủ, chưa nhận ảnh:

| Mục | Giá trị |
|---|---|
| Booking | `GS-1020`, `Đã đặt lịch`, Gói Chân dung CV (`pkg-cv-co-ban`, 60 phút, 5 ảnh chỉnh, 690.000đ), `shootType` `Chân dung CV`, không extras |
| Lịch | 17/10/2026 (Thứ Bảy), chụp 09:00–10:00, thợ chụp Hà (`u-ha`), Phòng A |
| Thanh toán | cọc 207.000đ và 70% 483.000đ đều `Đã thanh toán` (`paid` = 690.000); không có lần thanh toán `PAY-n` nào |
| Hội thoại | `c-bao-cv` riêng của Bảo, `Đã chốt lịch`, `bookingId` = `GS-1020`, tin mới nhất lúc `2026-10-12T21:00:00+07:00` |
| Việc | `j-1020-shoot` và `j-1020-edit`, cả hai của Hà, cả hai `Hoàn thành` |
| Ảnh xem trước | 8 ảnh `p-1020-01`…`p-1020-08` (hình minh hoạ) |
| Ảnh chọn | `p-1020-01`…`p-1020-05` (đủ 5), `locked: true` |
| Link file | `finalLink` = `null` |
| Nhắc lịch | `r-GS-1020`, `Đã gửi` (`08-reminders.md`) |

### Đối tượng `photo`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | `p-01`, `p-02`, … ; ảnh tải lên lấy số tiếp theo (`p-41`). Ảnh của GS-1020 trong dữ liệu ban đầu: `p-1020-01`…`p-1020-08` |
| `url` | string | đường dẫn tương đối tới ảnh xem trước |
| `alt` | string | mô tả ảnh |

### Đối tượng `gallery`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `limit` | integer | số ảnh tối đa được chọn |
| `selected` | array of string | `id` các ảnh đã chọn, theo thứ tự khách gửi |
| `locked` | boolean | `true` khi phần còn lại đã thanh toán |
| `photos` | array | các `photo`, theo `id` |

## POST /api/bookings/:code/photos

Nhân viên tải một ảnh xem trước lên booking (G8).

**Ai được gọi:** `staff` được giao trong booking.

**Tham số path:** `code` — string, mã booking.

**Body** (`multipart/form-data`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `file` | file | có | `image/jpeg` hoặc `image/png` (theo `Content-Type` của phần `file`); tối đa 5 MB (5 × 1024 × 1024 byte) |
| `alt` | string | không | tối đa 200 ký tự; mặc định `"Ảnh xem trước <id>"` |

Mock có thể bỏ qua nội dung file; `url` của ảnh tải lên trỏ tới một hình minh hoạ giữ chỗ. PA#4 lưu file thật.

**Thành công — `201 Created`:** `{"photo": photo}`.

**Lỗi** — thứ tự `401` → `403` (vai trò) → `404` → `403` (không được giao) → `400` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | không phải `multipart/form-data`, hoặc thiếu phần `file` | `file` |
| 400 | `VALIDATION` | `file` không phải `image/jpeg`/`image/png` | `file` |
| 400 | `VALIDATION` | `file` lớn hơn 5 MB | `file` |
| 400 | `VALIDATION` | `alt` quá 200 ký tự | `alt` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `staff`, hoặc nhân viên không được giao trong booking | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 409 | `CONFLICT` | booking không `Đã đặt lịch` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Tuấn tải ảnh PNG 300 KB lên GS-1023

```sh
curl -i http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:anh-41.png:300KB}};type=image/png"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"photo": {"id": "p-41", "url": "/illustrations/previews/placeholder.svg", "alt": "Ảnh xem trước p-41"}}
```

### Ví dụ: file PDF bị từ chối

```sh
curl -i http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:bao-gia.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"file": "Chỉ nhận ảnh JPEG hoặc PNG."}}}
```

### Ví dụ: ảnh quá 5 MB

```sh
curl -i http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:anh-lon.png:6MB}};type=image/png"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"file": "Ảnh tối đa 5 MB."}}}
```

## GET /api/bookings/:code/photos

Bộ ảnh xem trước của booking (G8, G9).

**Ai được gọi:** `customer` là chủ booking; `staff` được giao trong booking; `admin`.

**Tham số path:** `code` — string.

**Thành công — `200 OK`:** `gallery`. Khi `MOCK_MODE=empty`: `selected` và `photos` là `[]`.

**Lỗi** — thứ tự `401` → `403` (`superadmin`) → `404` → `403` (không phải chủ / không được giao):

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | `superadmin`; khách không phải chủ booking; nhân viên không được giao | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Bảo xem bộ ảnh GS-1023

41 ảnh (40 ảnh ban đầu và `p-41` vừa tải lên); `…` thay cho các ảnh sau ảnh đầu tiên.

```http
GET /api/bookings/GS-1023/photos
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"limit": 30, "selected": [], "locked": false,
 "photos": [{"id": "p-01", "url": "/illustrations/previews/p-01.svg", "alt": "Ảnh xem trước số 01 của GS-1023 (hình minh hoạ)"}, …]}
```

## PUT /api/bookings/:code/selection

Khách lưu danh sách ảnh chọn để chỉnh (G9). Danh sách mới thay hẳn danh sách cũ.

**Ai được gọi:** `customer` là chủ booking.

**Tham số path:** `code` — string.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `photoIds` | array of string | có | 1 tới `limit` phần tử; không lặp; mỗi `id` là ảnh của booking này |

**Thành công — `200 OK`:** `{limit, selected, locked}` (như `gallery`, không có `photos`).

**Lỗi** — thứ tự `401` → `403` (vai trò) → `404` → `403` (không phải chủ) → `400` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `photoIds` thiếu, không phải mảng, rỗng, quá `limit`, có `id` lặp hoặc không thuộc booking | `photoIds` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer`, hoặc không phải chủ booking | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 409 | `CONFLICT` | danh sách đã khoá (phần còn lại đã thanh toán, PO #9), hoặc booking không `Đã đặt lịch` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: chọn 31 ảnh — quá giới hạn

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

### Ví dụ: chọn đúng 30 ảnh

```http
PUT /api/bookings/GS-1023/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": ["p-01", "p-02", "p-03", "p-04", "p-05", "p-06", "p-07", "p-08", "p-09", "p-10", "p-11", "p-12", "p-13", "p-14", "p-15", "p-16", "p-17", "p-18", "p-19", "p-20", "p-21", "p-22", "p-23", "p-24", "p-25", "p-26", "p-27", "p-28", "p-29", "p-30"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"limit": 30,
 "selected": ["p-01", "p-02", "p-03", "p-04", "p-05", "p-06", "p-07", "p-08", "p-09", "p-10", "p-11", "p-12", "p-13", "p-14", "p-15", "p-16", "p-17", "p-18", "p-19", "p-20", "p-21", "p-22", "p-23", "p-24", "p-25", "p-26", "p-27", "p-28", "p-29", "p-30"],
 "locked": false}
```

## POST /api/bookings/:code/receive

Khách bấm Nhận ảnh (G9).

**Ai được gọi:** `customer` là chủ booking.

**Tham số path:** `code` — string. **Body:** không có (body gửi kèm bị bỏ qua).

**Thành công — `200 OK`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `booking` | object | `booking` (`06-bookings.md`) với `status` = `Hoàn thành` |
| `conversation` | object | `{id, status, updatedAt}` của hội thoại gắn với booking, `status` = `Hoàn thành` |

**Lỗi** — thứ tự `401` → `403` (vai trò) → `404` → `403` (không phải chủ) → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer`, hoặc không phải chủ booking | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 409 | `CONFLICT` | phần còn lại chưa `Đã thanh toán`, hoặc chưa có `finalLink` — `message` nêu đủ điều còn thiếu | `{}` |
| 409 | `CONFLICT` | booking đã `Hoàn thành` hoặc `Đã hủy` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: chưa nhận được — chưa trả phần còn lại, chưa có link

```http
POST /api/bookings/GS-1023/receive
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Chưa nhận ảnh được: chưa thanh toán phần còn lại 70% và studio chưa thêm link file hoàn thiện.", "fields": {}}}
```

### Ví dụ (chuẩn bị): Tuấn cập nhật việc chụp GS-1023 Hoàn thành

Trả 70% cần việc chụp ảnh `Hoàn thành` và đã lưu ảnh chọn (A1, `07-payments.md`). Dữ liệu ban đầu có việc chụp GS-1023 `Chưa bắt đầu`, nên request này tạo trạng thái đó qua API (`PATCH /api/jobs/:id`, `09-jobs.md`). Ảnh chọn đã lưu ở ví dụ "chọn đúng 30 ảnh" phía trên.

```http
PATCH /api/jobs/j-1023-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "Hoàn thành"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"job": {"id": "j-1023-shoot", "bookingCode": "GS-1023", "kind": "Chụp ảnh", "date": "2026-10-24", "start": "10:00", "end": "12:00", "place": "Phòng A",
   "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "note": "Chụp kỷ yếu lớp 12A3 — Gói Kỷ yếu lớp · 35 học sinh.", "status": "Hoàn thành"},
 "booking": {"code": "GS-1023", "status": "Đã đặt lịch"}}
```

### Ví dụ: Bảo tạo lần thanh toán phần còn lại cho GS-1023

`POST /api/bookings/:code/payments` và `POST /api/payments/vnpay-return` được mô tả trong `07-payments.md`. Trên seed mới đây là lần thanh toán đầu tiên (`PAY-1`).

```http
POST /api/bookings/GS-1023/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "remainder"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"id": "…", "bookingCode": "GS-1023", "kind": "remainder", "amount": 8575000, "status": "Chờ thanh toán", "expiresAt": "…"},
 "redirectUrl": "…"}
```

### Ví dụ: kết quả 70% thiếu chữ ký — bị từ chối

Kết quả thành công cần chữ ký thật của VNPay nên chỉ thể hiện bằng các lần bị từ chối; GS-1023 giữ nguyên 70% `Chưa thanh toán`, danh sách ảnh chưa khoá.

```http
POST /api/payments/vnpay-return
Content-Type: application/json

{"params": {"vnp_Amount": "857500000", "vnp_BankCode": "NCB", "vnp_OrderInfo": "Thanh toan 70% GS-1023", "vnp_PayDate": "20261023150000", "vnp_ResponseCode": "00", "vnp_TmnCode": "DEMOTMN1", "vnp_TransactionNo": "14000002", "vnp_TransactionStatus": "00", "vnp_TxnRef": "PAY-1-1792742400000"}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"vnp_SecureHash": "Thiếu chữ ký VNPay."}}}
```

### Ví dụ: kết quả 70% chữ ký sai — bị từ chối, không đổi gì

```http
POST /api/payments/vnpay-return
Content-Type: application/json

{"params": {"vnp_Amount": "857500000", "vnp_BankCode": "NCB", "vnp_OrderInfo": "Thanh toan 70% GS-1023", "vnp_PayDate": "20261023150000", "vnp_ResponseCode": "00", "vnp_TmnCode": "DEMOTMN1", "vnp_TransactionNo": "14000002", "vnp_TransactionStatus": "00", "vnp_TxnRef": "PAY-1-1792742400000", "vnp_SecureHashType": "HmacSHA512", "vnp_SecureHash": "deadbeef"}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"vnp_SecureHash": "Chữ ký VNPay không hợp lệ."}}}
```

### Ví dụ: đổi danh sách sau khi đã trả 70% — GS-1020 bị khoá

```http
PUT /api/bookings/GS-1020/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": ["p-1020-04", "p-1020-05", "p-1020-06", "p-1020-07", "p-1020-08"]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Bạn đã thanh toán phần còn lại, danh sách ảnh đã khoá.", "fields": {}}}
```

## PUT /api/bookings/:code/final-link

Admin thêm hoặc thay link file ảnh hoàn thiện (G10).

**Ai được gọi:** `admin`.

**Tham số path:** `code` — string.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `url` | string | có | URL hợp lệ bắt đầu bằng `https://`; tối đa 500 ký tự |

**Thành công — `200 OK`:** `{"booking": booking}` với `finalLink` = `url`.

**Lỗi** — thứ tự `401` → `403` → `404` → `400` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `url` thiếu, không phải string, không bắt đầu bằng `https://`, không phải URL hợp lệ, hoặc quá 500 ký tự | `url` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `admin` | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 409 | `CONFLICT` | booking `Đã hủy` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: link không phải https

```http
PUT /api/bookings/GS-1023/final-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"url": "ftp://abc"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"url": "Link phải bắt đầu bằng https://"}}}
```

### Ví dụ: Admin Thảo thêm link file cho GS-1020

GS-1020 đã trả đủ và việc chỉnh ảnh đã `Hoàn thành` (*Dữ liệu ban đầu*).

```http
PUT /api/bookings/GS-1020/final-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"url": "https://drive.example.com/gradstudio/GS-1020"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {
  "code": "GS-1020", "status": "Đã đặt lịch",
  "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "conversationId": "c-bao-cv",
  "package": {"id": "pkg-cv-co-ban", "name": "Gói Chân dung CV", "durationMinutes": 60, "editedPhotos": 5},
  "shootType": "Chân dung CV", "extras": [], "date": "2026-10-17",
  "makeup": null,
  "shoot": {"start": "09:00", "end": "10:00", "staff": {"id": "u-ha", "name": "Hà"}, "room": {"id": "room-a", "name": "Phòng A"}},
  "price": 690000, "deposit": 207000, "remainder": 483000, "paid": 690000,
  "payments": {"deposit": {"amount": 207000, "status": "Đã thanh toán"}, "remainder": {"amount": 483000, "status": "Đã thanh toán"}},
  "finalLink": "https://drive.example.com/gradstudio/GS-1020"
}}
```

### Ví dụ: khách khác không xem được bộ ảnh

```http
GET /api/bookings/GS-1023/photos
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem ảnh của booking này.", "fields": {}}}
```

### Ví dụ: Bảo Nhận ảnh — GS-1020 và c-bao-cv Hoàn thành

```http
POST /api/bookings/GS-1020/receive
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {
  "code": "GS-1020", "status": "Hoàn thành",
  "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "conversationId": "c-bao-cv",
  "package": {"id": "pkg-cv-co-ban", "name": "Gói Chân dung CV", "durationMinutes": 60, "editedPhotos": 5},
  "shootType": "Chân dung CV", "extras": [], "date": "2026-10-17",
  "makeup": null,
  "shoot": {"start": "09:00", "end": "10:00", "staff": {"id": "u-ha", "name": "Hà"}, "room": {"id": "room-a", "name": "Phòng A"}},
  "price": 690000, "deposit": 207000, "remainder": 483000, "paid": 690000,
  "payments": {"deposit": {"amount": 207000, "status": "Đã thanh toán"}, "remainder": {"amount": 483000, "status": "Đã thanh toán"}},
  "finalLink": "https://drive.example.com/gradstudio/GS-1020"
 },
 "conversation": {"id": "c-bao-cv", "status": "Hoàn thành", "updatedAt": "2026-10-12T21:00:00+07:00"}}
```

### Ví dụ: Nhận ảnh lần hai

```http
POST /api/bookings/GS-1020/receive
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Booking GS-1020 đã Hoàn thành.", "fields": {}}}
```

## Changes

- 2026-12-05 — Ví dụ: tên tài khoản trong `Authorization: Bearer` đổi từ `bao` thành `customer2` (9 chỗ); vẫn là tài khoản Hồ Gia Bảo (`u-bao`), chỉ đổi tên trong ví dụ. Lý do: rubric PA#4 mục *Demo accounts* đặt tên `customer2` cho khách thứ hai; không có mã PO nào quy định.
- 2026-12-05 — Thêm mục *Dữ liệu ban đầu dùng trong file này* với **GS-1020** (Bảo, Gói Chân dung CV, hội thoại riêng `c-bao-cv` `Đã chốt lịch`, `Đã đặt lịch`, cọc và 70% `Đã thanh toán`, ảnh chọn `p-1020-01`…`p-1020-05` đã khoá, việc chụp và chỉnh ảnh của Hà `Hoàn thành`, chưa có `finalLink`, 8 ảnh xem trước). Chuyển các ví dụ khoá ảnh (409), thêm link (200), Nhận ảnh (200 → GS-1020 và `c-bao-cv` `Hoàn thành`), Nhận ảnh lần hai (409) từ GS-1023 sang GS-1020. Lý do: quyết định của nhóm (dữ liệu mẫu) khi áp dụng rubric PA#4 R8 — kết quả VNPay thành công cần chữ ký thật nên GS-1023 không tới được trạng thái "đã trả 70%" bằng request trên seed mới.
- 2026-12-05 — Ví dụ trả 70% của GS-1023: bỏ `POST /api/payments/:id/result`; thêm request chuẩn bị (Tuấn đặt việc chụp `Hoàn thành`, PO PA#4 A1), tạo lần thanh toán `remainder` → `201` (thêm `expiresAt`, `redirectUrl` VNPay), rồi hai lần `POST /api/payments/vnpay-return` bị từ chối (thiếu chữ ký, chữ ký sai → `400`). Lý do: rubric PA#4 R8; PO PA#4 A1.
