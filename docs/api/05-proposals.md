# Proposals — đề xuất giờ trong chat và câu trả lời của khách

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Body *slot*, `window`, quy tắc trùng lịch và giờ mở cửa: xem `04-schedule.md`. Đối tượng `message`, `customer`: xem `03-conversations.md`.

## Quy tắc chung

- **Trạng thái đề xuất** (`proposal.status`): `Chờ khách trả lời`, `Đã đồng ý`, `Đã từ chối`, `Đã thay thế` — ý nghĩa ở `README.md` mục 4.
- **Đề xuất mới thay đề xuất cũ** (B3). Khi Admin tạo đề xuất mới trong một hội thoại, đề xuất trước đó đang `Chờ khách trả lời` hoặc `Đã đồng ý` (chỉ có thể khi hội thoại chưa có booking) chuyển thành `Đã thay thế`; đề xuất `Đã từ chối` giữ nguyên. Tin `type` = `proposal` cũ vẫn ở trong chat, với `proposal.status` = `Đã thay thế`, để màn hình ghi rõ nó đã được thay bằng đề xuất mới.
- **Chỉ đề xuất mới nhất trả lời được** (B3): trả lời một đề xuất `Đã thay thế` → `409`. Vì vậy hội thoại không bao giờ có hai giờ cùng chờ đồng ý, và `Đã chốt lịch` luôn ứng với đúng một giờ.
- **Hội thoại đã có booking** (kể cả booking `Đã hủy`) không nhận đề xuất mới → `409` (A2, C5). Đổi giờ của booking đã có dùng `PATCH /api/bookings/:code` (`06-bookings.md`); khách muốn đặt lại sau khi hủy thì gửi yêu cầu mới, yêu cầu đó vào hội thoại khác (`03-conversations.md`).
- Đề xuất **không giữ chỗ**: chỉ booking `Đã đặt lịch` (sau cọc 30%) mới giữ chỗ.
- **Đề xuất được thêm vào chat** như một tin `type` = `proposal`, `from` là Admin. Tin này có trường `proposal` = đối tượng `proposal`. Câu trả lời của khách được thêm vào chat như một tin `type` = `text`, `from` là khách.
- **Trạng thái hội thoại tự chuyển** (PO #4):
  - tạo đề xuất trong hội thoại `Chưa trả lời` là lần trả lời đầu của Admin → `Đang tư vấn`;
  - tạo đề xuất trong hội thoại `Đã chốt lịch` **chưa có booking** → `Đang tư vấn`: đề xuất đã đồng ý thành `Đã thay thế`, nút Tạo booking khóa lại cho đến khi khách đồng ý đề xuất mới; Admin không tạo booking theo giờ đã đồng ý trước đó được nữa (C5);
  - khách `accept` → `Đã chốt lịch`;
  - khách `decline` → **không đổi** (giữ `Đang tư vấn`, A3). Đề xuất thành `Đã từ chối`; Admin kiểm tra lại (`POST /api/schedule/check`) và tạo đề xuất giờ khác trong cùng hội thoại, không giới hạn số lần.
- **Chỉ sau khi khách đồng ý đề xuất mới nhất** Admin mới tạo được booking từ đề xuất đó (`POST /api/bookings`, xem `06-bookings.md`); đề xuất chưa `Đã đồng ý` (kể cả `Đã thay thế`) → `409` (A3, C5).

### Đối tượng `proposal`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | ví dụ `p-1` |
| `conversationId` | string | |
| `status` | string | trạng thái đề xuất (`README.md` mục 4) |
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

Máy chủ kiểm tra hội thoại chưa có booking, rồi kiểm tra giờ mở cửa và trùng người/phòng như `POST /api/schedule/check`, trước khi tạo. Slot ngoài giờ mở cửa của ngày đó hoặc trùng → `409` kèm `reasons` và `suggestions` (C4, `04-schedule.md`). Không chặn ngày trong quá khứ. Tạo thành công thì đề xuất trước đó đang `Chờ khách trả lời` hoặc `Đã đồng ý` thành `Đã thay thế` (B3, C5).

**Thành công — `201 Created`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `proposal` | object | `proposal` vừa tạo, `Chờ khách trả lời` |
| `message` | object | tin `type` = `proposal` đã thêm vào chat |
| `conversation` | object | `{id, status, updatedAt}` sau khi tạo (`Đang tư vấn`, kể cả khi trước đó là `Chưa trả lời` hoặc `Đã chốt lịch`) |

Đề xuất bị thay không có trong câu trả lời; `GET /api/conversations/:id` trả tin đề xuất cũ với `proposal.status` = `Đã thay thế`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | body *slot* sai (bảng lỗi trong `04-schedule.md`) | tên trường sai |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `admin` | `{}` |
| 404 | `NOT_FOUND` | không có hội thoại với `id` đó | `{}` |
| 409 | `CONFLICT` | hội thoại đã có booking, kể cả booking `Đã hủy` — "Hội thoại đã có booking, không gửi đề xuất mới được." | `{}` |
| 409 | `CONFLICT` | slot ngoài giờ mở cửa hoặc trùng lịch — `error` có thêm `reasons` (câu giờ mở cửa trước, ví dụ "Thứ Bảy studio mở 07:30–20:00 — …") và `suggestions` (README mục 3) | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

Thứ tự kiểm tra: `401` → `403` → `404` → `400` → `409` (đã có booking) → `409` (giờ mở cửa, trùng lịch).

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
    "createdAt": "…", "answeredAt": null
  },
  "message": {
    "id": "m-linh-3", "type": "proposal", "from": {"id": "u-thao", "name": "Thảo", "role": "admin"},
    "text": "14:00 còn lịch nha Linh. Makeup 13:00–14:00, chụp 14:00–16:00. Bạn chốt giờ này không?",
    "sentAt": "…", "request": null,
    "proposal": {…}
  },
  "conversation": {"id": "c-linh", "status": "Đang tư vấn", "updatedAt": "…"}
}
```

### Ví dụ: chưa tạo được booking khi khách chưa đồng ý

`POST /api/bookings` được mô tả đầy đủ trong `06-bookings.md`. Ví dụ lỗi này đặt ở đây vì phải chạy **trước** khi khách trả lời `p-1`.

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b"}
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

Chỉ đề xuất mới nhất của hội thoại, đang `Chờ khách trả lời`, trả lời được (B3).

- `accept`: đề xuất → `Đã đồng ý`; hội thoại → `Đã chốt lịch`; chat thêm tin của khách `"Dạ em chốt lịch <shootStart> ạ."`.
- `decline`: đề xuất → `Đã từ chối`; hội thoại **giữ nguyên trạng thái** (`Đang tư vấn`, A3); chat thêm tin của khách `"Dạ giờ <shootStart> em chưa sắp xếp được ạ."`. Admin kiểm tra lại và đề xuất giờ khác, không giới hạn số lần.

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
| 409 | `CONFLICT` | đề xuất đã `Đã thay thế` — "Đề xuất này đã được thay bằng đề xuất mới." | `{}` |
| 409 | `CONFLICT` | đề xuất đã `Đã đồng ý` hoặc `Đã từ chối` — "Đề xuất này đã được trả lời." | `{}` |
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
    "createdAt": "…", "answeredAt": "…"
  },
  "message": {
    "id": "m-linh-4", "type": "text", "from": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "role": "customer"},
    "text": "Dạ em chốt lịch 14:00 ạ.", "sentAt": "…", "request": null, "proposal": null
  },
  "conversation": {"id": "c-linh", "status": "Đã chốt lịch", "updatedAt": "…"}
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

### Ví dụ: hội thoại đã có booking — không gửi đề xuất mới được

`c-bao` đã có GS-1023 trong dữ liệu ban đầu (A2, C5). Body *slot* hợp lệ, nên lỗi là `409` chứ không phải `400`.

```http
POST /api/conversations/c-bao/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "15:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Hội thoại đã có booking, không gửi đề xuất mới được.", "fields": {}}}
```

### Ví dụ: Admin gửi đề xuất mới sau khi Linh đã đồng ý — `p-1` Đã thay thế, `c-linh` về Đang tư vấn (B3, C5)

`c-linh` chưa có booking, nên Admin vẫn gửi được đề xuất khác. `p-1` (đã đồng ý) thành `Đã thay thế`, hội thoại quay về `Đang tư vấn`, Tạo booking khóa lại cho đến khi Linh đồng ý `p-2`.

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "15:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "proposal": {
    "id": "p-2", "conversationId": "c-linh", "status": "Chờ khách trả lời",
    "date": "2026-10-24", "shootStart": "15:00",
    "packageId": "pkg-tn-premium", "packageName": "Gói Tốt nghiệp Premium", "extras": ["makeup"],
    "makeup": {"start": "14:00", "end": "15:00", "staff": {"id": "u-mai", "name": "Mai"}},
    "shoot": {"start": "15:00", "end": "17:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}},
    "createdAt": "…", "answeredAt": null
  },
  "message": {
    "id": "m-linh-5", "type": "proposal", "from": {"id": "u-thao", "name": "Thảo", "role": "admin"},
    "text": "15:00 còn lịch nha Linh. Makeup 14:00–15:00, chụp 15:00–17:00. Bạn chốt giờ này không?",
    "sentAt": "…", "request": null,
    "proposal": {…}
  },
  "conversation": {"id": "c-linh", "status": "Đang tư vấn", "updatedAt": "…"}
}
```

### Ví dụ: trả lời đề xuất cũ đã bị thay — 409

```http
POST /api/proposals/p-1/answer
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"answer": "accept"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Đề xuất này đã được thay bằng đề xuất mới.", "fields": {}}}
```

### Ví dụ: không tạo booking theo giờ đã đồng ý trước đó (C5)

`p-1` đã `Đã thay thế`, không còn `Đã đồng ý` (`06-bookings.md`).

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khách chưa đồng ý giờ đề xuất.", "fields": {}}}
```

## Changes

- 2026-12-05 — Bảng trạng thái đề xuất chuyển sang `README.md` mục 4 (ở đây chỉ còn dòng trỏ về); thêm trạng thái `Đã thay thế`. Lý do: PO PA#4 B3.
- 2026-12-05 — Bỏ quy tắc "tối đa một đề xuất `Chờ khách trả lời`" và lỗi 409 tương ứng; đề xuất mới thay đề xuất cũ (`Chờ khách trả lời` hoặc `Đã đồng ý` chưa có booking → `Đã thay thế`; `Đã từ chối` giữ nguyên); chỉ đề xuất mới nhất trả lời được, trả lời đề xuất `Đã thay thế` → 409 "Đề xuất này đã được thay bằng đề xuất mới.". Lý do: PO PA#4 B3, C5.
- 2026-12-05 — Đề xuất mới trong hội thoại `Đã chốt lịch` chưa có booking đưa hội thoại về `Đang tư vấn`, Tạo booking khóa lại; khách từ chối thì hội thoại giữ `Đang tư vấn`, Admin đề xuất tiếp không giới hạn. Lý do: PO PA#4 A3, C5.
- 2026-12-05 — `POST /api/conversations/:id/proposals`: thêm 409 "Hội thoại đã có booking, không gửi đề xuất mới được." (kể cả booking `Đã hủy`), kiểm tra trước khi kiểm tra trùng lịch. Lý do: PO PA#4 A2, C5. Chưa thêm ví dụ cho `Đã thay thế` và cho 409 này: ví dụ của file chạy nối tiếp và `06-bookings.md` dùng `p-1` đã đồng ý để tạo GS-1024, một đề xuất thay `p-1` sẽ làm hỏng bước đó.
- 2026-12-05 — `POST /api/conversations/:id/proposals`: slot ngoài giờ mở cửa (ngày thường / cuối tuần) bị từ chối bằng `409` kèm `reasons` bằng chữ và `suggestions`, cùng dạng với trùng lịch (trước là `400` trên `shootStart`); không chặn ngày trong quá khứ. Lý do: PO PA#4 C4.
- 2026-12-05 — Ví dụ `POST /api/bookings` khi khách chưa đồng ý: body thêm `makeupStaffId`, `shootStaffId`, `editStaffId`, `roomId` (bắt buộc từ nay, `06-bookings.md`) để câu trả lời vẫn là `409` "Khách chưa đồng ý giờ đề xuất." chứ không phải `400`. Lý do: PO PA#4 C11.
- 2026-12-05 — Thêm ví dụ ở cuối file (không cần request chuẩn bị: `p-1` tạo ngay trong file, `c-bao` đã có GS-1023 trong seed): gửi đề xuất vào `c-bao` đã có booking → 409; Admin gửi `p-2` sau khi Linh đã đồng ý `p-1` → `p-1` Đã thay thế, `c-linh` về Đang tư vấn; trả lời `p-1` → 409; tạo booking theo `p-1` → 409. Lý do: PO PA#4 A2, B3, C5; mỗi file chạy trên seed mới.
- 2026-12-05 — Giá trị khối answer theo file chạy một mình trên seed mới: `id` tin nhắn `m-linh-6` → `m-linh-3` (đề xuất `p-1`), `m-linh-7` → `m-linh-4` (Linh đồng ý), `m-linh-8` → `m-linh-5` (đề xuất `p-2`); `createdAt`, `answeredAt`, `sentAt`, `updatedAt` của 3 ví dụ đó đổi thành `…`. Lý do: rubric PA#4 — mỗi file chạy trên seed mới.
