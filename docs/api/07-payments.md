# Payments — cọc 30%, phần còn lại 70% qua VNPay (sandbox)

Dạng lỗi, mã lỗi, token, tên trạng thái: xem `README.md` mục 2, 3, 4. Booking: xem `06-bookings.md`. Mọi số tiền là số nguyên, đơn vị đồng (VND).

## Chuẩn bị trạng thái (chạy trên seed mới)

Máy chấm seed lại trước mỗi file; seed không có GS-1024. Ba request dưới đây tạo GS-1024 (`Chờ cọc 30%`) qua API: đề xuất `p-1`, Linh đồng ý, Admin tạo booking. Mô tả đầy đủ: `05-proposals.md`, `06-bookings.md`.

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

### Chuẩn bị: Admin Thảo tạo GS-1024 (`Chờ cọc 30%`)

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

## Luồng thanh toán

1. Khách tạo một **lần thanh toán** cho một khoản (`POST /api/bookings/:code/payments`). Máy chủ trả `redirectUrl` = trang thanh toán VNPay sandbox, kèm tham số đã ký.
2. Front end chuyển trình duyệt tới `redirectUrl`. Khách thanh toán bằng thẻ thử của VNPay, hoặc bấm Hủy.
3. VNPay đưa trình duyệt về `VNP_RETURN_URL` (một route của front end) kèm các tham số `vnp_*` trên query.
4. Front end gửi **toàn bộ** tham số `vnp_*` nhận được lên `POST /api/payments/vnpay-return`. Máy chủ **chỉ tin chữ ký** (`vnp_SecureHash`): kiểm chữ ký, mã website, mã giao dịch và số tiền rồi mới đổi trạng thái (R8). Không tin `vnp_ResponseCode` hay bất kỳ tham số nào khi chưa kiểm chữ ký.
5. Front end hiển thị `message` của câu trả lời; đọc lại trạng thái qua `GET /api/payments/:id` khi cần.

Biến môi trường (chỉ tên, giá trị nằm trong `server/.env`, không bao giờ trong git): `VNP_URL`, `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_RETURN_URL`.

**Kết quả thành công cần chữ ký thật của VNPay nên trong file này chỉ thể hiện bằng các lần bị từ chối.** Ví dụ thành công (cọc giữ chỗ, phần còn lại khoá ảnh) chỉ chạy được khi đi qua trang sandbox của VNPay; quy tắc ở *Kết quả từ VNPay* bên dưới.

## Quy tắc chung

- **Khoản tiền** (`kind`): `deposit` = `booking.deposit` (30%), `remainder` = `booking.remainder` (70%). Số tiền do máy chủ lấy từ booking (R3); body không có trường tiền.
- **Mã lần thanh toán** (`id`) tăng dần: `PAY-1`, `PAY-2`, … Dữ liệu ban đầu không có lần thanh toán nào (khoản đã thu của booking mẫu chỉ ghi trong `booking.payments`), nên sau mỗi lần seed, lần thanh toán đầu tiên là `PAY-1`.
- **Mã giao dịch gửi VNPay** (`vnp_TxnRef`) **tách khỏi** `id`: duy nhất toàn cục, kể cả sau khi seed lại (ví dụ `<id>-<thời gian thật theo ms>`), vì VNPay sandbox có thể từ chối mã đơn trùng. Máy chủ lưu `vnp_TxnRef` trong lần thanh toán để tra ngược khi nhận kết quả. Không có trong câu trả lời.
- **Hạn thanh toán** (C2): mỗi lần thanh toán hết hạn sau **15 phút** theo **đồng hồ thật** của máy chủ (không theo `APP_NOW`). `expiresAt` = giờ tạo + 15 phút = `vnp_ExpireDate` gửi VNPay, nên cổng không nhận tiền sau hạn.
- **Được tạo khi:**
  - `deposit`: booking `Chờ cọc 30%` và khoản cọc `Chưa thanh toán`;
  - `remainder` (A1, C9): booking `Đã đặt lịch`, khoản cọc `Đã thanh toán`, **việc chụp ảnh của booking `Hoàn thành`** (`09-jobs.md`), khách **đã lưu danh sách ảnh chọn** (ít nhất 1 ảnh, `10-photos.md`), và khoản còn lại `Chưa thanh toán`. Việc chụp ảnh bị chuyển ngược khỏi `Hoàn thành` thì lại chưa trả được (C8);
  - khoản đã `Đã thanh toán` → `409` (PO #7); booking `Đã hủy` hoặc `Hoàn thành` → `409`;
  - đang có một lần thanh toán **cùng loại** `Chờ thanh toán` còn hạn → `409` "Bạn đang có một lần thanh toán đến HH:MM." Khách bấm Hủy trên trang VNPay thì kết quả thất bại về ngay (`vnp_ResponseCode` = `24`), lần đó thành `Thất bại` và khách tạo được lần mới.
- **Hết hạn** (C2): lần thanh toán `Chờ thanh toán` quá `expiresAt` mà chưa có kết quả được tính là `Thất bại` (đọc qua `GET /api/payments/:id` cũng thấy `Thất bại`). Từ lúc đó Admin hủy hoặc đổi giờ booking được (`06-bookings.md`). Đây không phải kết quả của VNPay: một kết quả có chữ ký về chậm nhưng có `vnp_PayDate` trong hạn vẫn được áp dụng (*Kết quả từ VNPay*).
- **Đang thanh toán** (C2, C3): trong lúc booking có một lần thanh toán `Chờ thanh toán` còn hạn, Admin **không hủy** (`POST /api/bookings/:code/cancel`) và **không đổi giờ** (`PATCH /api/bookings/:code`) được: `409`, `message` nói khách đang thanh toán và đến mấy giờ thì làm được. Như vậy khách luôn trả tiền cho đúng giờ đã đồng ý.

### Kết quả từ VNPay (`POST /api/payments/vnpay-return`)

- **Thành công** khi chữ ký đúng **và** `vnp_ResponseCode` = `"00"` **và** `vnp_TransactionStatus` = `"00"`. Mọi trường hợp chữ ký đúng khác là **Thất bại** (PO #7): lần thanh toán → `Thất bại`; booking **giữ nguyên** trạng thái, khoản vẫn `Chưa thanh toán`; `message`: `"Thanh toán không thành công, booking vẫn chờ cọc."` (cọc) hoặc `"Thanh toán không thành công, booking vẫn chờ thanh toán 70%."` (phần còn lại). Khách thử lại bằng lần thanh toán mới, **không giới hạn** số lần.
- **Cọc thành công:** lần thanh toán → `Thành công`, khoản cọc → `Đã thanh toán`. Máy chủ **kiểm tra lại người và phòng** ở giờ của booking (như `POST /api/schedule/check`, không tính chính booking này) — **chỉ người và phòng, KHÔNG xét giờ mở cửa** (C4): booking đã có giữ nguyên khi Superadmin đổi giờ mở cửa.
  - còn trống → booking `Đã đặt lịch`, **giữ chỗ**; tạo các việc makeup (nếu có), chụp ảnh, chỉnh ảnh và giao cho người Admin đã chọn khi tạo booking (C11, `09-jobs.md`); tạo nhắc lịch (`08-reminders.md`); `slotHeld` = `true`, `reason` = `null`.
  - **đã bị chiếm** (PO #8, R4): lần thanh toán vẫn `Thành công` và khoản cọc vẫn `Đã thanh toán` (khoản đã nhận được ghi lại), nhưng booking **vẫn `Chờ cọc 30%`**, không giữ chỗ, không tạo việc, không tạo nhắc lịch; `slotHeld` = `false`, `reason` nêu lý do bằng chữ (ví dụ `"Tuấn đã có lịch 14:00–16:00 (GS-1025) — giờ này không còn trống."`). Khoản cọc được **bảo lưu**: Admin đổi giờ booking (`PATCH /api/bookings/:code`); giờ mới còn trống thì booking sang `Đã đặt lịch` bằng khoản cọc đã nhận, khách không trả lại (C1). Muốn đổi gói hoặc không chụp nữa thì Admin hủy, studio hoàn cọc ngoài hệ thống (C1).
- **Phần còn lại thành công:** khoản còn lại → `Đã thanh toán`; booking **vẫn `Đã đặt lịch`** (chỉ Nhận ảnh mới chuyển `Hoàn thành`); danh sách ảnh **đã lưu thành công gần nhất** bị khoá (PO #9, C10, `10-photos.md`).
- **Kết quả gửi lần hai** (cùng `vnp_TxnRef`, lần thanh toán đã có kết quả từ VNPay): `200` với đúng kết quả đã ghi, **không đổi gì** (trạng thái, việc, nhắc lịch) — không bao giờ `500` (R8).
- **Trong hạn hay sau hạn** xét theo **`vnp_PayDate`** — giờ VNPay ghi nhận giao dịch, nằm trong phần được ký, giờ Việt Nam (GMT+7) dạng `yyyyMMddHHmmss` — so với `expiresAt` của lần thanh toán, **không** theo lúc máy chủ nhận kết quả:
  - `vnp_PayDate` ≤ `expiresAt` → **xử lý bình thường** như các mục trên, kể cả khi máy chủ nhận kết quả muộn và lần thanh toán đang được tính là `Thất bại` vì quá hạn. Booking đã bị hủy trong lúc chờ thì kết quả thành công được ghi nhận như mục dưới (giữ `Đã hủy`, C2);
  - `vnp_PayDate` > `expiresAt` → **kết quả sau hạn** (C2) — quyết định của nhóm khi áp dụng PO C2:
    - booking **chưa hủy** → `409`, không đổi gì: "Lần thanh toán đã hết hạn, hãy tạo lần thanh toán mới.";
    - booking **đã hủy** và kết quả thành công (rất hiếm) → ghi nhận lần thanh toán `Thành công`, khoản `Đã thanh toán`; booking **giữ `Đã hủy`**; studio hoàn tiền ngoài hệ thống (PO #3, C2). Áp dụng cho cả cọc và 70%. Kết quả thất bại cho booking đã hủy → `409` như trên.

  Lý do: tránh trường hợp tiền đã trừ **trong hạn** nhưng kết quả về chậm (khách mở lại trang, mạng chậm) mà bị từ chối (PO C2). `vnp_ExpireDate` gửi VNPay bằng đúng hạn 15 phút, nên cổng không nhận tiền sau hạn; `vnp_PayDate` sau hạn chỉ là trường hợp bất thường. Dùng `vnp_PayDate` chứ không dùng giờ nhận vì giá trị này có chữ ký, khách không sửa được.

### Đối tượng `payment`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | `PAY-<n>` |
| `bookingCode` | string | |
| `kind` | string | `deposit` hoặc `remainder` |
| `amount` | integer | số tiền của khoản, do máy chủ tính (R3) |
| `status` | string | `Chờ thanh toán`, `Thành công`, `Thất bại` |
| `expiresAt` | string | ISO 8601 có múi giờ; giờ tạo (đồng hồ thật) + 15 phút |

## POST /api/bookings/:code/payments

Tạo một lần thanh toán và nhận địa chỉ trang thanh toán VNPay (G7 cọc, G9 phần còn lại).

**Ai được gọi:** `customer` là chủ booking.

**Tham số path:** `code` — string, mã booking.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `kind` | string | có | `deposit` hoặc `remainder` |

Gửi kèm `price`, `deposit`, `remainder`, `paid` hoặc `amount` → `400` trên trường đó (README mục 3, *Trường giá*).

**Thành công — `201 Created`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `payment` | object | `payment` vừa tạo, `Chờ thanh toán` |
| `redirectUrl` | string | `VNP_URL` kèm tham số đã ký (bảng dưới) |

Tham số trên `redirectUrl` (VNPay 2.1.0):

| Tham số | Giá trị |
|---|---|
| `vnp_Version` | `2.1.0` |
| `vnp_Command` | `pay` |
| `vnp_TmnCode` | `VNP_TMN_CODE` |
| `vnp_Amount` | `amount` × 100 |
| `vnp_CurrCode` | `VND` |
| `vnp_TxnRef` | mã giao dịch duy nhất toàn cục của lần này (*Quy tắc chung*) |
| `vnp_OrderInfo` | ví dụ `Coc 30% GS-1024`, `Thanh toan 70% GS-1023` |
| `vnp_OrderType` | `other` |
| `vnp_Locale` | `vn` |
| `vnp_ReturnUrl` | `VNP_RETURN_URL` |
| `vnp_IpAddr` | địa chỉ IP của request |
| `vnp_CreateDate` | giờ tạo theo **đồng hồ thật**, `yyyyMMddHHmmss`, giờ Việt Nam (GMT+7) |
| `vnp_ExpireDate` | `vnp_CreateDate` + 15 phút, cùng dạng |
| `vnp_SecureHash` | HMAC-SHA512 bằng `VNP_HASH_SECRET` trên các tham số trên, sắp xếp theo tên, mã hoá URL như mã mẫu của VNPay |

**Lỗi** — thứ tự `401` → `403` (vai trò) → `404` → `403` (không phải chủ) → `400` → `409`:

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `kind` thiếu, không phải string, hoặc khác `deposit`/`remainder` | `kind` |
| 400 | `VALIDATION` | có `price`, `deposit`, `remainder`, `paid` hoặc `amount` trong body | tên trường đó: "Giá do hệ thống tính theo gói." |
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer`, hoặc khách không phải chủ booking | `{}` |
| 404 | `NOT_FOUND` | không có booking với `code` đó | `{}` |
| 409 | `CONFLICT` | booking `Đã hủy` hoặc `Hoàn thành` | `{}` |
| 409 | `CONFLICT` | khoản đó đã `Đã thanh toán` | `{}` |
| 409 | `CONFLICT` | `deposit` khi booking không `Chờ cọc 30%` | `{}` |
| 409 | `CONFLICT` | `remainder` khi booking không `Đã đặt lịch`, cọc chưa trả, việc chụp ảnh chưa `Hoàn thành`, hoặc chưa lưu ảnh chọn — `message` nêu điều còn thiếu (A1) | `{}` |
| 409 | `CONFLICT` | đang có lần thanh toán cùng loại `Chờ thanh toán` còn hạn — "Bạn đang có một lần thanh toán đến HH:MM." | `{}` |
| 500 | `SERVER` | lỗi máy chủ | `{}` |

### Ví dụ: Linh tạo lần thanh toán cọc cho GS-1024

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"id": "PAY-1", "bookingCode": "GS-1024", "kind": "deposit", "amount": 540000, "status": "Chờ thanh toán", "expiresAt": "…"},
 "redirectUrl": "…"}
```

### Ví dụ: đang có lần thanh toán còn hạn — chưa tạo lần mới được

`message` có dạng "Bạn đang có một lần thanh toán đến HH:MM. Hãy hoàn tất hoặc bấm Hủy trên trang VNPay.", với HH:MM là `expiresAt` của `PAY-1` (đồng hồ thật, không đoán trước được) nên ghi `…`.

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "…", "fields": {}}}
```

### Ví dụ: Admin chưa hủy được khi khách đang thanh toán (C2)

`POST /api/bookings/:code/cancel` được mô tả trong `06-bookings.md`; ví dụ đặt ở đây vì cần lần thanh toán `PAY-1` còn hạn. `message` có dạng "Khách đang thanh toán GS-1024, đến HH:MM mới hủy được.", HH:MM là `expiresAt` của `PAY-1` nên ghi `…`.

```http
POST /api/bookings/GS-1024/cancel
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "…", "fields": {}}}
```

### Ví dụ: Admin chưa đổi giờ được khi khách đang thanh toán (C3)

`message` có dạng "Khách đang thanh toán GS-1024, đến HH:MM mới đổi giờ được." (HH:MM = `expiresAt`, ghi `…`).

```http
PATCH /api/bookings/GS-1024
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date": "2026-10-24", "shootStart": "15:00"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "…", "fields": {}}}
```

### Ví dụ: gửi kèm số tiền

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit", "amount": 1000}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"amount": "Giá do hệ thống tính theo gói."}}}
```

### Ví dụ: loại khoản không hợp lệ

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "full"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"kind": "Chọn cọc 30% hoặc phần còn lại 70%."}}}
```

### Ví dụ: khách khác không thanh toán được

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền thanh toán booking này.", "fields": {}}}
```

### Ví dụ: chưa cọc thì chưa trả phần còn lại

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "remainder"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Chưa thanh toán được phần còn lại 70%: booking chưa Đã đặt lịch.", "fields": {}}}
```

## GET /api/payments/:id

Một lần thanh toán — trang kết quả đọc trạng thái ở đây.

**Ai được gọi:** `customer` là chủ booking của lần thanh toán.

**Tham số path:** `id` — string, ví dụ `PAY-1`.

**Thành công — `200 OK`:** `{"payment": payment}`. Lần `Chờ thanh toán` đã quá `expiresAt` trả `Thất bại` (C2).

**Lỗi** — thứ tự `401` → `403` (vai trò) → `404` → `403` (không phải chủ):

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu hoặc sai token | `{}` |
| 403 | `FORBIDDEN` | vai trò không phải `customer`, hoặc không phải chủ booking | `{}` |
| 404 | `NOT_FOUND` | không có lần thanh toán với `id` đó | `{}` |
| 500 | `SERVER` | lỗi máy chủ | `{}` |

### Ví dụ: PAY-1 đang chờ

```http
GET /api/payments/PAY-1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment": {"id": "PAY-1", "bookingCode": "GS-1024", "kind": "deposit", "amount": 540000, "status": "Chờ thanh toán", "expiresAt": "…"}}
```

## POST /api/payments/vnpay-return

Front end gửi kết quả VNPay mang về trên `VNP_RETURN_URL`. Máy chủ kiểm chữ ký rồi áp dụng kết quả (*Kết quả từ VNPay*). Đây là cách duy nhất máy chủ xác nhận thanh toán (không dùng IPN): máy chấm không nhận được lời gọi từ VNPay.

**Ai được gọi:** mọi người, **không cần `Authorization`**: chữ ký VNPay là bằng chứng (phiên đăng nhập có thể đã hết hạn khi khách ở trang VNPay).

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `params` | object | có | **toàn bộ** tham số `vnp_*` trên query của `VNP_RETURN_URL`, giữ nguyên giá trị chuỗi |

**Kiểm tra, theo thứ tự** (dừng ở lỗi đầu tiên):

1. `params` thiếu hoặc không phải object → `400`, `fields.params`.
2. `vnp_SecureHash` thiếu, hoặc khác HMAC-SHA512 (khoá `VNP_HASH_SECRET`) của mọi tham số `vnp_*` trừ `vnp_SecureHash` và `vnp_SecureHashType`, sắp xếp theo tên, mã hoá URL như mã mẫu của VNPay → `400`, `fields.vnp_SecureHash`.
3. `vnp_TmnCode` khác `VNP_TMN_CODE` → `400`, `fields.vnp_TmnCode`.
4. `vnp_TxnRef` không ứng với lần thanh toán nào → `404`.
5. `vnp_Amount` khác `amount` × 100 của lần thanh toán đó → `400`, `fields.vnp_Amount`.
6. Lần thanh toán đã có kết quả → `200` với đúng kết quả đã ghi, không đổi gì.
7. `vnp_PayDate` sau `expiresAt` → `409` (booking chưa hủy), hoặc ghi nhận khoản cho booking đã hủy (*Kết quả từ VNPay*). `vnp_PayDate` trong hạn thì đi tiếp, dù máy chủ nhận muộn.
8. Áp dụng kết quả thành công / thất bại.

**Thành công — `200 OK`** (cả khi kết quả là thất bại):

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `payment` | object | `payment` sau khi có kết quả (`Thành công` hoặc `Thất bại`) |
| `booking` | object | `{code, status, payments}` của booking sau kết quả; `payments` như `06-bookings.md` |
| `slotHeld` | boolean | booking có đang giữ chỗ sau kết quả không (`true` khi `Đã đặt lịch`) |
| `reason` | string hoặc null | chỉ khi cọc thành công nhưng giờ đã bị chiếm (PO #8): lý do bằng chữ; còn lại `null` |
| `message` | string | câu hiển thị cho khách, ví dụ `"Thanh toán thành công. Lịch chụp đã được giữ."`, `"Thanh toán thành công. Danh sách ảnh đã chọn được khoá."`, hoặc câu thất bại ở *Kết quả từ VNPay* |

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | `params` thiếu hoặc không phải object | `params` |
| 400 | `VALIDATION` | thiếu `vnp_SecureHash`, hoặc chữ ký sai | `vnp_SecureHash` |
| 400 | `VALIDATION` | `vnp_TmnCode` sai | `vnp_TmnCode` |
| 400 | `VALIDATION` | `vnp_Amount` khác số tiền của lần thanh toán | `vnp_Amount` |
| 400 | `VALIDATION` | `vnp_PayDate` thiếu hoặc sai dạng `yyyyMMddHHmmss` (dù chữ ký đúng) | `vnp_PayDate` |
| 404 | `NOT_FOUND` | `vnp_TxnRef` không ứng với lần thanh toán nào | `{}` |
| 409 | `CONFLICT` | `vnp_PayDate` sau `expiresAt` và booking chưa hủy — "Lần thanh toán đã hết hạn, hãy tạo lần thanh toán mới." | `{}` |

Không có `401`/`403` (không cần token) và không bao giờ `500` cho một kết quả gửi lại hay giả mạo (R8).

### Ví dụ: thiếu chữ ký — bị từ chối

```http
POST /api/payments/vnpay-return
Content-Type: application/json

{"params": {"vnp_Amount": "54000000", "vnp_BankCode": "NCB", "vnp_OrderInfo": "Coc 30% GS-1024", "vnp_PayDate": "20261022175000", "vnp_ResponseCode": "00", "vnp_TmnCode": "DEMOTMN1", "vnp_TransactionNo": "14000001", "vnp_TransactionStatus": "00", "vnp_TxnRef": "PAY-1-1792666200000"}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"vnp_SecureHash": "Thiếu chữ ký VNPay."}}}
```

### Ví dụ: chữ ký sai (kết quả bị sửa) — bị từ chối, không đổi gì

```http
POST /api/payments/vnpay-return
Content-Type: application/json

{"params": {"vnp_Amount": "100", "vnp_BankCode": "NCB", "vnp_OrderInfo": "Coc 30% GS-1024", "vnp_PayDate": "20261022175000", "vnp_ResponseCode": "00", "vnp_TmnCode": "DEMOTMN1", "vnp_TransactionNo": "14000001", "vnp_TransactionStatus": "00", "vnp_TxnRef": "PAY-1-1792666200000", "vnp_SecureHashType": "HmacSHA512", "vnp_SecureHash": "0f3a9c2b7d1e4f6a8b0c2d4e6f8a0b1c3d5e7f9a1b3c5d7e9f0a2b4c6d8e0f1a3b5c7d9e1f2a4b6c8d0e2f4a6b8c0d2e4f6a8b0c1d3e5f7a9b1c3d5e7f9a0b2c4"}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"vnp_SecureHash": "Chữ ký VNPay không hợp lệ."}}}
```

### Ví dụ: PAY-1 vẫn đang chờ sau hai kết quả giả

```http
GET /api/payments/PAY-1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment": {"id": "PAY-1", "bookingCode": "GS-1024", "kind": "deposit", "amount": 540000, "status": "Chờ thanh toán", "expiresAt": "…"}}
```

## Changes

- 2026-12-05 — Ví dụ: tên tài khoản trong `Authorization: Bearer` đổi từ `bao` thành `customer2` (1 chỗ); vẫn là tài khoản Hồ Gia Bảo (`u-bao`), chỉ đổi tên trong ví dụ. Lý do: rubric PA#4 mục *Demo accounts* đặt tên `customer2` cho khách thứ hai; không có mã PO nào quy định.
- 2026-12-05 — Thay cổng thanh toán thử (`/test-payment/<id>`) bằng VNPay sandbox: `redirectUrl` = `VNP_URL` kèm tham số đã ký (`vnp_Amount` = `amount` × 100, `vnp_ReturnUrl` = `VNP_RETURN_URL`, `vnp_CreateDate`/`vnp_ExpireDate` theo đồng hồ thật, hạn 15 phút); `payment` thêm `expiresAt`. Lý do: rubric PA#4 R8 (cổng thật ở chế độ sandbox, máy chủ xác nhận bằng chữ ký); PO PA#4 C2 (mỗi lần thanh toán có hạn, bằng hạn gửi cổng).
- 2026-12-05 — `vnp_TxnRef` tách khỏi `id` (`PAY-n`), duy nhất toàn cục, lưu trong lần thanh toán để tra ngược; dữ liệu ban đầu không có lần thanh toán nào. Lý do: seed lại thì `PAY-n` lặp, VNPay sandbox có thể từ chối mã đơn trùng (quyết định của nhóm).
- 2026-12-05 — **Bỏ** `POST /api/payments/:id/result`; **thêm** `POST /api/payments/vnpay-return` (không cần token, body `{params}`), kiểm theo thứ tự chữ ký → `vnp_TmnCode` → `vnp_TxnRef` → `vnp_Amount`; kết quả gửi lần hai → `200` cùng kết quả, không đổi gì, không bao giờ `500`. Bỏ các ví dụ dùng endpoint cũ (thất bại, gửi lần hai, thử lại, cọc thành công, cọc đã trả); kết quả thành công cần chữ ký thật của VNPay nên chỉ thể hiện bằng các lần bị từ chối (thiếu chữ ký, chữ ký sai). Lý do: rubric PA#4 R8.
- 2026-12-05 — Khoản `Chờ thanh toán` quá hạn chưa có kết quả tính là `Thất bại`; đang có lần thanh toán còn hạn thì Admin không hủy, không đổi giờ (`409` nói đến mấy giờ), có ví dụ cho cả hai. Lý do: PO PA#4 C2, C3.
- 2026-12-05 — Kết quả đến sau hạn: booking chưa hủy → `409` "đã hết hạn, hãy tạo lần mới", không đổi gì; booking đã hủy và kết quả thành công → ghi nhận `Đã thanh toán`, booking giữ `Đã hủy`. Lý do: PO PA#4 C2; quyết định của nhóm khi áp dụng PO C2 (vì `vnp_ExpireDate` bằng đúng hạn 15 phút nên cổng không nhận tiền sau hạn).
- 2026-12-05 — Đang có lần thanh toán cùng loại còn hạn → `409` "Bạn đang có một lần thanh toán đến HH:MM."; bấm Hủy trên VNPay thì kết quả thất bại về ngay và khoản được giải phóng. Lý do: quyết định của nhóm khi áp dụng PO PA#4 C2.
- 2026-12-05 — Cọc thành công chỉ kiểm tra lại người và phòng, **không** xét giờ mở cửa; giờ bị chiếm thì khoản cọc được bảo lưu và Admin đổi giờ để booking sang `Đã đặt lịch` (C1); cọc thành công tạo cả ba việc theo người Admin đã chọn khi tạo booking. Lý do: PO PA#4 C4, C1, C11.
- 2026-12-05 — Điều kiện trả 70% thêm "việc chụp ảnh `Hoàn thành`" bên cạnh "đã lưu ảnh chọn"; ví dụ "chưa chọn ảnh" đổi thành "chưa cọc thì chưa trả phần còn lại" (GS-1024 vẫn `Chờ cọc 30%` vì không có kết quả thành công nào). Thêm ví dụ gửi kèm `amount` → `400`. Lý do: PO PA#4 A1, C8; rubric R3.
- 2026-12-05 — "Kết quả sau hạn" xét theo `vnp_PayDate` (có chữ ký, GMT+7, `yyyyMMddHHmmss`) so với `expiresAt`, không theo lúc máy chủ nhận: `vnp_PayDate` ≤ `expiresAt` → xử lý bình thường dù nhận muộn; `vnp_PayDate` > `expiresAt` → booking chưa hủy `409`, đã hủy thì ghi nhận và giữ `Đã hủy`. Lý do: PO PA#4 C2 — tránh tiền đã trừ trong hạn mà kết quả về chậm bị từ chối; quyết định của nhóm khi áp dụng PO C2.
- 2026-12-05 — file bắt đầu bằng các request tạo GS-1024 (`Chờ cọc 30%`: đề xuất `p-1`, Linh đồng ý, Admin tạo booking) qua API, vì mỗi file chạy trên seed mới. Kết quả VNPay thành công cần chữ ký thật nên vẫn chỉ thể hiện bằng các lần bị từ chối (đã ghi ở *Luồng thanh toán*).
- 2026-12-05 — Hai request chuẩn bị: thời điểm tạo đổi thành `…`. Ba ví dụ 409 khi đang thanh toán (tạo lần mới, Admin hủy, Admin đổi giờ): `message` chứa giờ hết hạn theo đồng hồ thật nên đổi thành `…`, dạng câu ghi bằng chữ ngay trên ví dụ. Lý do: rubric PA#4 — mỗi file chạy trên seed mới; giá trị không đoán chắc được ghi `…`.
- 2026-12-05 — `POST /api/payments/vnpay-return`: thêm lỗi `400 VALIDATION`, `fields.vnp_PayDate` khi `vnp_PayDate` thiếu hoặc sai dạng `yyyyMMddHHmmss` dù chữ ký đúng (không xét được trong hạn hay sau hạn). Lý do: khớp server (quyết định của nhóm khi cài đặt R8, C2).
