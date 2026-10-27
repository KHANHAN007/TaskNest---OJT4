package vn.tasknest.identityservice.api;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.time.ZonedDateTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import vn.tasknest.identityservice.api.controller.AuthController;
import vn.tasknest.identityservice.api.dto.auth.request.RegisterRequest;
import vn.tasknest.identityservice.api.dto.auth.response.VerifyEmailResponse;
import vn.tasknest.identityservice.api.dto.user.response.UserResponse;
import vn.tasknest.identityservice.api.dto.auth.request.LoginRequest;
import vn.tasknest.identityservice.api.dto.auth.request.RefreshTokenRequest;
import vn.tasknest.identityservice.api.dto.auth.response.LoginResponse;
import vn.tasknest.identityservice.api.dto.auth.response.TokenRefreshResponse;
import vn.tasknest.identityservice.config.RsaKeyConfiguration;
import vn.tasknest.identityservice.config.SecurityConfiguration;
import vn.tasknest.identityservice.exception.CooldownException;
import vn.tasknest.identityservice.exception.DuplicateEmailException;
import vn.tasknest.identityservice.exception.GlobalExceptionHandler;
import vn.tasknest.identityservice.exception.InvalidCredentialsException;
import vn.tasknest.identityservice.exception.InvalidRefreshTokenException;
import vn.tasknest.identityservice.exception.RateLimitExceededException;
import vn.tasknest.identityservice.exception.TokenExpiredException;
import vn.tasknest.identityservice.exception.TokenNotFoundException;
import vn.tasknest.identityservice.exception.ValidationException;
import vn.tasknest.identityservice.service.AccountService;

@WebMvcTest(controllers = {AuthController.class, GlobalExceptionHandler.class}, properties = {
    "spring.config.import=", "spring.cloud.config.enabled=false", "spring.security.user.password=test-only-unused-password"
})
@Import({SecurityConfiguration.class, RsaKeyConfiguration.class})
class AuthControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private AccountService accountService;

    @Test
    void register_success_returns201AndUserResponseWithoutPassword() throws Exception {
        UserResponse response = UserResponse.builder()
            .id(1L)
            .fullName("Nguyen Van A")
            .email("user@example.com")
            .emailVerified(false)
            .createdAt(Instant.parse("2026-10-26T00:00:00Z"))
            .build();
        when(accountService.register(any(RegisterRequest.class))).thenReturn(response);

        String json = """
            {
                "fullName": "Nguyen Van A",
                "email": "user@example.com",
                "password": "password123",
                "confirmPassword": "password123"
            }
            """;

        mvc.perform(post("/api/identity/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.message").value("Đăng ký thành công"))
            .andExpect(jsonPath("$.data.id").value(1))
            .andExpect(jsonPath("$.data.fullName").value("Nguyen Van A"))
            .andExpect(jsonPath("$.data.email").value("user@example.com"))
            .andExpect(jsonPath("$.data.emailVerified").value(false))
            .andExpect(jsonPath("$.data.password").doesNotExist())
            .andExpect(jsonPath("$.data.passwordHash").doesNotExist());
    }

    @Test
    void register_v1AuthRegister_returns201() throws Exception {
        UserResponse response = UserResponse.builder()
            .id(1L)
            .fullName("Nguyen Van A")
            .email("user@example.com")
            .emailVerified(false)
            .createdAt(Instant.parse("2026-10-26T00:00:00Z"))
            .build();
        when(accountService.register(any(RegisterRequest.class))).thenReturn(response);

        String json = """
            {
                "fullName": "Nguyen Van A",
                "email": "user@example.com",
                "password": "password123",
                "confirmPassword": "password123"
            }
            """;

        mvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    void register_validationFailure_returns400() throws Exception {
        when(accountService.register(any(RegisterRequest.class)))
            .thenThrow(new ValidationException("Họ tên phải có độ dài từ 2 đến 100 ký tự"));

        String json = """
            {
                "fullName": "A",
                "email": "user@example.com",
                "password": "password123",
                "confirmPassword": "password123"
            }
            """;

        mvc.perform(post("/api/identity/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.httpStatus").value("400 BAD_REQUEST"))
            .andExpect(jsonPath("$.message").value("Họ tên phải có độ dài từ 2 đến 100 ký tự"));
    }

    @Test
    void register_duplicateEmail_returns409() throws Exception {
        when(accountService.register(any(RegisterRequest.class)))
            .thenThrow(new DuplicateEmailException("Email đã tồn tại trong hệ thống"));

        String json = """
            {
                "fullName": "Nguyen Van A",
                "email": "existing@example.com",
                "password": "password123",
                "confirmPassword": "password123"
            }
            """;

        mvc.perform(post("/api/identity/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.httpStatus").value("409 CONFLICT"))
            .andExpect(jsonPath("$.message").value("Email đã tồn tại trong hệ thống"));
    }

    @Test
    void verifyEmail_success_returns200() throws Exception {
        VerifyEmailResponse verifyResponse = VerifyEmailResponse.builder()
            .email("user@example.com")
            .verified(true)
            .message("Xác nhận email thành công")
            .verifiedAt(ZonedDateTime.now())
            .build();
        when(accountService.verifyEmail("valid-token")).thenReturn(verifyResponse);

        mvc.perform(get("/api/v1/auth/verify-email").param("token", "valid-token"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.message").value("Xác nhận email thành công"))
            .andExpect(jsonPath("$.data.verified").value(true))
            .andExpect(jsonPath("$.data.email").value("user@example.com"));
    }

    @Test
    void verifyEmail_tokenNotFound_returns404() throws Exception {
        when(accountService.verifyEmail("unknown-token"))
            .thenThrow(new TokenNotFoundException("Token xác thực không tồn tại hoặc không hợp lệ"));

        mvc.perform(get("/api/v1/auth/verify-email").param("token", "unknown-token"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.message").value("Token xác thực không tồn tại hoặc không hợp lệ"));
    }

    @Test
    void verifyEmail_tokenExpired_returns400() throws Exception {
        when(accountService.verifyEmail("expired-token"))
            .thenThrow(new TokenExpiredException("Token xác thực đã hết hạn"));

        mvc.perform(get("/api/v1/auth/verify-email").param("token", "expired-token"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.message").value("Token xác thực đã hết hạn"));
    }

    @Test
    void resendVerification_success_returns200() throws Exception {
        doNothing().when(accountService).resendVerificationEmail("user@example.com");

        String json = """
            {
                "email": "user@example.com"
            }
            """;

        mvc.perform(post("/api/v1/auth/resend-verification")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.message").value("Gửi lại email xác nhận thành công"));
    }

    @Test
    void resendVerification_cooldownActive_returns429() throws Exception {
        doThrow(new CooldownException("Vui lòng đợi thêm 45 giây trước khi yêu cầu gửi lại email", 45))
            .when(accountService).resendVerificationEmail("user@example.com");

        String json = """
            {
                "email": "user@example.com"
            }
            """;

        mvc.perform(post("/api/v1/auth/resend-verification")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isTooManyRequests())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.httpStatus").value("429 TOO_MANY_REQUESTS"))
            .andExpect(jsonPath("$.data.remainingSeconds").value(45));
    }

    @Test
    void resendVerification_rateLimitExceeded_returns429() throws Exception {
        doThrow(new RateLimitExceededException("Bạn đã vượt quá số lần gửi lại email xác thực (tối đa 5 lần/giờ). Vui lòng thử lại sau."))
            .when(accountService).resendVerificationEmail("user@example.com");

        String json = """
            {
                "email": "user@example.com"
            }
            """;

        mvc.perform(post("/api/v1/auth/resend-verification")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isTooManyRequests())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.httpStatus").value("429 TOO_MANY_REQUESTS"));
    }

    @Test
    void login_success_returns200AndTokens() throws Exception {
        LoginResponse response = LoginResponse.builder()
            .accessToken("mock.jwt.rs256")
            .refreshToken("mock-refresh-token")
            .tokenType("Bearer")
            .expiresIn(900L)
            .user(UserResponse.builder()
                .id(1L)
                .fullName("Nguyen Van A")
                .email("user@example.com")
                .emailVerified(true)
                .build())
            .build();
        when(accountService.login(any(LoginRequest.class))).thenReturn(response);

        String json = """
            {
                "email": "user@example.com",
                "password": "Password123@"
            }
            """;

        mvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.accessToken").value("mock.jwt.rs256"))
            .andExpect(jsonPath("$.data.refreshToken").value("mock-refresh-token"))
            .andExpect(jsonPath("$.data.tokenType").value("Bearer"))
            .andExpect(jsonPath("$.data.user.email").value("user@example.com"));
    }

    @Test
    void login_invalidCredentials_returns401() throws Exception {
        when(accountService.login(any(LoginRequest.class)))
            .thenThrow(new InvalidCredentialsException("Email hoặc mật khẩu không chính xác"));

        String json = """
            {
                "email": "user@example.com",
                "password": "WrongPassword@"
            }
            """;

        mvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.message").value("Email hoặc mật khẩu không chính xác"));
    }

    @Test
    void refreshToken_success_returns200AndNewTokens() throws Exception {
        TokenRefreshResponse response = TokenRefreshResponse.builder()
            .accessToken("new.jwt.rs256")
            .refreshToken("new-refresh-token")
            .tokenType("Bearer")
            .expiresIn(900L)
            .build();
        when(accountService.refreshToken(any(RefreshTokenRequest.class))).thenReturn(response);

        String json = """
            {
                "refreshToken": "old-refresh-token"
            }
            """;

        mvc.perform(post("/api/v1/auth/refresh-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.accessToken").value("new.jwt.rs256"))
            .andExpect(jsonPath("$.data.refreshToken").value("new-refresh-token"));
    }

    @Test
    void refreshToken_revokedOrInvalid_returns401() throws Exception {
        when(accountService.refreshToken(any(RefreshTokenRequest.class)))
            .thenThrow(new InvalidRefreshTokenException("Refresh token đã bị thu hồi hoặc tái sử dụng không hợp lệ"));

        String json = """
            {
                "refreshToken": "revoked-token"
            }
            """;

        mvc.perform(post("/api/v1/auth/refresh-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.message").value("Refresh token đã bị thu hồi hoặc tái sử dụng không hợp lệ"));
    }

    @Test
    void logout_success_returns200() throws Exception {
        String json = """
            {
                "refreshToken": "sample-refresh-token"
            }
            """;

        mvc.perform(post("/api/v1/auth/logout")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.message").value("Đăng xuất thành công"));
    }

    @Test
    void getJwks_returns200AndJwkKeys() throws Exception {
        mvc.perform(get("/api/v1/auth/.well-known/jwks.json"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.keys").isArray())
            .andExpect(jsonPath("$.keys[0].kty").value("RSA"))
            .andExpect(jsonPath("$.keys[0].kid").value("tasknest-key-1"));
    }
}
