# GradStudio — PA#2 Responsive prototype

## 1. Team
| MSSV | Họ và tên |
|---|---|
| 22120269 | Nguyễn Hoài Phú |

## 2. How to open it
Mở `index.html` bằng trình duyệt. Không cần server. Cần kết nối mạng để tải font Google Fonts
(không có mạng thì trang dùng font dự phòng, bố cục không đổi). Không dùng JavaScript.

## 3. Screens
| File | Màn PA#1 | Người dùng làm gì | Link đi đâu |
|---|---|---|---|
| index.html | Màn 1 — Dịch vụ và chat | Linh xem gói, hỏi lịch 24/10 09:00 | Form chat "Gửi" → hoi-thoai.html; "Lịch chụp của tôi" → lich-chup.html |
| hoi-thoai.html | Màn 2 — Admin xử lý lịch | Thảo thấy 09:00 trùng, đề xuất 14:00, Linh đã chốt, tạo booking | Form "Tạo booking" → lich-chup.html |
| lich-chup.html | Màn 3 — Lịch chụp của tôi | Linh xem lịch makeup/chụp và khoản cọc | "Dịch vụ" → index.html |
Thanh "Màn 1 / Màn 2 / Màn 3" ở góc dưới: chuyển vai trò khách ↔ admin để xem demo.

## 4. Changed since PA#1
| Khác biệt | Lý do |
|---|---|
| Chat Màn 1 là hội thoại cố định; ô nhập gửi sang Màn 2 | PA#2 tĩnh, chấm khi tắt JS |
| Slideshow hero → một ảnh | Không dùng JS |
| Màn 2 chỉ hiện trạng thái sau khi Linh chốt 14:00; bỏ "Chọn 14:00", "Chốt giờ này", "Mô phỏng phản hồi" | Trang tĩnh chỉ có một trạng thái; trùng 09:00 vẫn ghi trong chat và lịch |
| Bỏ hộp "Mô phỏng thanh toán" ở Màn 3 | Cần JS; thanh toán thuộc PA#4 |
| Bỏ "Đặt lại demo" | Trang tĩnh không có gì để đặt lại |
| Màn 2 không cuộn riêng từng cột, cả trang cuộn | Ảnh full page thấy đủ form; dễ dùng trên điện thoại |
| Ở 360px: chat Màn 1 không nổi; Màn 2 xếp 1 cột; lịch tài nguyên là bảng cuộn ngang trong khung riêng | Bố cục 3 cột không vừa màn hình điện thoại |
| Thêm khách tên dài ở Màn 2 | Rubric yêu cầu một mục dài |
| Chữ phụ tăng lên ≥ 16px, đổi màu xám để đạt contrast 4.5:1 | Tiêu chí thiết kế |

## 5. Not wired yet
- Menu admin: Booking, Lịch studio, Tài nguyên, Nhân sự
- Menu tài khoản (Linh, Thảo), chuông thông báo
- "Gửi báo giá vào chat", các gợi ý giờ 15:00 / 16:00 / 25/10
- "Thanh toán cọc 30%" (PA#4), "Xem đường đi"
- Lọc khách và lọc lịch (link về chính trang)

## 6. CSS
- CSS thuần, một file `css/style.css`, không framework.
- Thang khoảng cách: --s-1 4px … --s-8 64px.
- Breakpoint mobile first: 768px, 1280px.
- Màu: biến trong :root (--brand, --ink, --muted, --paper...).