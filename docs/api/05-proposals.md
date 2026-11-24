# Proposals — đề xuất giờ trong chat và câu trả lời của khách

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Body *slot*, `window`, quy tắc trùng lịch và giờ mở cửa: xem `04-schedule.md`. Đối tượng `message`, `customer`: xem `03-conversations.md`.

## Quy tắc chung

- **Trạng thái đề xuất** (`proposal.status`):

  | Giá trị | Khi nào |
  |---|---|
  | `Chờ khách trả lời` | Admin vừa tạo |
  | `Đã đồng ý` | khách trả lời `accept` |
  | `Đã từ chối` | khách trả lời `decline` |

- Mỗi hội thoại có **tối đa một** đề xuất `Chờ khách trả lời` tại một lúc.
- Đề xuất **không giữ chỗ**: chỉ booking `Đã đặt lịch` (sau cọc 30%) mới giữ chỗ.
- **Đề xuất được thêm vào chat** như một tin `type` = `proposal`, `from` là Admin. Tin này có trường `proposal` = đối tượng `proposal`. Câu trả lời của khách được thêm vào chat như một tin `type` = `text`, `from` là khách.
- **Trạng thái hội thoại tự chuyển** (PO #4):
  - tạo đề xuất trong hội thoại `Chưa trả lời` là lần trả lời đầu của Admin → `Đang tư vấn`;
  - khách `accept` → `Đã chốt lịch` (nếu đã là `Đã chốt lịch` thì giữ nguyên);
  - khách `decline` → **không đổi**. Đề xuất thành `Đã từ chối`; Admin kiểm tra lại (`POST /api/schedule/check`) và tạo đề xuất giờ khác.
- **Chỉ sau khi khách đồng ý** Admin mới tạo được booking từ đề xuất đó (`POST /api/bookings`, xem `06-bookings.md`); trước đó trả `409`.

### Đối tượng `proposal`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | ví dụ `p-1` |
| `conversationId` | string | |
| `status` | string | bảng trên |
| `date` | string | `YYYY-MM-DD` |
| `shootStart` | string | `HH:MM` |
| `packageId` | string | |
| `packageName` | string | |
| `extras` | array of string | |
| `makeup` | object hoặc null | `window` makeup; `null` nếu không có `makeup` |
| `shoot` | object | `window` chụp |
| `createdAt` | string | |
| `answeredAt` | string hoặc null | lúc khách trả lời |

## POST /api/conversations/:id/proposals

Admin đề xuất một slot cho khách trong chat (G5).

**Ai được gọi:** `admin`.

**Tham số path:** `id` — string, id hội thoại.

**Body:** *slot* (`04-schedule.md`). Không có trường giá, không có ô nhập nội dung tin: máy chủ tạo câu trong chat theo mẫu
`"<shootStart> còn lịch nha <tên gọi>. Makeup <a>–<b>, chụp <c>–<d>. Bạn chốt giờ này không?"` (`<tên gọi>` là chữ cuối của `customer.name`; không có makeup thì bỏ phần `Makeup <a>–<b>, `).

Máy chủ kiểm tra trùng lại như `POST /api/schedule/check` trước khi tạo.

**Thành công — `201 Created`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `proposal` | object | `proposal` vừa tạo, `Chờ khách trả lời` |
| `message` | object | tin `type` = `proposal` đã thêm vào chat |
| `conversation` | object | `{id, status, updatedAt}` sau khi tạo |

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | body *slot* sai (bảng lỗi trong `04-schedule.md`) | tên trường sai |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `admin` | `{}` |
| 404 | `NOT_FOUND` | không có hội thoại với `id` đó | `{}` |
| 409 | `CONFLICT` | slot trùng lịch — `error` có thêm `reasons` và `suggestions` (README mục 3) | `{}` |
| 409 | `CONFLICT` | hội thoại đã có một đề xuất `Chờ khách trả lời` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Admin Thảo đề xuất 14:00 cho Linh

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "14:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "proposal": {
    "id": "p-1", "conversationId": "c-linh", "status": "Chờ khách trả lời",
    "date": "2026-10-24", "shootStart": "14:00",
    "packageId": "pkg-tn-premium", "packageName": "Gói Tốt nghiệp Premium", "extras": ["makeup"],
    "makeup": {"start": "13:00", "end": "14:00", "staff": {"id": "u-mai", "name": "Mai"}},
    "shoot": {"start": "14:00", "end": "16:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}},
    "createdAt": "2026-10-22T17:40:00+07:00", "answeredAt": null
  },
  "message": {
    "id": "m-linh-6", "type": "proposal", "from": {"id": "u-thao", "name": "Thảo", "role": "admin"},
    "text": "14:00 còn lịch nha Linh. Makeup 13:00–14:00, chụp 14:00–16:00. Bạn chốt giờ này không?",
    "sentAt": "2026-10-22T17:40:00+07:00", "request": null,
    "proposal": {…}
  },
  "conversation": {"id": "c-linh", "status": "Đang tư vấn", "updatedAt": "2026-10-22T17:40:00+07:00"}
}
```

### Ví dụ: chưa tạo được booking khi khách chưa đồng ý

`POST /api/bookings` được mô tả đầy đủ trong `06-bookings.md`. Ví dụ lỗi này đặt ở đây vì phải chạy **trước** khi khách trả lời `p-1`.

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khách chưa đồng ý giờ đề xuất.", "fields": {}}}
```

## POST /api/proposals/:id/answer

Khách đồng ý hoặc từ chối giờ đề xuất trong chat (G6).

**Ai được gọi:** `customer` là chủ hội thoại của đề xuất. Admin không trả lời thay khách.

**Tham số path:** `id` — string, id đề xuất, ví dụ `p-1`.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `answer` | string | có | `accept` hoặc `decline` |

**Kết quả:**

- `accept`: đề xuất → `Đã đồng ý`; hội thoại → `Đã chốt lịch`; chat thêm tin của khách `"Dạ em chốt lịch <shootStart> ạ."`.
- `decline`: đề xuất → `Đã từ chối`; hội thoại **giữ nguyên trạng thái**; chat thêm tin của khách `"Dạ giờ <shootStart> em chưa sắp xếp được ạ."`. Admin kiểm tra lại và đề xuất giờ khác.

Không kiểm tra trùng lại khi trả lời: đề xuất không giữ chỗ; kiểm tra lại xảy ra khi cọc 30% (R4).

**Thành công — `200 OK`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `proposal` | object | `proposal` sau khi trả lời (`answeredAt` có giá trị) |
| `message` | object | tin của khách vừa thêm (`type` = `text`, `request` = `null`, `proposal` = `null`) |
| `conversation` | object | `{id, status, updatedAt}` sau khi trả lời |

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | thiếu `answer`, không phải string, hoặc khác `accept`/`decline` | `answer` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer`, hoặc khách không phải chủ hội thoại của đề xuất | `{}` |
| 404 | `NOT_FOUND` | không có đề xuất với `id` đó | `{}` |
| 409 | `CONFLICT` | đề xuất không còn `Chờ khách trả lời` (đã đồng ý hoặc đã từ chối) | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

Thứ tự kiểm tra: `401` → `403` (vai trò) → `404` → `403` (chủ) → `400` → `409`.

### Ví dụ: Admin không trả lời thay khách

```http
POST /api/proposals/p-1/answer
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"answer": "accept"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ khách của hội thoại được trả lời đề xuất.", "fields": {}}}
```

### Ví dụ: câu trả lời không hợp lệ

```http
POST /api/proposals/p-1/answer
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"answer": "maybe"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"answer": "Chọn đồng ý hoặc từ chối."}}}
```

### Ví dụ: Linh đồng ý 14:00

```http
POST /api/proposals/p-1/answer
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"answer": "accept"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "proposal": {
    "id": "p-1", "conversationId": "c-linh", "status": "Đã đồng ý",
    "date": "2026-10-24", "shootStart": "14:00",
    "packageId": "pkg-tn-premium", "packageName": "Gói Tốt nghiệp Premium", "extras": ["makeup"],
    "makeup": {"start": "13:00", "end": "14:00", "staff": {"id": "u-mai", "name": "Mai"}},
    "shoot": {"start": "14:00", "end": "16:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}},
    "createdAt": "2026-10-22T17:40:00+07:00", "answeredAt": "2026-10-22T17:45:00+07:00"
  },
  "message": {
    "id": "m-linh-7", "type": "text", "from": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "role": "customer"},
    "text": "Dạ em chốt lịch 14:00 ạ.", "sentAt": "2026-10-22T17:45:00+07:00", "request": null, "proposal": null
  },
  "conversation": {"id": "c-linh", "status": "Đã chốt lịch", "updatedAt": "2026-10-22T17:45:00+07:00"}
}
```

### Ví dụ: trả lời lần hai

```http
POST /api/proposals/p-1/answer
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"answer": "accept"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Đề xuất này đã được trả lời.", "fields": {}}}
```

## Changes
