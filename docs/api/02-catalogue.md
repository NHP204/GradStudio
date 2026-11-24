# Catalogue — dịch vụ, gói, extras, ảnh mẫu, đánh giá

Dạng lỗi và mã lỗi: xem `README.md` mục 3. Mọi số tiền là số nguyên, đơn vị đồng (VND).

Ảnh mẫu là hình minh hoạ (không ảnh người thật). `src` là đường dẫn tương đối tới file tĩnh của front end (`client/public/illustrations/…`); mỗi ảnh có `alt` mô tả.

## GET /api/catalogue

Toàn bộ catalogue của studio cho trang chủ và trang dịch vụ (G1).

**Ai được gọi:** mọi người, không cần `Authorization`. Nếu có gửi token thì token được bỏ qua.

**Tham số:** không có. **Body:** không có.

**Thành công — `200 OK`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `services` | array | các dịch vụ, theo thứ tự hiển thị |
| `services[].id` | string | ví dụ `svc-tot-nghiep` |
| `services[].name` | string | ví dụ `Tốt nghiệp` |
| `services[].shootTypes` | array of string | các loại chụp của dịch vụ; giá trị hợp lệ cho `shootType` của `POST /api/booking-requests` |
| `services[].fromPrice` | integer | giá thấp nhất (“từ …”) |
| `services[].priceUnit` | string | `gói` hoặc `người` (giá tính theo người) |
| `services[].description` | string | mô tả ngắn |
| `services[].image` | object | `{src, alt}` — hình minh hoạ của thẻ dịch vụ |
| `services[].packages` | array | các gói của dịch vụ |
| `services[].packages[].id` | string | ví dụ `pkg-tn-premium`; giá trị cho `packageId` |
| `services[].packages[].name` | string | |
| `services[].packages[].durationMinutes` | integer | thời lượng chụp |
| `services[].packages[].editedPhotos` | integer | số ảnh được chọn để chỉnh |
| `services[].packages[].price` | integer | giá gói; giá booking luôn bằng giá gói (PO #6) |
| `services[].packages[].priceUnit` | string | `gói` hoặc `người` |
| `services[].packages[].description` | string | |
| `services[].samples` | array | ảnh mẫu `{id, src, alt}` |
| `extras` | array | dịch vụ kèm; **không có giá** (PO #6) |
| `extras[].id` | string | `makeup` hoặc `costume`; giá trị cho `extras` của `POST /api/booking-requests` |
| `extras[].name` | string | |
| `extras[].description` | string | |
| `extras[].minutesBefore` | integer hoặc null | số phút trước giờ bắt đầu chụp (makeup: `60`); `null` nếu không chiếm giờ |
| `reviews` | array | đánh giá của khách |
| `reviews[].id` | string | |
| `reviews[].author` | string | tên hiển thị; front end hiện chữ cái đầu, không ảnh |
| `reviews[].serviceId` | string | dịch vụ được đánh giá |
| `reviews[].rating` | integer | 1–5 |
| `reviews[].text` | string | |
| `reviews[].date` | string | `YYYY-MM-DD` |

Khi `MOCK_MODE=empty`: `services`, `extras`, `reviews` (và các danh sách bên trong) là `[]`.

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 500 | `SERVER` | lỗi máy chủ; mock trả lỗi này khi `MOCK_MODE=error` | `{}` |

Không có 400/401/403/404/409: endpoint không nhận tham số và không cần đăng nhập.

### Ví dụ: xem catalogue không cần đăng nhập

```http
GET /api/catalogue
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "services": [
    {
      "id": "svc-ky-yeu",
      "name": "Kỷ yếu lớp",
      "shootTypes": ["Kỷ yếu lớp"],
      "fromPrice": 350000,
      "priceUnit": "người",
      "description": "Chụp kỷ yếu cho cả lớp, một người đại diện quản lý booking.",
      "image": {"src": "/illustrations/ky-yeu.svg", "alt": "Hình minh hoạ một nhóm học sinh tung mũ trước cổng trường"},
      "packages": [
        {"id": "pkg-ky-yeu-lop", "name": "Gói Kỷ yếu lớp · 35 học sinh", "durationMinutes": 120, "editedPhotos": 30, "price": 12250000, "priceUnit": "gói", "description": "Trọn gói cho lớp 35 học sinh: 2 giờ chụp, 30 ảnh chỉnh."}
      ],
      "samples": [
        {"id": "smp-ky-yeu-1", "src": "/illustrations/ky-yeu-1.svg", "alt": "Hình minh hoạ cả lớp xếp hàng trên bậc thềm"},
        {"id": "smp-ky-yeu-2", "src": "/illustrations/ky-yeu-2.svg", "alt": "Hình minh hoạ bạn bè khoác vai dưới sân trường"}
      ]
    },
    {
      "id": "svc-tot-nghiep",
      "name": "Tốt nghiệp",
      "shootTypes": ["Tốt nghiệp cá nhân", "Tốt nghiệp nhóm"],
      "fromPrice": 1800000,
      "priceUnit": "gói",
      "description": "Chụp tốt nghiệp trong phòng chụp, có thể kèm makeup và thuê áo cử nhân.",
      "image": {"src": "/illustrations/tot-nghiep.svg", "alt": "Hình minh hoạ tân cử nhân cầm bằng tốt nghiệp"},
      "packages": [
        {"id": "pkg-tn-premium", "name": "Gói Tốt nghiệp Premium", "durationMinutes": 120, "editedPhotos": 30, "price": 1800000, "priceUnit": "gói", "description": "2 giờ chụp, 30 ảnh chỉnh, đã gồm makeup."}
      ],
      "samples": [
        {"id": "smp-tot-nghiep-1", "src": "/illustrations/tot-nghiep-1.svg", "alt": "Hình minh hoạ áo cử nhân và mũ tốt nghiệp trên ghế"},
        {"id": "smp-tot-nghiep-2", "src": "/illustrations/tot-nghiep-2.svg", "alt": "Hình minh hoạ bó hoa và cuộn bằng tốt nghiệp"}
      ]
    },
    {
      "id": "svc-chan-dung",
      "name": "Chân dung/CV",
      "shootTypes": ["Chân dung CV"],
      "fromPrice": 690000,
      "priceUnit": "gói",
      "description": "Ảnh chân dung chuyên nghiệp cho CV và hồ sơ.",
      "image": {"src": "/illustrations/chan-dung.svg", "alt": "Hình minh hoạ khung ảnh chân dung trên nền xám"},
      "packages": [
        {"id": "pkg-cv-co-ban", "name": "Gói Chân dung CV", "durationMinutes": 60, "editedPhotos": 5, "price": 690000, "priceUnit": "gói", "description": "1 giờ chụp, 5 ảnh chỉnh."}
      ],
      "samples": [
        {"id": "smp-chan-dung-1", "src": "/illustrations/chan-dung-1.svg", "alt": "Hình minh hoạ áo vest và cà vạt trên móc"},
        {"id": "smp-chan-dung-2", "src": "/illustrations/chan-dung-2.svg", "alt": "Hình minh hoạ đèn chiếu và phông nền phòng chụp"}
      ]
    }
  ],
  "extras": [
    {"id": "makeup", "name": "Makeup", "description": "Trang điểm trước giờ chụp.", "minutesBefore": 60},
    {"id": "costume", "name": "Thuê áo cử nhân", "description": "Áo, mũ cử nhân theo cỡ của bạn.", "minutesBefore": null}
  ],
  "reviews": [
    {"id": "rv-1", "author": "Phạm Hoàng Anh", "serviceId": "svc-tot-nghiep", "rating": 5, "text": "Makeup nhẹ nhàng, ảnh chỉnh rất tự nhiên.", "date": "2026-10-12"},
    {"id": "rv-2", "author": "Đại diện lớp 12A5", "serviceId": "svc-ky-yeu", "rating": 5, "text": "Cả lớp 40 bạn mà studio sắp xếp rất nhanh.", "date": "2026-06-20"},
    {"id": "rv-3", "author": "Quốc Huy", "serviceId": "svc-chan-dung", "rating": 4, "text": "Ảnh CV đẹp, nhận file đúng hẹn.", "date": "2026-09-03"}
  ]
}
```

## Changes
