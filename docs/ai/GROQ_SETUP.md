# TaskNest — Trợ lý AI (chặng 1–2)

## Phạm vi

Service `ai-service` (Spring Boot), Gateway `/api/ai/**`, Groq `openai/gpt-oss-120b`.
Có cửa sổ trợ lý trên các trang đã đăng nhập. Mỗi câu hỏi được xử lý độc lập.
Người dùng có thể chọn một nhiệm vụ; backend gọi API Work bằng phiên hiện tại,
chỉ gửi trạng thái, lịch, ước tính và giờ được phép xem của nhiệm vụ đó đến Groq.
Không gửi mô tả, bình luận, tài liệu hoặc tệp. Chưa có dashboard AI hay công cụ thay đổi dữ liệu.
Không tự chuyển model/nhà cung cấp trả phí.

Luồng: frontend/API client → Gateway → kiểm tra phiên Identity → ai-service → kiểm tra lại phiên Identity → quota MySQL → Groq HTTPS.

Cấu trúc: `api/` chứa controller/DTO/lỗi; `application/` chứa ca sử dụng và interface provider;
`config/` chứa bảo mật/HTTP/configuration; `infrastructure/groq/`, `identity/`, `persistence/` chứa adapter.

## 1. Tạo Groq Free

1. Mở https://console.groq.com và đăng ký/đăng nhập.
2. Kiểm tra tài khoản đang ở Free Plan, không nâng cấp Developer Plan cho bản thử nghiệm.
3. Mở https://console.groq.com/keys → Create API Key; đặt tên `tasknest-local` và lưu khóa vào trình quản lý mật khẩu.
4. Trong Settings → Data Controls, bật Zero Data Retention trước khi dùng dữ liệu thật.
5. Kiểm tra model được phép dùng và Limits trong tài khoản. Hạn mức nhà cung cấp có thể thay đổi.

Tài liệu: https://console.groq.com/docs/quickstart, https://console.groq.com/docs/rate-limits,
https://console.groq.com/docs/your-data. ChatGPT Plus không liên quan đến API key Groq.
Không gửi khóa vào chat, Git, frontend hoặc ảnh chụp màn hình.

## 2. Chuẩn bị local

Chạy ở thư mục gốc dự án; cần Java 21, Docker đang chạy và `.env` hiện tại.
Nếu clone mới chưa có `.env`, chạy `python3 scripts/setup-local.py` trước.

```bash
python3 scripts/setup-ai.py
```

Script bổ sung `AI_DB_PASSWORD` nếu thiếu, tạo `tasknest_ai` và tài khoản riêng,
không xóa dữ liệu hay thay mật khẩu có sẵn. Có thể chạy lại. Chỉ thực hiện trên Compose local.
Nếu database/user AI đã tồn tại nhưng mật khẩu không khớp, cần kiểm tra cấu hình;
script không tự đổi mật khẩu để tránh làm hỏng phiên bản đang dùng.

Mở `.env` bằng IDE và sửa các dòng (không tạo dòng trùng):

```dotenv
AI_ENABLED=true
GROQ_API_KEY=dan_api_key_cua_ban_vao_day
GROQ_MODEL=openai/gpt-oss-120b
```

`AI_DB_PASSWORD` giữ giá trị script đã tạo. Không chạy `source .env`.

```bash
JAVA_HOME=$(/usr/libexec/java_home -v 21) ./mvnw -B -pl services/ai-service -am package -DskipTests
bash scripts/compose.sh up -d --wait config-server discovery-server identity-service
bash scripts/compose.sh --profile ai up -d --build --wait --wait-timeout 300 ai-service
bash scripts/compose.sh restart api-gateway
```

Config Server đọc file cấu hình được mount từ repo. Gateway cần restart để nhận route mới.
Nếu chỉ đổi API key trong `.env`, chạy lại lệnh `up ... ai-service` để recreate container;
`docker restart` không nạp biến môi trường mới. Không có cổng AI công khai.

## 3. Kiểm tra API

Qua frontend local `http://localhost:3000` hoặc cùng origin đang cấu hình.
Các request đều cần `Authorization: Bearer <Access Token hiện tại>`; token chỉ giữ trong bộ nhớ.
Có thể dùng Postman: Authorization → Bearer Token. Không ghi token vào file đã commit.

- `GET /api/ai/status`: tên service, provider, model, configured và `businessDataAccess: true` (phạm vi một nhiệm vụ được chọn).
- `POST /api/ai/chat`, Content-Type `application/json`:

```json
{"message":"Đề xuất cách chia một nhiệm vụ lớn thành các bước nhỏ."}
```

Ví dụ response:

```json
{"success":true,"data":{"text":"Nội dung trả lời…","model":"openai/gpt-oss-120b","sources":[]}}
```

Frontend dùng timeout riêng 55 giây cho API AI; các API khác giữ timeout cũ.
Output AI phải hiển thị dạng text/Markdown đã lọc, không thực thi HTML hoặc mã trả về.

Mã lỗi: 401 phiên không hợp lệ; 403 email chưa xác minh; 400 câu hỏi rỗng/>1.000 ký tự;
413 request >8 KiB; 429 đạt quota (đọc header `Retry-After`); 503 chưa cấu hình, Identity/quota/Groq không sẵn sàng.
Không trả nguyên lỗi nhà cung cấp cho client. Không tự retry lời gọi đã gửi Groq.

## 4. Hạn mức và dữ liệu

- 20 request/người/ngày; 100 request/toàn hệ thống/ngày.
- 2 request/phút; 8.000 token dự trù/phút; 200.000 token dự trù/ngày.
- Tối đa 1.500 completion token, bao gồm phần token suy luận theo cơ chế provider.
- Ngày tính theo Asia/Ho_Chi_Minh; phút là cửa sổ cố định, không phải cửa sổ trượt.
- Mọi giới hạn áp dụng đồng thời; có thể đạt hạn mức token trước hạn mức số request.
- Dự trù đầu vào bằng số byte UTF-8 + overhead và đầu ra tối đa; thận trọng hơn mức sử dụng thực.
- Bộ đếm MySQL có transaction, chống vượt quota khi gọi đồng thời, giữ qua restart;
  lỗi đã gửi provider vẫn tính lượt. Counter quá hạn được dọn khi có request mới.
- Chỉ lưu counter; không lưu nội dung câu hỏi/trả lời. Không log key, token hoặc prompt.
- Chỉ một API key của ứng dụng dùng quota này. Dùng cùng key ở Playground/ứng dụng khác vẫn có thể làm hết quota Groq.
- `AI_ENABLED=false` trả 503 có mã rõ ràng; các API nghiệp vụ khác không phụ thuộc AI.

## 5. CI/CD và VPS

CI kiểm thử module AI, JAR/MySQL cô lập và publish image `ai-service` cùng release.
Profile `ai` mặc định tắt nên không thay đổi cách chạy các service hiện có.
Không cần API key thật trong CI; kiểm thử provider dùng HTTP mock.

Trước khi bật trên VPS: cấu hình riêng `AI_DB_PASSWORD`, tạo database/user `tasknest_ai`
(với quyền chỉ trên `tasknest_ai.*`) và thêm `AI_ENABLED`, `GROQ_API_KEY`, `GROQ_MODEL`
vào `.env` của VPS. Không sao chép API key local vào repo.
Với checkout có sẵn trên VPS có thể dùng `python3 scripts/setup-ai.py` từ thư mục checkout.
Script này chỉ dùng base Compose của checkout, không tự chọn deployment release hiện hành.

Thêm `COMPOSE_PROFILES=ai` vào `.env` của VPS sau khi chuẩn bị database để lần deploy kế tiếp
khởi chạy image AI của đúng release. Thiếu DB/credential sẽ khiến profile AI không healthy;
không bật profile trước khi tạo database. Khi chưa bật, route AI vẫn được bảo vệ nhưng service chưa có trong Discovery.

Kiểm tra trước khi bàn giao chặng 1:

```bash
./mvnw -B -pl services/ai-service,platform/api-gateway -am verify
python3 scripts/test-ai-foundation.py
```

Test tích hợp tạo/xóa MySQL tạm, không chạm database đang chạy và không gọi Groq thật.
Cần một lần thử bằng key thật sau khi người dùng cấu hình; chưa coi HTTP mock là xác nhận tài khoản Groq hoạt động.

## Giao diện trợ lý và dữ liệu nhiệm vụ

Nút **Trợ lý AI** ở góc phải bên dưới các trang đã đăng nhập. Chọn tư vấn chung
hoặc một nhiệm vụ, nhập câu hỏi rồi gửi. Backend tải lại dữ liệu bằng phiên hiện tại;
frontend không tự gửi bản chụp dữ liệu hoặc quyền. Mất quyền thì dừng trước khi gọi Groq.

Nguồn TSK, deadline, giờ ước tính và giờ được phép xem do backend tạo, hiển thị riêng
để đối chiếu với lời giải thích của model. Các con số trong câu trả lời AI vẫn cần kiểm tra.
Giờ không được xem giữ nguyên trạng thái ẩn; AI không dùng tài khoản service đặc quyền.

Hội thoại chỉ nằm trong bộ nhớ trình duyệt, tối đa 10 lượt hiển thị; bị xóa khi tải lại,
đăng xuất hoặc đổi tài khoản. Lịch sử không được gửi lại model. Câu trả lời hiển thị
dạng văn bản thuần, không thực thi HTML hoặc mã. Không tự gửi lại khi timeout/lỗi quota.
