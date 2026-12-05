# Reminders — nhắc lịch trong tài khoản khách

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Booking: `06-bookings.md`. Thanh toán: `07-payments.md`.

## Quy tắc chung

- **Tạo khi** booking thành `Đã đặt lịch` (cọc thành công và giữ được chỗ). Booking `Chờ cọc 30%` không có nhắc lịch.
- **Mốc** (`milestone`) là việc sớm nhất của booking: makeup nếu có, không thì giờ chụp. Chữ hiển thị dạng `"<Makeup|Chụp ảnh> HH:MM · DD/MM/YYYY"`.
- **Giờ gửi** (`sendAt`) = mốc sớm nhất − `reminderHoursBefore` của cài đặt hệ thống (mặc định 24 giờ, `11-admin.md`).
- **Kênh** (`channels`): `email` và `account` (hiện trong tài khoản khách). Mỗi booking có một nhắc lịch.
- **Đổi giờ** (`PATCH /api/bookings/:code`): nhắc lịch `Đã lên lịch` được tính lại theo mốc mới (PO #5).
- **Hủy** (`POST /api/bookings/:code/cancel`): nhắc lịch bị xoá, không gửi (PO #3).
- **Email:** ở PA#3 mock chỉ báo `emailStatus`; PA#4 gửi email thật. Trạng thái: `Đã lên lịch`, `Đã gửi`, `Lỗi gửi` (README mục 4).

### Đối tượng `reminder`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | `r-<mã booking>`, ví dụ `r-GS-1024` |
| `bookingCode` | string | |
| `milestone` | string | ví dụ `Makeup 13:00 · 24/10/2026` |
| `sendAt` | string | ISO 8601 có múi giờ |
| `channels` | array of string | `email`, `account` |
| `emailStatus` | string | `Đã lên lịch`, `Đã gửi`, `Lỗi gửi` |

## GET /api/reminders

Nhắc lịch của khách đang đăng nhập, `sendAt` sớm nhất trước (G7).

**Ai được gọi:** `customer` — chỉ nhắc lịch của booking của mình.

**Tham số:** không có.

**Thành công — `200 OK`:** `{"reminders": [reminder, …]}`. Khi `MOCK_MODE=empty`: `[]`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer` | `{}` |
| 500 | `SERVER` | `MOCK_MODE=error` | `{}` |

### Ví dụ: Linh thấy nhắc lịch của GS-1024 sau khi cọc

```http
GET /api/reminders
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"reminders": [
  {"id": "r-GS-1024", "bookingCode": "GS-1024", "milestone": "Makeup 13:00 · 24/10/2026",
   "sendAt": "2026-10-23T13:00:00+07:00", "channels": ["email", "account"], "emailStatus": "Đã lên lịch"}
]}
```

### Ví dụ: Bảo thấy nhắc lịch đã gửi của GS-1023

```http
GET /api/reminders
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"reminders": [
  {"id": "r-GS-1023", "bookingCode": "GS-1023", "milestone": "Makeup 08:00 · 24/10/2026",
   "sendAt": "2026-10-23T08:00:00+07:00", "channels": ["email", "account"], "emailStatus": "Đã gửi"}
]}
```

### Ví dụ: Admin không có nhắc lịch khách

```http
GET /api/reminders
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ khách có nhắc lịch.", "fields": {}}}
```

## Changes

- 2026-12-05 — Ví dụ: tên tài khoản trong `Authorization: Bearer` đổi từ `bao` thành `customer2` (1 chỗ); vẫn là tài khoản Hồ Gia Bảo (`u-bao`), chỉ đổi tên trong ví dụ. Lý do: rubric PA#4 mục *Demo accounts* đặt tên `customer2` cho khách thứ hai; không có mã PO nào quy định.
