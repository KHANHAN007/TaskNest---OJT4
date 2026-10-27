package vn.tasknest.identityservice.config;

import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Cấu hình bảo mật của identity-service (prefix {@code tasknest.identity}). Giá trị bí mật (khóa mã hóa
 * outbox) phải đến từ biến môi trường/Config Server, không đặt trong mã nguồn (SEC-10).
 */
@Getter
@Setter
@ConfigurationProperties(prefix = "tasknest.identity")
public class IdentityProperties {

    private Cookie cookie = new Cookie();
    private Outbox outbox = new Outbox();
    /** Origin trình duyệt được phép gọi các endpoint dùng cookie (refresh/logout) — SEC-07. */
    private List<String> allowedOrigins = new ArrayList<>(List.of("http://localhost:3000"));

    @Getter
    @Setter
    public static class Cookie {
        private String name = "tasknest_refresh";
        /** Mặc định true; chỉ tắt cho môi trường dev không có HTTPS. */
        private boolean secure = true;
        private String sameSite = "Strict";
        private String path = "/api/identity/auth";
    }

    @Getter
    @Setter
    public static class Outbox {
        /** Khóa AES-256 mã hóa sensitive_payload, base64 của 32 byte. Để trống: sinh khóa tạm khi khởi động. */
        private String keyBase64;
        private String keyId = "outbox-key-1";
    }
}
