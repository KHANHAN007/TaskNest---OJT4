# Báo cáo nghiệm thu kỹ thuật Sprint 2 TaskNest

> Hệ thống quản lý công việc và dự án

| Thông tin | Nội dung |
|---|---|
| Kỳ báo cáo | 02–08/11/2026 |
| Ngày cập nhật | 09/11/2026 |
| Mốc chốt Sprint 2 | `5bec7c5` · 11 PR đã merge trong kỳ |
| Mốc đối chiếu sau kỳ | `eca3c6d` · 5 PR Sprint 2 merge vào ngày 09/11 |
| Người lập báo cáo | Đặng Khánh An |

## 1. Công việc trong tuần và khó khăn

Nhóm hoàn thành 11 PR sửa lỗi trong kỳ 02–08/11 và bàn giao thêm 5 hạng mục Sprint 2 vào ngày 09/11. Bản bàn giao kỹ thuật được ghi nhận trên `main` tại commit `eca3c6d`.

| Phân hệ | Kết quả đến ngày 08/11 | PR |
|---|---|---|
| Xác thực và điều hướng | Điều hướng người đã đăng nhập khỏi trang công khai, dùng chung chính sách mật khẩu, cập nhật logo đăng nhập và trạng thái tab thông báo. | #34, #36, #37, #41 |
| Lời mời dự án | Giữ nội dung biểu mẫu khi ứng dụng đồng bộ dữ liệu nền. | #40 |
| Tệp đính kèm | Giữ tên tệp đã chọn, xử lý hủy chọn tệp, tải lên khi lưu và đồng bộ thời gian chờ tải. | #35, #39, #42, #43 |
| Nhiệm vụ | Giới hạn thao tác bắt đầu cho người phụ trách và giữ giờ ước tính khi yêu cầu làm lại. | #33, #38 |

Các lỗi trong tuần tập trung vào việc mất dữ liệu biểu mẫu khi đồng bộ, trạng thái chọn tệp thiếu nhất quán và quyền thao tác nhiệm vụ. Khi tích hợp lịch sử nộp bài, nhánh còn xung đột README với `main`. Bài kiểm thử thu hồi quyền tải tệp ban đầu dùng lần nộp chỉ có liên kết, nên mã 404 chưa chứng minh được quyền đã bị thu hồi.

## 2. Xử lý và kết quả nghiệm thu kỹ thuật

| Hạng mục Sprint 2 | Nội dung tích hợp ngày 09/11 | PR |
|---|---|---|
| Trợ lý AI | Tích hợp Groq qua AI Service có xác thực và hạn mức. Gắn gợi ý vào dashboard và chi tiết nhiệm vụ dựa trên dữ liệu người dùng được phép xem. | #44 |
| Lịch nhiệm vụ | Thêm chế độ xem lịch trong dự án, dùng chung bộ lọc với các chế độ xem nhiệm vụ. | #45 |
| Xuất báo cáo | Xuất CSV tiến độ theo deadline và nhật ký giờ làm theo khoảng ngày. Phạm vi dữ liệu theo vai trò dự án. | #47 |
| Nhắc hạn nhiệm vụ | Tự động phát thông báo sắp đến hạn theo cấu hình, mặc định trước một ngày. Có cơ chế chống gửi trùng. | #48 |
| Lịch sử nộp và duyệt | Bổ sung API phân trang, kết quả duyệt và tải tệp cũ theo quyền hiện tại. Tab Kết quả và cập nhật realtime của tab còn trong kế hoạch. | #49 |

Nhóm giải quyết xung đột README bằng cách giữ cả hai liên kết tài liệu. Ca kiểm thử quyền tải dùng một tệp nộp qua API và đối chiếu đúng nội dung khi thành viên còn quyền. Sau khi xóa thành viên, cùng yêu cầu tải trả về 404.

| Mốc kiểm thử | Kết quả |
|---|---|
| Bản chốt kỳ `5bec7c5` | Lint, kiểm tra TypeScript và build frontend đạt. Có 128 test frontend và 133 test backend đạt trên máy local. Vite cảnh báo một bundle vượt 500 kB sau thu gọn. |
| PR #49 tại `ff01ceb` | Maven verify với Java 21 và kiểm thử tích hợp qua API Gateway với MySQL riêng đạt. Hai job frontend và backend-and-compose trên GitHub Actions đều đạt. |
| Kết quả bàn giao | Đạt các bài kiểm thử ghi trên. Bản bàn giao gồm mã nguồn trên main, tài liệu API và kết quả kiểm thử. |

## 3. Kế hoạch tuần tiếp theo

- Chạy kiểm thử sau triển khai theo vai trò Owner, Manager và Member, tập trung vào lời mời, tài liệu, quyền bắt đầu nhiệm vụ và quyền tải tệp lịch sử.
- Kiểm tra nhắc hạn tự động và chống trùng, dữ liệu lịch, quyền xuất CSV và phạm vi dữ liệu của gợi ý AI.
- Hoàn thiện tab Kết quả để xem các lần nộp, quyết định duyệt và tệp đính kèm. Kiểm tra cập nhật realtime khi có lần nộp hoặc quyết định mới.
- Đính kèm kết quả kiểm thử và liên kết PR vào các hạng mục tương ứng trên Jira.

Nguồn đối chiếu gồm lịch sử Git trên `main`, các PR #44, #45, #47, #48, #49 và kết quả GitHub Actions của PR #49.
