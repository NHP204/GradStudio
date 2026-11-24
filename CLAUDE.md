# GradStudio — quy tắc dự án (PA#3)

## Stack
- client/: React + Vite, React Router (BrowserRouter). CSS thuần, một thư mục client/src/styles/.
- mock/server.mjs: chỉ module có sẵn của Node (node:http, node:fs, node:url). Không npm install.
- docs/api/: hợp đồng API — nguồn sự thật duy nhất.
- Không thư viện nào khác nếu chưa hỏi (không axios, không UI kit, không Next.js).

## API
- Chỉ gọi endpoint có trong docs/api/README.md. Thiếu endpoint thì DỪNG và báo, không tự đặt.
- Chỉ đường dẫn tương đối /api/... ; không http://localhost.
- Mọi request sau đăng nhập gửi Authorization: Bearer <token> qua helper api.js.
- Lỗi đọc theo dạng lỗi chung trong docs/api/README.md.

## Dữ liệu và trạng thái
- Không viết dữ liệu cứng trong component (gói, giá, hội thoại, booking, nhân viên, ảnh).
- Mọi màn tải dữ liệu có 3 trạng thái: đang tải, lỗi + nút Thử lại (không reload trang), rỗng.
- User + token trong một AuthContext, đọc qua hook useAuth().
- Tên trạng thái đúng như docs/api/README.md mục Status values.

## Giao diện
- Mobile first, breakpoint 768px và 1280px; thang khoảng cách --s-1 … --s-8; chữ >= 16px; contrast >= 4.5:1.
- Mỗi màn: header, nav, main, footer, đúng một h1, không nhảy cấp heading.
- Hành động là <button>, chuyển màn là <Link>/<a href>. Mọi input có <label>; lỗi từng trường nằm cạnh trường, gắn aria-describedby.
- Nút và link đứng riêng min-height 44px.

## Never
- Không sửa docs/api/ hay mock/ khi không được yêu cầu rõ.
- Không demo control (Màn 1/2/3, Đặt lại demo, Mô phỏng…). Đổi vai trò = đăng xuất / đăng nhập.
- Không ảnh người thật; dùng minh hoạ hoặc chữ cái đầu.
- Không link tới # hay tới chỗ không tồn tại.
- Không width cố định cho khối bố cục, không overflow-x: hidden, không !important.
- Không ô nhập giá trong form booking (giá do máy chủ tính).