# Admin — tài khoản Admin và cài đặt hệ thống (Superadmin)

Dạng lỗi, mã lỗi, token: xem `README.md` mục 2, 3.

## Quy tắc chung

- **Superadmin chỉ xem danh sách và tạo tài khoản Admin** (PO #1). Không có sửa, xoá, khoá tài khoản.
- Admin mới đăng nhập được ngay bằng `POST /api/auth/login` với email và mật khẩu vừa tạo, `role` = `admin`.
- **Cài đặt hệ thống** dùng cho toàn studio:
  - `openingHours` — giờ mở cửa; kiểm tra trùng lịch và đề xuất giờ dùng khung này (`04-schedule.md`).
  - `reminderHoursBefore` — gửi nhắc lịch bao nhiêu giờ trước mốc sớm nhất (`08-reminders.md`). Đổi giá trị thì các nhắc lịch `Đã lên lịch` được tính lại `sendAt`; nhắc lịch đã gửi không đổi.
  - Đổi giờ mở cửa không đổi các booking đã có.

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
| `openingHours` | object | `{open, close}`, mỗi giá trị `HH:MM` |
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

{"admin": {"id": "u-quan", "name": "Nguyễn Minh Quân", "email": "quan@gradstudio.test", "createdAt": "2026-10-22T18:00:00+07:00"}}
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

{"openingHours": {"open": "08:00", "close": "20:00"}, "reminderHoursBefore": 24}
```

## PUT /api/settings

Lưu cài đặt hệ thống; gửi đủ cả hai trường (G11).

**Ai được gọi:** `superadmin`.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `openingHours` | object | có | `{open, close}`, mỗi giá trị `HH:MM` 24 giờ; `close` phải sau `open` |
| `reminderHoursBefore` | integer | có | số nguyên 1–168 |

**Thành công — `200 OK`:** `settings` sau khi lưu.

**Lỗi** — thứ tự `401` → `403` → `400`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `openingHours` thiếu, không phải object, `open`/`close` sai dạng, hoặc `close` không sau `open` | `openingHours` |
| 400 | `VALIDATION` | `reminderHoursBefore` thiếu, không phải số nguyên, hoặc ngoài 1–168 | `reminderHoursBefore` |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `superadmin` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: mở cửa tới 21:00

```http
PUT /api/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingHours": {"open": "08:00", "close": "21:00"}, "reminderHoursBefore": 24}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"openingHours": {"open": "08:00", "close": "21:00"}, "reminderHoursBefore": 24}
```

### Ví dụ: giờ đóng trước giờ mở, số giờ nhắc bằng 0

```http
PUT /api/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingHours": {"open": "20:00", "close": "08:00"}, "reminderHoursBefore": 0}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"openingHours": "Giờ đóng cửa phải sau giờ mở cửa.", "reminderHoursBefore": "Nhập số giờ từ 1 đến 168."}}}
```

## Changes
