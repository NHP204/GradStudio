# Photos — ảnh xem trước, chọn ảnh, link file, Nhận ảnh

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Booking: `06-bookings.md`. Thanh toán: `07-payments.md`.

## Quy tắc chung

- **Ảnh xem trước** do nhân viên được giao trong booking (có ít nhất một việc của booking, `09-jobs.md`) tải lên, khi booking `Đã đặt lịch`.
- **Giới hạn chọn** (`limit`) = `editedPhotos` của gói (GS-1023: 30).
- **Chọn ảnh** (PO #9): khách lưu cả danh sách mỗi lần, đổi được nhiều lần, tối đa `limit` ảnh, cho tới khi phần còn lại 70% `Đã thanh toán`. Sau đó danh sách **bị khoá** (`locked: true`); đổi → `409`.
- **Link file hoàn thiện:** Admin thêm hoặc thay khi booking chưa `Đã hủy`.
- **Nhận ảnh:** khách bấm khi phần còn lại `Đã thanh toán` **và** booking đã có `finalLink`. Thành công → booking `Hoàn thành`, hội thoại gắn với booking `Hoàn thành` (PO #4).
- Ảnh mẫu trong mock là hình minh hoạ, không ảnh người thật; mỗi ảnh có `alt`.

### Đối tượng `photo`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | `p-01`, `p-02`, … ; ảnh tải lên lấy số tiếp theo (`p-41`) |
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

### Ví dụ: Bảo tạo lần thanh toán phần còn lại

`POST /api/bookings/:code/payments` và `POST /api/payments/:id/result` được mô tả trong `07-payments.md`.

```http
POST /api/bookings/GS-1023/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "remainder"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"id": "PAY-3", "bookingCode": "GS-1023", "kind": "remainder", "amount": 8575000, "status": "Chờ thanh toán"},
 "redirectUrl": "/test-payment/PAY-3"}
```

### Ví dụ: phần còn lại thành công — booking vẫn Đã đặt lịch, danh sách ảnh khoá

```http
POST /api/payments/PAY-3/result
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"outcome": "success"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment": {"id": "PAY-3", "bookingCode": "GS-1023", "kind": "remainder", "amount": 8575000, "status": "Thành công"},
 "booking": {"code": "GS-1023", "status": "Đã đặt lịch",
   "payments": {"deposit": {"amount": 3675000, "status": "Đã thanh toán"}, "remainder": {"amount": 8575000, "status": "Đã thanh toán"}}},
 "slotHeld": true, "reason": null,
 "message": "Thanh toán thành công. Danh sách ảnh đã chọn được khoá."}
```

### Ví dụ: đổi danh sách sau khi đã trả — bị khoá

```http
PUT /api/bookings/GS-1023/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": ["p-02", "p-03", "p-04", "p-05", "p-06", "p-07", "p-08", "p-09", "p-10", "p-11", "p-12", "p-13", "p-14", "p-15", "p-16", "p-17", "p-18", "p-19", "p-20", "p-21", "p-22", "p-23", "p-24", "p-25", "p-26", "p-27", "p-28", "p-29", "p-30", "p-31"]}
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

### Ví dụ: Admin Thảo thêm link file cho GS-1023

```http
PUT /api/bookings/GS-1023/final-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"url": "https://drive.example.com/gradstudio/GS-1023"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {
  "code": "GS-1023", "status": "Đã đặt lịch",
  "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "conversationId": "c-bao",
  "package": {"id": "pkg-ky-yeu-lop", "name": "Gói Kỷ yếu lớp · 35 học sinh", "durationMinutes": 120, "editedPhotos": 30},
  "shootType": "Kỷ yếu lớp", "extras": ["makeup"], "date": "2026-10-24",
  "makeup": {"start": "08:00", "end": "12:00", "staff": {"id": "u-mai", "name": "Mai"}},
  "shoot": {"start": "10:00", "end": "12:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-a", "name": "Phòng A"}},
  "price": 12250000, "deposit": 3675000, "remainder": 8575000, "paid": 12250000,
  "payments": {"deposit": {"amount": 3675000, "status": "Đã thanh toán"}, "remainder": {"amount": 8575000, "status": "Đã thanh toán"}},
  "finalLink": "https://drive.example.com/gradstudio/GS-1023"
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

### Ví dụ: Bảo Nhận ảnh — GS-1023 và c-bao Hoàn thành

```http
POST /api/bookings/GS-1023/receive
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {
  "code": "GS-1023", "status": "Hoàn thành",
  "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "conversationId": "c-bao",
  "package": {"id": "pkg-ky-yeu-lop", "name": "Gói Kỷ yếu lớp · 35 học sinh", "durationMinutes": 120, "editedPhotos": 30},
  "shootType": "Kỷ yếu lớp", "extras": ["makeup"], "date": "2026-10-24",
  "makeup": {"start": "08:00", "end": "12:00", "staff": {"id": "u-mai", "name": "Mai"}},
  "shoot": {"start": "10:00", "end": "12:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-a", "name": "Phòng A"}},
  "price": 12250000, "deposit": 3675000, "remainder": 8575000, "paid": 12250000,
  "payments": {"deposit": {"amount": 3675000, "status": "Đã thanh toán"}, "remainder": {"amount": 8575000, "status": "Đã thanh toán"}},
  "finalLink": "https://drive.example.com/gradstudio/GS-1023"
 },
 "conversation": {"id": "c-bao", "status": "Hoàn thành", "updatedAt": "2026-10-20T20:15:00+07:00"}}
```

### Ví dụ: Nhận ảnh lần hai

```http
POST /api/bookings/GS-1023/receive
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Booking GS-1023 đã Hoàn thành.", "fields": {}}}
```

## Changes

- 2026-12-05 — Ví dụ: tên tài khoản trong `Authorization: Bearer` đổi từ `bao` thành `customer2` (9 chỗ); vẫn là tài khoản Hồ Gia Bảo (`u-bao`), chỉ đổi tên trong ví dụ. Lý do: rubric PA#4 mục *Demo accounts* đặt tên `customer2` cho khách thứ hai; không có mã PO nào quy định.
