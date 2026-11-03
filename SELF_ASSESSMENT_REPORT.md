# SELF_ASSESSMENT_REPORT.md — PA#2 Responsive prototype

Submitted by: 22120269 — Nguyễn Hoài Phú

## Bảng tự chấm

Tổng điểm: 97 / 100

| # | Tiêu chí | Điểm tối đa | Tự chấm | Bằng chứng |
|---|---|---|---|---|
| 1 | Ba trang liên kết, bám theo PA#1 | 20 | 19 | `index.html`, `hoi-thoai.html`, `lich-chup.html`; luồng: Gửi (form `action="hoi-thoai.html"`) → Tạo booking (form `action="lich-chup.html"`); `PROTOTYPE.md` mục 3 Screens và mục 4 Changed since PA#1; so sánh với `docs/pa1/prototype/`; commit `Add index page…`, `Add admin conversation page…`, `Add customer appointment page…` |
| 2 | Responsive ở 360, 768, 1280 px | 25 | 25 | 9 ảnh trong `screenshots/` (chụp khi tắt JS); `AI-LOG.md` mục "Kiểm tra responsive" (4 lệnh Console × 9 lượt); bảng lịch Màn 2 cuộn trong `.table-scroll`; tên khách dài ở `hoi-thoai.html` xuống dòng (`screenshots/hoi-thoai-360.png`); commit `Responsive pass…` |
| 3 | HTML semantic, hợp lệ | 20 | 20 | `checks/validator-index.png`, `checks/validator-hoi-thoai.png`, `checks/validator-lich-chup.png` (0 errors); mỗi trang có `header`, `nav`, `main`, `footer`, một `h1`; form có `label`; ảnh có `alt` |
| 4 | Thiết kế có hệ thống | 10 | 10 | `css/style.css` khối `:root` (biến màu, thang `--s-1 … --s-8`); không có `!important` (tìm trong file: 0 kết quả); không framework; chữ nội dung ≥ 16px; contrast đo trong `AI-LOG.md`; `PROTOTYPE.md` mục 6 CSS |
| 5 | Brief và file quy ước | 10 | 8 | `brief.md` (khối Quy tắc + các prompt theo thứ tự đã gửi); `CLAUDE.md` (stack, breakpoint, thang khoảng cách, danh sách cấm); commit đầu tiên `Add project rules file…` |
| 6 | AI-LOG.md | 10 | 10 | `AI-LOG.md` — mỗi trang/việc một mục có công cụ và yêu cầu; mục "Màn 1: hero chưa khớp PA#1" ghi lỗi của trợ lý, cách phát hiện (so với ảnh PA#1 ở 1280px) và câu yêu cầu sửa (Prompt 2) |
| 7 | Lịch sử commit | 5 | 5 | `git log --oneline`: file quy ước → docs/pa1 → mỗi trang một commit → responsive pass → checks → screenshots → tài liệu; commit dưới tên Nguyễn Hoài Phú, email 22120269@student.hcmus.edu.vn |

## Phần chưa làm được 

Không có.

## Tự kiểm tra trước khi điền điểm

Đánh dấu [x] những gì đã đạt. Thiếu ô nào thì hạ điểm tiêu chí đó xuống khung thấp hơn trong rubric.

### 1. Ba trang liên kết (17–20 nếu đạt hết)

- [x] Ba trang, mỗi trang ứng với một màn PA#1, đúng thứ tự, bắt đầu từ `index.html`
- [x] Mở thẳng từ thư mục (không server), bấm Gửi → Màn 2, Tạo booking → Màn 3
- [x] Không link nào trên luồng chính trỏ tới `#` hay file không tồn tại; logo trỏ tới file có thật
- [x] Link tương đối (`hoi-thoai.html`), không `/hoi-thoai.html`, không thư mục
- [x] Mọi khác biệt với PA#1 đều có trong mục Changed since PA#1, kèm lý do, và trang khớp với mô tả

### 2. Responsive (22–25 nếu đạt hết)

- [x] 9/9 lượt: `scrollWidth > clientWidth` = `false`
- [x] 9/9 lượt: `clientWidth` đúng 360 / 768 / 1280 (có viewport meta)
- [x] 9/9 lượt: lệnh phần tử tràn mép = `[]` (trừ trong `.table-scroll`)
- [x] Không dùng `overflow-x: hidden` trên `html`, `body` hay wrapper
- [x] Ở 360px mọi nút / link đứng riêng cao ≥ 44px
- [x] Bố cục đổi theo chiều rộng (1 cột → 2 → 3), không phải cột điện thoại kéo giãn
- [x] Tên dài xuống dòng, không đẩy trang rộng ra
- [x] 9 ảnh chụp khớp với trang hiện tại (chụp lại sau lần sửa cuối)

### 3. Semantic, hợp lệ (17–20 nếu đạt hết)

- [x] W3C (File upload) 0 errors cả 3 trang, kết quả lưu trong `checks/`
- [x] `header`, `nav`, `main`, `footer` đúng chỗ; một `h1`; không nhảy cấp heading (tab Accessibility)
- [x] Hành động là `button`, sang trang là `a href` hoặc nút submit của form; không `div` làm nút
- [x] Mọi input / select có label hiển thị — bấm vào chữ thì con trỏ vào ô
- [x] Mọi ảnh có `alt`

### 4. Thiết kế (9–10 nếu đạt hết)

- [x] Một thang khoảng cách, rất ít giá trị ngoài thang
- [x] Chữ nội dung ≥ 16px
- [x] Chữ nội dung và nút đạt contrast 4.5:1 (đã đo bằng color picker)
- [x] Không `!important`, không framework thứ hai
- [x] Mỗi trang có một thứ nổi bật nhất (Màn 1: hero; Màn 2: form booking; Màn 3: thẻ chờ cọc)

### 5. Brief và file quy ước (9–10 nếu đạt hết)

- [x] `brief.md` là nguyên văn prompt đã gửi, đúng thứ tự (kể cả câu sửa lỗi)
- [x] Brief nêu: stack, thang khoảng cách, mobile first và breakpoint, không width cố định, không dependency / JS framework, quy tắc semantic, link tương đối
- [x] Brief nêu cách kiểm tra "xong": 3 chiều rộng, W3C, tab Accessibility
- [x] `CLAUDE.md` có stack và danh sách cấm, nằm ở gốc repo, có trong commit đầu tiên

### 6. AI-LOG (9–10 nếu đạt hết)

- [x] Mỗi trang / việc một mục, có công cụ và yêu cầu
- [x] Ít nhất một mục ghi lỗi của trợ lý, check nào phát hiện, đã yêu cầu sửa thế nào
- [x] Mỗi mục khớp với một commit, không mâu thuẫn với code

### 7. Commit (5 nếu đạt hết)

- [x] Commit đầu tiên chứa file quy ước
- [x] Ít nhất một commit cho mỗi trang và một commit cho đợt responsive
- [x] Message nói rõ đã đổi gì (không chỉ "update")
- [x] Zip có thư mục `.git`