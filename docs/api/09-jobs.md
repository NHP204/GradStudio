# Jobs — việc được giao cho nhân viên

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Booking: `06-bookings.md`.

## Quy tắc chung

- **Tạo khi** booking thành `Đã đặt lịch` (cọc thành công và giữ được chỗ, `07-payments.md`; hoặc Admin đổi giờ thành công cho booking đã có cọc, C1, `06-bookings.md`). Mỗi booking có một việc chụp ảnh, một việc chỉnh ảnh, và một việc makeup nếu `extras` có `makeup`. Mỗi việc giao cho người Admin chọn khi tạo booking (C11): makeup → `makeupStaffId`, chụp ảnh → `shootStaffId`, chỉnh ảnh → `editStaffId` (nhân viên `photographer`, có thể là chính thợ chụp; GS-1024: Tuấn).
- **Ba trạng thái**, dùng chung cho mọi loại việc (PO #2): `Chưa bắt đầu`, `Đang làm`, `Hoàn thành`. Nhân viên chuyển việc của mình giữa ba giá trị **theo thứ tự nào cũng được**, kể cả `Chưa bắt đầu` → `Hoàn thành` và chuyển ngược từ `Hoàn thành` (C8), **trừ các khoá** (bị khoá → `409` kèm lý do bằng chữ):
  - việc **Makeup** và **Chụp ảnh** khoá khi khách đã trả phần còn lại 70% (C8);
  - việc **Chỉnh ảnh** khoá khi Admin đã gắn link ảnh hoàn thiện (`finalLink`, C8);
  - việc **Chỉnh ảnh** chỉ được sang `Đang làm` hoặc `Hoàn thành` khi khách **đã lưu ảnh chọn và đã trả 70%** (C11); chuyển về `Chưa bắt đầu` thì được bất cứ lúc nào chưa có link;
  - việc của booking **đã hủy** (C8, xem dưới).
- **Việc chụp ảnh chuyển ngược** khỏi `Hoàn thành` khi khách chưa trả 70% thì khách lại chưa trả 70% được (A1, C8, `07-payments.md`).
- **Dữ liệu ban đầu:** GS-1023 có việc Chụp ảnh (`j-1023-shoot`, Tuấn) **`Hoàn thành`** để bước G9 chạy được trên seed mới; Makeup (`j-1023-makeup`, Mai) và Chỉnh ảnh (`j-1023-edit`, Tuấn) `Chưa bắt đầu`. GS-1020: Chụp ảnh và Chỉnh ảnh của Hà đều `Hoàn thành` (`10-photos.md`).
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
   "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "note": "Chụp kỷ yếu lớp 12A3 — Gói Kỷ yếu lớp · 35 học sinh.", "status": "Hoàn thành"},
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
| 409 | `CONFLICT` | việc Makeup hoặc Chụp ảnh khi khách đã trả 70% (C8) — "Khách đã thanh toán phần còn lại 70%, việc Chụp ảnh của GS-xxxx đã khoá." | `{}` |
| 409 | `CONFLICT` | việc Chỉnh ảnh khi Admin đã gắn link ảnh hoàn thiện (C8) — "Đã có link ảnh hoàn thiện, việc Chỉnh ảnh của GS-xxxx đã khoá." | `{}` |
| 409 | `CONFLICT` | việc Chỉnh ảnh sang `Đang làm`/`Hoàn thành` khi khách chưa lưu ảnh chọn hoặc chưa trả 70% (C11) — `message` nêu điều còn thiếu | `{}` |
| 409 | `CONFLICT` | việc của booking đã hủy (C8) — "Booking GS-xxxx đã hủy, không cập nhật việc được." | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Tuấn chuyển ngược việc chụp GS-1023 từ Hoàn thành về Đang làm — booking vẫn Đã đặt lịch

Khách chưa trả 70% nên việc chụp chưa khoá; chuyển ngược được (C8). Từ lúc này khách chưa trả 70% được cho tới khi việc chụp lại `Hoàn thành` (A1).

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

### Ví dụ: chưa chỉnh ảnh được — khách chưa chọn ảnh, chưa trả 70%

```http
PATCH /api/jobs/j-1023-edit
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "Đang làm"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Chưa chỉnh ảnh được: khách chưa lưu ảnh chọn và chưa thanh toán phần còn lại 70%.", "fields": {}}}
```

### Ví dụ: việc chụp GS-1020 đã khoá vì khách đã trả 70%

GS-1020 (dữ liệu ban đầu, `10-photos.md`) đã trả đủ; việc chụp của Hà (`staff3`) không chuyển ngược được nữa.

```http
PATCH /api/jobs/j-1020-shoot
Authorization: Bearer {{token:staff3}}
Content-Type: application/json

{"status": "Đang làm"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khách đã thanh toán phần còn lại 70%, việc Chụp ảnh của GS-1020 đã khoá.", "fields": {}}}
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
- 2026-12-05 — Chuyển trạng thái việc theo thứ tự nào cũng được, trừ các khoá: Makeup/Chụp ảnh khoá khi khách đã trả 70%; Chỉnh ảnh khoá khi đã có link; Chỉnh ảnh chỉ sang `Đang làm`/`Hoàn thành` khi khách đã lưu ảnh chọn và trả 70%; bị khoá → `409` kèm lý do. Thêm ví dụ 409 cho việc chỉnh ảnh GS-1023 (Tuấn) và việc chụp GS-1020 (Hà, `staff3`). Lý do: PO PA#4 C8, C11.
- 2026-12-05 — Dữ liệu ban đầu: việc chụp GS-1023 `Hoàn thành` (để G9 chạy trên seed mới). Ví dụ đổi theo: `GET /api/jobs` của Tuấn — `j-1023-shoot` thành `Hoàn thành`; ví dụ "Tuấn bắt đầu chụp GS-1023" thành "Tuấn chuyển ngược việc chụp từ Hoàn thành về Đang làm" (cùng request, cùng câu trả lời). Lý do: yêu cầu dữ liệu mẫu của nhóm; PO PA#4 A1, C8.
