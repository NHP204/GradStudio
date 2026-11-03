# GradStudio — quy tắc dự án

## Stack
- HTML + CSS thuần. Không CSS framework, không JavaScript, không bước build, không npm.
- Font từ Google Fonts qua <link rel="stylesheet">.
- Một file CSS: css/style.css. Ảnh trong images/.

## Trang (PA#2)
- index.html — Màn 1: dịch vụ + chat của khách
- hoi-thoai.html — Màn 2: admin tư vấn, lịch tài nguyên, form booking
- lich-chup.html — Màn 3: lịch chụp của khách + chờ cọc

## Bố cục
- Mobile first. Breakpoint: @media (min-width: 768px) và (min-width: 1280px).
- Thang khoảng cách: --s-1 4px, --s-2 8px, --s-3 12px, --s-4 16px, --s-5 24px, --s-6 32px, --s-7 48px, --s-8 64px. Chỉ dùng các biến này cho margin/padding/gap.
- Màu chỉ dùng biến trong :root. Chữ nội dung >= 16px. Contrast >= 4.5:1.
- Nút và link đứng riêng: min-height 44px.

## Semantic
- Mỗi trang: header, nav, main, footer; đúng một h1; không nhảy cấp heading.
- Hành động = <button>; sang trang khác = <a href> hoặc form có action.
- Mọi input/select/textarea có <label> hiển thị. Mọi img có alt (ảnh trang trí: alt="").
- Bảng dữ liệu dùng <table> có <th>.

## Never
- Không width cố định bằng px cho khối bố cục; không min-width lớn hơn 320px.
- Không overflow-x: hidden trên html, body hay wrapper.
- Không onclick, không <script>.
- Không !important.
- Không <div> làm nút.
- Không link tuyệt đối (/page.html) hay link thư mục (page/).
- Không lorem ipsum. Không thêm thư viện.
- Không sửa docs/pa1/.