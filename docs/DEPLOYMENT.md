# CI/CD TaskNest

## Luồng triển khai

- Pull Request: kiểm tra frontend, backend, bảo mật, schema và tích hợp như workflow CI hiện tại.
- Push/merge vào `main`: chỉ khi cả hai job CI thành công mới build và publish 7 image lên GHCR, gắn tag bằng commit SHA.
- Khi repository variable `DEPLOY_ENABLED=true`: job `deploy` dùng environment `production`, kết nối SSH và triển khai đúng SHA đã kiểm tra.
- Workflow chạy thủ công bằng **Actions → CI → Run workflow → main** cũng thực hiện luồng này. Không deploy từ nhánh feature/PR.
- VPS chỉ kéo image; không chạy Maven, npm hay Docker build. Image hiện được build cho VPS Linux amd64.

## Chuẩn bị VPS một lần

VPS cần Docker Engine + Compose v2 hỗ trợ `--wait` và `config --format json`, Bash, Python 3, `flock`, `gzip`, SSH và quyền chạy Docker. Cấu hình này không tự cài phần mềm, đổi firewall hay cấu hình domain.

Máy cũ 1 CPU / 2 GiB RAM vẫn có thể thiếu tài nguyên khi chạy 6 JVM cùng MySQL/RabbitMQ. Swap chỉ giảm nguy cơ hết RAM, không bảo đảm hiệu năng; nên bố trí tối thiểu 4 GiB RAM cho bản demo này. Health timeout được tăng, nhưng triển khai vẫn dừng nếu container không khỏe.

1. Giữ `.env` đầy đủ tại `/var/www/tasknest/.env`, chmod `600`. Các khóa JWT, khóa outbox, proxy key và mật khẩu database phải giữ ổn định qua các lần deploy. Dùng cùng `COMPOSE_PROJECT_NAME=tasknest` như hệ thống hiện có để tiếp tục sử dụng các volume cũ. Không chạy lại script sinh secret lên môi trường đã có dữ liệu.
2. Cấu hình domain HTTPS thực tế trong `.env`:

   ```dotenv
   FRONTEND_PORT=3000
   PUBLIC_APP_ORIGIN=https://tasknest.tech
   IDENTITY_ALLOWED_ORIGINS=https://tasknest.tech
   IDENTITY_COOKIE_SECURE=true
   MAIL_ENABLED=true
   ```

   Domain trên là domain đã cung cấp; đổi nếu dùng subdomain khác. Giữ các giá trị Brevo/DB/khóa riêng trong `.env` của server, không đưa vào GitHub hay file Compose.
3. Cấu hình reverse proxy trên VPS: HTTPS domain → `http://127.0.0.1:3000`; hỗ trợ WebSocket, upload 22 MiB và không ghi query xác minh email/reset password vào access log. Workflow chỉ kiểm tra HTTP nội bộ sau deploy, chưa kiểm tra chứng chỉ TLS/DNS ngoài Internet.
4. Thêm public key SSH dành cho deploy vào `~/.ssh/authorized_keys` của tài khoản deploy. Tài khoản này cần quyền ghi thư mục deploy, đọc `.env` và chạy Docker. Không gửi private key vào chat.
5. Nếu đã có container MySQL nhưng đang dừng/unhealthy, sửa và khởi động database trước: CD sẽ từ chối cập nhật nếu không sao lưu được database hiện hữu.

## GitHub settings

Tạo **Settings → Environments → production**. Có thể thêm required reviewer nếu muốn duyệt trước mỗi lần deploy.

Trong **Settings → Secrets and variables → Actions → Secrets** (hoặc secrets của environment `production`), thêm:

| Secret | Giá trị |
| --- | --- |
| `DEPLOY_HOST` | IP VPS, ví dụ `160.187.229.99` |
| `DEPLOY_USER` | Tài khoản SSH có quyền deploy |
| `DEPLOY_PORT` | Cổng SSH, mặc định `22` nếu để trống |
| `DEPLOY_SSH_KEY` | Toàn bộ private key SSH dành cho deploy, không có passphrase |
| `DEPLOY_KNOWN_HOSTS` | Dòng known_hosts của VPS đã đối chiếu fingerprint qua console nhà cung cấp |

Lấy fingerprint trên VPS qua console tin cậy:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

Sau khi đối chiếu fingerprint, lấy dòng known_hosts trên máy cá nhân:

```bash
ssh-keyscan -p 22 -t ed25519 160.187.229.99
```

Không bỏ `StrictHostKeyChecking` và không chỉ tin kết quả keyscan chưa đối chiếu.

Trong tab **Variables**, tạo repository variables:

| Variable | Giá trị |
| --- | --- |
| `DEPLOY_PATH` | `/var/www/tasknest` (mặc định) |
| `DEPLOY_ENABLED` | Đặt `true` sau khi hoàn tất cấu hình trên |

Repository cần cho phép workflow `GITHUB_TOKEN` ghi packages. GHCR dùng token tạm thời của workflow: không cần Docker Hub token hoặc PAT lưu trên server. Nếu package GHCR đã tồn tại, cấp quyền Actions của repository này trong package settings. Registry credential trên VPS được xóa khi script kết thúc.

## Sao lưu, lỗi triển khai và rollback

- Release chứa Compose/config tại `deploy/releases/<SHA>`; không ghi đè source checkout hoặc `.env` trên VPS.
- Trước khi cập nhật database hiện hữu, dump ba database vào `deploy/backups/before-<SHA>-<UTC>.sql.gz`. Đây là bản dump database, không phải backup tệp upload. Tệp upload tiếp tục nằm trong volume `tasknest_work-files`; cần sao lưu riêng volume này trước thao tác khôi phục/chuyển máy.
- Không xóa volume, không chạy `down --volumes`, không tự prune image hoặc backup. Theo dõi dung lượng và chuyển backup sang nơi lưu trữ khác.
- Sau khi toàn bộ container healthy và smoke test qua mới ghi `deploy/current-release`; bản trước nằm trong `deploy/previous-release`.
- Có thể gián đoạn dịch vụ khi Compose recreate container. Không phải triển khai zero-downtime.
- Nếu lỗi sau khi một số container đã cập nhật, script dừng và giữ marker cũ; điều đó không có nghĩa các container đã tự quay về bản cũ. Xem log Actions và container để xử lý.
- Không tự rollback database sau migration. Chỉ rollback image khi xác nhận schema tương thích; nếu không, cần quy trình restore database và tệp tương ứng đã kiểm tra. Backup/restore không được tự động ghi đè dữ liệu người dùng.

Để tạm dừng CD mà vẫn chạy CI và publish image, đặt `DEPLOY_ENABLED=false`.

Tham khảo chính thức: [GitHub Container Registry trong Actions](https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images), [Docker Compose up và health wait](https://docs.docker.com/reference/cli/docker/compose/up/).


## Truy cập MySQL trực tiếp từ IntelliJ

Compose production giữ cổng MySQL qua mỗi lần CD. Mặc định chỉ bind loopback.
Để truy cập trực tiếp, đặt trong `.env` trên VPS:

```dotenv
MYSQL_ACCESS_BIND=0.0.0.0
MYSQL_ACCESS_PORT=13307
MYSQL_ACCESS_ALLOWED_IP=116.96.44.176
```

Deploy cần quyền chạy iptables. Script cài rule DOCKER-USER trước khi mở cổng,
chặn các IPv4 khác; thiếu IP hợp lệ hoặc không cài được rule thì deploy dừng.
Dùng tài khoản database riêng từng service, mật khẩu trong `.env` VPS.
IntelliJ kết nối IP VPS, port 13307, không bật SSH tunnel.

Rule được kiểm tra lại mỗi lần deploy, nhưng chưa được lưu qua reboot/Docker restart.
Để bảo vệ cả lúc khởi động VPS, cấu hình thêm firewall của nhà cung cấp:
chỉ cho TCP 13307 từ IP cá nhân /32 và chặn các nguồn khác.
Khi IP mạng cá nhân đổi, cập nhật cả `.env` và firewall nhà cung cấp rồi deploy lại.
Không cần xóa volume hoặc tạo lại database.
