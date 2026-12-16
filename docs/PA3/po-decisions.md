# Quyết định của product owner — GradStudio

Nguồn: bài đăng "GradStudio — questions for the product owners" trên nhóm Facebook #WAD2431
Link: <[GradStudio - Giải đáp thắc mắc về dự án](https://www.facebook.com/share/p/1CMw4DGxHP/)>
Ngày: <5/11/2026>

Nguyên văn câu trả lời của product owner. Các mã R1–R9 là luật nghiệp vụ trong rubric PA#4.

## 1. Superadmin với tài khoản Admin

Bắt buộc: xem danh sách và tạo tài khoản Admin. Khóa/mở khóa là tùy chọn, không bị chấm; nếu làm thì Admin bị khóa không đăng nhập được. Không sửa thông tin, không xóa tài khoản.

## 2. Trạng thái việc được giao

Ba trạng thái, dùng chung cho makeup, chụp ảnh và chỉnh ảnh: Chưa bắt đầu, Đang làm, Hoàn thành. Nhân viên chỉ cập nhật việc của mình. Trạng thái việc không tự đổi trạng thái booking; booking chỉ sang Hoàn thành qua Nhận ảnh.

## 3. Hủy booking

- Trạng thái là Đã hủy, Admin và khách đều thấy.
- Chỉ Admin được hủy, khi booking đang Chờ cọc 30% hoặc Đã đặt lịch. Booking Hoàn thành không hủy được (409).
- Khách không tự hủy trong hệ thống; khách nhắn Admin trong chat, Admin hủy booking.
- Hủy xong thì nhả người và phòng, và không gửi nhắc lịch (R7, R9).
- Hệ thống không quản lý hoàn tiền, không có trạng thái hoàn tiền. Booking vẫn hiện khoản đã thu, và việc hoàn cọc studio tự xử lý ngoài hệ thống.

## 4. Hội thoại sang Hoàn thành

Hệ thống tự chuyển, Admin không đặt tay: khi booking gắn với hội thoại đó thành Hoàn thành (sau Nhận ảnh). Các chuyển khác cũng tự động: Chưa trả lời → Đang tư vấn khi Admin trả lời lần đầu; → Đã chốt lịch khi khách đồng ý giờ đề xuất. Từ đó đến khi Nhận ảnh, hội thoại vẫn là Đã chốt lịch; chỉ khi booking thành Hoàn thành thì hội thoại mới thành Hoàn thành.

## 5. Đổi lịch đã chốt

Hệ thống không bắt buộc khách đồng ý lại giờ mới. Admin đổi giờ với kiểm tra trùng tại giờ mới (R7), trùng thì bị từ chối kèm lý do. Trạng thái booking giữ nguyên, nhắc lịch tính lại theo mốc sớm nhất mới, việc liên quan được cập nhật. Việc thỏa thuận với khách trong chat trước khi đổi là quy trình của studio, hệ thống không chặn.

## 6. Giá khi tạo booking

Giá lấy từ gói do máy chủ tính (R3). Admin không được sửa giá hay giảm giá. Extras (make-up, thuê trang phục) không có giá riêng: giá của booking luôn bằng giá của gói, ví dụ GS-1024 là 1.800.000đ đã gồm make-up. Extras chỉ được ghi vào booking để Admin xếp người và trang phục.

## 7. Thanh toán thất bại

Booking giữ nguyên trạng thái (Chờ cọc 30%, hoặc đang chờ trả 70%). Khách thấy thông báo rõ ràng, ví dụ "Thanh toán không thành công, booking vẫn chờ cọc", có nút thử lại. Không giới hạn số lần thử. Khoản đã thanh toán thành công thì không thanh toán lại (409).

## 8. Hai khách cùng chờ cọc một giờ

Khách thứ nhất cọc xong, hệ thống kiểm tra lại và giữ chỗ. Với khách thứ hai, sau khi máy chủ xác nhận thanh toán, việc kiểm tra lại thấy giờ đã bị chiếm: booking vẫn Chờ cọc 30% và báo lý do (R4). Hệ thống ghi nhận khoản đã nhận, không tự hoàn tiền; Admin liên hệ khách và hoàn cọc ngoài hệ thống, hoặc hủy booking đó (Đã hủy) rồi tạo booking mới ở giờ khác.

## 9. Đổi danh sách ảnh đã chọn

Khách được đổi lại, miễn không vượt quá số ảnh của gói, cho đến khi trả xong 70%. Sau đó danh sách bị khóa; đổi sau khi đã trả bị từ chối (409).

## 10. Trang phục

Kiểm tra trùng chỉ theo người và phòng, đúng rubric G5 và R1. Không kiểm tra số lượng trang phục; thuê trang phục chỉ là extra ghi trong booking.
