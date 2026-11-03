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
