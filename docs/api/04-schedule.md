# Schedule — lịch nhân viên, phòng và kiểm tra trùng

Dạng lỗi, mã lỗi, token: xem `README.md` mục 2, 3. Giờ dạng `HH:MM` (24 giờ, giờ Việt Nam). Một khung giờ là `[start, end)`: hai khung chạm nhau (`12:00` kết thúc, `12:00` bắt đầu) **không** trùng.

## Quy tắc chung

- **Chỉ kiểm tra người và phòng**, không kiểm tra trang phục (PO #10). `costume` trong `extras` không ảnh hưởng kết quả.
- **Khung thời gian của một lịch chụp** (gọi là *slot*), tính từ `shootStart` và gói:
  - chụp: `shootStart` → `shootStart` + `durationMinutes` của gói (`pkg-tn-premium`: 120 phút);
  - makeup (chỉ khi `extras` có `makeup`): 60 phút ngay trước `shootStart`.
- **Nhân viên kiểm tra theo khung của việc họ làm:** nhân viên makeup trong khung makeup; thợ chụp và phòng trong khung chụp.
- **Giờ mở cửa** lấy từ cài đặt hệ thống (G11), mặc định `08:00`–`20:00`. Cả slot (tính cả makeup) phải nằm trong giờ mở cửa.
- **Cái gì làm bận:** booking `Đã đặt lịch` và các khung bận khác của nhân viên/phòng. Booking `Chờ cọc 30%` và đề xuất giờ **không** giữ chỗ (brief mục 3), nên không làm bận.

### Body *slot* (dùng chung cho `POST /api/schedule/check` và `POST /api/conversations/:id/proposals`)

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `date` | string | có | `YYYY-MM-DD`, ngày có thật |
| `shootStart` | string | có | `HH:MM`, phút là `00` hoặc `30`; giờ bắt đầu **chụp**; makeup (nếu có) và giờ kết thúc chụp phải nằm trong giờ mở cửa |
| `packageId` | string | có | `id` một gói trong `GET /api/catalogue` |
| `extras` | array of string | không | mặc định `[]`; `makeup`, `costume`, không lặp |
| `staffIds` | array of string | có | id nhân viên, không lặp; đúng 1 thợ chụp (`photographer`); có `makeup` thì đúng 1 nhân viên makeup, không có `makeup` thì không có nhân viên makeup |
| `roomId` | string | có | id một phòng |

Lỗi 400 của body *slot* — `fields` có đúng tên trường sai:

| Trường | Khi nào |
|---|---|
| `date` | thiếu, sai dạng, không phải ngày có thật |
| `shootStart` | thiếu, sai dạng, phút khác `00`/`30`, hoặc slot ra ngoài giờ mở cửa |
| `packageId` | thiếu hoặc không có trong catalogue |
| `extras` | không phải mảng, giá trị lạ hoặc lặp |
| `staffIds` | thiếu, không phải mảng, id lạ, lặp, hoặc sai số thợ chụp / nhân viên makeup như bảng trên |
| `roomId` | thiếu hoặc không có phòng đó |

### Đối tượng dùng chung

**`window`** — một khung đã xếp: `{start, end, staff}` cho makeup; `{start, end, staff, room}` cho chụp. `staff` và `room` là `{id, name}`.

**`suggestion`**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `shootStart` | string | giờ bắt đầu chụp đề nghị |
| `makeup` | object hoặc null | `window` makeup; `null` nếu không có `makeup` |
| `shoot` | object | `window` chụp |

## GET /api/schedule

Lịch bận của từng nhân viên và từng phòng trong một ngày — cho lịch tài nguyên của Admin (G5).

**Ai được gọi:** `admin`.

**Tham số query:**

| Tham số | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `date` | string | có | `YYYY-MM-DD`, ngày có thật |

**Thành công — `200 OK`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `date` | string | ngày được hỏi |
| `openingHours` | object | `{open, close}`, ví dụ `08:00`, `20:00` |
| `staff` | array | `{id, name, skill, skillName, busy}`; `skill` là `makeup` hoặc `photographer`, `skillName` là chữ hiển thị |
| `rooms` | array | `{id, name, busy}` |
| `…busy` | array | khung bận, sớm nhất trước: `{start, end, label, bookingId}`; `label` là nhãn đầy đủ để hiển thị bằng chữ; `bookingId` là string hoặc `null` |

Khi `MOCK_MODE=empty`: `staff`, `rooms` là `[]`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | thiếu `date`, sai dạng hoặc không phải ngày có thật | `date` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `admin` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: lịch ngày 24/10/2026

```http
GET /api/schedule?date=2026-10-24
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "date": "2026-10-24",
  "openingHours": {"open": "08:00", "close": "20:00"},
  "staff": [
    {"id": "u-mai", "name": "Mai", "skill": "makeup", "skillName": "Makeup", "busy": [
      {"start": "08:00", "end": "12:00", "label": "Makeup Kỷ yếu 12A3 · GS-1023", "bookingId": "GS-1023"}
    ]},
    {"id": "u-tuan", "name": "Tuấn", "skill": "photographer", "skillName": "Thợ chụp", "busy": [
      {"start": "10:00", "end": "12:00", "label": "Chụp Kỷ yếu 12A3 · GS-1023", "bookingId": "GS-1023"}
    ]},
    {"id": "u-ha", "name": "Hà", "skill": "photographer", "skillName": "Thợ chụp", "busy": [
      {"start": "09:00", "end": "11:00", "label": "Gia đình · Nguyễn", "bookingId": null}
    ]}
  ],
  "rooms": [
    {"id": "room-a", "name": "Phòng A", "busy": [
      {"start": "10:00", "end": "12:00", "label": "GS-1023", "bookingId": "GS-1023"},
      {"start": "15:00", "end": "17:00", "label": "Cặp đôi", "bookingId": null}
    ]},
    {"id": "room-b", "name": "Phòng B", "busy": []}
  ]
}
```

## POST /api/schedule/check

Kiểm tra một slot có trùng không, vì sao, và giờ nào trống thay thế (G5). Không giữ chỗ, không thay đổi gì.

**Ai được gọi:** `admin`.

**Body:** *slot* (xem trên).

**Thành công — luôn `200 OK`** khi body hợp lệ, kể cả khi trùng:

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `clash` | boolean | `true` nếu có ít nhất một người hoặc phòng bận |
| `reasons` | array of string | mỗi người/phòng bận một câu tiếng Việt: ai hoặc phòng nào, bận khung nào (kèm booking nếu có), trùng khung nào của slot. `[]` khi không trùng |
| `suggestions` | array | khi trùng: tối đa 3 `suggestion` cùng ngày, **cùng nhân viên và phòng**, bước 60 phút, giờ gần `shootStart` nhất trước (bằng nhau thì giờ sớm hơn trước), không trùng và nằm trong giờ mở cửa. `[]` khi không trùng hoặc không còn giờ trống |

Lý do luôn là chữ: front end hiển thị `reasons` nguyên văn, không chỉ tô màu.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | body *slot* sai (bảng lỗi ở trên) | tên trường sai |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `admin` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

Không có 404 (id trong body sai là 400) và 409 (kiểm tra không thay đổi gì).

### Ví dụ: 09:00 trùng vì Mai bận 08:00–12:00

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "09:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "clash": true,
  "reasons": [
    "Mai bận 08:00–12:00 (GS-1023) — trùng khung makeup 08:00–09:00.",
    "Tuấn bận 10:00–12:00 (GS-1023) — trùng khung chụp 09:00–11:00."
  ],
  "suggestions": [
    {"shootStart": "13:00",
     "makeup": {"start": "12:00", "end": "13:00", "staff": {"id": "u-mai", "name": "Mai"}},
     "shoot": {"start": "13:00", "end": "15:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}}},
    {"shootStart": "14:00",
     "makeup": {"start": "13:00", "end": "14:00", "staff": {"id": "u-mai", "name": "Mai"}},
     "shoot": {"start": "14:00", "end": "16:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}}},
    {"shootStart": "15:00",
     "makeup": {"start": "14:00", "end": "15:00", "staff": {"id": "u-mai", "name": "Mai"}},
     "shoot": {"start": "15:00", "end": "17:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}}}
  ]
}
```

### Ví dụ: 14:00 không trùng

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "14:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"clash": false, "reasons": [], "suggestions": []}
```

### Ví dụ: 22:00 ngoài giờ mở cửa

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "22:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"shootStart": "Lịch (gồm cả makeup) phải nằm trong giờ mở cửa 08:00–20:00."}}}
```

### Ví dụ: khách không được kiểm tra lịch

```http
POST /api/schedule/check
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "14:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ Admin được kiểm tra lịch.", "fields": {}}}
```

## Changes
