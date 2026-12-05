# Bookings — tạo, xem, đổi giờ, hủy

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Body *slot*, `window`, quy tắc trùng lịch, giờ mở cửa, `suggestion`: xem `04-schedule.md`. Đề xuất giờ: xem `05-proposals.md`. Mọi số tiền là số nguyên, đơn vị đồng (VND).

## Chuẩn bị trạng thái (chạy trên seed mới)

Máy chấm seed lại trước mỗi file; seed không có đề xuất nào. Hai request dưới đây tạo đề xuất `p-1` (14:00, Mai, Tuấn, Phòng B) và cho Linh đồng ý, để file này tạo được GS-1024 từ `p-1`. Mô tả đầy đủ: `05-proposals.md`.

### Chuẩn bị: Admin Thảo đề xuất 14:00 cho Linh (`p-1`)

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

### Chuẩn bị: Linh đồng ý 14:00 — `c-linh` Đã chốt lịch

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

## Quy tắc chung

- **Giá do máy chủ tính** (PO #6, R3): `price` = giá của gói; `deposit` = 30% của `price`, làm tròn xuống tới 1.000đ; `remainder` = `price` − `deposit`. Extras (`makeup`, `costume`) chỉ được ghi lại để xếp người và trang phục, không có giá. Admin không sửa giá, không giảm giá. Body không có trường giá nào.
- **Booking mới** có trạng thái `Chờ cọc 30%`, gắn `conversationId`, và **chưa giữ chỗ**. Gói và giá **khoá từ lúc tạo** (R3, C7): không đổi gói, không sửa giá; muốn đổi gói thì hủy rồi tạo booking mới. Booking chỉ giữ chỗ khi cọc 30% thành công và kiểm tra lại người/phòng không trùng (R4, `07-payments.md`).
- **Người cho từng việc** (C11): khi tạo booking Admin chọn người makeup (nếu có `makeup`), thợ chụp, người chỉnh ảnh (bất kỳ nhân viên `photographer` nào, có thể là chính thợ chụp) và phòng. Ba việc — makeup, chụp ảnh, chỉnh ảnh — chỉ được **tạo khi booking sang `Đã đặt lịch`** (cọc thành công, hoặc đổi giờ theo C1), giao cho đúng người đã chọn (`09-jobs.md`). Người chỉnh ảnh không có trong đối tượng `booking`; xem qua việc `Chỉnh ảnh`.
- **Không có request nào đặt thẳng trạng thái `Đã đặt lịch`** (R6): chỉ cọc thành công (`07-payments.md`) hoặc đổi giờ thành công cho booking đã có cọc (C1, `PATCH` bên dưới).
- **Đang thanh toán** (C2, C3): trong lúc booking có một lần thanh toán `Chờ thanh toán` còn hạn (`07-payments.md`), Admin không hủy và không đổi giờ được: `409`, `message` nói khách đang thanh toán và đến mấy giờ thì làm được. Ví dụ ở `07-payments.md`.
- **Trạng thái booking không tự đổi khi đổi giờ** (PO #5) và không đổi theo trạng thái việc được giao (PO #2).
- **Hủy** (PO #3): chỉ Admin, chỉ khi `Chờ cọc 30%` hoặc `Đã đặt lịch`. Hủy xong: `Đã hủy`, nhả người và phòng, xoá nhắc lịch. `paid` vẫn giữ khoản đã thu. Không có trạng thái hoàn tiền: studio tự hoàn cọc ngoài hệ thống.
- **Ai bận:** chỉ booking `Đã đặt lịch` làm bận người và phòng (`04-schedule.md`). Khi kiểm tra trùng cho một booking, chính booking đó không được tính.

### Đối tượng `booking`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `code` | string | mã booking, ví dụ `GS-1024` |
| `status` | string | `Chờ cọc 30%`, `Đã đặt lịch`, `Hoàn thành`, `Đã hủy` |
| `customer` | object | `{id, name}` |
| `conversationId` | string | hội thoại gắn với booking |
| `package` | object | `{id, name, durationMinutes, editedPhotos}` |
| `shootType` | string | |
| `extras` | array of string | `makeup`, `costume` |
| `date` | string | `YYYY-MM-DD` |
| `makeup` | object hoặc null | `window` makeup `{start, end, staff}`; `null` nếu không có makeup |
| `shoot` | object | `window` chụp `{start, end, staff, room}` |
| `price` | integer | giá booking = giá gói |
| `deposit` | integer | 30% |
| `remainder` | integer | 70% |
| `paid` | integer | tổng các khoản `Đã thanh toán` |
| `payments` | object | `{deposit: {amount, status}, remainder: {amount, status}}`; `status` là `Chưa thanh toán` hoặc `Đã thanh toán` |
| `finalLink` | string hoặc null | link file ảnh cuối; `null` nếu chưa có |

## POST /api/bookings

Admin tạo booking từ một hội thoại mà khách đã đồng ý giờ đề xuất (G6).

**Ai được gọi:** `admin`.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `conversationId` | string | có | id hội thoại |
| `proposalId` | string | có | id đề xuất `Đã đồng ý` của chính hội thoại đó |
| `packageId` | string | có | `id` một gói trong catalogue; phải trùng gói của đề xuất |
| `shootType` | string | có | một trong `shootTypes` của dịch vụ chứa gói |
| `extras` | array of string | không | mặc định `[]`; `makeup`, `costume`, không lặp; phải trùng extras của đề xuất |
| `makeupStaffId` | string | có nếu `extras` có `makeup`; không gửi nếu không có | id một nhân viên `makeup`; phải trùng người makeup của đề xuất |
| `shootStaffId` | string | có | id một nhân viên `photographer`; phải trùng thợ chụp của đề xuất |
| `editStaffId` | string | có | id một nhân viên `photographer` bất kỳ (có thể là chính thợ chụp) — người chỉnh ảnh (C11) |
| `roomId` | string | có | id một phòng; phải trùng phòng của đề xuất |

**Không** có `price`, `deposit`, `remainder`, `paid`: gửi kèm bất kỳ trường nào trong số đó → `400`, lỗi nằm trên đúng tên trường đó. Ngày và giờ lấy từ đề xuất khách đã đồng ý; người makeup, thợ chụp và phòng phải trùng đề xuất đó (khách đã đồng ý đúng người, phòng, giờ ấy).

**Thành công — `201 Created`:** `{"booking": booking}` với `status` = `Chờ cọc 30%`, `paid` = `0`, cả hai khoản `Chưa thanh toán`. Hội thoại giữ trạng thái `Đã chốt lịch`, `bookingId` của hội thoại thành `code` mới. Mã mới là số tiếp theo sau mã lớn nhất (`GS-1024`).

**Lỗi** — thứ tự kiểm tra `401` → `403` → `400` → `404` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `conversationId`, `proposalId` thiếu hoặc không phải string | tên trường |
| 400 | `VALIDATION` | `packageId` thiếu hoặc không có trong catalogue | `packageId` |
| 400 | `VALIDATION` | `shootType` thiếu hoặc không thuộc dịch vụ của gói | `shootType` |
| 400 | `VALIDATION` | `extras` không phải mảng, giá trị lạ hoặc lặp | `extras` |
| 400 | `VALIDATION` | `makeupStaffId` thiếu khi có `makeup`, có khi không có `makeup`, id lạ hoặc không phải nhân viên `makeup` | `makeupStaffId` |
| 400 | `VALIDATION` | `shootStaffId` thiếu, id lạ hoặc không phải nhân viên `photographer` | `shootStaffId` |
| 400 | `VALIDATION` | `editStaffId` thiếu, id lạ hoặc không phải nhân viên `photographer` | `editStaffId` |
| 400 | `VALIDATION` | `roomId` thiếu hoặc không có phòng đó | `roomId` |
| 400 | `VALIDATION` | có `price`, `deposit`, `remainder` hoặc `paid` trong body | tên trường đó, ví dụ `price`: "Giá do hệ thống tính theo gói." |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `admin` | `{}` |
| 404 | `NOT_FOUND` | không có hội thoại `conversationId`, hoặc không có đề xuất `proposalId` | `{}` |
| 409 | `CONFLICT` | đề xuất không thuộc hội thoại này | `{}` |
| 409 | `CONFLICT` | đề xuất chưa `Đã đồng ý` — "Khách chưa đồng ý giờ đề xuất." (ví dụ ở `05-proposals.md`) | `{}` |
| 409 | `CONFLICT` | hội thoại đã có booking, **kể cả booking `Đã hủy`** (một hội thoại gắn tối đa một booking; khách muốn đặt lại thì gửi yêu cầu mới, yêu cầu đó vào hội thoại khác — `03-conversations.md`), hoặc đề xuất đã được dùng cho một booking | `{}` |
| 409 | `CONFLICT` | `packageId`, `extras`, `makeupStaffId`, `shootStaffId` hoặc `roomId` khác với đề xuất khách đã đồng ý | `{}` |
| 409 | `CONFLICT` | giờ của đề xuất nằm ngoài giờ mở cửa **hiện tại** của ngày đó (Superadmin đã đổi giờ mở cửa sau khi đề xuất) — `error` có thêm `reasons` (ví dụ "Thứ Bảy studio mở 07:30–20:00 — …") và `suggestions` = `[]`; Admin gửi đề xuất mới (README mục 3, `04-schedule.md`) | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

Không kiểm tra trùng người/phòng khi tạo: booking `Chờ cọc 30%` không giữ chỗ; kiểm tra lại khi cọc (R4). Chỉ kiểm tra giờ mở cửa (C4); không chặn ngày trong quá khứ.

### Ví dụ: Admin Thảo tạo GS-1024 cho Linh

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"booking": {
  "code": "GS-1024", "status": "Chờ cọc 30%",
  "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh"}, "conversationId": "c-linh",
  "package": {"id": "pkg-tn-premium", "name": "Gói Tốt nghiệp Premium", "durationMinutes": 120, "editedPhotos": 30},
  "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "date": "2026-10-24",
  "makeup": {"start": "13:00", "end": "14:00", "staff": {"id": "u-mai", "name": "Mai"}},
  "shoot": {"start": "14:00", "end": "16:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}},
  "price": 1800000, "deposit": 540000, "remainder": 1260000, "paid": 0,
  "payments": {"deposit": {"amount": 540000, "status": "Chưa thanh toán"}, "remainder": {"amount": 1260000, "status": "Chưa thanh toán"}},
  "finalLink": null
}}
```

### Ví dụ: tạo lại cho hội thoại đã có booking

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-linh", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Hội thoại này đã có booking GS-1024.", "fields": {}}}
```

### Ví dụ: gửi kèm giá

`400` được kiểm tra trước `404`/`409`, nên dù `c-khoa` chưa có đề xuất được đồng ý, câu trả lời vẫn là lỗi trường `price`.

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "c-khoa", "proposalId": "p-1", "packageId": "pkg-tn-premium", "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "makeupStaffId": "u-mai", "shootStaffId": "u-tuan", "editStaffId": "u-tuan", "roomId": "room-b", "price": 1500000}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"price": "Giá do hệ thống tính theo gói."}}}
```

## GET /api/bookings

Danh sách booking, mã tăng dần. Khách dùng cho Lịch chụp của tôi (G7); Admin dùng cho danh sách booking kèm trạng thái thanh toán (G10).

**Ai được gọi:** `customer` — chỉ booking của mình; `admin` — tất cả.

**Tham số:** không có.

**Thành công — `200 OK`:** `{"bookings": [booking, …]}`. Khi `MOCK_MODE=empty`: `[]`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò `staff` hoặc `superadmin` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Linh chỉ thấy GS-1024

```http
GET /api/bookings
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookings": [
  {"code": "GS-1024", "status": "Chờ cọc 30%",
   "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh"}, "conversationId": "c-linh",
   "package": {"id": "pkg-tn-premium", "name": "Gói Tốt nghiệp Premium", "durationMinutes": 120, "editedPhotos": 30},
   "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "date": "2026-10-24",
   "makeup": {"start": "13:00", "end": "14:00", "staff": {"id": "u-mai", "name": "Mai"}},
   "shoot": {"start": "14:00", "end": "16:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}},
   "price": 1800000, "deposit": 540000, "remainder": 1260000, "paid": 0,
   "payments": {"deposit": {"amount": 540000, "status": "Chưa thanh toán"}, "remainder": {"amount": 1260000, "status": "Chưa thanh toán"}},
   "finalLink": null}
]}
```

### Ví dụ: Admin Thảo thấy đủ 5 booking kèm thanh toán

GS-1020 là booking mẫu của Bảo đã trả đủ, dùng ở `10-photos.md` (*Dữ liệu ban đầu*).

```http
GET /api/bookings
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookings": [
  {"code": "GS-1020", "status": "Đã đặt lịch",
   "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "conversationId": "c-bao-cv",
   "package": {"id": "pkg-cv-co-ban", "name": "Gói Chân dung CV", "durationMinutes": 60, "editedPhotos": 5},
   "shootType": "Chân dung CV", "extras": [], "date": "2026-10-17",
   "makeup": null,
   "shoot": {"start": "09:00", "end": "10:00", "staff": {"id": "u-ha", "name": "Hà"}, "room": {"id": "room-a", "name": "Phòng A"}},
   "price": 690000, "deposit": 207000, "remainder": 483000, "paid": 690000,
   "payments": {"deposit": {"amount": 207000, "status": "Đã thanh toán"}, "remainder": {"amount": 483000, "status": "Đã thanh toán"}},
   "finalLink": null},
  {"code": "GS-1021", "status": "Hoàn thành",
   "customer": {"id": "u-hoanganh", "name": "Phạm Hoàng Anh"}, "conversationId": "c-hoanganh",
   "package": {"id": "pkg-cv-co-ban", "name": "Gói Chân dung CV", "durationMinutes": 60, "editedPhotos": 5},
   "shootType": "Chân dung CV", "extras": [], "date": "2026-10-03",
   "makeup": null,
   "shoot": {"start": "09:00", "end": "10:00", "staff": {"id": "u-ha", "name": "Hà"}, "room": {"id": "room-a", "name": "Phòng A"}},
   "price": 690000, "deposit": 207000, "remainder": 483000, "paid": 690000,
   "payments": {"deposit": {"amount": 207000, "status": "Đã thanh toán"}, "remainder": {"amount": 483000, "status": "Đã thanh toán"}},
   "finalLink": "https://files.gradstudio.test/GS-1021"},
  {"code": "GS-1022", "status": "Chờ cọc 30%",
   "customer": {"id": "u-trang", "name": "Đỗ Thu Trang"}, "conversationId": "c-trang",
   "package": {"id": "pkg-tn-premium", "name": "Gói Tốt nghiệp Premium", "durationMinutes": 120, "editedPhotos": 30},
   "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "date": "2026-10-25",
   "makeup": {"start": "09:00", "end": "10:00", "staff": {"id": "u-mai", "name": "Mai"}},
   "shoot": {"start": "10:00", "end": "12:00", "staff": {"id": "u-ha", "name": "Hà"}, "room": {"id": "room-a", "name": "Phòng A"}},
   "price": 1800000, "deposit": 540000, "remainder": 1260000, "paid": 0,
   "payments": {"deposit": {"amount": 540000, "status": "Chưa thanh toán"}, "remainder": {"amount": 1260000, "status": "Chưa thanh toán"}},
   "finalLink": null},
  {"code": "GS-1023", "status": "Đã đặt lịch",
   "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "conversationId": "c-bao",
   "package": {"id": "pkg-ky-yeu-lop", "name": "Gói Kỷ yếu lớp · 35 học sinh", "durationMinutes": 120, "editedPhotos": 30},
   "shootType": "Kỷ yếu lớp", "extras": ["makeup"], "date": "2026-10-24",
   "makeup": {"start": "08:00", "end": "12:00", "staff": {"id": "u-mai", "name": "Mai"}},
   "shoot": {"start": "10:00", "end": "12:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-a", "name": "Phòng A"}},
   "price": 12250000, "deposit": 3675000, "remainder": 8575000, "paid": 3675000,
   "payments": {"deposit": {"amount": 3675000, "status": "Đã thanh toán"}, "remainder": {"amount": 8575000, "status": "Chưa thanh toán"}},
   "finalLink": null},
  {"code": "GS-1024", "status": "Chờ cọc 30%",
   "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh"}, "conversationId": "c-linh",
   "package": {"id": "pkg-tn-premium", "name": "Gói Tốt nghiệp Premium", "durationMinutes": 120, "editedPhotos": 30},
   "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "date": "2026-10-24",
   "makeup": {"start": "13:00", "end": "14:00", "staff": {"id": "u-mai", "name": "Mai"}},
   "shoot": {"start": "14:00", "end": "16:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}},
   "price": 1800000, "deposit": 540000, "remainder": 1260000, "paid": 0,
   "payments": {"deposit": {"amount": 540000, "status": "Chưa thanh toán"}, "remainder": {"amount": 1260000, "status": "Chưa thanh toán"}},
   "finalLink": null}
]}
```

## GET /api/bookings/:code

Một booking.

**Ai được gọi:** `customer` là chủ booking; `admin`; `staff` được giao trong booking (là `makeup.staff` hoặc `shoot.staff`, hoặc có một việc của booking — kể cả người chỉnh ảnh, C11).

**Tham số path:** `code` — string, ví dụ `GS-1024`.

**Thành công — `200 OK`:** `{"booking": booking}`.

**Lỗi** — thứ tự `401` → `403` (vai trò `superadmin`) → `404` → `403` (không phải chủ / không được giao):

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | `superadmin`; khách không phải chủ booking; nhân viên không được giao | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Linh xem GS-1024

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {
  "code": "GS-1024", "status": "Chờ cọc 30%",
  "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh"}, "conversationId": "c-linh",
  "package": {"id": "pkg-tn-premium", "name": "Gói Tốt nghiệp Premium", "durationMinutes": 120, "editedPhotos": 30},
  "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "date": "2026-10-24",
  "makeup": {"start": "13:00", "end": "14:00", "staff": {"id": "u-mai", "name": "Mai"}},
  "shoot": {"start": "14:00", "end": "16:00", "staff": {"id": "u-tuan", "name": "Tuấn"}, "room": {"id": "room-b", "name": "Phòng B"}},
  "price": 1800000, "deposit": 540000, "remainder": 1260000, "paid": 0,
  "payments": {"deposit": {"amount": 540000, "status": "Chưa thanh toán"}, "remainder": {"amount": 1260000, "status": "Chưa thanh toán"}},
  "finalLink": null
}}
```

### Ví dụ: khách khác không xem được

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem booking này.", "fields": {}}}
```

### Ví dụ: không có booking

```http
GET /api/bookings/GS-9999
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy booking GS-9999.", "fields": {}}}
```

## PATCH /api/bookings/:code

Admin đổi ngày/giờ của booking (G10, PO #5). Không cần khách đồng ý lại.

**Khi nào đổi được** (C7, C3): booking `Chờ cọc 30%` hoặc `Đã đặt lịch` **và** việc chụp ảnh của booking chưa `Đang làm` hay `Hoàn thành` (booking `Chờ cọc 30%` chưa có việc nên luôn thỏa), **và** không có lần thanh toán `Chờ thanh toán` còn hạn. Khác → `409`. Gói, giá và extras không đổi ở đây (C7).

**Ai được gọi:** `admin`.

**Tham số path:** `code` — string.

**Body** (`application/json`) — giới hạn như body *slot* trong `04-schedule.md`:

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `date` | string | có | `YYYY-MM-DD`, ngày có thật |
| `shootStart` | string | có | `HH:MM`, phút `00`/`30`; slot (gồm makeup) ngoài giờ mở cửa hiện tại → `409` (không phải `400`) |
| `staffIds` | array of string | không | mặc định: người đang được giao; quy tắc như *slot* |
| `roomId` | string | không | mặc định: phòng hiện tại |

Gói và extras không đổi được ở đây. Có `price`, `deposit`, `remainder` hoặc `paid` trong body → `400` trên trường đó.

**Kết quả:** máy chủ kiểm tra giờ mới như `POST /api/schedule/check` (không tính chính booking này): nằm trong giờ mở cửa **hiện tại** của ngày mới (C4; booking đang ngoài giờ mở cửa sau khi Superadmin đổi giờ vẫn giữ nguyên cho tới khi đổi giờ) và không trùng người/phòng. Không chặn ngày trong quá khứ. Hợp lệ thì:
`date`, `makeup`, `shoot` theo giờ mới; `status` **giữ nguyên**; nhắc lịch tính lại theo mốc sớm nhất mới; việc được giao liên quan cập nhật giờ (và người, nếu `staffIds` đổi).

**Ngoại lệ — khoản cọc được bảo lưu** (C1, PO #8): booking `Chờ cọc 30%` đã có khoản cọc `Đã thanh toán` (cọc thành công nhưng giờ đã bị chiếm). Đổi giờ hợp lệ (trong giờ mở cửa, không trùng người/phòng) thì booking sang **`Đã đặt lịch`** bằng khoản cọc đã nhận, khách không trả lại; tạo các việc và nhắc lịch như khi cọc thành công (`07-payments.md`, `09-jobs.md`, `08-reminders.md`). Admin được gửi lại đúng giờ cũ nếu giờ đó đã trống trở lại. Trùng → `409` kèm lý do, booking giữ nguyên. Đây là đường duy nhất ngoài cọc thành công để booking sang `Đã đặt lịch`; không request nào đặt thẳng trạng thái.

**Thành công — `200 OK`:** `{"booking": booking}`.

**Lỗi** — thứ tự `401` → `403` → `404` → `400` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `date`, `shootStart`, `staffIds`, `roomId` sai (bảng lỗi *slot*) | tên trường sai |
| 400 | `VALIDATION` | có `price`, `deposit`, `remainder` hoặc `paid` | tên trường đó |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `admin` | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 409 | `CONFLICT` | booking `Hoàn thành` hoặc `Đã hủy` | `{}` |
| 409 | `CONFLICT` | việc chụp ảnh đã `Đang làm` hoặc `Hoàn thành` (C7) — "Buổi chụp GS-xxxx đã bắt đầu, không đổi giờ được." | `{}` |
| 409 | `CONFLICT` | đang có lần thanh toán `Chờ thanh toán` còn hạn (C3) — "Khách đang thanh toán GS-xxxx, đến HH:MM mới đổi giờ được." (ví dụ ở `07-payments.md`) | `{}` |
| 409 | `CONFLICT` | giờ mới ngoài giờ mở cửa hoặc trùng — `error` có thêm `reasons` (câu giờ mở cửa trước) và `suggestions` (README mục 3) | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: đổi GS-1024 sang 10:00 thì trùng

```http
PATCH /api/bookings/GS-1024
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "10:00"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {
  "code": "CONFLICT",
  "message": "Giờ mới bị trùng lịch.",
  "fields": {},
  "reasons": [
    "Mai bận 08:00–12:00 (GS-1023) — trùng khung makeup 09:00–10:00.",
    "Tuấn bận 10:00–12:00 (GS-1023) — trùng khung chụp 10:00–12:00."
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
}}
```

### Ví dụ: đổi GS-1022 sang 15:00 cùng ngày

```http
PATCH /api/bookings/GS-1022
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-25", "shootStart": "15:00"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {
  "code": "GS-1022", "status": "Chờ cọc 30%",
  "customer": {"id": "u-trang", "name": "Đỗ Thu Trang"}, "conversationId": "c-trang",
  "package": {"id": "pkg-tn-premium", "name": "Gói Tốt nghiệp Premium", "durationMinutes": 120, "editedPhotos": 30},
  "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "date": "2026-10-25",
  "makeup": {"start": "14:00", "end": "15:00", "staff": {"id": "u-mai", "name": "Mai"}},
  "shoot": {"start": "15:00", "end": "17:00", "staff": {"id": "u-ha", "name": "Hà"}, "room": {"id": "room-a", "name": "Phòng A"}},
  "price": 1800000, "deposit": 540000, "remainder": 1260000, "paid": 0,
  "payments": {"deposit": {"amount": 540000, "status": "Chưa thanh toán"}, "remainder": {"amount": 1260000, "status": "Chưa thanh toán"}},
  "finalLink": null
}}
```

## POST /api/bookings/:code/cancel

Admin hủy booking (G10, PO #3). Khách không tự hủy: khách nhắn Admin trong chat.

**Ai được gọi:** `admin`.

**Tham số path:** `code` — string. **Body:** không có (body gửi kèm bị bỏ qua).

**Kết quả:** `status` → `Đã hủy`; người và phòng được nhả (booking không còn làm bận lịch); nhắc lịch bị xoá, không gửi nữa. `date`, `makeup`, `shoot` giữ lại để xem lịch sử. `paid` và `payments` giữ nguyên khoản đã thu; không có trạng thái hoàn tiền.

**Thành công — `200 OK`:** `{"booking": booking}`.

**Lỗi** — thứ tự `401` → `403` → `404` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `admin` (kể cả khách chủ booking) | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 409 | `CONFLICT` | booking `Hoàn thành` hoặc đã `Đã hủy` | `{}` |
| 409 | `CONFLICT` | đang có lần thanh toán `Chờ thanh toán` còn hạn (C2) — "Khách đang thanh toán GS-xxxx, đến HH:MM mới hủy được." (ví dụ ở `07-payments.md`). Hết hạn thì lần đó tính là `Thất bại` và hủy được | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: hủy GS-1022

```http
POST /api/bookings/GS-1022/cancel
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {
  "code": "GS-1022", "status": "Đã hủy",
  "customer": {"id": "u-trang", "name": "Đỗ Thu Trang"}, "conversationId": "c-trang",
  "package": {"id": "pkg-tn-premium", "name": "Gói Tốt nghiệp Premium", "durationMinutes": 120, "editedPhotos": 30},
  "shootType": "Tốt nghiệp cá nhân", "extras": ["makeup"], "date": "2026-10-25",
  "makeup": {"start": "14:00", "end": "15:00", "staff": {"id": "u-mai", "name": "Mai"}},
  "shoot": {"start": "15:00", "end": "17:00", "staff": {"id": "u-ha", "name": "Hà"}, "room": {"id": "room-a", "name": "Phòng A"}},
  "price": 1800000, "deposit": 540000, "remainder": 1260000, "paid": 0,
  "payments": {"deposit": {"amount": 540000, "status": "Chưa thanh toán"}, "remainder": {"amount": 1260000, "status": "Chưa thanh toán"}},
  "finalLink": null
}}
```

### Ví dụ: booking đã hoàn thành không hủy được

```http
POST /api/bookings/GS-1021/cancel
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Booking GS-1021 đã Hoàn thành, không hủy được.", "fields": {}}}
```

### Ví dụ: khách không tự hủy

```http
POST /api/bookings/GS-1024/cancel
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ Admin được hủy booking. Bạn hãy nhắn studio trong chat.", "fields": {}}}
```

## Changes

- 2026-12-05 — Ví dụ: tên tài khoản trong `Authorization: Bearer` đổi từ `bao` thành `customer2` (1 chỗ); vẫn là tài khoản Hồ Gia Bảo (`u-bao`), chỉ đổi tên trong ví dụ. Lý do: rubric PA#4 mục *Demo accounts* đặt tên `customer2` cho khách thứ hai; không có mã PO nào quy định.
- 2026-12-05 — `POST /api/bookings`, lỗi 409: bỏ quy tắc cũ "hội thoại có booking `Đã hủy` thì được tạo booking mới"; hội thoại đã có booking, kể cả `Đã hủy`, không tạo được booking thứ hai. Lý do: PO PA#4 A2 (một hội thoại chỉ gắn một booking; hủy thì hội thoại giữ `Đã chốt lịch`, khách gửi yêu cầu mới).
- 2026-12-05 — `POST /api/bookings`: thêm `409` khi giờ của đề xuất nằm ngoài giờ mở cửa hiện tại (kèm `reasons` bằng chữ, `suggestions` = `[]`); vẫn không kiểm tra trùng người/phòng khi tạo; không chặn ngày trong quá khứ. Lý do: PO PA#4 C4 (tạo booking ngoài giờ mở cửa bị từ chối kèm lý do như trùng lịch).
- 2026-12-05 — `PATCH /api/bookings/:code`: giờ mới ngoài giờ mở cửa hiện tại (ngày thường / cuối tuần) → `409` kèm `reasons` và `suggestions` như trùng lịch, thay cho `400` trên `shootStart`; đổi giờ mở cửa không ảnh hưởng booking đã có cho tới khi Admin đổi giờ booking đó. Lý do: PO PA#4 C4.
- 2026-12-05 — `POST /api/bookings`: body thêm `makeupStaffId` (khi có `makeup`), `shootStaffId`, `editStaffId`, `roomId`; ba trường người makeup / thợ chụp / phòng phải trùng đề xuất đã đồng ý, khác → `409` (như `packageId`/`extras`); `editStaffId` là nhân viên `photographer` bất kỳ, sai → `400`. Giờ lấy từ đề xuất; gói và giá khoá từ lúc tạo; ba việc chỉ tạo khi booking sang `Đã đặt lịch`. Sửa body ba ví dụ `POST /api/bookings` cho đủ trường mới. Lý do: PO PA#4 C11, C7; rubric R3. Quyết định của nhóm (đã chốt): người/phòng phải trùng đề xuất; người chỉnh ảnh là nhân viên `photographer` bất kỳ.
- 2026-12-05 — `GET /api/bookings/:code`: nhân viên có một việc của booking (kể cả người chỉnh ảnh) được xem. Lý do: PO PA#4 C11.
- 2026-12-05 — `PATCH /api/bookings/:code`: chỉ khi booking `Chờ cọc 30%`/`Đã đặt lịch` và việc chụp ảnh chưa `Đang làm`/`Hoàn thành` (khác → `409`); đang có lần thanh toán còn hạn → `409` nói đến mấy giờ; booking `Chờ cọc 30%` đã có cọc `Đã thanh toán` đổi giờ hợp lệ → `Đã đặt lịch` bằng khoản cọc đã nhận, tạo việc và nhắc lịch (được gửi lại đúng giờ cũ nếu đã trống). Không request nào đặt thẳng `Đã đặt lịch`. Lý do: PO PA#4 C7, C3, C1; rubric R1, R6, R7.
- 2026-12-05 — `POST /api/bookings/:code/cancel`: đang có lần thanh toán còn hạn → `409` kèm giờ hủy được. Ví dụ 409 khi đang thanh toán (hủy và đổi giờ) đặt ở `07-payments.md`. Lý do: PO PA#4 C2.
- 2026-12-05 — Dữ liệu ban đầu thêm GS-1020 (Bảo, Gói Chân dung CV, `Đã đặt lịch`, đã trả đủ, hội thoại `c-bao-cv`); ví dụ danh sách của Admin thành 5 booking. Lý do: dữ liệu mẫu của nhóm để các ví dụ sau bước trả 70% chạy được trên seed mới (`10-photos.md`), vì kết quả VNPay thành công không tạo được bằng request.
- 2026-12-05 — file bắt đầu bằng các request tạo đề xuất `p-1` và Linh đồng ý (`c-linh` Đã chốt lịch) qua API, vì mỗi file chạy trên seed mới. File không còn dựa vào `p-1` của `05-proposals.md`.
- 2026-12-05 — Hai request chuẩn bị: `createdAt`, `answeredAt`, `sentAt`, `updatedAt` đổi thành `…` (thời điểm do máy chủ tạo). Các mã khác đã đúng khi file chạy một mình (`p-1`, `m-linh-3`, `m-linh-4`, `GS-1024`). Lý do: rubric PA#4 — mỗi file chạy trên seed mới.
