# Quyết định của product owner — PA#4

Nguồn: bài đăng "GradStudio — questions for the product owners" của nhóm product owner trên nhóm Facebook #WAD2431.
Link: <[GradStudio - Giải đáp thắc mắc về dự án](https://www.facebook.com/share/p/1CMw4DGxHP/)>
Ngày: <5/11/2026>

Tất cả câu trả lời dưới đây nằm trong cùng bài đăng trên (các bình luận trả lời câu hỏi của các nhóm).
Chép nguyên văn; mã A1–A5, B1–B3, C1–C13 do nhóm thêm để tham chiếu trong hợp đồng (`## Changes`), AI-LOG và BACKEND.md.
Quyết định trước đó (PA#3) xem `docs/pa3/po-decisions.md` — product owner gọi đó là "bài 1".

## Đợt A — trả lời câu hỏi

> Chào bạn, mình xin đại diện nhóm trả lời như sau:

**A1. [G8, G9 · Khách · Trả 70%]**
Điều kiện "sau buổi chụp" xác định bằng trạng thái việc, không bằng đồng hồ. Khách chỉ trả 70% khi nhân viên đã cập nhật việc chụp ảnh của booking là Hoàn thành và khách đã lưu danh sách ảnh chọn. Khi chưa đủ điều kiện, nút trả 70% bị khóa và có chữ nói lý do.

**A2. [G10, G4 · Admin · Hủy booking]**
Hội thoại giữ nguyên Đã chốt lịch, không thêm trạng thái hội thoại mới. Booking hiển thị Đã hủy. Một hội thoại chỉ gắn một booking, nên khách muốn đặt lại thì gửi yêu cầu mới (xem câu 5).

**A3. [G6 · Khách · Từ chối giờ đề xuất]**
Hội thoại giữ Đang tư vấn. Admin được đề xuất giờ khác trong cùng hội thoại, không giới hạn số lần. Nút Tạo booking vẫn khóa cho đến khi khách đồng ý giờ, lúc đó hội thoại mới sang Đã chốt lịch.

**A4. [G1, G9 · Gói dịch vụ]**
Brief chỉ cố định Gói Tốt nghiệp Premium (GS-1024: 2 giờ, 30 ảnh chỉnh, 1.800.000đ). Các gói còn lại nhóm tự đặt, miễn mỗi gói có tên, thời lượng, số ảnh chỉnh và giá, và mỗi dịch vụ có ít nhất một gói. Giá "từ …đ" là giá thấp nhất của dịch vụ. Với Kỷ yếu lớp (từ 350.000đ/người), brief không quy định cách tính. Nhóm có thể tính giá booking bằng đơn giá mỗi người nhân số người, hoặc theo gói cố định. Dù tính cách nào, giá và cọc 30% phải do máy chủ tính (R3), và số ảnh khách được chọn là số ảnh chỉnh của gói (R5).

**A5. [G3 · Khách · Hỏi hoặc gửi yêu cầu]**
Nối vào hội thoại gần nhất của khách nếu hội thoại đó chưa Hoàn thành và chưa có booking, kể cả khi tin mới là một yêu cầu đặt lịch khác. Nếu hội thoại đó đã có booking (Đã chốt lịch) thì một yêu cầu đặt lịch mới mở hội thoại mới. Một câu hỏi thường (ví dụ nhắn xin hủy, theo câu trả lời 3 của bài trả lời trước) vẫn nối vào hội thoại cũ. Hội thoại đã Hoàn thành thì tin mới luôn mở hội thoại mới. Một hội thoại chỉ gắn một booking.

## Đợt B — trả lời thêm

> Mình xin trả lời thêm như sau:

**B1. [G3, G6, G10 · Kỷ yếu lớp · Số người]**
Nhóm tự chọn người nhập, miễn booking luôn có số người trước khi tạo. Gợi ý: khách nhập khi gửi yêu cầu đặt lịch, còn nếu khách chỉ chat thì Admin hỏi trong chat rồi nhập khi tạo booking. Brief không quy định số người tối thiểu hay tối đa, nhóm tự đặt (ví dụ tối thiểu 1) và máy chủ phải kiểm tra là số nguyên trong giới hạn đó. Sửa số người sau khi tạo booking là không bắt buộc. Nếu nhóm cho sửa, nên chỉ cho khi booking còn Chờ cọc 30%, máy chủ tính lại giá và cọc. Sau khi đã cọc (Đã đặt lịch) thì không sửa, vì giá và cọc đã chốt (theo câu trả lời 6: Admin không tự sửa giá).

**B2. [G3 · Hội thoại gần nhất]**
Theo tin nhắn mới nhất. Nhưng với quy tắc ở câu 5 thì mỗi khách chỉ có tối đa một hội thoại chưa Hoàn thành và chưa có booking, vì tin mới luôn được nối vào hội thoại đó. Nên thường không phải chọn giữa hai hội thoại. Nếu dữ liệu có nhiều hơn một (ví dụ dữ liệu mẫu), lấy cái có tin nhắn mới nhất.

**B3. [G5, G6 · Đề xuất giờ]**
Đề xuất mới thay đề xuất cũ. Đề xuất cũ hết hiệu lực: khách không còn đồng ý hoặc từ chối được, màn hình hiện chữ cho biết nó đã được thay bằng đề xuất mới. Chỉ đề xuất mới nhất trả lời được. Như vậy hội thoại không bao giờ có hai giờ cùng chờ đồng ý, và Đã chốt lịch luôn ứng với đúng một giờ.

## Đợt C — Phần I–IV

> Chào các bạn, nhóm mình trả lời theo từng câu.
> Khi dẫn câu trả lời cũ, nhóm mình ghi: bài 1 là 10 câu trả lời cho câu hỏi của bạn Nhựt Lê ngày 22/11; bài 2 là 5 câu trả lời cho câu hỏi của bạn Hoàng Đức ngày 26/11; bài 3 là 3 câu trả lời tiếp theo cho bạn Hoàng Đức.

Ghi chú của nhóm: "bài 1" = `docs/pa3/po-decisions.md`; "bài 2" = Đợt A (A1–A5); "bài 3" = Đợt B (B1–B3).

### Phần I. Thanh toán

**C1. Khôi phục booking đã thu cọc nhưng trùng lịch**
Admin đổi giờ ngay trên booking hiện tại, khách không phải thanh toán lại: khoản cọc đã thu được bảo lưu cho giờ mới. Khi Admin đổi giờ một booking Chờ cọc 30% đã có khoản cọc Đã thanh toán, máy chủ kiểm tra lại người và phòng ở giờ mới (R1, R7). Nếu còn trống, booking sang Đã đặt lịch bằng khoản cọc đã nhận, gán nhân viên và đặt nhắc lịch như khi cọc thành công (R4). Nếu trùng, hệ thống từ chối kèm lý do và booking giữ nguyên. Không có yêu cầu hay nút nào tự đặt trạng thái Đã đặt lịch (R6).
Cách này chỉ áp dụng khi giữ nguyên gói. Khách muốn đổi sang gói khác, hoặc không muốn chụp nữa, thì Admin hủy booking (Đã hủy) và studio hoàn cọc ngoài hệ thống. Nếu đổi gói thì tạo booking mới theo gói mới, hệ thống không bù trừ chênh lệch. Câu này thay phần "hoặc hủy rồi tạo booking mới" của bài 1, câu 8, cho trường hợp lịch bị chiếm sau khi cọc.

**C2. Hủy booking khi khách đang thanh toán**
Mỗi lần thanh toán (cọc hoặc 70%) có thời hạn. Nhóm tự đặt thời hạn, nhưng phải bằng thời hạn giao dịch mà nhóm gửi cho cổng thanh toán, để cổng không nhận tiền sau khi hệ thống đã coi khoản đó hết hạn. Gợi ý: 15 phút. Trong lúc khách có một khoản Chờ thanh toán còn hạn, Admin chưa hủy được booking: hệ thống từ chối (409) và nói rõ khách đang thanh toán, đến mấy giờ thì hủy được. Quá hạn mà chưa có kết quả thì khoản đó tính là Thất bại. Lúc đó Admin hủy được, còn kết quả gửi tới sau đó bị từ chối, khách muốn trả thì tạo khoản mới (bài 1, câu 7).
Có một trường hợp rất hiếm: cổng vẫn báo thành công sau khi booking đã hủy (ví dụ kết quả đến trễ). Khi đó hệ thống ghi nhận khoản đã thu (Đã thanh toán), booking giữ Đã hủy, và studio hoàn tiền ngoài hệ thống như khi hủy thường (bài 1, câu 3). Áp dụng cho cả cọc và 70%.

**C3. Đổi lịch khi khách đang thanh toán cọc**
Admin chưa đổi lịch được trong lúc khách có một khoản Chờ thanh toán còn hạn, giống như hủy ở câu 2: hệ thống từ chối (409) và nói rõ khách đang thanh toán, đến mấy giờ thì đổi được. Như vậy khách luôn trả tiền cho đúng giờ mình đã đồng ý. Khi đã có kết quả, hoặc khoản đó hết hạn, Admin đổi giờ bình thường (bài 1, câu 5). Nếu thanh toán thành công thì booking được kiểm tra lại theo giờ 09:00 lúc khách trả. Nếu giờ đó đã bị chiếm, booking giữ Chờ cọc 30%, khoản cọc được bảo lưu và Admin đổi sang giờ khác như câu 1.

### Phần II. Lịch chụp và quản lý booking

**C4. Giới hạn thời gian đặt lịch**
Khoảng thời gian là nửa mở [bắt đầu, kết thúc) (quy ước nhóm mình chọn): lịch kết thúc 14:00 thì lịch khác bắt đầu 14:00 trên cùng nhân viên hoặc phòng được, không cần khoảng đệm.
Lịch phải nằm trong giờ mở cửa do Superadmin cài đặt (ngày thường thứ Hai đến thứ Sáu, cuối tuần thứ Bảy và Chủ nhật): giờ bắt đầu không sớm hơn giờ mở, giờ kết thúc không muộn hơn giờ đóng. Khi Admin đề xuất giờ, tạo booking hoặc đổi giờ mà lịch nằm ngoài giờ mở cửa, hệ thống từ chối và nói lý do bằng chữ (ví dụ "Thứ Bảy studio mở 07:30–20:00"), như khi trùng lịch. Giờ khách gửi trong yêu cầu chỉ là mong muốn, không bị chặn. Giờ mở cửa trong dữ liệu mẫu phải bao được lịch của GS-1024 (thứ Bảy 24/10/2026, từ 09:00 đến 16:00).
Hệ thống không từ chối lịch trong quá khứ và không có thời gian đặt trước tối thiểu, khách đặt trong ngày cũng được. Lý do: câu chuyện bắt buộc GS-1024 (ngày 24/10/2026) đã nằm trong quá khứ lúc chấm, mà R1 và R9 vẫn được thử trên đúng ngày đó, nên mọi quy tắc tính từ giờ hiện tại đều làm hỏng nó.
Superadmin đổi giờ mở cửa thì các booking đã có giữ nguyên, kể cả khi chúng nằm ngoài giờ mới. Lần kiểm tra lại khi cọc chỉ xét người và phòng (R4). Chỉ khi Admin đổi giờ booking đó sau này thì giờ mới phải nằm trong giờ mở cửa hiện tại.

**C5. Đề xuất giờ mới sau khi khách đã đồng ý**
Admin được gửi đề xuất khác khi chưa tạo booking. Đề xuất đã đồng ý hết hiệu lực, hội thoại quay về Đang tư vấn, và nút Tạo booking khóa cho đến khi khách đồng ý đề xuất mới. Admin không tạo booking theo giờ đã đồng ý trước đó được nữa. Việc quay về chỉ xảy ra khi chưa có booking, nên một hội thoại luôn chỉ ứng với một giờ đã đồng ý. Câu này bổ sung bài 1, câu 4: hội thoại giữ Đã chốt lịch từ khi khách đồng ý đến Nhận ảnh, trừ trường hợp này (chưa có booking và Admin gửi đề xuất mới).

**C6. Khách hàng có nhiều hội thoại**
Một khách có thể có nhiều booking (ví dụ chụp tốt nghiệp rồi chụp thêm chân dung/CV). Mỗi booking nằm trong một hội thoại riêng, nên khách có thể có nhiều hội thoại cùng lúc. Câu này làm rõ bài 3, câu 2, về "hội thoại gần nhất":
Gửi từ trang dịch vụ (không chọn hội thoại nào): mọi tin, cả tin nhắn chat lẫn yêu cầu đặt lịch, nối vào hội thoại chưa có booking và chưa Hoàn thành. Trong ví dụ của các bạn là hội thoại A. Mỗi khách chỉ có tối đa một hội thoại như vậy. Nếu không có, yêu cầu đặt lịch mở hội thoại mới, còn tin nhắn chat nối vào hội thoại chưa Hoàn thành có tin nhắn mới nhất.
Khách được mở một hội thoại cụ thể và nhắn tiếp trong đó, ví dụ để hỏi về booking của hội thoại đó.
Đúng vậy: gửi yêu cầu đặt lịch mới ngay trong một hội thoại đã có booking thì mở hội thoại mới (bài 2, câu 5).

**C7. Phạm vi chỉnh sửa booking**
Admin đổi giờ khi booking ở Chờ cọc 30% hoặc Đã đặt lịch và việc chụp ảnh chưa sang Đang làm. Từ khi việc chụp ảnh đã Đang làm hoặc Hoàn thành, kể cả khi khách đã trả đủ mà chưa nhận ảnh, hoặc khi booking đã Hoàn thành, thì từ chối (409).
Gói và giá khóa từ lúc tạo booking (R3). Muốn đổi gói thì hủy rồi tạo booking mới (câu 1). Với Kỷ yếu lớp, số người khóa sau khi khách đã cọc.
Đổi nhân viên, phòng hoặc extras không bắt buộc, không chấm. Nhóm nào làm thì phải kiểm tra trùng người, phòng mới (R1), và extras không đổi giá (bài 1, câu 6).

### Phần III. Công việc nhân viên và thư viện ảnh

**C8. Chuyển trạng thái công việc**
Nhân viên chuyển việc của mình giữa ba trạng thái theo thứ tự nào cũng được, kể cả từ Chưa bắt đầu thẳng sang Hoàn thành.
Việc đã Hoàn thành chuyển ngược được, trừ hai khóa. Việc trang điểm và việc chụp ảnh khóa khi khách đã trả 70%. Việc chỉnh ảnh khóa khi Admin đã gắn link ảnh cuối. Việc đã khóa thì từ chối (409). Nếu việc chụp ảnh bị chuyển ngược khi khách chưa trả 70%, nút trả 70% khóa lại (bài 2, câu 1).
Khi booking bị hủy, việc vẫn hiện trong danh sách của nhân viên, kèm chữ "Booking đã hủy", không cập nhật được và không tính vào lịch bận.

**C9. Số ảnh được chọn tối thiểu**
Khách phải chọn từ 1 đến số ảnh của gói (GS-1024: từ 1 đến 30). Danh sách trống thì không lưu được (400) và chưa đủ điều kiện trả 70%.

**C10. Thay đổi danh sách ảnh trong lúc thanh toán**
Hệ thống khóa danh sách đã lưu thành công gần nhất tại lúc thanh toán 70% thành công, trong ví dụ là 25 ảnh. Lý do: khách được đổi danh sách cho đến khi trả xong 70% (bài 1, câu 9). Số tiền 70% tính theo gói, nên không đổi theo số ảnh.

**C11. Công việc chỉnh ảnh và giao ảnh cuối**
Admin chọn người cho từng việc (trang điểm, chụp ảnh, chỉnh ảnh) khi tạo booking. Khi booking sang Đã đặt lịch, cả ba việc được tạo và gán cho người đó (R4). Người chỉnh ảnh có thể là thợ chụp (GS-1024: Tuấn).
Nhân viên chỉ bắt đầu chỉnh ảnh sau khi khách đã chọn ảnh và trả đủ 70%, theo đúng thứ tự trong brief: trả xong rồi mới chỉnh các ảnh đã chọn.
Admin chỉ gắn link ảnh cuối khi khách đã trả đủ và việc chỉnh ảnh Hoàn thành. Nếu chưa đủ thì từ chối (409). Nhận ảnh chỉ chạy được khi đã trả đủ và có link (R6).

### Phần IV. Nhắc lịch và cấu hình hệ thống

**C12. Nhắc lịch sau khi đổi lịch hoặc đặt lịch gấp**
Đổi lịch thì tính lại nhắc theo mốc sớm nhất mới (bài 1, câu 5). Nhắc cũ chưa gửi thì bị thay và không gửi nữa. Nhắc cũ đã gửi rồi thì khách nhận thêm một email nhắc theo giờ mới.
Một nhắc đến hạn khi thời điểm nhắc đã tới hoặc đã qua. Lúc đó email được gửi ở lần chạy nhắc lịch kế tiếp, và nhắc hiện ngay trong tài khoản. Trong ví dụ nhắc trước 24 giờ mà khách xác nhận khi còn 5 giờ, thời điểm nhắc đã qua nên email được gửi ở lần chạy kế tiếp. Mỗi nhắc chỉ gửi một lần (R9), và không có chuyện bỏ qua nhắc vì "quá muộn".
Đổi lịch khiến thời điểm nhắc mới đã nằm trong quá khứ thì xử lý như trên.

**C13. Thay đổi cấu hình nhắc lịch và lỗi gửi email**
Đổi số giờ nhắc (ví dụ từ 24 lên 48 giờ) chỉ áp dụng cho nhắc được tạo sau đó: booking xác nhận sau, hoặc nhắc được tính lại vì đổi lịch sau. Nhắc đã tạo giữ nguyên.
Gửi email thất bại thì khách thấy trạng thái Gửi lỗi ở nhắc đó trong tài khoản, và nhắc vẫn hiện trong tài khoản.
Tự thử gửi lại hoặc nút gửi lại cho Admin là không bắt buộc. Hệ thống chỉ cần ghi nhận Gửi lỗi, và không gửi trùng nhắc đã Đã gửi.

> Cảm ơn các bạn!

## Ghi chú áp dụng của nhóm

- A4, B1: nhóm giữ gói Kỷ yếu lớp giá trọn gói ("Gói Kỷ yếu lớp · 35 học sinh", 12.250.000đ), nên booking không có trường số người; B1 không áp dụng.
- A1 xác nhận cách hiểu "sau buổi chụp" = việc Chụp ảnh của booking Hoàn thành.
- C2, C3: thời hạn khoản thanh toán 15 phút, tính theo đồng hồ thật (bằng vnp_ExpireDate gửi VNPay), không theo APP_NOW.