# GradStudio — front end (PA#3, chạy trên server PA#4)

## 1. Team

| MSSV | Họ và tên |
|---|---|
| 22120269 | Nguyễn Hoài Phú |

## 2. How to run it

Front end chạy trên server Express thật của PA#4 (`server/`). Cần Node 18 trở lên (server chạy bằng `node --env-file`, cần Node 20.6+) và PostgreSQL.
Mở hai cửa sổ terminal tại gốc repo.

**Server** (cửa sổ 1) — chi tiết từng biến ở `server/.env.example` và BACKEND.md:

```powershell
cd server
npm ci --ignore-scripts
Copy-Item .env.example .env   # rồi điền DATABASE_URL, JWT_SECRET (≥ 32 ký tự) và 4 biến VNP_* sandbox
npm run seed                  # tạo bảng + dữ liệu mẫu; chạy lại bao nhiêu lần cũng về cùng trạng thái
npm start                     # http://localhost:3001 (PORT)
```

Biến liên quan tới front end trong `server/.env` (chỉ tên và giá trị không bí mật):

| Biến | Giá trị cho front end | Vì sao |
|---|---|---|
| `PORT` | `3001` | `client/vite.config.js` chuyển tiếp `/api` tới `http://localhost:3001` |
| `CORS_ORIGIN` | **để trống** | front end gọi `/api` cùng origin qua proxy của Vite (dev và preview), nên không cần CORS |
| `VNP_RETURN_URL` | `http://localhost:4173/thanh-toan/ket-qua` | VNPay đưa trình duyệt về route kết quả của client, ở cổng của `vite preview` |
| `APP_NOW` | `2026-10-23T14:00:00+07:00` | "hôm nay" của nghiệp vụ (nhắc lịch đến hạn) theo câu chuyện của brief |

**Front end** (cửa sổ 2):

```powershell
cd client
npm ci
npm run build          # tạo client/dist/
npx vite preview       # http://localhost:4173 — cổng cố định (strictPort): cổng bận thì dừng, không tự đổi cổng
npm run dev            # khi phát triển: http://localhost:5173
```

- `/api` được chuyển tiếp tới `http://localhost:3001` ở cả `npm run dev` và `npx vite preview` (`client/vite.config.js`); client chỉ gọi đường dẫn tương đối `/api/...`.
- **Thanh toán VNPay chỉ đi trọn ở `vite preview` (4173)**, vì `VNP_RETURN_URL` trỏ cổng 4173. Muốn thử thanh toán trên `npm run dev`, đổi `VNP_RETURN_URL` trong `server/.env` của máy mình thành `http://localhost:5173/thanh-toan/ket-qua` (không commit).
- Font nằm trong `client/src/assets/fonts/`, không tải gì qua mạng: `client/dist/` mở được khi mất mạng (trừ trang VNPay sandbox).
- `client/dist/` được commit cùng mã nguồn (rubric PA#4: nộp kèm bản build mới). Mỗi lần sửa `client/src/` chạy lại `npm run build` rồi `git add client/dist`.

**Kiểm tra hợp đồng** — với server thật, seed lại và khởi động lại server trước mỗi file (`docs/api/README.md` mục 5):

```powershell
cd server; npm run seed; npm start          # cửa sổ 1, rồi ở gốc repo:
node tools/contract-check.mjs --only 03-conversations.md
```

**Kiểm hợp đồng từng file** — `tools/check-each.mjs` làm tự động các bước trên cho mọi file: với README.md rồi từng `docs/api/*.md` theo chữ cái, nó chạy `npm run seed`, khởi động `node --env-file=.env src/index.js` trong `server/`, chờ `GET /api/health` trả 200 (tối đa 15 giây), chạy contract-check cho đúng file đó rồi dừng đúng PID server vừa mở. Tắt server ở cửa sổ 1 trước khi chạy (cổng `PORT` của `server/.env` đang bận thì script dừng, không tắt tiến trình khác). Cuối cùng in bảng PASS/FAIL từng file; mã thoát 0 = không FAIL, 1 = có FAIL, 2 = lỗi môi trường. Ctrl+C giữa chừng cũng dừng server do script mở.

```powershell
node tools/check-each.mjs                        # mọi file, từ gốc repo
node tools/check-each.mjs --only 07-payments.md  # một file
```

**Mock PA#3** (`mock/server.mjs`) vẫn ở trong repo cho lịch sử nhưng **theo hợp đồng PA#3**, không khớp PA#4 (không có `POST /api/payments/vnpay-return`, `POST /api/messages`, `…/photos/:photoId/file`, giờ mở cửa ngày thường / cuối tuần…). Không dùng mock để chạy client hay contract-check; mock và server cùng dùng cổng 3001, đừng chạy cùng lúc.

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
Token lưu trong `localStorage`; mở thẳng bất kỳ route nào cũng gọi `GET /api/auth/me` đúng một lần để khôi phục phiên (có trạng thái đang tải, lỗi + Thử lại).
Route của vai trò: chưa đăng nhập → `/login?next=<đường dẫn>`, đăng nhập xong quay lại; sai vai trò → màn "Bạn không có quyền xem trang này".
**401** ở bất kỳ request nào có gửi token (token hết hạn, server đổi `JWT_SECRET`) → xoá token, về `/login?next=<đường dẫn>` kèm câu "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại."; đăng nhập xong quay lại trang cũ. Đăng nhập sai không bị coi là hết phiên.
Ảnh xem trước (`photo.url` = `GET /api/bookings/:code/photos/:photoId/file`) cần token: client tải bằng `api.js` thành blob, hiện qua object URL (tải khi ảnh sắp vào màn hình), thu hồi URL khi rời màn.

| Đường dẫn | Vai trò | Bước | Endpoint |
|---|---|---|---|
| `/` | công khai; khách đã đăng nhập có ô "Hỏi studio" | G1, G3 | `GET /api/catalogue`; `POST /api/messages` (không gửi `conversationId`, xong → `/chat/<id>` máy chủ trả về) |
| `/chat` | customer | G3 | `GET /api/conversations` (các hội thoại của khách, mới nhất trước) |
| `/chat/c-linh` | customer (chủ hội thoại) | G3, G6 | `GET /api/conversations/:id`, `POST /api/conversations/:id/messages` (hội thoại Hoàn thành → ô nhập khoá kèm lý do), `POST /api/proposals/:id/answer` (chỉ đề xuất `Chờ khách trả lời`; 409 → đọc lại, thấy `Đã thay thế`), `GET /api/catalogue` (tên dịch vụ thêm); id không có → thông báo |
| `/booking-request` | customer | G3 | `GET /api/catalogue`, `POST /api/booking-requests` (xong → `/chat/<id>` máy chủ trả về) |
| `/login` | Khách vãng lai | G2 | `POST /api/auth/login` |
| `/bookings` | customer (trang chủ của vai trò) | G7 | `GET /api/bookings`; lọc `?status=Chờ cọc 30%` … trên dữ liệu đã tải |
| `/bookings/GS-1024` | customer (chủ booking) | G7, after G6 (Admin tạo GS-1024) | `GET /api/bookings/:code`, `POST /api/bookings/:code/payments` (`kind: deposit` → chuyển cả trang tới `redirectUrl` của VNPay), `GET /api/payments/:id` (lần đang chờ của tab này: nút khoá tới `expiresAt`), `GET /api/catalogue` (tên dịch vụ thêm) |
| `/thanh-toan/ket-qua?vnp_…` | công khai (`VNP_RETURN_URL`) | G7, G9, after G7 (VNPay đưa về sau khi trả hoặc bấm Hủy) | `POST /api/payments/vnpay-return` `{params}` với mọi `vnp_*` trên query, không token; hiện `message` / `reason` của máy chủ; tải lại → cùng kết quả; nút về booking (cọc) hoặc bộ ảnh (70%) |
| `/bookings/GS-1023/gallery` | customer (chủ booking): customer2 | G9 | `GET /api/bookings/:code`, `GET /api/bookings/:code/photos`, `GET /api/bookings/:code/photos/:photoId/file` (blob), `PUT /api/bookings/:code/selection` (1 tới `limit` ảnh), `POST /api/bookings/:code/payments` (`kind: remainder` → `redirectUrl`), `GET /api/payments/:id`, `POST /api/bookings/:code/receive` (Nhận ảnh) |
| `/reminders` | customer | G7 | `GET /api/reminders` (`Đã lên lịch`, `Đã gửi`, `Gửi lỗi`) |
| `/admin/conversations` | admin (trang chủ của vai trò) | G4 | `GET /api/conversations`; lọc `?status=Chưa trả lời` … trên dữ liệu đã tải |
| `/admin/conversations/c-linh` | admin | G4–G6 | `GET /api/conversations/:id`, `POST /api/conversations/:id/messages`, `GET /api/catalogue`, `GET /api/schedule?date=`, `POST /api/schedule/check`, `POST /api/conversations/:id/proposals` (409 → lý do + giờ gợi ý, bấm để điền giờ), `POST /api/bookings` (người makeup, thợ chụp, phòng theo đề xuất đã đồng ý; chọn người chỉnh ảnh); id không có → "Không tìm thấy hội thoại." |
| `/admin/bookings` | admin | G10 | `GET /api/bookings`; lọc `?status=Chờ cọc 30%` … trên dữ liệu đã tải |
| `/admin/bookings/GS-1023` | admin | G10 | `GET /api/bookings/:code`, `PATCH /api/bookings/:code` (đổi lịch, 409 kèm lý do + gợi ý), `POST /api/bookings/:code/cancel`, `PUT /api/bookings/:code/final-link`, `GET /api/catalogue` (tên dịch vụ thêm) |
| `/admin/bookings/GS-1024` | admin | G10, after G6 (Admin tạo GS-1024) | như `/admin/bookings/GS-1023` |
| `/staff/jobs` | staff (trang chủ của vai trò): mai, tuan, staff3 | G8 | `GET /api/jobs`, `GET /api/bookings/:code` (khoá việc kèm lý do), `PATCH /api/jobs/:id` (đổi trạng thái việc; việc của booking đã hủy hiện "Booking đã hủy") |
| `/staff/bookings/GS-1023/photos` | staff được giao trong booking: tuan (mai cũng được giao GS-1023 — việc makeup) | G8 | `GET /api/bookings/:code`, `GET /api/bookings/:code/photos`, `GET /api/bookings/:code/photos/:photoId/file` (blob), `POST /api/bookings/:code/photos` (FormData `file`, kiểm JPG/PNG ≤ 5 MB trước khi gửi; 400/413 hiện cạnh ô file); không được giao → "Bạn không được giao buổi chụp này." |
| `/superadmin/admins` | superadmin (trang chủ của vai trò) | G11 | `GET /api/admins`, `POST /api/admins` (tạo Admin; 409 email trùng → lỗi ở ô Email) |
| `/superadmin/settings` | superadmin | G11 | `GET /api/settings`, `PUT /api/settings` (giờ mở/đóng cửa ngày thường và cuối tuần, số giờ nhắc lịch) |
| đường dẫn khác, ví dụ `/abc` | mọi người | — | — (màn 404 kèm link về trang chủ) |

## 5. Product owner decisions

PA#3: [GradStudio — questions for the product owners](<link bài đăng>), trả lời ngày <dd/mm/2026>; nguyên văn `docs/pa3/po-decisions.md`.
PA#4 (A1–A5, B1–B3, C1–C13): nguyên văn và link ở `docs/pa4/po-decisions.md`; front end áp dụng ở các route trên (ví dụ B3 `Đã thay thế`, C4 giờ mở cửa ngày thường / cuối tuần, C8 "Booking đã hủy", C13 `Gửi lỗi`).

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
| CSS thuần, không framework | `client/src/styles/`: biến màu, thang `--s-1`…`--s-8`, breakpoint 768/1280, nút và form lấy từ `css/style.css` của PA#2. Font tự chứa (`client/src/assets/fonts/`, nạp qua `fonts.css`), không tải font qua mạng. |

Công cụ phát triển (devDependencies của template Vite, không vào bản build): `vite`, `@vitejs/plugin-react`, `eslint` + `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` (lint), `@types/react`, `@types/react-dom`.

## 7. Not done

(bổ sung cuối cùng — bước hoặc phần bước chưa chạy được)

- Khoá nút theo điều kiện mà đối tượng `booking` / `job` không có trường: việc chụp ảnh đã bắt đầu, khách đang có lần thanh toán còn hạn (đổi giờ, hủy của Admin), việc Chỉnh ảnh đã Hoàn thành (thêm link), việc chụp ảnh Hoàn thành (trả 70%). Màn hình khoá trước theo dữ liệu có; điều kiện còn lại hiện bằng câu 409 của máy chủ ngay cạnh nút sau lần bấm đầu tiên.
- Lần thanh toán đang chờ chỉ được nhớ trong tab đã bấm (`sessionStorage`); tab khác biết qua 409 "Bạn đang có một lần thanh toán đến HH:MM".
- Cọc thành công nhưng giờ đã bị chiếm (PO #8, C1) và kết quả VNPay sau hạn: trang kết quả hiện đúng `message` / `reason` của máy chủ, nhưng chưa tạo được hai trường hợp này qua giao diện để bấm thử.

## Changes

- 2026-12-05 — Mục 3 *Demo accounts*: tên trong ví dụ `bao` → `customer2` (vẫn Hồ Gia Bảo, cùng email và mật khẩu); thêm `staff3` = thợ chụp Hà, không được giao GS-1024. Lý do: rubric PA#4 mục *Demo accounts* (tên `customer2`, `staff3` dùng trong ví dụ của docs/api và trong kiểm tra S4); không có mã PO nào quy định.
- 2026-12-06 — Mục 2 *How to run it*: chạy với server Express thật thay mock (seed, start, `vite preview` cổng cố định 4173, `CORS_ORIGIN` trống vì dùng proxy, `VNP_RETURN_URL` = `http://localhost:4173/thanh-toan/ket-qua`, contract-check seed lại trước mỗi file); mock PA#3 chỉ giữ cho lịch sử. Mục 4 *Routes*: bỏ `/test-payment/:id` và `?payment=`; thêm `/thanh-toan/ket-qua`, `/chat/:id`, `POST /api/messages` ở `/`, file ảnh qua blob, 401 về đăng nhập kèm thông báo; "bao" → customer2. Mục 5 trỏ thêm `docs/pa4/po-decisions.md`; mục 6 sửa câu font; mục 7 thay bằng giới hạn hiện tại. Lý do: rubric PA#4 (front end trên API thật, R8 VNPay, 401 kèm thông báo); PO PA#4 A5, B3, C4, C6, C8, C13. Mục 3 *Demo accounts* giữ nguyên (contract-check đọc bảng này).
