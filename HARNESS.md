# HARNESS.md — GradStudio (PA#5)

Bộ khung giữ trợ lý (Claude) đi đúng hướng: file luật `CLAUDE.md`, các gate tự chạy, và nhật ký `AI-LOG.md`. Số Prompt trong file này là số ghi ở tiêu đề mục của `AI-LOG.md`. "CI #n" là lần chạy thứ n của workflow `.github/workflows/ci.yml`.

## 1. Team

| MSSV | Họ và tên | Phần đã làm |
|---|---|---|
| 22120269 | Nguyễn Hoài Phú | Toàn bộ GradStudio: PA#2 trang tĩnh; PA#3 front end, hợp đồng, mock; PA#4 server; PA#5 harness |

## 2. The gates

| Gate | Kiểm gì | Công cụ | Lệnh (từ gốc repo) | Chạy ở đâu | Commit thêm | Một lần đỏ → xanh |
|---|---|---|---|---|---|---|
| Format | Kiểu trình bày của `client/src`, `server/src`, `server/scripts`, `tools/check-each.mjs` | Prettier 3.10.3 | `npm run format:check` | Tay, trợ lý trong lượt, CI | `06be3b8` | CI #1 (`e7cf8c5`) đỏ, `https://github.com/NHP204/GradStudio/actions/runs/51089344356` → `a743800` |
| Lint server | Lỗi JavaScript; cấm `${}` trong SQL truyền cho `query()` | ESLint 10 | `npm run lint` (client rồi server) | Tay, trợ lý trong lượt, CI | `e84c347` | CI #4 (`e84c347`) đỏ, `https://github.com/NHP204/GradStudio/actions/runs/51801356916` → `95bf39b`, CI #5 `https://github.com/NHP204/GradStudio/actions/runs/51801911917` |
| Lint client | Lỗi JavaScript, luật React Hooks và React Refresh | ESLint 10 | `npm run lint` | Tay, trợ lý trong lượt; CI từ `e7cf8c5` | `ee0db5c` | Chưa từng đỏ trên CI. Đỏ trên máy ở Prompt 10, 14, 15, 34 (sự cố 1), sửa trước khi commit |
| Test | Luật nghiệp vụ R1–R9, bảo mật S1–S5: 69 test qua HTTP trên PostgreSQL thật | node:test + supertest | `npm test` | Tay, trợ lý trong lượt, CI | `a4d50fd`; chọn file env: `a498bad` | CI #2 (`a743800`) đỏ, `https://github.com/NHP204/GradStudio/actions/runs/51096161609` → `cca5383`, CI #3 `https://github.com/NHP204/GradStudio/actions/runs/51099530694`. Trước đó: `0bc4285` (test đỏ) → `5abf8ba` |
| Hợp đồng | Server trả đúng từng ví dụ trong `docs/api/` | `tools/contract-check.mjs`; `tools/check-each.mjs` chạy từng file trên seed mới | `node tools/check-each.mjs` | Chỉ chạy tay, **không có trong CI** | `c35b115`; `05c7dff` | `f0a643d`: 13 ví dụ không có trong bảng endpoint → `3579dea` (bảng đủ 31 dòng) |
| CI | Chạy lại format, lint, test trên Linux, PostgreSQL 17, bản cài sạch | GitHub Actions | tự chạy khi push và pull request | GitHub | `e7cf8c5` | CI #1, #2, #4 đỏ; mỗi lần đỏ có commit sửa ở các dòng trên |

**Phạm vi bị loại, và lý do**

- `server/test/` không format, không lint: sửa cho gate xanh sẽ là sửa test, trái luật "Never sửa … một test".
- `*.md` không format: trình định dạng đã từng viết lại `AI-LOG.md` (mục 5, sự cố H).
- `docs/`, `mock/`, `tools/contract-check.mjs` không format (`.prettierignore`).

**Gate format cần `.gitattributes`** (`575d2a1`): file này buộc Git ghi LF ra đĩa. Thiếu nó, clone thường trên Windows ra CRLF và gate đỏ (sự cố 7).

**Một lần nới gate có lý do:** `cca5383` nới điều kiện mã thoát của hai test S2 từ `null` thành `null` hoặc `0`. Bù lại, test đòi chính nó phải là bên tắt server. Lý do và cách thử lại nằm trong message commit (sự cố 5).

**Chỗ yếu**

- Format, CI và lint server chỉ có từ PA#5 (22–25/12/2026). Suốt PA#2–PA#4 không có CI; lint client và test chỉ chạy trên máy.
- Không có pre-commit hook. Không có gì chặn bằng máy việc trợ lý commit hay push; chỉ có luật trong `CLAUDE.md`.
- Luật SQL của ESLint chỉ bắt template viết thẳng trong `query(...)`. Nó không bắt `'…' + x` hay chuỗi ghép sẵn vào biến.

## 3. How to run them

Cần Node 22 và PostgreSQL 17. CSDL phải rỗng hoặc bỏ đi được: `npm test` xoá và tạo lại schema `public`.

```sh
git clone <repo> gradstudio
cd gradstudio
git checkout final
npm ci --ignore-scripts
(cd client && npm ci --ignore-scripts)
(cd server && npm ci --ignore-scripts)
createdb -U postgres gradstudio_test
cp server/.env.example server/.env
# sửa DATABASE_URL trong server/.env trỏ tới gradstudio_test; các biến khác để giá trị giữ chỗ là đủ cho test
```

Các gate, giống `CLAUDE.md` và `ci.yml`:

```sh
npm run format:check
npm run lint
npm test
```

- **File env:** `npm test` dùng `server/.env.test` nếu có, không thì `server/.env`, và in tên file đang dùng. Biến đã đặt sẵn trong shell thắng cả hai file.
- **Hợp đồng (tuỳ chọn):** `node tools/check-each.mjs`. Script tự seed lại CSDL trong `server/.env` và tự chạy server trước mỗi file, nên cổng 3001 phải trống.
- **Trang Actions:** `https://github.com/NHP204/GradStudio/actions/workflows/ci.yml`; ảnh chụp: `checks/ci-runs.png`.

## 4. Rules file timeline

Mọi commit đổi `CLAUDE.md`, lấy từ `git log --follow -- CLAUDE.md`.

| Ngày | Commit | Dòng thêm / sửa / xoá | Vì sao |
|---|---|---|---|
| 2026-11-03 | `6c0b131` | Tạo file: HTML + CSS thuần, breakpoint 768/1280, thang `--s-1`…`--s-8`, mục Never | Bắt đầu PA#2. AI-LOG không có mục riêng |
| 2026-11-24 | `c35b115` | Thay luật trang tĩnh bằng React + Vite, mục API, 3 trạng thái tải dữ liệu; Never: không sửa `docs/api/`, `mock/` | Sang PA#3 (AI-LOG "File quy ước cho PA#3") |
| 2026-12-05 | `481d086` | Thêm "Server (PA#4)" và "Never (server)": test trước, SQL chỉ `$1`, không sửa test, không bí mật mặc định | Sang PA#4; tự viết, không dùng trợ lý (AI-LOG "File quy ước cho server") |
| 2026-12-06 | `5b523f2` | Thêm "Không đọc trọn docs/pa4/rubric.pdf…" | Lúc commit không ghi lý do. AI-LOG Prompt 46, 47 bổ sung sau: đưa cách làm sẵn có từ Prompt 13 thành luật |
| 2026-12-16 | `4b7280a` | Sửa `docs/pa4` → `docs/PA4` | Sai hoa/thường, gãy trên Linux (Prompt 45, 46) |
| 2026-12-22 | `a87c2d1` | Thêm mục "Lệnh" | Rubric PA#5: file luật và HARNESS.md dùng cùng lệnh (Prompt 48) |
| 2026-12-22 | `595e6c2` | Thêm "Không export hằng/hàm/hook khác component từ file .jsx có component" | Sự cố 1 |
| 2026-12-22 | `7e8d209` | Thêm "Never chạy test hay npm run seed … trên CSDL của .env" | Sự cố G |
| 2026-12-22 | `1f385d7` | Thêm "Không chạy trình định dạng trên AI-LOG.md, brief.md; không sửa mục AI-LOG cũ" | Sự cố H |
| 2026-12-22 | `499bedf` | Thêm "Không git commit, push, tag…; SMTP chỉ localhost:1025; VNPay chỉ sandbox" | Quyết định về cổng người (mục 6); trợ lý đã `git rm` làm file bị stage ở Prompt 34 |
| 2026-12-22 | `f92d568` | Sửa "thiếu JWT_SECRET → server dừng" thành đủ `JWT_SECRET` và các biến `VNP_*`, dừng khi khởi động | Sự cố 3 |
| 2026-12-25 | `4953e02` | Viết lại "Lệnh" theo script ở gốc; luật test đổi sang `npm test` | Luật cũ cấm `npm test` trong khi gate và CI chạy đúng lệnh đó (Prompt 53b) |
| 2026-12-25 | `036dc99` | Sửa: `npm test` dùng `.env.test` nếu có, không thì `.env`; thêm "không chạy npm test khi chỉ có .env của CSDL app" | Khớp với `a498bad` (sự cố 6); chặn rủi ro xoá CSDL app (sự cố G) |
| 2026-12-25 | `83d3b52` | Thêm "Never đổi lệnh hay cấu hình của một gate mà chưa chạy lại nó trên một bản clone thường" | Sự cố 6 và 7 |

## 5. Self-review

Bảy sự cố, theo thứ tự thời gian phát hiện. Sự cố 1, 5 và 7 do gate bắt.

| # | Milestone | Trợ lý làm sai gì | Cái gì bắt được | Commit sinh lỗi → commit sửa | Luật thêm sau đó |
|---|---|---|---|---|---|
| 1 | PA#3, PA#4 | Export hàm, hook, hằng từ file `.jsx` có component. Lặp 4 lần: hook trong `AuthContext.jsx`, `windowText` trong `ProposalCard.jsx`, `BookingStatus` trong `MyBookings.jsx`, câu thông báo trong `AuthContext.jsx` | **ESLint** `react-refresh/only-export-components` (Prompt 10, 14, 15, 34) | Sửa trước khi commit nên không có commit lỗi. Bản đã tách: `ee0db5c`, `549c440`, `bfbc026`, `fefaebb` | `595e6c2` |
| 2 | PA#3 | `useApiData` trả `loading: false, data: null` ngay khi `path` đổi từ `null` sang đường dẫn, nên `/chat` trắng trang với `TypeError` | Script Chrome headless do trợ lý chạy trong lượt: 5 kiểm tra đầu FAIL (Prompt 13) | `ee0db5c` → `f019e58` | Không cần: sửa ngay trong hook mà các màn dùng chung |
| 3 | PA#4 | Đọc biến VNPay là tuỳ chọn; thiếu bí mật thì server vẫn chạy, tới lúc thanh toán mới báo 500 | Tôi đọc báo cáo của trợ lý và từ chối (Prompt 22, Rejected) | `a4d50fd`, `42b78f3` → `fab960f` (kèm test "S2 the server stops without VNPay secrets") | `f92d568` |
| 4 | PA#4 | Ghép danh sách cột vào SQL bằng `${COLUMNS}` ở `db/settings.js`, `db/users.js`, trái luật đã có từ `481d086`. Là hằng nên không tiêm được | Trợ lý tự rà `src/db`; test S1 không bắt được (Prompt 32) | `aafde8a` → `1158f25` | Luật chữ đã có mà vẫn bị vi phạm, nên thành luật ESLint ở `e84c347`. Chạy lại trên `aafde8a`: báo đủ 4 chỗ (Prompt 53) |
| 5 | PA#4 → PA#5 | Hai test S2 đòi mã thoát `null` sau khi test tắt server. Đúng trên Windows; trên Linux server nhận SIGTERM và thoát `0` | **CI #2** (`a743800`), lần đầu test chạy trên Linux (Prompt 52) | `0bc4285`, `fab960f` → `cca5383` | Không thêm: CI trên Linux chính là cái chặn lỗi loại này |
| 6 | PA#5 | Đề xuất cho `npm test` chỉ đọc `.env.test`, làm hỏng bản sạch chỉ có `.env` (`.env.test: not found`, mã 9). Ở bước đầu trợ lý không báo, dù `BACKEND.md` đã ghi | Trợ lý đọc `BACKEND.md` và rubric PA#4 trước khi sửa tài liệu. CI #6 `https://github.com/NHP204/GradStudio/actions/runs/51803165907` vẫn **xanh** vì tự tạo `.env.test` (Prompt 53b) | `c2854d2` → `a498bad`, CI #7 `https://github.com/NHP204/GradStudio/actions/runs/51805452294` | `83d3b52`. Ngoài ra `a498bad` cho CI chép `.env.example` thành `server/.env`, nên lỗi này sẽ làm CI đỏ |
| 7 | PA#5 | Dựng gate format đòi LF mà không buộc Git ghi LF. Trợ lý có nêu rủi ro và đề xuất `.gitattributes` ở Prompt 49, nhưng để lại chưa làm | **`npm run format:check`** trên bản clone sạch ở Windows: đỏ 108 file (`138c358`). CI chạy Linux nên không thấy | `06be3b8` → `575d2a1`; clone thường sau đó xanh | `83d3b52` |

**Hai sự cố khác, không tính là lỗi của trợ lý, nhưng sinh ra luật**

| Sự cố | Chuyện gì xảy ra | Phát hiện | Xử lý |
|---|---|---|---|
| G (PA#4) | Lệnh `--env-file=.env --env-file=.env.test` tôi đưa ra vẫn dùng CSDL app, nên test xoá và seed lại CSDL app từ Prompt 17 đến 28c. AI-LOG lúc đó ghi nhầm là chạy trên CSDL test | Trợ lý (Prompt 28c) | Đính chính ở mục Prompt 28; luật `7e8d209`; `npm test` ưu tiên `.env.test` từ `a498bad` |
| H (PA#4) | Trình định dạng Markdown trên máy viết lại các mục AI-LOG đã nộp: mất chữ `<h1>`, đổi cấp tiêu đề PA#3 (đã có ở `64186ad`); `*slot*` → `_slot_` (`720a415`) | `git diff -w pa3-submitted HEAD -- AI-LOG.md` (Prompt 46) | Khôi phục theo tag ở `f1c1d30`; luật `1f385d7`; `*.md` trong `.prettierignore` (`06be3b8`) |

## 6. Human gates

Mọi commit đều mang tên Nguyễn Hoài Phú, kể cả những commit trợ lý chạy khi được yêu cầu (có dòng `Co-Authored-By: Claude`). Vì vậy tên tác giả không đủ để biết ai gõ lệnh; bảng này dựa vào AI-LOG.

**Các bước không hoàn tác được bằng một lệnh**

| Bước | Ai làm | Ghi ở đâu |
|---|---|---|
| Xoá và seed lại CSDL app | Từ `7e8d209`: tôi. Trước đó, trong PA#4, trợ lý nhiều lần seed lại sau khi thử | Never (server) trong `CLAUDE.md`; AI-LOG Prompt 20, 22, 24, 26 |
| Push lên GitHub | Tôi; trợ lý push một lần khi tôi yêu cầu rõ (Prompt 52) | Never, `499bedf`; AI-LOG Prompt 50, 52 |
| Commit | Từ `499bedf`: tôi, trừ khi tôi yêu cầu rõ (Prompt 49, 52, 53b; `575d2a1`, `036dc99`, `83d3b52`, `cf5d896`) | Never, `499bedf`; AI-LOG Prompt 48, 49, 52 |
| Tag `pa2-submitted`, `pa3-submitted`, `pa4-submitted`, `final` | Tôi | Never, `499bedf`. Tag nhẹ nên Git không lưu người tạo |
| Đóng zip và nộp | Tôi | AI-LOG Prompt 45, 46 |
| Đổi repo GitHub giữa công khai và riêng tư | Tôi | Cài đặt của repo trên GitHub; chưa có mục AI-LOG |
| Gửi email nhắc lịch | Chỉ gửi vào Mailpit trên máy; tôi mở hộp thư kiểm | Never, `499bedf`; AI-LOG Prompt 28, 38 |
| Thanh toán VNPay | Tôi bấm tay, chỉ sandbox và thẻ test | Never, `499bedf`; AI-LOG Prompt 35, 36, 38, 42 |

**Việc tôi không giao cho trợ lý**

| Việc | Vì sao | Ghi ở đâu |
|---|---|---|
| Viết luật server trong `CLAUDE.md` | Tự viết luật server trong CLAUDE.md: file quy tắc quyết định trợ lý được làm gì, nên tôi tự viết để hiểu và chịu trách nhiệm từng dòng. | AI-LOG 2026-12-05 "File quy ước cho server": không dùng công cụ; `481d086` |
| Chọn cách xử lý khi hợp đồng và quyết định của PO mâu thuẫn | Kết quả thanh toán đến sau hạn: trợ lý muốn luôn ghi nhận tiền, tôi giữ nguyên văn PO C2 | AI-LOG Prompt 4b (Changed) |
| Quyết định mã đơn gửi VNPay | Trợ lý định dùng `PAY-n`; mỗi lần seed lại số đếm quay về đầu, nên sandbox có thể thấy mã trùng và từ chối | AI-LOG Prompt 4, 4b, 4c (Rejected) |
| Điền link và ngày bài đăng của PO | Phải đối chiếu với bài đăng gốc | AI-LOG 2026-12-05 "Quyết định PO PA#4"; Prompt 41 |
| Chốt điểm tự chấm | Tự chốt điểm tự đánh giá: điểm tự chấm là cam kết của tôi với người chấm, có điều chỉnh trung thực, nên không giao trợ lý. | AI-LOG Prompt 45, 46 |

**Bí mật**

- Lịch sử mọi nhánh chỉ có một file env: `server/.env.example`, với giá trị giữ chỗ. `ci.yml` chỉ có giá trị giả.
- Ngày 25/12/2026, một script so mật khẩu CSDL, `JWT_SECRET`, `VNP_TMN_CODE`, `VNP_HASH_SECRET` thật trên máy với toàn bộ `git log --all -p`: không giá trị nào xuất hiện.
- Trợ lý từng chép bí mật từ `server/.env` sang bản sạch ngoài repo bằng script, không in ra (Prompt 42).

**Rủi ro còn lại:** nếu mất `server/.env.test`, `npm test` dùng `server/.env` và xoá CSDL app. Script in tên file đang dùng nhưng không dừng lại hỏi. Luật `036dc99` cấm chạy trong trường hợp này. Tôi bỏ điều kiện "CSDL phải rỗng" vì máy chấm có thể đã seed trước (Prompt 53b).

## 7. What we would change

Gate đầu tiên tôi sẽ dựng ở dự án sau là CI chạy test trên Linux ngay từ commit có test đầu tiên, với CSDL test riêng và file env đủ biến. Hai sự cố cho thấy vì sao. Hai test S2 sai trên Linux từ ngày viết (05/12) nhưng tới 22/12 mới lộ, vì trước đó test chỉ chạy trên Windows. Test cũng chạy nhầm trên CSDL app suốt từ Prompt 17 đến 28c; trên CI thì không có CSDL app nào để chạy nhầm. CI đó phải cài và cấu hình đúng như máy chấm: CI #6 vẫn xanh trong khi `npm test` đã hỏng trên bản sạch. Tôi cũng sẽ bật formatter cùng `.gitattributes` từ đầu, để không phải có một commit định dạng 58 file (`a743800`), và thêm pre-commit hook chạy format và lint.
