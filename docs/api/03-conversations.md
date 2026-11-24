# Conversations — hội thoại, tin nhắn, yêu cầu đặt chụp

Dạng lỗi, mã lỗi, token và tên trạng thái: xem `README.md` mục 2, 3, 4. Thời gian dạng ISO 8601 có múi giờ, ví dụ `2026-10-22T17:20:00+07:00`.

## Quy tắc chung

- Mỗi khách có **đúng một hội thoại** với studio.
- **Trạng thái hội thoại tự chuyển** (PO #4). Không có endpoint nào đặt trạng thái hội thoại.
  - `Chưa trả lời` → `Đang tư vấn`: khi một Admin gửi tin đầu tiên vào hội thoại đang `Chưa trả lời`.
  - → `Đã chốt lịch`: khi khách đồng ý giờ đề xuất (endpoint của bước đó, file khác).
  - → `Hoàn thành`: khi booking gắn với hội thoại thành `Hoàn thành` (sau Nhận ảnh).
  - Tin của khách và yêu cầu đặt chụp không đổi trạng thái.
- **Thứ tự kiểm tra** của mọi endpoint trong file: `401` → `403` (vai trò) → `404` → `403` (không phải chủ hội thoại) → `400`.

### Đối tượng dùng chung

**`customer`**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | ví dụ `u-linh` |
| `name` | string | họ tên đầy đủ, ví dụ `Nguyễn Thùy Linh` |
| `note` | string hoặc null | ghi chú hiển thị cạnh tên, ví dụ `Lớp 12A3` |

**`message`**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | ví dụ `m-linh-1` |
| `type` | string | `text` (tin thường), `request` (yêu cầu đặt chụp) hoặc `proposal` (đề xuất giờ của Admin, xem `05-proposals.md`) |
| `from` | object | `{id, name, role}` của người gửi; `role` là `customer` hoặc `admin` |
| `text` | string | nội dung; với `request` là `note` của yêu cầu (có thể rỗng) |
| `sentAt` | string | thời điểm gửi |
| `request` | object hoặc null | với `type` = `request`: đối tượng `bookingRequest`; còn lại `null` |
| `proposal` | object hoặc null | với `type` = `proposal`: đối tượng `proposal` (`05-proposals.md`); còn lại `null` |

**`bookingRequest`**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | ví dụ `br-1` |
| `shootType` | string | |
| `packageId` | string | |
| `packageName` | string | tên gói tại lúc gửi |
| `date` | string | `YYYY-MM-DD` |
| `shootStart` | string | `HH:MM`, giờ bắt đầu **chụp** |
| `makeupStart` | string hoặc null | `HH:MM` = `shootStart` − 60 phút nếu `extras` có `makeup`; còn lại `null` |
| `extras` | array of string | `makeup`, `costume` |
| `note` | string | |

Không có trường giá nào trong yêu cầu: giá do máy chủ tính từ gói khi tạo booking (PO #6, R3).

**`conversationSummary`** (phần tử của danh sách)

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | ví dụ `c-linh` |
| `customer` | object | `customer` |
| `status` | string | trạng thái hội thoại (README mục 4) |
| `bookingId` | string hoặc null | booking gắn với hội thoại, ví dụ `GS-1022` |
| `lastMessage` | object | `{id, type, from, text, sentAt}` của tin mới nhất |
| `updatedAt` | string | thời điểm tin mới nhất |

## GET /api/conversations

Danh sách hội thoại, mới nhất trước (theo `updatedAt`).

**Ai được gọi:** `customer` — chỉ hội thoại của mình (0 hoặc 1 phần tử); `admin` — tất cả.

**Tham số:** không có.

**Thành công — `200 OK`:** `{"conversations": [conversationSummary, …]}`. Khi `MOCK_MODE=empty`: `[]`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò `staff` hoặc `superadmin` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Linh chỉ thấy hội thoại của mình

```http
GET /api/conversations
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversations": [
  {"id": "c-linh", "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "note": null}, "status": "Đang tư vấn", "bookingId": null,
   "lastMessage": {"id": "m-linh-2", "type": "text", "from": {"id": "u-thao", "name": "Thảo", "role": "admin"}, "text": "Để mình kiểm tra lịch cho bạn nhé", "sentAt": "2026-10-22T17:25:00+07:00"},
   "updatedAt": "2026-10-22T17:25:00+07:00"}
]}
```

### Ví dụ: Admin Thảo thấy đủ 6 hội thoại

```http
GET /api/conversations
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversations": [
  {"id": "c-linh", "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "note": null}, "status": "Đang tư vấn", "bookingId": null,
   "lastMessage": {"id": "m-linh-2", "type": "text", "from": {"id": "u-thao", "name": "Thảo", "role": "admin"}, "text": "Để mình kiểm tra lịch cho bạn nhé", "sentAt": "2026-10-22T17:25:00+07:00"},
   "updatedAt": "2026-10-22T17:25:00+07:00"},
  {"id": "c-khoa", "customer": {"id": "u-khoa", "name": "Trần Minh Khoa", "note": null}, "status": "Chưa trả lời", "bookingId": null,
   "lastMessage": {"id": "m-khoa-1", "type": "text", "from": {"id": "u-khoa", "name": "Trần Minh Khoa", "role": "customer"}, "text": "Chụp chân dung CV mất bao lâu ạ?", "sentAt": "2026-10-22T16:05:00+07:00"},
   "updatedAt": "2026-10-22T16:05:00+07:00"},
  {"id": "c-han", "customer": {"id": "u-han", "name": "Lê Ngọc Hân", "note": null}, "status": "Chưa trả lời", "bookingId": null,
   "lastMessage": {"id": "m-han-1", "type": "text", "from": {"id": "u-han", "name": "Lê Ngọc Hân", "role": "customer"}, "text": "Gói gia đình 4 người giá sao ạ?", "sentAt": "2026-10-22T15:40:00+07:00"},
   "updatedAt": "2026-10-22T15:40:00+07:00"},
  {"id": "c-trang", "customer": {"id": "u-trang", "name": "Đỗ Thu Trang", "note": null}, "status": "Đã chốt lịch", "bookingId": "GS-1022",
   "lastMessage": {"id": "m-trang-4", "type": "text", "from": {"id": "u-trang", "name": "Đỗ Thu Trang", "role": "customer"}, "text": "Em đồng ý giờ chị đề xuất ạ.", "sentAt": "2026-10-21T10:00:00+07:00"},
   "updatedAt": "2026-10-21T10:00:00+07:00"},
  {"id": "c-bao", "customer": {"id": "u-bao", "name": "Hồ Gia Bảo", "note": "Lớp 12A3"}, "status": "Đã chốt lịch", "bookingId": "GS-1023",
   "lastMessage": {"id": "m-bao-5", "type": "text", "from": {"id": "u-bao", "name": "Hồ Gia Bảo", "role": "customer"}, "text": "Dạ lớp em đồng ý giờ đó ạ.", "sentAt": "2026-10-20T20:15:00+07:00"},
   "updatedAt": "2026-10-20T20:15:00+07:00"},
  {"id": "c-hoanganh", "customer": {"id": "u-hoanganh", "name": "Phạm Hoàng Anh", "note": null}, "status": "Hoàn thành", "bookingId": "GS-1021",
   "lastMessage": {"id": "m-hoanganh-6", "type": "text", "from": {"id": "u-hoanganh", "name": "Phạm Hoàng Anh", "role": "customer"}, "text": "Em nhận ảnh rồi, cảm ơn studio nhiều ạ!", "sentAt": "2026-10-10T09:00:00+07:00"},
   "updatedAt": "2026-10-10T09:00:00+07:00"}
]}
```

Ví dụ 401 (không gửi token) ở cuối file, sau các ví dụ khác.

## GET /api/conversations/:id

Một hội thoại với toàn bộ tin nhắn, cũ nhất trước.

**Ai được gọi:** `customer` là chủ hội thoại; `admin`.

**Tham số path:** `id` — string, id hội thoại, ví dụ `c-linh`.

**Thành công — `200 OK`:** `{"conversation": {id, customer, status, bookingId, updatedAt, messages: [message, …]}}`. Khi `MOCK_MODE=empty`: `messages` là `[]`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò `staff`/`superadmin`, hoặc khách không phải chủ hội thoại | `{}` |
| 404 | `NOT_FOUND` | không có hội thoại với `id` đó | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Admin Thảo mở hội thoại của Linh

```http
GET /api/conversations/c-linh
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversation": {
  "id": "c-linh",
  "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "note": null},
  "status": "Đang tư vấn",
  "bookingId": null,
  "updatedAt": "2026-10-22T17:25:00+07:00",
  "messages": [
    {"id": "m-linh-1", "type": "text", "from": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "role": "customer"}, "text": "Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?", "sentAt": "2026-10-22T17:20:00+07:00", "request": null, "proposal": null},
    {"id": "m-linh-2", "type": "text", "from": {"id": "u-thao", "name": "Thảo", "role": "admin"}, "text": "Để mình kiểm tra lịch cho bạn nhé", "sentAt": "2026-10-22T17:25:00+07:00", "request": null, "proposal": null}
  ]
}}
```

## POST /api/conversations/:id/messages

Gửi một tin nhắn thường vào hội thoại.

**Ai được gọi:** `customer` là chủ hội thoại; `admin`.

**Tham số path:** `id` — string, id hội thoại.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `text` | string | có | 1–1000 ký tự sau khi bỏ khoảng trắng hai đầu |

**Thành công — `201 Created`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `message` | object | `message` vừa tạo (`type` = `text`, `request` = `null`) |
| `conversation` | object | `{id, status, updatedAt}` — trạng thái **sau** khi gửi (có thể vừa tự chuyển) |

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | thiếu `text`, không phải string, rỗng (sau khi bỏ khoảng trắng) hoặc quá 1000 ký tự | `text` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò `staff`/`superadmin`, hoặc khách không phải chủ hội thoại | `{}` |
| 404 | `NOT_FOUND` | không có hội thoại với `id` đó | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

Không có 409: tin nhắn gửi được ở mọi trạng thái hội thoại.

### Ví dụ: Admin trả lời lần đầu — c-khoa sang Đang tư vấn

```http
POST /api/conversations/c-khoa/messages
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"text": "Khoảng 45 phút bạn nhé."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message": {"id": "m-khoa-2", "type": "text", "from": {"id": "u-thao", "name": "Thảo", "role": "admin"}, "text": "Khoảng 45 phút bạn nhé.", "sentAt": "2026-10-22T17:30:00+07:00", "request": null, "proposal": null},
 "conversation": {"id": "c-khoa", "status": "Đang tư vấn", "updatedAt": "2026-10-22T17:30:00+07:00"}}
```

### Ví dụ: Admin trả lời tiếp — c-linh vẫn Đang tư vấn

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"text": "Mai bận buổi sáng, mình đang xem giờ khác cho bạn."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message": {"id": "m-linh-3", "type": "text", "from": {"id": "u-thao", "name": "Thảo", "role": "admin"}, "text": "Mai bận buổi sáng, mình đang xem giờ khác cho bạn.", "sentAt": "2026-10-22T17:31:00+07:00", "request": null, "proposal": null},
 "conversation": {"id": "c-linh", "status": "Đang tư vấn", "updatedAt": "2026-10-22T17:31:00+07:00"}}
```

### Ví dụ: Linh trả lời

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"text": "Dạ em chờ ạ."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message": {"id": "m-linh-4", "type": "text", "from": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "role": "customer"}, "text": "Dạ em chờ ạ.", "sentAt": "2026-10-22T17:32:00+07:00", "request": null, "proposal": null},
 "conversation": {"id": "c-linh", "status": "Đang tư vấn", "updatedAt": "2026-10-22T17:32:00+07:00"}}
```

### Ví dụ: tin rỗng

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"text": ""}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"text": "Vui lòng nhập tin nhắn (1–1000 ký tự)."}}}
```

## POST /api/booking-requests

Khách gửi yêu cầu đặt chụp (G3). Yêu cầu được gắn vào hội thoại của khách và hiện trong đó như một tin `type` = `request`. Nếu khách chưa có hội thoại, máy chủ tạo hội thoại mới với trạng thái `Chưa trả lời`. Yêu cầu **không** giữ chỗ và **không** tạo booking.

**Ai được gọi:** `customer`.

**Tham số:** không có.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `shootType` | string | có | một trong `shootTypes` của dịch vụ chứa gói `packageId` (`GET /api/catalogue`) |
| `packageId` | string | có | `id` của một gói trong catalogue |
| `date` | string | có | `YYYY-MM-DD`, ngày có thật trên lịch |
| `shootStart` | string | có | `HH:MM` 24 giờ, `00:00`–`23:59`; giờ bắt đầu **chụp** (makeup, nếu có, bắt đầu 60 phút trước) |
| `extras` | array of string | không | mặc định `[]`; mỗi phần tử là `makeup` hoặc `costume`, không lặp |
| `note` | string | không | mặc định `""`; tối đa 500 ký tự |

Không có trường giá: gửi kèm `price`, `deposit`, `remainder` hoặc `paid` → `400` (README mục 3, *Trường giá*).

**Thành công — `201 Created`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `message` | object | `message` vừa tạo, `type` = `request`, `request` = `bookingRequest` |
| `conversation` | object | `{id, status, updatedAt}` của hội thoại đã gắn |

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `shootType` thiếu, không phải string, hoặc không thuộc dịch vụ của gói | `shootType` |
| 400 | `VALIDATION` | `packageId` thiếu hoặc không có trong catalogue | `packageId` |
| 400 | `VALIDATION` | `date` thiếu, sai dạng `YYYY-MM-DD` hoặc không phải ngày có thật | `date` |
| 400 | `VALIDATION` | `shootStart` thiếu hoặc sai dạng `HH:MM` | `shootStart` |
| 400 | `VALIDATION` | `extras` không phải mảng, có giá trị lạ hoặc lặp | `extras` |
| 400 | `VALIDATION` | `note` không phải string hoặc quá 500 ký tự | `note` |
| 400 | `VALIDATION` | có `price`, `deposit`, `remainder` hoặc `paid` trong body | tên trường đó: "Giá do hệ thống tính theo gói." |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

Nhiều trường sai cùng lúc thì `fields` có đủ các trường đó. Không có 404 (không có tham số path) và 409 (yêu cầu không giữ chỗ).

### Ví dụ: Linh gửi yêu cầu chụp tốt nghiệp có makeup

```http
POST /api/booking-requests
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"shootType": "Tốt nghiệp cá nhân", "packageId": "pkg-tn-premium", "date": "2026-10-24", "shootStart": "09:00", "extras": ["makeup"]}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message": {"id": "m-linh-5", "type": "request", "from": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "role": "customer"}, "text": "", "sentAt": "2026-10-22T17:33:00+07:00",
   "request": {"id": "br-1", "shootType": "Tốt nghiệp cá nhân", "packageId": "pkg-tn-premium", "packageName": "Gói Tốt nghiệp Premium", "date": "2026-10-24", "shootStart": "09:00", "makeupStart": "08:00", "extras": ["makeup"], "note": ""}, "proposal": null},
 "conversation": {"id": "c-linh", "status": "Đang tư vấn", "updatedAt": "2026-10-22T17:33:00+07:00"}}
```

### Ví dụ: thiếu ngày

```http
POST /api/booking-requests
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"shootType": "Tốt nghiệp cá nhân", "packageId": "pkg-tn-premium", "shootStart": "09:00", "extras": ["makeup"]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"date": "Vui lòng chọn ngày chụp."}}}
```

## Ví dụ lỗi quyền và không tìm thấy

### Linh mở hội thoại của người khác

```http
GET /api/conversations/c-han
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem hội thoại này.", "fields": {}}}
```

### Hội thoại không tồn tại

```http
GET /api/conversations/c-khong-co
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy hội thoại.", "fields": {}}}
```

### Danh sách hội thoại không gửi token

```http
GET /api/conversations
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Vui lòng đăng nhập.", "fields": {}}}
```

## Changes

- 2026-11-24 — Thêm trường `proposal` (object hoặc null) vào đối tượng `message` và loại tin `proposal`; thêm `"proposal": null` vào mọi tin trong các ví dụ. Lý do: `05-proposals.md` đưa đề xuất giờ vào chat như tin `type: "proposal"`, mọi tin cần cùng tên trường. Chưa có front end gọi endpoint này.
