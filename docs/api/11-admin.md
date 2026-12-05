# Admin — tài khoản Admin và cài đặt hệ thống (Superadmin)

Dạng lỗi, mã lỗi, token: xem `README.md` mục 2, 3.

## Quy tắc chung

- **Superadmin chỉ xem danh sách và tạo tài khoản Admin** (PO #1). Không có sửa, xoá, khoá tài khoản.
- Admin mới đăng nhập được ngay bằng `POST /api/auth/login` với email và mật khẩu vừa tạo, `role` = `admin`.
- **Cài đặt hệ thống** dùng cho toàn studio:
  - `openingHours` — giờ mở cửa, tách `weekday` (Thứ Hai–Thứ Sáu) và `weekend` (Thứ Bảy, Chủ nhật) (C4). Kiểm tra lịch, đề xuất giờ, tạo booking và đổi giờ booking dùng khung của ngày đó (`04-schedule.md`). Giờ khách gửi trong yêu cầu đặt chụp không bị kiểm tra.
  - `reminderHoursBefore` — gửi nhắc lịch bao nhiêu giờ trước mốc sớm nhất (`08-reminders.md`). Đổi giá trị **chỉ áp dụng cho nhắc lịch tạo sau đó** (booking xác nhận sau, hoặc nhắc được tính lại vì Admin đổi giờ booking sau): nhắc lịch đã tạo, kể cả `Đã lên lịch`, giữ nguyên `sendAt` (C13).
  - Đổi giờ mở cửa **không** đổi các booking đã có, kể cả booking nằm ngoài giờ mới; kiểm tra lại khi cọc chỉ xét người và phòng. Chỉ khi Admin đổi giờ booking đó thì giờ mới phải nằm trong giờ mở cửa hiện tại (C4).
  - Dữ liệu ban đầu: `weekday` `08:00`–`20:00`, `weekend` `07:30`–`20:00` (bao được GS-1023 và GS-1024, Thứ Bảy 24/10/2026, makeup từ `08:00`), `reminderHoursBefore` = `24`.

### Đối tượng `admin`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | `u-<phần trước @ của email>`, ví dụ `u-thao` |
| `name` | string | |
| `email` | string | chữ thường |
| `createdAt` | string | ISO 8601 có múi giờ |

Mật khẩu không bao giờ có trong câu trả lời.

### Đối tượng `settings`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `openingHours` | object | `{weekday, weekend}` |
| `openingHours.weekday` | object | `{open, close}` cho Thứ Hai–Thứ Sáu, mỗi giá trị `HH:MM` |
| `openingHours.weekend` | object | `{open, close}` cho Thứ Bảy, Chủ nhật, mỗi giá trị `HH:MM` |
| `reminderHoursBefore` | integer | 1–168 |

## GET /api/admins

Danh sách tài khoản Admin, cũ nhất trước (G11).

**Ai được gọi:** `superadmin`.

**Tham số:** không có.

**Thành công — `200 OK`:** `{"admins": [admin, …]}`. Khi `MOCK_MODE=empty`: `[]`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `superadmin` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: danh sách ban đầu

```http
GET /api/admins
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"admins": [
  {"id": "u-thao", "name": "Thảo", "email": "thao@gradstudio.test", "createdAt": "2026-09-01T09:00:00+07:00"}
]}
```

## POST /api/admins

Tạo một tài khoản Admin (G11).

**Ai được gọi:** `superadmin`.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `name` | string | có | 1–100 ký tự sau khi bỏ khoảng trắng hai đầu |
| `email` | string | có | dạng email, tối đa 254 ký tự; không phân biệt hoa thường; chưa có tài khoản nào (mọi vai trò) dùng |
| `password` | string | có | 8–128 ký tự |

**Thành công — `201 Created`:** `{"admin": admin}`.

**Lỗi** — thứ tự `401` → `403` → `400` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `name` thiếu, không phải string, rỗng hoặc quá 100 ký tự | `name` |
| 400 | `VALIDATION` | `email` thiếu, sai dạng hoặc quá 254 ký tự | `email` |
| 400 | `VALIDATION` | `password` thiếu, không phải string, dưới 8 hoặc quá 128 ký tự | `password` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `superadmin` | `{}` |
| 409 | `CONFLICT` | email đã có tài khoản | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

Nhiều trường sai cùng lúc thì `fields` có đủ các trường đó.

### Ví dụ: tạo Admin Nguyễn Minh Quân

```http
POST /api/admins
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"name": "Nguyễn Minh Quân", "email": "quan@gradstudio.test", "password": "quan-demo-2026"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"admin": {"id": "u-quan", "name": "Nguyễn Minh Quân", "email": "quan@gradstudio.test", "createdAt": "…"}}
```

### Ví dụ: email đã có tài khoản

```http
POST /api/admins
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"name": "Nguyễn Minh Quân", "email": "quan@gradstudio.test", "password": "quan-demo-2026"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Email quan@gradstudio.test đã có tài khoản.", "fields": {}}}
```

### Ví dụ: thiếu tên, mật khẩu quá ngắn

```http
POST /api/admins
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"email": "minh@gradstudio.test", "password": "123"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"name": "Vui lòng nhập tên (1–100 ký tự).", "password": "Mật khẩu tối thiểu 8 ký tự."}}}
```

### Ví dụ: Admin không quản lý tài khoản Admin

```http
GET /api/admins
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ Superadmin quản lý tài khoản Admin.", "fields": {}}}
```

## GET /api/settings

Cài đặt hệ thống hiện tại (G11).

**Ai được gọi:** `superadmin`.

**Tham số:** không có.

**Thành công — `200 OK`:** `settings`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `superadmin` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: cài đặt ban đầu

```http
GET /api/settings
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"openingHours": {"weekday": {"open": "08:00", "close": "20:00"}, "weekend": {"open": "07:30", "close": "20:00"}}, "reminderHoursBefore": 24}
```

## PUT /api/settings

Lưu cài đặt hệ thống; gửi đủ `openingHours` (cả `weekday` và `weekend`) và `reminderHoursBefore` (G11).

**Ai được gọi:** `superadmin`.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `openingHours` | object | có | `{weekday, weekend}`, cả hai đều bắt buộc |
| `openingHours.weekday` | object | có | `{open, close}`, mỗi giá trị `HH:MM` 24 giờ; `close` phải sau `open` |
| `openingHours.weekend` | object | có | `{open, close}`, mỗi giá trị `HH:MM` 24 giờ; `close` phải sau `open` |
| `reminderHoursBefore` | integer | có | số nguyên 1–168 |

**Thành công — `200 OK`:** `settings` sau khi lưu. Booking và nhắc lịch đã có không đổi (C4, C13).

**Lỗi** — thứ tự `401` → `403` → `400`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `openingHours` thiếu hoặc không phải object | `openingHours` |
| 400 | `VALIDATION` | `openingHours.weekday` thiếu, không phải object, `open`/`close` sai dạng, hoặc `close` không sau `open` | `openingHours.weekday` |
| 400 | `VALIDATION` | `openingHours.weekend` thiếu, không phải object, `open`/`close` sai dạng, hoặc `close` không sau `open` | `openingHours.weekend` |
| 400 | `VALIDATION` | `reminderHoursBefore` thiếu, không phải số nguyên, hoặc ngoài 1–168 | `reminderHoursBefore` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `superadmin` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: cuối tuần mở cửa tới 21:00

```http
PUT /api/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingHours": {"weekday": {"open": "08:00", "close": "20:00"}, "weekend": {"open": "07:30", "close": "21:00"}}, "reminderHoursBefore": 24}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"openingHours": {"weekday": {"open": "08:00", "close": "20:00"}, "weekend": {"open": "07:30", "close": "21:00"}}, "reminderHoursBefore": 24}
```

### Ví dụ: giờ đóng trước giờ mở (ngày thường), số giờ nhắc bằng 0

```http
PUT /api/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingHours": {"weekday": {"open": "20:00", "close": "08:00"}, "weekend": {"open": "07:30", "close": "20:00"}}, "reminderHoursBefore": 0}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"openingHours.weekday": "Giờ đóng cửa phải sau giờ mở cửa.", "reminderHoursBefore": "Nhập số giờ từ 1 đến 168."}}}
```

## Changes

- 2026-12-05 — Đối tượng `settings`, `GET`/`PUT /api/settings`: `openingHours` đổi từ `{open, close}` thành `{weekday: {open, close}, weekend: {open, close}}` (Thứ Hai–Thứ Sáu / Thứ Bảy, Chủ nhật); dữ liệu ban đầu weekday 08:00–20:00, weekend 07:30–20:00 (bao GS-1023 makeup từ 08:00 và GS-1024, Thứ Bảy 24/10/2026). Lỗi 400 tách theo `openingHours`, `openingHours.weekday`, `openingHours.weekend`. Sửa ví dụ thành công (cuối tuần tới 21:00) và ví dụ 400 (ngày thường đóng trước mở). Lý do: PO PA#4 C4.
- 2026-12-05 — `reminderHoursBefore`: bỏ quy tắc cũ "đổi giá trị thì nhắc `Đã lên lịch` được tính lại `sendAt`"; nay chỉ áp dụng cho nhắc tạo sau đó, nhắc đã tạo giữ nguyên. Lý do: PO PA#4 C13.
- 2026-12-05 — Đổi giờ mở cửa không đổi booking đã có, kể cả booking ngoài giờ mới; kiểm tra lại khi cọc chỉ xét người và phòng. Lý do: PO PA#4 C4.
- 2026-12-05 — Ví dụ tạo Admin Nguyễn Minh Quân: `createdAt` đổi thành `…` (thời điểm do máy chủ tạo). Lý do: rubric PA#4 — mỗi file chạy trên seed mới.
