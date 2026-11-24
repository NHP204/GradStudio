# Auth — đăng nhập và người dùng hiện tại

Dạng lỗi, mã lỗi và cách gửi token: xem `README.md` mục 2 và 3.

Đối tượng `user` dùng chung trong file này:

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | string | id người dùng, ví dụ `u-linh` |
| `name` | string | tên hiển thị, ví dụ `Linh` |
| `role` | string | `customer`, `admin`, `staff` hoặc `superadmin` |

## POST /api/auth/login

Đăng nhập bằng email và mật khẩu, nhận token.

**Ai được gọi:** mọi người, không cần `Authorization`. Khi `MOCK_MODE=error`, endpoint này vẫn trả lời bình thường.

**Body** (`application/json`):

| Trường | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|
| `email` | string | có | dạng email, tối đa 254 ký tự; bỏ khoảng trắng hai đầu, không phân biệt hoa thường |
| `password` | string | có | 1–128 ký tự |

**Thành công — `200 OK`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `token` | string | gửi lại trong `Authorization: Bearer <token>`; ở PA#3 dạng `token-<userId>` |
| `user` | object | đối tượng `user` ở đầu file |

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 400 | `VALIDATION` | body không phải JSON | `{}` |
| 400 | `VALIDATION` | thiếu `email`, `email` không phải string, sai dạng hoặc quá 254 ký tự | `email` |
| 400 | `VALIDATION` | thiếu `password`, không phải string, rỗng hoặc quá 128 ký tự | `password` |
| 401 | `UNAUTHENTICATED` | email không có tài khoản, hoặc mật khẩu sai (cùng một thông báo, không nói trường nào sai) | `{}` |
| 403 | `FORBIDDEN` | tài khoản Admin đang bị khoá — chỉ khi nhóm làm chức năng khoá (PO #1, tuỳ chọn) | `{}` |

Khi thiếu cả hai trường, `fields` có cả `email` và `password`.

### Ví dụ: Linh đăng nhập

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh@gradstudio.test", "password": "linh-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token": "…", "user": {"id": "u-linh", "name": "Linh", "role": "customer"}}
```

### Ví dụ: sai mật khẩu

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh@gradstudio.test", "password": "sai-mat-khau"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Email hoặc mật khẩu không đúng.", "fields": {}}}
```

### Ví dụ: thiếu email

```http
POST /api/auth/login
Content-Type: application/json

{"password": "linh-demo"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ.", "fields": {"email": "Vui lòng nhập email."}}}
```

## GET /api/auth/me

Trả về người dùng của token đang gửi. Front end gọi khi mở app (hoặc mở thẳng một route) để khôi phục phiên.

**Ai được gọi:** mọi vai trò đã đăng nhập: `customer`, `admin`, `staff`, `superadmin`.

**Tham số:** không có. **Body:** không có.

**Thành công — `200 OK`:**

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `user` | object | đối tượng `user` ở đầu file |

**Lỗi:**

| HTTP | `code` | Khi nào | `fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | thiếu `Authorization`, không phải dạng `Bearer <token>`, hoặc token không ứng với tài khoản nào | `{}` |
| 403 | `FORBIDDEN` | tài khoản Admin đang bị khoá — chỉ khi nhóm làm chức năng khoá (PO #1, tuỳ chọn) | `{}` |
| 500 | `SERVER` | lỗi máy chủ; mock trả lỗi này khi `MOCK_MODE=error` | `{}` |

### Ví dụ: Linh xem tài khoản của mình

```http
GET /api/auth/me
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"user": {"id": "u-linh", "name": "Linh", "role": "customer"}}
```

### Ví dụ: không gửi token

```http
GET /api/auth/me
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Vui lòng đăng nhập.", "fields": {}}}
```

## Changes
