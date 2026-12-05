# Jobs — việc được giao cho nhân viên

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Booking: `06-bookings.md`.

## Quy tắc chung

- **Tạo khi** booking thành `Đã đặt lịch` (cọc thành công và giữ được chỗ, `07-payments.md`; hoặc Admin đổi giờ thành công cho booking đã có cọc, C1, `06-bookings.md`). Mỗi booking có một việc chụp ảnh, một việc chỉnh ảnh, và một việc makeup nếu `extras` có `makeup`. Mỗi việc giao cho người Admin chọn khi tạo booking (C11): makeup → `makeupStaffId`, chụp ảnh → `shootStaffId`, chỉnh ảnh → `editStaffId` (nhân viên `photographer`, có thể là chính thợ chụp; GS-1024: Tuấn).
- **Ba trạng thái**, dùng chung cho mọi loại việc (PO #2): `Chưa bắt đầu`, `Đang làm`, `Hoàn thành`. Đổi được giữa ba giá trị theo mọi chiều.
- **Nhân viên chỉ cập nhật việc của mình** (PO #2): việc của người khác → `403`.
- **Trạng thái việc không đổi trạng thái booking** (PO #2): booking chỉ sang `Hoàn thành` qua Nhận ảnh (`10-photos.md`).
- **Đổi giờ booking** (`PATCH /api/bookings/:code`): `date`, `start`, `end`, `place` của việc được tính lại; đổi người thì việc chuyển sang người mới (PO #5).
- **Hủy booking** (C8): các việc của booking **vẫn hiện** trong `GET /api/jobs` của nhân viên, `note` bắt đầu bằng `"Booking đã hủy — "`, `status` giữ nguyên lúc hủy. Việc của booking đã hủy **không cập nhật được** (`PATCH` → `409`) và **không tính vào lịch bận** (người và phòng đã được nhả, `04-schedule.md`).

### Đối tượng `job`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | ví dụ `j-1023-shoot` |
| `bookingCode` | string | |
| `kind` | string | `Makeup`, `Chụp ảnh` hoặc `Chỉnh ảnh` |
| `date` | string hoặc null | `YYYY-MM-DD`; `null` với `Chỉnh ảnh` (làm sau khi khách chọn ảnh) |
| `start` | string hoặc null | `HH:MM`; `null` với `Chỉnh ảnh` |
| `end` | string hoặc null | `HH:MM`; `null` với `Chỉnh ảnh` |
| `place` | string hoặc null | ví dụ `Phòng A`, `Phòng makeup`; `null` với `Chỉnh ảnh` |
| `customer` | object | `{id, name}` |
| `note` | string | việc cần làm, bằng chữ |
| `status` | string | `Chưa bắt đầu`, `Đang làm`, `Hoàn thành` |

## GET /api/jobs

Việc được giao cho nhân viên đang đăng nhập (G8), xếp theo mã booking, rồi theo thứ tự Makeup → Chụp ảnh → Chỉnh ảnh.

**Ai được gọi:** `staff` — chỉ việc của mình.

**Tham số:** không có.

**Thành công — `200 OK`:** `{"jobs": [job, …]}`. Khi `MOCK_MODE=empty`: `[]`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `staff` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: việc của Mai

GS-1024 có việc từ ví dụ cọc thành công trong `07-payments.md`.

```http
GET /api/jobs
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"jobs": [
  {"id": "j-1023-makeup", "bookingCode": "GS-1023", "kind": "Makeup", "date": "2026-10-24", "start": "08:00", "end": "12:00", "place": "Phòng makeup",
   "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "note": "Makeup cho lớp 12A3 (35 học sinh).", "status": "Chưa bắt đầu"},
  {"id": "j-1024-makeup", "bookingCode": "GS-1024", "kind": "Makeup", "date": "2026-10-24", "start": "13:00", "end": "14:00", "place": "Phòng makeup",
   "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh"}, "note": "Makeup chụp tốt nghiệp cá nhân.", "status": "Chưa bắt đầu"}
]}
```

### Ví dụ: việc của Tuấn

```http
GET /api/jobs
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"jobs": [
  {"id": "j-1023-shoot", "bookingCode": "GS-1023", "kind": "Chụp ảnh", "date": "2026-10-24", "start": "10:00", "end": "12:00", "place": "Phòng A",
   "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "note": "Chụp kỷ yếu lớp 12A3 — Gói Kỷ yếu lớp · 35 học sinh.", "status": "Chưa bắt đầu"},
  {"id": "j-1023-edit", "bookingCode": "GS-1023", "kind": "Chỉnh ảnh", "date": null, "start": null, "end": null, "place": null,
   "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "note": "Chỉnh 30 ảnh khách chọn, sau khi khách chọn ảnh.", "status": "Chưa bắt đầu"},
  {"id": "j-1024-shoot", "bookingCode": "GS-1024", "kind": "Chụp ảnh", "date": "2026-10-24", "start": "14:00", "end": "16:00", "place": "Phòng B",
   "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh"}, "note": "Chụp tốt nghiệp cá nhân — Gói Tốt nghiệp Premium.", "status": "Chưa bắt đầu"},
  {"id": "j-1024-edit", "bookingCode": "GS-1024", "kind": "Chỉnh ảnh", "date": null, "start": null, "end": null, "place": null,
   "customer": {"id": "u-linh", "name": "Nguyễn Thùy Linh"}, "note": "Chỉnh 30 ảnh khách chọn, sau khi khách chọn ảnh.", "status": "Chưa bắt đầu"}
]}
```

## PATCH /api/jobs/:id

Nhân viên cập nhật trạng thái việc của mình (G8).

**Ai được gọi:** `staff` được giao việc đó.

**Tham số path:** `id` — string, id việc.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `status` | string | có | `Chưa bắt đầu`, `Đang làm` hoặc `Hoàn thành` |

Chỉ `status` đổi được; trường khác trong body bị bỏ qua.

**Thành công — `200 OK`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `job` | object | `job` sau khi cập nhật |
| `booking` | object | `{code, status}` của booking — để thấy trạng thái booking **không đổi** |

**Lỗi** — thứ tự `401` → `403` (vai trò) → `404` → `403` (không phải việc của mình) → `400` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `status` thiếu, không phải string, hoặc khác ba giá trị | `status` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `staff`, hoặc việc giao cho người khác | `{}` |
| 404 | `NOT_FOUND` | không có việc với `id` đó | `{}` |
| 409 | `CONFLICT` | việc của booking đã hủy (C8) — "Booking GS-xxxx đã hủy, không cập nhật việc được." | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Tuấn bắt đầu chụp GS-1023 — booking vẫn Đã đặt lịch

```http
PATCH /api/jobs/j-1023-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "Đang làm"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"job": {"id": "j-1023-shoot", "bookingCode": "GS-1023", "kind": "Chụp ảnh", "date": "2026-10-24", "start": "10:00", "end": "12:00", "place": "Phòng A",
   "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "note": "Chụp kỷ yếu lớp 12A3 — Gói Kỷ yếu lớp · 35 học sinh.", "status": "Đang làm"},
 "booking": {"code": "GS-1023", "status": "Đã đặt lịch"}}
```

### Ví dụ: không cập nhật việc của người khác

```http
PATCH /api/jobs/j-1023-makeup
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "Đang làm"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Đây không phải việc được giao cho bạn.", "fields": {}}}
```

### Ví dụ: trạng thái không hợp lệ

```http
PATCH /api/jobs/j-1023-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "Xong"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"status": "Chọn Chưa bắt đầu, Đang làm hoặc Hoàn thành."}}}
```

### Ví dụ: khách không có việc được giao

```http
GET /api/jobs
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ nhân viên xem được việc được giao.", "fields": {}}}
```

## Changes

- 2026-12-05 — Việc chỉnh ảnh giao cho `editStaffId` Admin chọn khi tạo booking (không còn mặc định là thợ chụp); việc makeup / chụp ảnh giao cho `makeupStaffId` / `shootStaffId`; việc còn được tạo khi Admin đổi giờ thành công cho booking `Chờ cọc 30%` đã có cọc. Lý do: PO PA#4 C11, C1.
- 2026-12-05 — Bỏ "Hủy booking: các việc bị xoá"; việc của booking đã hủy vẫn hiện trong `GET /api/jobs` với `note` bắt đầu bằng "Booking đã hủy — ", `PATCH` → `409`, không tính vào lịch bận; bỏ dòng "Không có 409" và "404 kể cả việc của booking đã hủy". Lý do: PO PA#4 C8.
