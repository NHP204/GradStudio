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
| bao | customer | bao@gradstudio.test | bao-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

## 4. Routes

(bổ sung từ bước 3 — mỗi route một dòng: Đường dẫn | Vai trò | Bước | Endpoint)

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

(bổ sung từ bước 3 — mỗi thư viện một dòng lý do)

## 7. Not done

(bổ sung cuối cùng — bước hoặc phần bước chưa chạy được)