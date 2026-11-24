# AI-LOG.md — PA#2

## 2026-11-03 — Màn 1: index.html

- Tool: Claude (claude AI).
- Asked for: Prompt 1 trong brief.md — Màn 1 theo docs/pa1, kèm khối Quy tắc.
- Kept: header / main / footer, nav có aria-current ở "Dịch vụ"; ba
thẻ `<article>` gói chụp có `<h3>`; tin nhắn chat là `<ol>` có `<time>`; form chat
action="hoi-thoai.html" có label "Tin nhắn" hiển thị và nút submit "Gửi";
nav "Chuyển màn demo" gồm ba `<a href>`; chat là khối bình thường ở 360px,
nằm cạnh hero từ 1280px.
- Changed: không — lần trả lời đầu đạt .
- Rejected: không có. 
- By hand: không.

## 2026-11-03 — Màn 1: hero chưa khớp PA#1

- Tool: Claude (claude AI).
- Asked for: Prompt 2 trong brief.md.
- Lỗi của trợ lý: đặt cạnh docs/pa1/prototype/01-customer-services-chat.png ở
1280px thì thấy header là thanh nền nâu đặc nằm trên ảnh, trong khi PA#1 header
trong suốt đè lên ảnh; lớp phủ tối đều một màu nên ảnh đậm hơn nhiều so với
thiết kế.
- Kept: header position: absolute, nền trong suốt; hero có padding-top
bằng chiều cao header; gradient ngang 0.8 → 0.55 → 0.25 từ 1280px; lớp phủ đều
0.7 dưới 1280px vì chữ trải hết chiều ngang. `<header>` vẫn là con trực tiếp của
`<body>`, nằm ngoài `<main>` — tab Accessibility vẫn hiện "banner".
- Changed: [không thêm / vd. ở 768px h1 bị header che; yêu cầu
padding-top lấy từ biến chiều cao header].
- Rejected: không có.
- By hand: không.

## 2026-11-03 — Màn 2: hoi-thoai.html

- Tool: Claude (claude AI).
- Asked for: Prompt 3 trong brief.md — Màn 2 ở trạng thái "Linh đã chốt 14:00",
kèm khối Quy tắc.
- Kept: ba cột ở 1280px, hai cột ở 768px, một cột ở 360px theo thứ tự
chat → form booking → bảng lịch → gợi ý → danh sách khách; lịch tài nguyên là
`<table>` có `<caption>` nằm trong div.table-scroll, ô bận có chữ; form booking
action="lich-chup.html" với nút type="submit" "Tạo booking" và nút
type="button" "Gửi báo giá vào chat"; mọi trường có `<label>`, "Dịch vụ thêm"
nằm trong `<fieldset>`; avatar chữ cái đầu; tên khách dài xuống dòng ở 360px.
- Changed: không — lần trả lời đầu đạt .
- Rejected: không có.
- By hand: không.

## 2026-11-03 — Màn 3: lich-chup.html

- Tool: Claude (claude AI).
- Asked for: Prompt 4 trong brief.md — Màn 3, kèm khối Quy tắc.
- Kept: dải 7 ngày là `<ol>`, ngày 24 có aria-current="date"; timeline
`<ol>` với 09:00 trong `<del>`; hai `<dl>` cho chi tiết booking và giá (1.800.000đ,
540.000đ, 1.260.000đ); thẻ booking đứng trước lịch ở 360px, hai cột ở 1280px;
"Thanh toán cọc 30%" là type="button".
- Changed: không — lần trả lời đầu đạt.
- Rejected: không có.
- By hand: không.



## PA#3

## 2026-11-24 — File quy ước cho PA#3 (CLAUDE.md)

- Công cụ:  Claude CLI
- Yêu cầu: Dựa vào các file đã cung cấp viết lại file Claude.md cho PA#3
- Giữ lại (Kept): stack React + Vite + React Router, CSS thuần; mục API (chỉ gọi endpoint trong hợp đồng,
  đường dẫn tương đối `/api`); mục Never (không sửa `docs/api/`, `mock/`; không demo control; không ảnh người thật).
- Đã sửa (Changed): thay toàn bộ quy tắc PA#2 (trang tĩnh, không JavaScript); thêm mục Phạm vi để không sửa
  các trang PA#2 ở gốc repo.
- Loại bỏ (Rejected): Không.
- Tự làm (By hand):  không.

## 2026-11-24 — Hợp đồng: README và 01-auth (Prompt 1)

- Công cụ: Claude CLI.
- Yêu cầu: Prompt 1 trong brief.md — `docs/api/README.md` (base path, xác thực, dạng lỗi chung, Status values,
  bảng 31 endpoint), `docs/api/01-auth.md`, bảng Demo accounts trong `FRONTEND.md`.
- Giữ lại (Kept): Tất cả.
- Đã sửa (Changed): Không
- Loại bỏ (Rejected): không có.
- Tự làm (By hand): không.
- Đã kiểm tra: `git diff --stat` chỉ có `docs/api/README.md`, `docs/api/01-auth.md`, `FRONTEND.md`;
  `node tools/contract-check.mjs` không có lỗi cấu trúc (chỉ ECONNREFUSED vì chưa có mock);
  đối chiếu bảng endpoint với `docs/pa3/po-decisions.md` (không có endpoint đặt trạng thái hội thoại, không sửa/xóa admin).