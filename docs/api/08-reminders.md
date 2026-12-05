# Reminders — nhắc lịch trong tài khoản khách

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Booking: `06-bookings.md`. Thanh toán: `07-payments.md`.

## Quy tắc chung

- **Tạo khi** booking thành `Đã đặt lịch`: cọc thành công và giữ được chỗ (`07-payments.md`), **hoặc** Admin đổi giờ thành công cho booking `Chờ cọc 30%` đã có khoản cọc `Đã thanh toán` (C1, `PATCH /api/bookings/:code` trong `06-bookings.md`). Booking `Chờ cọc 30%` không có nhắc lịch. Nhắc **hiện trong tài khoản ngay khi tạo**, `emailStatus` = `Đã lên lịch`.
- **Mốc** (`milestone`) là việc sớm nhất của booking: makeup nếu có, không thì giờ chụp. Chữ hiển thị dạng `"<Makeup|Chụp ảnh> HH:MM · DD/MM/YYYY"`.
- **Giờ gửi** (`sendAt`) = mốc sớm nhất − `reminderHoursBefore` của cài đặt hệ thống **tại lúc tạo nhắc** (mặc định 24 giờ, `11-admin.md`). Đổi cài đặt sau đó không đổi `sendAt` của nhắc đã tạo (C13).
- **Kênh** (`channels`): `email` và `account` (hiện trong tài khoản khách).
- **Đến hạn và gửi** (C12): một nhắc `Đã lên lịch` đến hạn khi `sendAt` ≤ "hôm nay" (`APP_NOW` trong cấu hình máy chủ). Email được gửi ở **lần chạy `npm run reminders` kế tiếp** (`server/scripts/reminders.js`). Nhắc tạo ra khi `sendAt` đã qua (ví dụ khách cọc lúc còn 5 giờ trước mốc, nhắc trước 24 giờ) vẫn gửi ở lần chạy kế tiếp, **không bỏ qua vì "quá muộn"**. Mỗi nhắc gửi **đúng một lần** (R9): chạy lại lệnh không gửi lại nhắc `Đã gửi`.
- **Gửi lỗi** (C13): gửi email không thành công → `emailStatus` = `Gửi lỗi`, nhắc vẫn hiện trong tài khoản. Không tự gửi lại (không bắt buộc); `Gửi lỗi` là trạng thái cuối, nên không bao giờ gửi trùng.
- **Một booking có thể có nhiều nhắc** (C12). Nhắc đầu tiên có `id` `r-<mã booking>`, các nhắc sau `r-<mã booking>-2`, `r-<mã booking>-3`, …
- **Đổi giờ** (`PATCH /api/bookings/:code`, PO #5, C12) — `sendAt` mới tính theo mốc sớm nhất mới và `reminderHoursBefore` tại lúc đổi (C13):
  - nhắc `Đã lên lịch` (chưa gửi) **bị thay**: sửa tại chỗ (giữ `id`, đổi `milestone` và `sendAt`), nên nhắc theo giờ cũ không còn được gửi;
  - nhắc `Gửi lỗi`: xử lý như chưa gửi — sửa tại chỗ, quay về `Đã lên lịch`;
  - nhắc `Đã gửi`: giữ nguyên trong tài khoản, và **tạo nhắc mới** theo giờ mới, nên khách nhận thêm một email.
- **Hủy** (`POST /api/bookings/:code/cancel`, PO #3): mọi nhắc của booking bị xoá khỏi tài khoản, nhắc chưa gửi không bao giờ được gửi (R9).
- **Email:** ở PA#3 mock chỉ báo `emailStatus`; PA#4 gửi email thật qua SMTP (biến `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`) tới email của khách. Trạng thái: `Đã lên lịch`, `Đã gửi`, `Gửi lỗi` (README mục 4).

### Nội dung email nhắc lịch (R9)

Email nêu **mã booking**, **giờ của mốc sớm nhất** và **địa điểm**. Địa điểm = `"GradStudio, <tên phòng chụp> — <STUDIO_ADDRESS>"`: tên phòng là `shoot.room.name` của booking; địa chỉ lấy từ biến môi trường **`STUDIO_ADDRESS`** (`server/.env.example` sẽ có biến này ở bước dựng server, giá trị mẫu là **địa chỉ giả**, ví dụ `12 Đường Số 1, Quận 5, TP. Hồ Chí Minh (địa chỉ mẫu)` — không dùng địa chỉ thật của tổ chức nào). Mẫu cho GS-1024 (khối `text`, không phải request):

```text
Tới: <email của khách>
Tiêu đề: GradStudio nhắc lịch GS-1024 — Makeup 13:00 · 24/10/2026

Chào Nguyễn Thùy Linh,
Studio nhắc bạn lịch chụp của booking GS-1024:
- Bắt đầu: Makeup 13:00 · 24/10/2026 (chụp 14:00–16:00)
- Địa điểm: GradStudio, Phòng B — <STUDIO_ADDRESS>
Hẹn gặp bạn!
```

### Đối tượng `reminder`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | `r-<mã booking>` cho nhắc đầu tiên, ví dụ `r-GS-1024`; nhắc thêm sau khi đổi giờ: `r-<mã booking>-2`, … |
| `bookingCode` | string | |
| `milestone` | string | ví dụ `Makeup 13:00 · 24/10/2026` |
| `sendAt` | string | ISO 8601 có múi giờ |
| `channels` | array of string | `email`, `account` |
| `emailStatus` | string | `Đã lên lịch`, `Đã gửi`, `Gửi lỗi` |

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

### Ví dụ: Bảo thấy nhắc lịch đã gửi của GS-1020 và GS-1023

GS-1020 là booking mẫu đã trả đủ của Bảo (`10-photos.md`, *Dữ liệu ban đầu*).

```http
GET /api/reminders
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"reminders": [
  {"id": "r-GS-1020", "bookingCode": "GS-1020", "milestone": "Chụp ảnh 09:00 · 17/10/2026",
   "sendAt": "2026-10-16T09:00:00+07:00", "channels": ["email", "account"], "emailStatus": "Đã gửi"},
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
- 2026-12-05 — Nhắc lịch còn được tạo khi Admin đổi giờ thành công cho booking `Chờ cọc 30%` đã có khoản cọc `Đã thanh toán` (booking sang `Đã đặt lịch` bằng khoản cọc bảo lưu). Lý do: PO PA#4 C1.
- 2026-12-05 — Ví dụ của Bảo thêm nhắc lịch `Đã gửi` của GS-1020. Lý do: dữ liệu mẫu của nhóm thêm GS-1020 (`10-photos.md`, *Dữ liệu ban đầu*).
- 2026-12-05 — Đổi `Lỗi gửi` → `Gửi lỗi`; `sendAt` tính theo `reminderHoursBefore` tại lúc tạo nhắc; nhắc hiện trong tài khoản ngay khi tạo; đến hạn khi `sendAt` ≤ `APP_NOW`, gửi ở lần chạy `npm run reminders` kế tiếp, không bỏ qua vì quá muộn, mỗi nhắc gửi một lần; `Gửi lỗi` là trạng thái cuối, không tự gửi lại. Lý do: PO PA#4 C12, C13; rubric R9.
- 2026-12-05 — Đổi giờ: nhắc chưa gửi (`Đã lên lịch`, `Gửi lỗi`) sửa tại chỗ theo giờ mới; nhắc `Đã gửi` giữ nguyên và tạo nhắc mới (`id` `r-<mã>-2`, …); bỏ câu "Mỗi booking có một nhắc lịch". Hủy: mọi nhắc của booking bị xoá, không gửi. Lý do: PO PA#4 C12; PO #3, #5. Cách đặt `id` và sửa tại chỗ là quyết định của nhóm.
- 2026-12-05 — Thêm mục *Nội dung email nhắc lịch*: mã booking, giờ của mốc sớm nhất, địa điểm "GradStudio, <tên phòng chụp> — <STUDIO_ADDRESS>"; địa chỉ lấy từ biến môi trường `STUDIO_ADDRESS` (giá trị mẫu là địa chỉ giả). Lý do: rubric PA#4 R9; quyết định của nhóm (đã chốt) về nguồn địa chỉ.
