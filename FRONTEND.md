# GradStudio — front end (PA#3)

## 1. Team

| MSSV | Họ và tên |
|---|---|
| 22120269 | Nguyễn Hoài Phú |

## 2. How to run it

Cần Node 18 trở lên. Mở hai cửa sổ terminal tại gốc repo.

**Mock API** (cửa sổ 1, không cần `npm install`):

```powershell
node mock/server.mjs                        # http://localhost:3001, MOCK_MODE=normal
$env:MOCK_MODE="slow";  node mock/server.mjs
$env:MOCK_MODE="error"; node mock/server.mjs
$env:MOCK_MODE="empty"; node mock/server.mjs
Remove-Item Env:MOCK_MODE                   # về normal
```

Trên macOS/Linux: `MOCK_MODE=slow node mock/server.mjs`.

**Kiểm tra hợp đồng** (khởi động lại mock trước mỗi lần chạy):

```powershell
node tools/contract-check.mjs
```

**Front end** (cửa sổ 2):

```powershell
cd client
npm ci
npm run dev            # http://localhost:5173
npm run build          # tạo client/dist/
npx vite preview       # xem bản build ở http://localhost:4173
```

`/api` được chuyển tiếp tới `http://localhost:3001` ở cả `npm run dev` và `npx vite preview` (`client/vite.config.js`).

## 3. Demo accounts

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| linh | customer | linh@gradstudio.test | linh-demo |
| customer2 | customer | bao@gradstudio.test | bao-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| staff3 | staff | ha@gradstudio.test | ha-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

## 4. Routes

`BrowserRouter`: đường dẫn hiển thị đúng như cột đầu. Mọi route mở thẳng được (máy chủ tĩnh / `vite preview` trả `index.html` cho mọi đường dẫn không phải file).
Khi trình duyệt còn token trong `localStorage`, mở thẳng bất kỳ route nào cũng gọi `GET /api/auth/me` đúng một lần để khôi phục phiên (có trạng thái đang tải, lỗi + Thử lại).
Route của vai trò: chưa đăng nhập → `/login?next=<đường dẫn>`, đăng nhập xong quay lại; sai vai trò → màn "Bạn không có quyền xem trang này".

| Đường dẫn | Vai trò | Bước | Endpoint |
|---|---|---|---|
| `/` | công khai | G1 | `GET /api/catalogue` |
| `/chat` | customer | G3, G6 | `GET /api/conversations`, `GET /api/conversations/:id`, `POST /api/conversations/:id/messages`, `POST /api/proposals/:id/answer` (Đồng ý / Từ chối đề xuất), `GET /api/catalogue` (tên dịch vụ thêm) |
| `/booking-request` | customer | G3 | `GET /api/catalogue`, `POST /api/booking-requests` (xong → `/chat`) |
| `/login` | Khách vãng lai | G2 | `POST /api/auth/login` |
| `/bookings` | customer (trang chủ của vai trò) | G7 | `GET /api/bookings`; lọc `?status=Chờ cọc 30%` … trên dữ liệu đã tải |
| `/bookings/GS-1024` | customer (chủ booking) | G7, after G6 (Admin tạo GS-1024) | `GET /api/bookings/:code`, `POST /api/bookings/:code/payments` (Thanh toán cọc → `redirectUrl`), `GET /api/catalogue` (tên dịch vụ thêm) |
| `/test-payment/PAY-1` | customer (chủ booking) | G7, G9, after G7 (có sau khi bấm Thanh toán cọc / 70%) — cổng thanh toán thử | `GET /api/payments/:id`, `POST /api/payments/:id/result` → cọc về `/bookings/:code?payment=<id>`, phần còn lại về `/bookings/:code/gallery?payment=<id>`; id không có → thông báo + link |
| `/bookings/GS-1024?payment=PAY-1` | customer (chủ booking) | G7, after G7 (sau khi có kết quả thanh toán) | như `/bookings/GS-1024` + `GET /api/payments/:id` (thông báo kết quả, Thử lại) |
| `/bookings/GS-1023/gallery` | customer (chủ booking): bao | G9 | `GET /api/bookings/:code`, `GET /api/bookings/:code/photos`, `PUT /api/bookings/:code/selection` (lưu ảnh chọn), `POST /api/bookings/:code/payments` (`kind: remainder` → `redirectUrl`), `POST /api/bookings/:code/receive` (Nhận ảnh) |
| `/bookings/GS-1023/gallery?payment=PAY-3` | customer (chủ booking): bao | G9 (after G9) — mã PAY-x theo thứ tự thanh toán trên mock: PAY-3 khi đi trọn luồng G1→G11, PAY-1 nếu Bảo trả trước; có sau khi bấm Thanh toán 70% còn lại | như `/bookings/GS-1023/gallery` + `GET /api/payments/:id` (thông báo kết quả, Thử lại); cổng `/test-payment/:id` trả khoản `remainder` về đây |
| `/reminders` | customer | G7 | `GET /api/reminders` |
| `/admin/conversations` | admin (trang chủ của vai trò) | G4 | `GET /api/conversations`; lọc `?status=Chưa trả lời` … trên dữ liệu đã tải |
| `/admin/conversations/c-linh` | admin | G4–G6 | `GET /api/conversations/:id`, `POST /api/conversations/:id/messages`, `GET /api/catalogue`, `GET /api/schedule?date=`, `POST /api/schedule/check`, `POST /api/conversations/:id/proposals`, `POST /api/bookings`; id không có → "Không tìm thấy hội thoại." |
| `/admin/bookings` | admin | G10 | `GET /api/bookings`; lọc `?status=Chờ cọc 30%` … trên dữ liệu đã tải |
| `/admin/bookings/GS-1023` | admin | G10 | `GET /api/bookings/:code`, `PATCH /api/bookings/:code` (đổi lịch, 409 kèm lý do + gợi ý), `POST /api/bookings/:code/cancel`, `PUT /api/bookings/:code/final-link`, `GET /api/catalogue` (tên dịch vụ thêm) |
| `/admin/bookings/GS-1024` | admin | G10, after G6 (Admin tạo GS-1024) | như `/admin/bookings/GS-1023` |
| `/staff/jobs` | staff (trang chủ của vai trò): mai, tuan | G8 | `GET /api/jobs`, `PATCH /api/jobs/:id` (đổi trạng thái việc) |
| `/staff/bookings/GS-1023/photos` | staff được giao trong booking: tuan (mai cũng được giao GS-1023 — việc makeup) | G8 | `GET /api/bookings/:code`, `GET /api/bookings/:code/photos`, `POST /api/bookings/:code/photos` (FormData `file`, kiểm JPG/PNG ≤ 5 MB trước khi gửi); không được giao → "Bạn không được giao buổi chụp này." |
| `/superadmin/admins` | superadmin (trang chủ của vai trò) | G11 | `GET /api/admins`, `POST /api/admins` (tạo Admin; 409 email trùng → lỗi ở ô Email) |
| `/superadmin/settings` | superadmin | G11 | `GET /api/settings`, `PUT /api/settings` (giờ mở/đóng cửa, số giờ nhắc lịch) |
| đường dẫn khác, ví dụ `/abc` | mọi người | — | — (màn 404 kèm link về trang chủ) |

## 5. Product owner decisions

Nguồn: [GradStudio — questions for the product owners](<link bài đăng>), trả lời ngày <dd/mm/2026>.
Nguyên văn: `docs/pa3/po-decisions.md`.

| # | Quyết định | Áp dụng ở |
|---|---|---|
| 1 | Superadmin chỉ xem danh sách và tạo Admin; không sửa, không xóa; khóa/mở khóa không làm | `docs/api/11-admin.md` |
| 2 | Việc được giao: Chưa bắt đầu / Đang làm / Hoàn thành; nhân viên chỉ sửa việc của mình; không đổi trạng thái booking | `docs/api/09-jobs.md` |
| 3 | Chỉ Admin hủy, khi Chờ cọc 30% hoặc Đã đặt lịch → Đã hủy; Hoàn thành → 409; không hoàn tiền trong hệ thống | `docs/api/06-bookings.md` |
| 4 | Trạng thái hội thoại tự chuyển, Admin không đặt tay; Hoàn thành chỉ sau Nhận ảnh | `docs/api/03-conversations.md`, `05-proposals.md`, `10-photos.md` |
| 5 | Đổi lịch không cần khách đồng ý lại; trùng → 409 kèm lý do; trạng thái booking giữ nguyên | `docs/api/06-bookings.md` |
| 6 | Giá = giá gói do máy chủ tính; Admin không sửa giá; extras không có giá | `docs/api/06-bookings.md`, `03-conversations.md` |
| 7 | Thanh toán thất bại: giữ trạng thái, thông báo + Thử lại, không giới hạn; khoản đã trả → 409 | `docs/api/07-payments.md` |
| 8 | Giờ đã bị chiếm khi trả cọc: vẫn Chờ cọc 30% + lý do; khoản đã nhận được ghi | `docs/api/07-payments.md` |
| 9 | Đổi ảnh đã chọn được tới khi trả xong 70%; sau đó 409 | `docs/api/10-photos.md` |
| 10 | Kiểm tra trùng chỉ theo người và phòng; trang phục chỉ là extra | `docs/api/04-schedule.md` |

Quyết định của nhóm ở chỗ brief và PO chưa nói (không phải quyết định PO):
- Gói Kỷ yếu lớp tính giá trọn gói "35 học sinh" (12.250.000đ) thay vì theo số người — booking không có trường số người.

## 6. Libraries

| Thư viện | Vì sao |
|---|---|
| `react`, `react-dom` | React app tạo bằng Vite (`npm create vite`, template `react`), theo rubric. |
| `react-router-dom` | Routing bằng `BrowserRouter`: route mở thẳng được, `<Link>` thật, nút Back hoạt động, chặn route theo vai trò. |
| Không có thư viện form | Form tự viết bằng state React: kiểm tra theo giới hạn trong `docs/api/`, lỗi cạnh từng trường với `aria-describedby`. |
| CSS thuần, không framework | `client/src/styles/`: biến màu, thang `--s-1`…`--s-8`, breakpoint 768/1280, nút và form lấy từ `css/style.css` của PA#2. Không tải font ngoài (dùng font hệ thống). |

Công cụ phát triển (devDependencies của template Vite, không vào bản build): `vite`, `@vitejs/plugin-react`, `eslint` + `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` (lint), `@types/react`, `@types/react-dom`.

## 7. Not done

(bổ sung cuối cùng — bước hoặc phần bước chưa chạy được)

- G7, PO #8 (cọc thành công nhưng giờ đã bị người khác chiếm): lý do cụ thể (`reason`) chỉ có trong câu trả lời `POST /api/payments/:id/result`; `GET /api/payments/:id` không trả `reason` hay `slotHeld`. Ngay sau khi thanh toán, `/bookings/:code?payment=<id>` hiện đúng lý do của API (chuyển từ trang cổng thử qua `location.state`, còn sau reload trong cùng tab). Mở đường dẫn này ở tab mới thì chỉ hiện câu chung "Đã nhận khoản cọc nhưng lịch chưa được giữ, booking vẫn Chờ cọc 30%. Studio sẽ liên hệ bạn.", suy ra từ lần thanh toán Thành công + booking vẫn Chờ cọc 30%, không nêu lý do cụ thể. Mock không tạo được trường hợp này (07-payments.md), nên phần này chưa chạy thử.

## Changes

- 2026-12-05 — Mục 3 *Demo accounts*: tên trong ví dụ `bao` → `customer2` (vẫn Hồ Gia Bảo, cùng email và mật khẩu); thêm `staff3` = thợ chụp Hà, không được giao GS-1024. Lý do: rubric PA#4 mục *Demo accounts* (tên `customer2`, `staff3` dùng trong ví dụ của docs/api và trong kiểm tra S4); không có mã PO nào quy định.
