# Yêu cầu dự án và đề xuất của đội

## Luồng sử dụng

1. Mở **Tìm dự án** ở `/requests`.
2. Khách hàng tạo yêu cầu với mục tiêu, phạm vi, kỹ năng, ngân sách VND, ngày mong muốn bàn giao và liên kết tham khảo.
3. Khách hàng có thể lưu nháp, đăng công khai, tạm dừng hoặc đóng yêu cầu. Bản nháp chỉ khách hàng xem được.
4. Chủ đội đang nhận việc chọn đội mình đại diện và gửi đề xuất với chi phí, ngày bắt đầu, ngày bàn giao và kế hoạch thực hiện.
5. Khách hàng xem và so sánh đề xuất. Nội dung, chi phí và kế hoạch chỉ được khách hàng và chủ đội gửi đề xuất xem.
6. Khách hàng xem lại đề xuất rồi chọn **Chọn đội & tạo dự án**.
7. Hệ thống tạo dự án thực tế. Chủ đội là Owner, khách hàng và các thành viên của đội tham gia dự án. Quan hệ đội–khách hàng được xác nhận để dùng tiếp luồng nghiệm thu và đánh giá.
8. Các bên mở dự án để chia nhiệm vụ, làm việc, bàn giao và nghiệm thu.

## Trạng thái và tính nhất quán

- Một đội có một đề xuất cho mỗi yêu cầu, có thể chỉnh sửa hoặc rút khi yêu cầu đang mở.
- Khi khách hàng sửa yêu cầu, các đề xuất cũ phải được đội gửi lại theo phiên bản mới.
- Đề xuất được chọn được giữ nguyên cùng yêu cầu. Các đề xuất đang chờ của đội khác chuyển sang trạng thái đã chọn đội khác.
- Gửi lại thao tác chọn cùng đội trả về dự án đã tạo. Các thao tác đồng thời được tuần tự hóa theo yêu cầu và chỉ có một dự án được tạo.
- Tạo dự án, thêm thành viên, khởi tạo dung lượng, liên kết khách hàng, cập nhật đề xuất và thông báo là một giao dịch. Nếu một bước thất bại, toàn bộ giao dịch được rollback.
- Chủ đội không thể gửi đề xuất cho yêu cầu của một thành viên trong chính đội mình.
- Chi phí là nội dung đề xuất để hai bên thỏa thuận. Bản này chưa xử lý thanh toán.
- Lịch và kế hoạch bàn giao được lưu trong đề xuất. Đội tạo nhiệm vụ chi tiết trong không gian dự án.

## Dữ liệu và kiểm tra

Migration `V11__customer_requests_and_team_proposals.sql` thêm hai bảng trong Work database.

API công khai là `GET /api/work/community/requests` và `GET /api/work/community/requests/{id}`. API bản nháp và đề xuất kiểm tra phiên đăng nhập thật.

Kiểm thử dùng MySQL tách biệt và đi qua Gateway.

```sh
./mvnw -pl services/work-service,platform/api-gateway -am package
python3 scripts/test-community.py
```

Các trường hợp kiểm tra gồm riêng tư bản nháp, đề xuất giữa hai đội, phiên bản yêu cầu, rút đề xuất, gửi lại lựa chọn đồng thời, quyền thành viên dự án mới và rollback khi khởi tạo dự án thất bại.

## Mốc bàn giao và nghiệm thu

Trong dự án đã liên kết khách hàng với đội, mở tab **Mốc bàn giao** (`?tab=milestones`).

1. Owner/Manager phía đội đề xuất tên mốc, ngày bàn giao, từng tiêu chí nghiệm thu và các nhiệm vụ liên kết thuộc dự án.
2. Khách hàng xác nhận kế hoạch. Sau xác nhận, tiêu chí và danh sách nhiệm vụ được giữ nguyên theo thỏa thuận.
3. Khi các nhiệm vụ liên kết đã hoàn thành hoặc hủy, đội gửi mô tả kết quả và liên kết bàn giao.
4. Khách hàng đánh dấu từng tiêu chí để chấp nhận, hoặc ghi rõ yêu cầu chỉnh sửa. Đội có thể nộp lại sau phản hồi.
5. Lịch sử giữ riêng từng lần nộp, người gửi, thời điểm, kết quả và phản hồi nghiệm thu. Các lần đã phản hồi không bị ghi đè.
6. Nghiệm thu toàn dự án chỉ được thực hiện khi mọi mốc đã được chấp nhận hoặc hủy. Các điều kiện hoàn thành nhiệm vụ hiện có vẫn áp dụng.

Đội có thể hủy kế hoạch chưa xác nhận; sau xác nhận, khách hàng quyết định hủy mốc và phải ghi lý do. Không hủy mốc đang chờ nghiệm thu hoặc đã được chấp nhận. Các thao tác ghi được kiểm tra quyền, phiên bản và trạng thái dự án; gửi lại cùng mã thao tác không tạo thêm mốc hoặc lần nộp. Thông báo được lưu vào outbox cùng giao dịch, không gửi email cho các thao tác này.

Migration `V12__milestone_delivery_and_customer_acceptance.sql` bổ sung ba bảng. API nằm dưới `/api/work/projects/{project}/milestones`, chỉ thành viên dự án được đọc; chỉ khách hàng được chỉ định trong quan hệ hợp tác được xác nhận kế hoạch và nghiệm thu. Dự án chưa liên kết khách hàng không mở thao tác bàn giao.

Kiểm thử `scripts/test-community.py` chạy MySQL riêng để kiểm tra quyền khách hàng/thành viên, liên kết nhiệm vụ cùng dự án, giữ nguyên kế hoạch đã xác nhận, gửi lại thao tác, yêu cầu sửa, lưu lịch sử và chặn nghiệm thu toàn dự án khi còn mốc chưa xử lý.
