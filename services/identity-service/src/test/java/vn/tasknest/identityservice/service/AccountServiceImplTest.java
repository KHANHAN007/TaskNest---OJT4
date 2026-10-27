package vn.tasknest.identityservice.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import vn.tasknest.identityservice.api.dto.auth.request.RegisterRequest;
import vn.tasknest.identityservice.api.dto.auth.response.VerifyEmailResponse;
import vn.tasknest.identityservice.api.dto.user.response.UserResponse;
import vn.tasknest.identityservice.domain.User;
import vn.tasknest.identityservice.domain.VerificationToken;
import vn.tasknest.identityservice.exception.CooldownException;
import vn.tasknest.identityservice.exception.DuplicateEmailException;
import vn.tasknest.identityservice.exception.EmailAlreadyVerifiedException;
import vn.tasknest.identityservice.exception.NotFoundUser;
import vn.tasknest.identityservice.exception.RateLimitExceededException;
import vn.tasknest.identityservice.exception.TokenExpiredException;
import vn.tasknest.identityservice.exception.TokenNotFoundException;
import vn.tasknest.identityservice.exception.ValidationException;
import vn.tasknest.identityservice.repository.UserRepository;
import vn.tasknest.identityservice.repository.VerificationTokenRepository;

import vn.tasknest.identityservice.api.dto.auth.request.LoginRequest;
import vn.tasknest.identityservice.api.dto.auth.request.LogoutRequest;
import vn.tasknest.identityservice.api.dto.auth.request.RefreshTokenRequest;
import vn.tasknest.identityservice.api.dto.auth.response.LoginResponse;
import vn.tasknest.identityservice.api.dto.auth.response.TokenRefreshResponse;
import vn.tasknest.identityservice.domain.RefreshToken;
import vn.tasknest.identityservice.exception.InvalidCredentialsException;
import vn.tasknest.identityservice.exception.InvalidRefreshTokenException;
import vn.tasknest.identityservice.repository.RefreshTokenRepository;

@ExtendWith(MockitoExtension.class)
class AccountServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private VerificationTokenRepository verificationTokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @Mock
    private TokenService tokenService;

    private AccountServiceImpl accountService;

    @BeforeEach
    void setUp() {
        accountService = new AccountServiceImpl(
            userRepository,
            verificationTokenRepository,
            passwordEncoder,
            refreshTokenRepository,
            tokenService
        );
    }

    @Test
    void register_success_acc01_to_acc04_and_verify01() {
        RegisterRequest request = new RegisterRequest(
            "  Nguyen Van A  ",
            "  User.Test@Example.COM  ",
            "password123",
            "password123"
        );

        when(userRepository.existsByEmail("user.test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("hashed_password123");

        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(1L);
            user.setCreatedAt(Instant.now());
            return user;
        });

        UserResponse response = accountService.register(request);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("Nguyen Van A", response.getFullName());
        assertEquals("user.test@example.com", response.getEmail());
        assertFalse(response.isEmailVerified());
        assertNotNull(response.getCreatedAt());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();

        assertEquals("Nguyen Van A", savedUser.getFullName());
        assertEquals("user.test@example.com", savedUser.getEmail());
        assertFalse(savedUser.isEmailVerified());

        ArgumentCaptor<VerificationToken> tokenCaptor = ArgumentCaptor.forClass(VerificationToken.class);
        verify(verificationTokenRepository).save(tokenCaptor.capture());
        VerificationToken token = tokenCaptor.getValue();
        assertNotNull(token.getToken());
        assertEquals("VERIFY_EMAIL", token.getTokenType());
        assertFalse(token.isRevoked());
        assertTrue(token.getExpiresAt().isAfter(Instant.now()));
    }

    // ACC-02 tests
    @Test
    void register_nullFullName_throwsValidationException() {
        RegisterRequest request = new RegisterRequest(null, "user@example.com", "password123", "password123");
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("Họ tên"));
    }

    @Test
    void register_emptyFullNameAfterTrim_throwsValidationException() {
        RegisterRequest request = new RegisterRequest("     ", "user@example.com", "password123", "password123");
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("Họ tên"));
    }

    @Test
    void register_fullNameTooShort_throwsValidationException() {
        RegisterRequest request = new RegisterRequest(" A ", "user@example.com", "password123", "password123");
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("độ dài từ 2 đến 100"));
    }

    @Test
    void register_fullNameTooLong_throwsValidationException() {
        String longName = "A".repeat(101);
        RegisterRequest request = new RegisterRequest(longName, "user@example.com", "password123", "password123");
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("độ dài từ 2 đến 100"));
    }

    // ACC-03 tests
    @Test
    void register_nullEmail_throwsValidationException() {
        RegisterRequest request = new RegisterRequest("Nguyen Van A", null, "password123", "password123");
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("Email"));
    }

    @Test
    void register_emptyEmail_throwsValidationException() {
        RegisterRequest request = new RegisterRequest("Nguyen Van A", "   ", "password123", "password123");
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("Email"));
    }

    @Test
    void register_invalidEmailFormat_throwsValidationException() {
        String[] invalidEmails = {"plainaddress", "@missinglocal.com", "missingdomain@", "two@@domain.com", "spaces in@mail.com"};
        for (String email : invalidEmails) {
            RegisterRequest request = new RegisterRequest("Nguyen Van A", email, "password123", "password123");
            ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request),
                "Expected ValidationException for email: " + email);
            assertTrue(ex.getMessage().contains("Email không đúng định dạng"));
        }
    }

    @Test
    void register_duplicateEmail_throwsDuplicateEmailException() {
        RegisterRequest request = new RegisterRequest("Nguyen Van A", "  Existing@Domain.com  ", "password123", "password123");
        when(userRepository.existsByEmail("existing@domain.com")).thenReturn(true);

        DuplicateEmailException ex = assertThrows(DuplicateEmailException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("Email đã tồn tại"));
        verify(userRepository, never()).save(any());
    }

    // ACC-04 tests
    @Test
    void register_passwordLessThan8Chars_throwsValidationException() {
        RegisterRequest request = new RegisterRequest("Nguyen Van A", "test@domain.com", "short12", "short12");
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("tối thiểu 8 ký tự"));
    }

    @Test
    void register_passwordNull_throwsValidationException() {
        RegisterRequest request = new RegisterRequest("Nguyen Van A", "test@domain.com", null, "password123");
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("tối thiểu 8 ký tự"));
    }

    @Test
    void register_confirmPasswordMismatch_throwsValidationException() {
        RegisterRequest request = new RegisterRequest("Nguyen Van A", "test@domain.com", "password123", "differentPassword");
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("Xác nhận mật khẩu không khớp"));
    }

    @Test
    void register_confirmPasswordNull_throwsValidationException() {
        RegisterRequest request = new RegisterRequest("Nguyen Van A", "test@domain.com", "password123", null);
        ValidationException ex = assertThrows(ValidationException.class, () -> accountService.register(request));
        assertTrue(ex.getMessage().contains("Xác nhận mật khẩu không khớp"));
    }

    // VERIFY-01, 02, 03: verifyEmail tests
    @Test
    void verifyEmail_success() {
        String tokenStr = "valid-token-uuid";
        User user = new User("Nguyen Van A", "user@example.com", "hash");
        user.setId(10L);
        user.setEmailVerified(false);

        VerificationToken vt = VerificationToken.builder()
            .id("id-1")
            .token(tokenStr)
            .tokenType("VERIFY_EMAIL")
            .user(user)
            .expiresAt(Instant.now().plus(24, ChronoUnit.HOURS))
            .revoked(false)
            .build();

        when(verificationTokenRepository.findByTokenAndTokenType(tokenStr, "VERIFY_EMAIL"))
            .thenReturn(Optional.of(vt));

        VerifyEmailResponse response = accountService.verifyEmail(tokenStr);

        assertNotNull(response);
        assertTrue(response.isVerified());
        assertEquals("user@example.com", response.getEmail());
        assertTrue(user.isEmailVerified());
        assertNotNull(vt.getUsedAt());
        verify(userRepository).save(user);
        verify(verificationTokenRepository).save(vt);
    }

    @Test
    void verifyEmail_tokenNotFound_throwsTokenNotFoundException() {
        when(verificationTokenRepository.findByTokenAndTokenType("unknown", "VERIFY_EMAIL"))
            .thenReturn(Optional.empty());

        assertThrows(TokenNotFoundException.class, () -> accountService.verifyEmail("unknown"));
    }

    @Test
    void verifyEmail_tokenRevoked_throwsTokenExpiredException() {
        VerificationToken vt = VerificationToken.builder()
            .token("revoked-token")
            .tokenType("VERIFY_EMAIL")
            .revoked(true)
            .expiresAt(Instant.now().plus(24, ChronoUnit.HOURS))
            .build();

        when(verificationTokenRepository.findByTokenAndTokenType("revoked-token", "VERIFY_EMAIL"))
            .thenReturn(Optional.of(vt));

        assertThrows(TokenExpiredException.class, () -> accountService.verifyEmail("revoked-token"));
    }

    @Test
    void verifyEmail_tokenAlreadyUsed_throwsTokenExpiredException() {
        VerificationToken vt = VerificationToken.builder()
            .token("used-token")
            .tokenType("VERIFY_EMAIL")
            .revoked(false)
            .usedAt(Instant.now())
            .expiresAt(Instant.now().plus(24, ChronoUnit.HOURS))
            .build();

        when(verificationTokenRepository.findByTokenAndTokenType("used-token", "VERIFY_EMAIL"))
            .thenReturn(Optional.of(vt));

        assertThrows(TokenExpiredException.class, () -> accountService.verifyEmail("used-token"));
    }

    @Test
    void verifyEmail_tokenExpired_throwsTokenExpiredException() {
        VerificationToken vt = VerificationToken.builder()
            .token("expired-token")
            .tokenType("VERIFY_EMAIL")
            .revoked(false)
            .expiresAt(Instant.now().minus(1, ChronoUnit.HOURS))
            .build();

        when(verificationTokenRepository.findByTokenAndTokenType("expired-token", "VERIFY_EMAIL"))
            .thenReturn(Optional.of(vt));

        assertThrows(TokenExpiredException.class, () -> accountService.verifyEmail("expired-token"));
    }

    // VERIFY-03, 04: resendVerificationEmail tests
    @Test
    void resendVerificationEmail_success() {
        User user = new User("Nguyen Van A", "user@example.com", "hash");
        user.setId(5L);
        user.setEmailVerified(false);

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        // Token cũ tạo cách đây 70 giây (> 60s cooldown)
        VerificationToken oldToken = VerificationToken.builder()
            .createdAt(Instant.now().minus(70, ChronoUnit.SECONDS))
            .build();
        when(verificationTokenRepository.findTopByUserIdAndTokenTypeOrderByCreatedAtDesc(5L, "VERIFY_EMAIL"))
            .thenReturn(Optional.of(oldToken));
        when(verificationTokenRepository.countByUserIdAndTokenTypeAndCreatedAtAfter(eq(5L), eq("VERIFY_EMAIL"), any(Instant.class)))
            .thenReturn(2L);

        accountService.resendVerificationEmail("user@example.com");

        verify(verificationTokenRepository).revokeAllByUserIdAndTokenType(5L, "VERIFY_EMAIL");
        verify(verificationTokenRepository).save(any(VerificationToken.class));
    }

    @Test
    void resendVerificationEmail_userNotFound_throwsNotFoundUser() {
        when(userRepository.findByEmail("notfound@example.com")).thenReturn(Optional.empty());
        assertThrows(NotFoundUser.class, () -> accountService.resendVerificationEmail("notfound@example.com"));
    }

    @Test
    void resendVerificationEmail_alreadyVerified_throwsEmailAlreadyVerifiedException() {
        User user = new User("Nguyen Van A", "user@example.com", "hash");
        user.setEmailVerified(true);
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));

        assertThrows(EmailAlreadyVerifiedException.class, () -> accountService.resendVerificationEmail("user@example.com"));
    }

    @Test
    void resendVerificationEmail_cooldownActive_throwsCooldownException() {
        User user = new User("Nguyen Van A", "user@example.com", "hash");
        user.setId(5L);
        user.setEmailVerified(false);
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));

        // Token mới tạo cách đây 20 giây (< 60s)
        VerificationToken recentToken = VerificationToken.builder()
            .createdAt(Instant.now().minus(20, ChronoUnit.SECONDS))
            .build();
        when(verificationTokenRepository.findTopByUserIdAndTokenTypeOrderByCreatedAtDesc(5L, "VERIFY_EMAIL"))
            .thenReturn(Optional.of(recentToken));

        CooldownException ex = assertThrows(CooldownException.class, () -> accountService.resendVerificationEmail("user@example.com"));
        assertTrue(ex.getRemainingSeconds() > 0 && ex.getRemainingSeconds() <= 40);
    }

    @Test
    void resendVerificationEmail_rateLimitExceeded_throwsRateLimitExceededException() {
        User user = new User("Nguyen Van A", "user@example.com", "hash");
        user.setId(5L);
        user.setEmailVerified(false);
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));

        VerificationToken oldToken = VerificationToken.builder()
            .createdAt(Instant.now().minus(100, ChronoUnit.SECONDS))
            .build();
        when(verificationTokenRepository.findTopByUserIdAndTokenTypeOrderByCreatedAtDesc(5L, "VERIFY_EMAIL"))
            .thenReturn(Optional.of(oldToken));
        when(verificationTokenRepository.countByUserIdAndTokenTypeAndCreatedAtAfter(eq(5L), eq("VERIFY_EMAIL"), any(Instant.class)))
            .thenReturn(5L);

        assertThrows(RateLimitExceededException.class, () -> accountService.resendVerificationEmail("user@example.com"));
    }

    @Test
    void login_success_returnsAccessAndRefreshToken() {
        User user = new User("Nguyen Van A", "user@example.com", "hashedPassword");
        user.setId(10L);
        user.setEmailVerified(true);
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("rawPass123", "hashedPassword")).thenReturn(true);
        when(tokenService.generateAccessToken(user)).thenReturn("mock-access-token-rs256");

        RefreshToken mockRefreshToken = RefreshToken.builder()
            .token("mock-refresh-token")
            .expiresAt(Instant.now().plus(7, ChronoUnit.DAYS))
            .build();
        when(tokenService.generateRefreshToken(user)).thenReturn(mockRefreshToken);

        LoginRequest request = new LoginRequest("user@example.com", "rawPass123");
        LoginResponse response = accountService.login(request);

        assertNotNull(response);
        assertEquals("mock-access-token-rs256", response.getAccessToken());
        assertEquals("mock-refresh-token", response.getRefreshToken());
        assertEquals("Bearer", response.getTokenType());
        assertEquals(900L, response.getExpiresIn());
        assertEquals("user@example.com", response.getUser().getEmail());
    }

    @Test
    void login_wrongPassword_throwsInvalidCredentialsException() {
        User user = new User("Nguyen Van A", "user@example.com", "hashedPassword");
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrongPass", "hashedPassword")).thenReturn(false);

        LoginRequest request = new LoginRequest("user@example.com", "wrongPass");
        assertThrows(InvalidCredentialsException.class, () -> accountService.login(request));
    }

    @Test
    void login_emailNotFound_throwsInvalidCredentialsException() {
        when(userRepository.findByEmail("unknown@example.com")).thenReturn(Optional.empty());

        LoginRequest request = new LoginRequest("unknown@example.com", "password");
        assertThrows(InvalidCredentialsException.class, () -> accountService.login(request));
    }

    @Test
    void refreshToken_success_rotatesTokens() {
        User user = new User("Nguyen Van A", "user@example.com", "hash");
        RefreshToken oldToken = RefreshToken.builder()
            .user(user)
            .token("old-refresh-token")
            .revoked(false)
            .expiresAt(Instant.now().plus(5, ChronoUnit.DAYS))
            .build();
        when(refreshTokenRepository.findByToken("old-refresh-token")).thenReturn(Optional.of(oldToken));

        RefreshToken newToken = RefreshToken.builder()
            .token("new-refresh-token")
            .build();
        when(tokenService.generateRefreshToken(user)).thenReturn(newToken);
        when(tokenService.generateAccessToken(user)).thenReturn("new-access-token-rs256");

        RefreshTokenRequest request = new RefreshTokenRequest("old-refresh-token");
        TokenRefreshResponse response = accountService.refreshToken(request);

        assertNotNull(response);
        assertEquals("new-access-token-rs256", response.getAccessToken());
        assertEquals("new-refresh-token", response.getRefreshToken());
        assertTrue(oldToken.isRevoked());
        assertEquals("new-refresh-token", oldToken.getReplacedByToken());
        verify(refreshTokenRepository).save(oldToken);
    }

    @Test
    void refreshToken_revokedToken_triggersReuseDetectionAndRevokesAll() {
        User user = new User("Nguyen Van A", "user@example.com", "hash");
        RefreshToken revokedToken = RefreshToken.builder()
            .user(user)
            .token("already-revoked-token")
            .revoked(true)
            .expiresAt(Instant.now().plus(5, ChronoUnit.DAYS))
            .build();
        when(refreshTokenRepository.findByToken("already-revoked-token")).thenReturn(Optional.of(revokedToken));

        RefreshTokenRequest request = new RefreshTokenRequest("already-revoked-token");
        assertThrows(InvalidRefreshTokenException.class, () -> accountService.refreshToken(request));

        verify(refreshTokenRepository).revokeAllActiveTokensByUser(user);
    }

    @Test
    void refreshToken_expiredToken_throwsInvalidRefreshTokenException() {
        RefreshToken expiredToken = RefreshToken.builder()
            .token("expired-token")
            .revoked(false)
            .expiresAt(Instant.now().minus(1, ChronoUnit.DAYS))
            .build();
        when(refreshTokenRepository.findByToken("expired-token")).thenReturn(Optional.of(expiredToken));

        RefreshTokenRequest request = new RefreshTokenRequest("expired-token");
        assertThrows(InvalidRefreshTokenException.class, () -> accountService.refreshToken(request));
    }

    @Test
    void logout_success_revokesToken() {
        RefreshToken token = RefreshToken.builder()
            .token("active-token")
            .revoked(false)
            .build();
        when(refreshTokenRepository.findByToken("active-token")).thenReturn(Optional.of(token));

        accountService.logout(new LogoutRequest("active-token"));

        assertTrue(token.isRevoked());
        verify(refreshTokenRepository).save(token);
    }
}
