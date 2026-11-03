# Brief — PA#2

## Quy tắc

- Đọc CLAUDE.md và tuân thủ toàn bộ trước mọi yêu cầu.
- Chỉ dùng HTML + CSS thuần, một file css/style.css. Không framework, không thư viện,
  không bước build, không <script>, không thuộc tính onclick="".
- Trang được chấm khi TẮT JavaScript: mọi nội dung phải hiện đủ, mọi link phải chạy.
- Ba trang: index.html (Màn 1), hoi-thoai.html (Màn 2), lich-chup.html (Màn 3).
  Link tương đối tới file (hoi-thoai.html), không dùng /hoi-thoai.html hay thư mục.
  Sang trang khác bằng <a href> hoặc nút submit của <form action="...">.
- Mobile first, breakpoint @media (min-width: 768px) và (min-width: 1280px).
  Không width cố định bằng px cho khối bố cục. Không overflow-x: hidden trên html, body
  hay wrapper. Ảnh max-width: 100%.
- Khoảng cách chỉ dùng biến --s-1 … --s-8; màu chỉ dùng biến trong :root.
  Chữ nội dung >= 16px, contrast >= 4.5:1. Nút và link đứng riêng min-height 44px.
  Không !important.
- Mỗi trang: header, nav, main, footer; đúng một <h1>; không nhảy cấp heading.
  Hành động là <button>, sang trang là <a href>. Mọi input/select có <label> hiển thị.
  Mọi <img> có alt (ảnh trang trí alt="").
- Dữ liệu viết thẳng vào HTML, giống thật, không lorem ipsum.
- Không sửa docs/pa1/. Không tạo file ngoài file được nêu trong từng prompt.
- Trả về toàn bộ file đã sửa, kèm một dòng tóm tắt cho mỗi thay đổi.

## Prompt 1 — Màn 1 (index.html)

Đính kèm ảnh docs/pa1/prototype/01-customer-services-chat.png. Tạo index.html và
css/style.css theo ảnh. Header: logo "GradStudio"; nav "Dịch vụ" (aria-current="page")
và "Lịch chụp của tôi" (lich-chup.html); avatar images/avatar-linh.jpg và tên "Linh".
Hero dùng images/hero.jpg, có lớp phủ tối để chữ trắng đạt 4.5:1; eyebrow "Studio ảnh
tốt nghiệp & chân dung"; <h1> "Lưu lại ngày ra trường theo cách của bạn"; đoạn mô tả;
link "Xem gói chụp" (#goi-chup) và "Chat với studio" (#chat); 3 điểm nổi bật.
Section #goi-chup có <h2> "Gói chụp" và 3 <article> (Kỷ yếu lớp, Tốt nghiệp, Chân dung CV)
với ảnh images/ky-yeu.jpg, tot-nghiep.jpg, chan-dung.jpg, <h3>, giá tham khảo, mô tả,
link "Tư vấn gói này" (#chat). Section #chat có <h2> "Chat với GradStudio", avatar
images/avatar-studio.jpg, huy hiệu "Đang hỏi về: Gói Tốt nghiệp"; tin nhắn là <ol>, giờ
dùng <time>: Linh 17:20 "Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?",
studio 17:21 "Để mình kiểm tra lịch cho bạn nhé". Form action="hoi-thoai.html"
method="get" gồm <label> "Tin nhắn", ô nhập và nút submit có chữ "Gửi". Footer: tên
studio, TP. Hồ Chí Minh, liên hệ. Thêm <nav aria-label="Chuyển màn demo"> góc dưới trái
với 3 link Màn 1 / Màn 2 / Màn 3. Không slideshow, không hiệu ứng gõ "...".
Bố cục: 360px một cột, chat là khối bình thường dưới phần gói chụp (không position: fixed);
768px thẻ gói 2 cột; 1280px thẻ gói 3 cột, nội dung tối đa khoảng 1200px, chat nằm cột
phải cạnh hero nhưng không che nội dung.
Hoàn thành khi: tắt JS ở 360/768/1280 không cuộn ngang; nút >= 44px ở 360px; W3C 0 lỗi;
tab Accessibility có banner, navigation, main, contentinfo và một h1; bấm Gửi mở
hoi-thoai.html.

## Prompt 2 — Sửa hero Màn 1

Đính kèm ảnh PA#1 Màn 1 và ảnh chụp index.html ở 1280px. Hero đang sai 2 chỗ so với PA#1.
(1) Header phải trong suốt và nằm đè lên ảnh, ảnh bắt đầu từ mép trên màn hình: dùng
position: absolute cho header, hero thêm padding-top bằng chiều cao header; <header> vẫn
là con trực tiếp của <body>, ngoài <main>. (2) Lớp phủ nhạt hơn: từ 1280px dùng gradient
ngang, trái khoảng 0.8, giữa 0.55, phải 0.25 để thấy rõ người trong ảnh; dưới 1280px giữ
lớp phủ đều khoảng 0.7 vì chữ trải hết chiều ngang. Chỉ sửa css/style.css (và index.html
nếu bắt buộc). Không đổi gì khác.
Hoàn thành khi: ở 1280px ảnh bắt đầu từ mép trên, header không có nền; ở 360/768/1280
header không che h1, không cuộn ngang; chữ trắng vẫn đạt contrast.

## Prompt 3 — Màn 2 (hoi-thoai.html)

Đính kèm ảnh docs/pa1/prototype/02-admin-scheduling.png và
docs/pa1/reference/02c-admin-booking-ready.png. Tạo hoi-thoai.html, dùng lại
css/style.css (chỉ thêm, không đổi biến có sẵn). Chỉ hiển thị MỘT trạng thái: Linh đã
chốt 14:00. Avatar: Linh dùng images/avatar-linh.jpg; khách khác và Thảo dùng vòng tròn
chữ cái đầu bằng CSS, không dùng ảnh.
Header: logo, nhãn "Studio"; nav Hội thoại (aria-current, số 3), Booking, Lịch studio,
Tài nguyên, Nhân sự (tạm href="hoi-thoai.html"); "Thảo · Quản lý studio". <h1> "Hội thoại
tư vấn".
Section "Khách đang chờ" (<h2>): ô tìm khách có <label>; link lọc Tất cả 6 / Chưa trả
lời 2 / Đang tư vấn 0; <ul> gồm Nguyễn Thùy Linh (Đã chốt lịch, đang chọn), Trần Minh Khoa,
Hồ Gia Bảo · Lớp 12A3, Lê Ngọc Hân, Phạm Hoàng Anh, và "Tôn Nữ Hoàng Bảo Ngọc Thiên Hương ·
Lớp 12A3 Trường THPT Nguyễn Thị Minh Khai" (tên dài phải xuống dòng).
Section chat (<h2> "Nguyễn Thùy Linh"): linh.nguyen@email.com · 0901 234 567, huy hiệu
"Đang hỏi về: Gói Tốt nghiệp" và "Đã chốt lịch"; <ol> 4 tin: câu hỏi 09:00 (17:20),
"Để mình kiểm tra lịch cho bạn nhé" (17:21), "14:00 còn lịch nha Linh. Makeup 13:00–14:00,
chụp 14:00–16:00. Bạn chốt giờ này không?" (11:04), "Dạ em chốt lịch 14:00 ạ." (11:04);
form gửi tin có <label>, ô nhập, nút "Gửi" (action="hoi-thoai.html").
Section "Booking mới" (<h2>): form action="lich-chup.html" method="get" — Khách hàng
(readonly) Nguyễn Thùy Linh; select Loại buổi chụp = Tốt nghiệp cá nhân; select Gói =
Gói Tốt nghiệp Premium · 2 giờ · 30 ảnh chỉnh; Ngày chụp 24/10/2026 (Thứ Bảy); select Giờ
bắt đầu chụp = 14:00 kèm dòng "Đủ thợ chụp, thợ makeup và phòng"; <fieldset> "Dịch vụ
thêm" với checkbox Makeup (60 phút trước giờ chụp) đã chọn và Thuê áo cử nhân; Giá chốt
1.800.000đ; Phân công dự kiến: Makeup · Mai, Thợ chụp · Tuấn, Phòng B; nút type="button"
"Gửi báo giá vào chat" và nút type="submit" "Tạo booking".
Section "Lịch tài nguyên" (<h2> "Thứ Bảy, 24/10"): chú giải; <table> có <caption>, hàng
Makeup · Mai, Thợ chụp · Tuấn, Thợ chụp · Hà, Phòng A, Phòng B, cột 08:00–18:00; ô bận
ghi chữ (vd. "Kỷ yếu 12A3", "Linh – yêu cầu"), không chỉ tô màu; bảng nằm trong
div.table-scroll (overflow-x: auto). Thông báo "24/10 · 14:00 — Đủ thợ chụp, thợ makeup
và phòng" và ghi chú "09:00 bị trùng: Mai bận 08:00–12:00".
Section "Gợi ý giờ trống" (<h2>): 15:00, 16:00, 25/10 · 09:00 kèm mô tả. Footer ngắn và
nav chuyển màn demo (Màn 2 aria-current).
Bố cục: 360px một cột theo thứ tự chat → Booking mới → Lịch tài nguyên → Gợi ý → Khách đang
chờ, trường form một cột; 768px hai cột (chat + form | lịch + gợi ý), danh sách khách ở
trên; 1280px ba cột (khách | chat + form | lịch + gợi ý). Không cuộn riêng từng cột.
Chỉ sửa hoi-thoai.html và css/style.css.
Hoàn thành khi: như Prompt 1; ở 360px chỉ .table-scroll rộng hơn màn hình; bấm Tạo
booking mở lich-chup.html.

## Prompt 4 — Màn 3 (lich-chup.html)

Đính kèm ảnh docs/pa1/prototype/03-customer-appointment.png. Tạo lich-chup.html, dùng lại
css/style.css. Header giống index.html, "Lịch chụp của tôi" aria-current. <h1> "Lịch chụp
của tôi" và mô tả "Xem lại lịch đã thống nhất với studio và thanh toán cọc để giữ lịch."
<nav aria-label="Lọc lịch chụp">: Tất cả 1 (aria-current) / Chờ cọc 1 / Đã đặt lịch 0 /
Hoàn thành 0, tất cả href="lich-chup.html".
Section <h2> "Tháng 10, 2026" · "Tuần 43": dải 7 ngày T2 19 … CN 25 là <ol>, ngày 24
aria-current="date". <h3> "Thứ Bảy, 24/10 · Ngày của Linh" với timeline <ol>: 09:00 trong
<del> "Giờ bạn yêu cầu ban đầu — Thợ makeup đã kín lịch"; 13:00–14:00 "Makeup với Mai —
Có mặt sớm 10 phút để chuẩn bị"; 14:00–16:00 "Chụp ảnh với Tuấn — Studio đề xuất · Trong
nhà và sân vườn".
<article> thẻ booking: mã GS-1024, huy hiệu "Đã thống nhất lịch · Chờ cọc 30%", <h2> "Chụp
ảnh tốt nghiệp"; <dl> Gói Tốt nghiệp Premium, Bao gồm Makeup · 2 giờ chụp, Ngày Thứ Bảy,
24/10/2026, Bắt đầu 13:00 (makeup); <dl> giá: Giá gói 1.800.000đ, Cọc 30% 540.000đ,
Còn lại 70% 1.260.000đ — thanh toán sau buổi chụp; nút type="button" "Thanh toán cọc 30%".
Section bản đồ: khối minh hoạ có chữ "Bản đồ minh hoạ", "GradStudio, TP. Hồ Chí Minh ·
Địa chỉ sẽ gửi khi đặt cọc", link "Xem đường đi". Footer và nav chuyển màn demo (Màn 3
aria-current).
Bố cục: 360px một cột, thẻ booking đứng trước lịch, ô ngày >= 44px; 768px một cột rộng
hơn, <dl> hai cột nhãn | giá trị; 1280px hai cột (lịch + timeline | thẻ booking + bản đồ),
tối đa khoảng 1100px. Chỉ sửa lich-chup.html và css/style.css.
Hoàn thành khi: như Prompt 1; đi hết luồng index → Gửi → hoi-thoai → Tạo booking →
lich-chup → Dịch vụ → index khi mở trực tiếp từ thư mục.

## Prompt 5 — Sửa sau kiểm tra responsive

[Dán nguyên văn từng câu sửa đã gửi. Dạng câu, ví dụ:]
[Ở 360px, hoi-thoai.html: lệnh Console tìm phần tử tràn mép trả về .field-row rộng 420px.
Cho các trường form về một cột dưới 768px. Chỉ sửa css/style.css.]
Hoàn thành khi: 4 lệnh Console đạt ở cả 3 trang × 360/768/1280 khi tắt JS.

## Prompt 6 — Sửa lỗi W3C

[Chỉ giữ nếu có lỗi. Dán nguyên văn lỗi của checker, ví dụ:]
[W3C checker báo cho hoi-thoai.html dòng xx: "…". Sửa đúng lỗi này, không đổi gì khác.]
Hoàn thành khi: validator.w3.org/nu (File upload) báo 0 errors cho trang đó.