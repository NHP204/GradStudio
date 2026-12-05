# Schedule — lịch nhân viên, phòng và kiểm tra trùng

Dạng lỗi, mã lỗi, token: xem `README.md` mục 2, 3. Giờ dạng `HH:MM` (24 giờ, giờ Việt Nam). Một khung giờ là nửa mở `[start, end)`: hai khung chạm nhau trên cùng người hoặc phòng (một khung kết thúc `14:00`, khung kia bắt đầu `14:00`) **không** trùng, không cần khoảng đệm (C4).

## Quy tắc chung

- **Chỉ kiểm tra người và phòng**, không kiểm tra trang phục (PO #10). `costume` trong `extras` không ảnh hưởng kết quả.
- **Khung thời gian của một lịch chụp** (gọi là *slot*), tính từ `shootStart` và gói:
  - chụp: `shootStart` → `shootStart` + `durationMinutes` của gói (`pkg-tn-premium`: 120 phút);
  - makeup (chỉ khi `extras` có `makeup`): 60 phút ngay trước `shootStart`.
- **Nhân viên kiểm tra theo khung của việc họ làm:** nhân viên makeup trong khung makeup; thợ chụp và phòng trong khung chụp.
- **Giờ mở cửa** (C4) lấy từ cài đặt hệ thống (`11-admin.md`), tách **ngày thường** (Thứ Hai–Thứ Sáu, `weekday`) và **cuối tuần** (Thứ Bảy, Chủ nhật, `weekend`). Dữ liệu ban đầu: ngày thường `08:00`–`20:00`, cuối tuần `07:30`–`20:00` (bao được GS-1023 và GS-1024, Thứ Bảy 24/10/2026). Cả slot phải nằm trong giờ mở cửa của ngày `date`: giờ bắt đầu sớm nhất (makeup nếu có) không sớm hơn `open`, giờ kết thúc chụp không muộn hơn `close`.
- **Lịch ngoài giờ mở cửa bị từ chối bằng lý do bằng chữ, cùng dạng với trùng lịch** (C4), không phải lỗi `400`:
  - `POST /api/schedule/check` → `200`, `clash: true`, `reasons` có câu giờ mở cửa;
  - `POST /api/conversations/:id/proposals` (`05-proposals.md`), `PATCH /api/bookings/:code` và `POST /api/bookings` (`06-bookings.md`) → `409 CONFLICT` kèm `reasons` (README mục 3).

  Câu lý do: `"<Thứ> studio mở <open>–<close> — <khung> nằm ngoài giờ mở cửa."`, ví dụ `"Thứ Bảy studio mở 07:30–20:00 — khung chụp 19:00–21:00 nằm ngoài giờ mở cửa."`. Slot vừa ngoài giờ vừa trùng người/phòng thì `reasons` có đủ các câu, câu giờ mở cửa trước.
- **Không chặn** lịch trong quá khứ và **không có thời gian đặt trước tối thiểu** (C4): ngày nào, giờ nào trong giờ mở cửa cũng được, kể cả hôm nay hay ngày đã qua.
- **Giờ khách gửi trong yêu cầu đặt chụp** (`POST /api/booking-requests`, `03-conversations.md`) chỉ là mong muốn, không bị kiểm tra giờ mở cửa (C4).
- **Đổi giờ mở cửa không ảnh hưởng booking đã có** (C4), kể cả booking nằm ngoài giờ mới. Kiểm tra lại khi cọc 30% (`07-payments.md`, R4) chỉ xét người và phòng, **không** xét giờ mở cửa. Chỉ khi Admin đổi giờ booking đó (`PATCH /api/bookings/:code`) thì giờ mới phải nằm trong giờ mở cửa hiện tại.
- **Cái gì làm bận:** booking `Đã đặt lịch` và các khung bận khác của nhân viên/phòng. Booking `Chờ cọc 30%` và đề xuất giờ **không** giữ chỗ (brief mục 3), nên không làm bận.

### Body *slot* (dùng chung cho `POST /api/schedule/check` và `POST /api/conversations/:id/proposals`)

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `date` | string | có | `YYYY-MM-DD`, ngày có thật |
| `shootStart` | string | có | `HH:MM`, phút là `00` hoặc `30`; giờ bắt đầu **chụp**. Slot ngoài giờ mở cửa không phải lỗi `400`: xem *Quy tắc chung* |
| `packageId` | string | có | `id` một gói trong `GET /api/catalogue` |
| `extras` | array of string | không | mặc định `[]`; `makeup`, `costume`, không lặp |
| `staffIds` | array of string | có | id nhân viên, không lặp; đúng 1 thợ chụp (`photographer`); có `makeup` thì đúng 1 nhân viên makeup, không có `makeup` thì không có nhân viên makeup |
| `roomId` | string | có | id một phòng |

Lỗi 400 của body *slot* — `fields` có đúng tên trường sai:

| Trường | Khi nào |
|---|---|
| `date` | thiếu, sai dạng, không phải ngày có thật |
| `shootStart` | thiếu, sai dạng, phút khác `00`/`30` |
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
| `openingHours` | object | `{open, close}` của **ngày được hỏi** (ngày thường hoặc cuối tuần), ví dụ Thứ Bảy `07:30`, `20:00` |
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
  "openingHours": {"open": "07:30", "close": "20:00"},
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
| `clash` | boolean | `true` nếu có ít nhất một người hoặc phòng bận, **hoặc** slot nằm ngoài giờ mở cửa |
| `reasons` | array of string | câu giờ mở cửa (nếu slot ngoài giờ, xem *Quy tắc chung*), rồi mỗi người/phòng bận một câu tiếng Việt: ai hoặc phòng nào, bận khung nào (kèm booking nếu có), trùng khung nào của slot. `[]` khi không trùng |
| `suggestions` | array | khi `clash`: tối đa 3 `suggestion` cùng ngày, **cùng nhân viên và phòng**, bước 60 phút, giờ gần `shootStart` nhất trước (bằng nhau thì giờ sớm hơn trước), không trùng và nằm trong giờ mở cửa của ngày đó. `[]` khi không trùng hoặc không còn giờ trống |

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

### Ví dụ: 13:00 không trùng — makeup 12:00–13:00 chạm khung bận 08:00–12:00 của Mai

Khung nửa mở `[start, end)`: Mai hết bận lúc `12:00`, makeup bắt đầu `12:00` trên cùng người không trùng (C4).

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "13:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"clash": false, "reasons": [], "suggestions": []}
```

### Ví dụ: 19:00 ngoài giờ mở cửa Thứ Bảy — chụp kết thúc 21:00

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "19:00", "packageId": "pkg-tn-premium", "extras": ["makeup"], "staffIds": ["u-mai", "u-tuan"], "roomId": "room-b"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "clash": true,
  "reasons": [
    "Thứ Bảy studio mở 07:30–20:00 — khung chụp 19:00–21:00 nằm ngoài giờ mở cửa."
  ],
  "suggestions": [
    {"shootStart": "18:00",
     "makeup": {"start": "17:00", "end": "18:00", "staff": {"id": "u-mai", "name": "Mai"}},
     "shoot": {"start": "18:00", "end": "20:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}}},
    {"shootStart": "17:00",
     "makeup": {"start": "16:00", "end": "17:00", "staff": {"id": "u-mai", "name": "Mai"}},
     "shoot": {"start": "17:00", "end": "19:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}}},
    {"shootStart": "16:00",
     "makeup": {"start": "15:00", "end": "16:00", "staff": {"id": "u-mai", "name": "Mai"}},
     "shoot": {"start": "16:00", "end": "18:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}}}
  ]
}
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

- 2026-12-05 — Ghi rõ khung nửa mở `[start, end)`: kết thúc 14:00 và bắt đầu 14:00 trên cùng người/phòng không trùng, không khoảng đệm; thêm ví dụ 13:00 (makeup 12:00 chạm khung bận 08:00–12:00 của Mai) → không trùng. Lý do: PO PA#4 C4.
- 2026-12-05 — Giờ mở cửa tách ngày thường (Thứ Hai–Thứ Sáu) và cuối tuần (Thứ Bảy, Chủ nhật); dữ liệu ban đầu ngày thường 08:00–20:00, cuối tuần 07:30–20:00 (bao GS-1023 makeup từ 08:00 và GS-1024, Thứ Bảy 24/10/2026). `GET /api/schedule` trả `openingHours` `{open, close}` của ngày được hỏi (ví dụ đổi thành 07:30–20:00). Lý do: PO PA#4 C4.
- 2026-12-05 — Slot ngoài giờ mở cửa không còn là `400` trên `shootStart`: `POST /api/schedule/check` trả `200` với `clash: true`, câu lý do bằng chữ ("Thứ Bảy studio mở 07:30–20:00 — …") và `suggestions`; đề xuất giờ, tạo booking, đổi giờ trả `409` kèm `reasons` như trùng lịch. Ví dụ 22:00 → 400 thay bằng ví dụ 19:00 → 200 `clash: true`. Lý do: PO PA#4 C4 (từ chối và nói lý do bằng chữ như khi trùng lịch).
- 2026-12-05 — Thêm quy tắc: không chặn lịch quá khứ, không có thời gian đặt trước tối thiểu; giờ khách gửi trong yêu cầu đặt chụp không bị kiểm tra giờ mở cửa; đổi giờ mở cửa không ảnh hưởng booking đã có, kiểm tra lại khi cọc chỉ xét người và phòng. Lý do: PO PA#4 C4.
