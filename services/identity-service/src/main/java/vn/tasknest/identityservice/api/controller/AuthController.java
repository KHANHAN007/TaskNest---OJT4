package vn.tasknest.identityservice.api.controller;

import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.tasknest.identityservice.api.dto.auth.request.LoginRequest;
import vn.tasknest.identityservice.api.dto.auth.request.LogoutRequest;
import vn.tasknest.identityservice.api.dto.auth.request.RefreshTokenRequest;
import vn.tasknest.identityservice.api.dto.auth.request.RegisterRequest;
import vn.tasknest.identityservice.api.dto.auth.request.ResendVerificationEmailRequest;
import vn.tasknest.identityservice.api.dto.auth.response.LoginResponse;
import vn.tasknest.identityservice.api.dto.auth.response.TokenRefreshResponse;
import vn.tasknest.identityservice.api.dto.auth.response.VerifyEmailResponse;
import vn.tasknest.identityservice.api.dto.common.response.ApiDataResponse;
import vn.tasknest.identityservice.api.dto.user.response.UserResponse;
import vn.tasknest.identityservice.service.AccountService;

@RestController
@RequestMapping
public class AuthController {

    private final AccountService accountService;
    private final RSAKey rsaKey;

    public AuthController(AccountService accountService, RSAKey rsaKey) {
        this.accountService = accountService;
        this.rsaKey = rsaKey;
    }

    @PostMapping({"/api/identity/register", "/api/identity/auth/register", "/api/v1/auth/register"})
    public ResponseEntity<ApiDataResponse<UserResponse>> register(@Valid @RequestBody RegisterRequest request) {
        return new ResponseEntity<>(
                new ApiDataResponse<>(
                        true,
                        "Đăng ký thành công",
                        accountService.register(request),
                        null,
                        HttpStatus.CREATED
                ),
                HttpStatus.CREATED
        );
    }

    @GetMapping({"/api/v1/auth/verify-email", "/api/identity/verify-email", "/api/identity/auth/verify-email"})
    public ResponseEntity<ApiDataResponse<VerifyEmailResponse>> verifyEmail(@RequestParam("token") String token) {
        return new ResponseEntity<>(
                new ApiDataResponse<>(
                        true,
                        "Xác nhận email thành công",
                        accountService.verifyEmail(token),
                        null,
                        HttpStatus.OK
                ),
                HttpStatus.OK
        );
    }

    @PostMapping({"/api/v1/auth/resend-verification", "/api/identity/resend-verification", "/api/identity/auth/resend-verification"})
    public ResponseEntity<ApiDataResponse<Void>> resendVerification(@Valid @RequestBody ResendVerificationEmailRequest request) {
        accountService.resendVerificationEmail(request.getEmail());
        return new ResponseEntity<>(
                new ApiDataResponse<>(
                        true,
                        "Gửi lại email xác nhận thành công",
                        null,
                        null,
                        HttpStatus.OK
                ),
                HttpStatus.OK
        );
    }

    @PostMapping({"/api/v1/auth/login", "/api/identity/login", "/api/identity/auth/login"})
    public ResponseEntity<ApiDataResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        return new ResponseEntity<>(
                new ApiDataResponse<>(
                        true,
                        "Đăng nhập thành công",
                        accountService.login(request),
                        null,
                        HttpStatus.OK
                ),
                HttpStatus.OK
        );
    }

    @PostMapping({"/api/v1/auth/refresh-token", "/api/identity/refresh-token", "/api/identity/auth/refresh-token"})
    public ResponseEntity<ApiDataResponse<TokenRefreshResponse>> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        return new ResponseEntity<>(
                new ApiDataResponse<>(
                        true,
                        "Làm mới token thành công",
                        accountService.refreshToken(request),
                        null,
                        HttpStatus.OK
                ),
                HttpStatus.OK
        );
    }

    @PostMapping({"/api/v1/auth/logout", "/api/identity/logout", "/api/identity/auth/logout"})
    public ResponseEntity<ApiDataResponse<Void>> logout(@RequestBody(required = false) LogoutRequest request) {
        if (request != null) {
            accountService.logout(request);
        }
        return new ResponseEntity<>(
                new ApiDataResponse<>(
                        true,
                        "Đăng xuất thành công",
                        null,
                        null,
                        HttpStatus.OK
                ),
                HttpStatus.OK
        );
    }

    @GetMapping(value = {"/.well-known/jwks.json", "/api/v1/auth/.well-known/jwks.json", "/api/identity/.well-known/jwks.json"}, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> getJwks() {
        return ResponseEntity.ok(new JWKSet(rsaKey.toPublicJWK()).toJSONObject());
    }
}
