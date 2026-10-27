# Mẫu triển khai giao diện đăng ký

Quy tắc áp dụng khi phát triển các màn hình mới: [FRONTEND_RULES.md](FRONTEND_RULES.md).

Trang `/` là giới thiệu với bố cục hai bên; bên phải có nút **Bắt đầu ngay** dẫn tới `/login`, không chứa form. Cả `/login` và `/register` dùng một thẻ form ở giữa qua AuthCardLayout, có liên kết chuyển qua lại và về trang giới thiệu. Các màn hình hiện là ví dụ UI, không tạo tài khoản, gửi email hoặc xác thực phiên. Màn hình kiểm tra kết nối cũ được giữ tại `/dev/services`. App chưa tích hợp thư viện router; phân nhánh URL hiện chỉ phục vụ bản mẫu, dùng liên kết điều hướng thông thường và theo dõi popstate/pageshow để đồng bộ URL khi quay lại/tiến tới.

## Chạy và thử

```sh
npm --prefix frontend run dev
```

Mở `http://localhost:5173/register`. Thử gửi form trống, email sai, mật khẩu dưới 8 ký tự, xác nhận không khớp, dữ liệu hợp lệ, nút hiện/ẩn, Sáng/Tối/Theo hệ thống và màn hình điện thoại. Khi form lỗi, focus chuyển đến trường lỗi đầu tiên. Gửi hợp lệ chỉ hiện thông báo kiểm tra mẫu và xóa hai trường mật khẩu; không tự đăng nhập.

## Đọc code theo thứ tự

| File | Trách nhiệm |
|---|---|
| `src/app/App.tsx` | Ghép page với hàm xử lý bản mẫu, không chứa form hoặc validation |
| `src/features/auth/pages/WelcomePage.tsx` | Trang giới thiệu và nút Bắt đầu ngay dẫn tới đăng nhập |
| `src/features/auth/pages/LoginPage.tsx` | Ghép thẻ đăng nhập từ AuthCardLayout và LoginForm |
| `src/features/auth/pages/ForgotPasswordPage.tsx` | Trang `/forgot-password` với form ở giữa, mở từ Quên mật khẩu tại đăng nhập |
| `src/features/auth/components/ForgotPasswordForm.tsx` | Nhập/kiểm tra email, thông báo trung lập và kết quả kiểm tra mẫu; chưa gọi API/gửi email |
| `src/features/auth/components/AuthIntroPanel.tsx` | Phần giới thiệu bên trái chỉ xuất hiện ở trang chào mừng |
| `src/features/auth/components/AuthCardLayout.tsx` | Bố cục xác thực dạng thẻ ở giữa, header và theme |
| `src/features/auth/pages/RegisterPage.tsx` | Ghép AuthCardLayout và form đăng ký |
| `src/features/auth/components/RegisterForm.tsx` | Render form, gắn lỗi, gửi thao tác tới hook và focus trường lỗi |
| `src/features/auth/hooks/useRegisterForm.ts` | Quản lý giá trị/lỗi/pending/kết quả, chống gửi lặp, bỏ qua phản hồi sau unmount |
| `src/features/auth/model/register.validation.ts` | Hàm kiểm tra/chuẩn hóa dữ liệu độc lập React, có test |
| `src/features/auth/model/register.types.ts` | Kiểu dữ liệu và giao diện hàm xử lý đăng ký |
| `src/features/auth/mocks/previewRegistration.ts` | Hàm xử lý mẫu, không có request hay lưu dữ liệu |
| `src/shared/ui/*` | Button, TextField, PasswordField dùng lại ở các feature khác |
| `src/shared/theme/ThemeSwitcher.tsx` | Ba nút icon Sáng/Tối/Theo hệ thống, có nhãn truy cập và trạng thái được chọn, dùng hook hiện có |

Luồng: **Page → Form → Hook → validation → handler được truyền vào → kết quả UI**.

State biểu mẫu nằm tại hook của feature. Trạng thái hiện/ẩn mật khẩu nằm tại PasswordField vì chỉ liên quan component đó. TextField biết label/lỗi/giao diện; không biết quy tắc đăng ký. Không thêm thư viện hoặc store toàn cục cho form đơn lẻ này.

## Màu giao diện dùng chung

Các màu nằm trong `src/styles.css`, với giá trị cho Sáng và Tối. Component dùng các utility theo vai trò: `bg-canvas` (nền trang), `bg-surface` (thẻ), `bg-field` (ô nhập), `bg-panel` (vùng giới thiệu), `border-line`, `text-ink`, `text-muted`, `bg-accent`, `text-on-accent`, `hover:bg-accent-hover`. Màu lỗi dùng `danger`, trạng thái tích cực dùng `success`.

Giới thiệu, đăng nhập và đăng ký cùng dùng bộ màu này. Không đặt lại màu nút/nền riêng ở mỗi page hoặc hardcode mã hex vào component. Chỉnh palette tại styles.css sẽ cập nhật cả các màn hình sử dụng component chung; không cần chép cặp màu light/dark vào từng file.

## Khi nối backend

Tạo `features/auth/api/register.api.ts` triển khai `RegisterHandler`, rồi truyền hàm đó vào page thay `previewRegistration` tại App. Page và các shared component không cần đổi theo cách gửi HTTP.

Hợp đồng dự thảo hiện nằm tại `local/contracts/auth/`: đăng ký đi qua Gateway bằng `POST /api/identity/auth/register`, gồm fullName/email/password/confirmPassword. Trước tích hợp, thống nhất hợp đồng với backend; mở rộng `shared/api/client.ts` cho POST và CSRF theo hợp đồng. Helper hiện tại chỉ hỗ trợ GET. Không gọi trực tiếp cổng Identity, không rải HTTP trong component, không tự retry POST khi chưa có chính sách idempotency.

Adapter thật phải kiểm tra response runtime và chỉ trả `{ kind: 'registered', emailDelivery: 'QUEUED' }` sau phản hồi 201 hợp lệ. QUEUED chỉ có nghĩa email đã được xếp hàng. Bổ sung lỗi theo field, email trùng, rate limit, CSRF và lỗi kết nối tại lớp API/hook khi tích hợp; không fallback sang mock nếu API thật thất bại. Thay đổi theme không reset form. Không lưu mật khẩu/token trong browser storage hay log.

## Kiểm tra

```sh
npm --prefix frontend run typecheck
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix frontend run build
```

Đây là mẫu phân chia source và giao diện, chưa phải hoàn tất nghiệp vụ đăng ký/xác minh email.
