package vn.tasknest.identityservice.service;

import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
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

@Service
public class AccountServiceImpl implements AccountService {

    private static final Logger log = LoggerFactory.getLogger(AccountServiceImpl.class);

    public static final String TOKEN_TYPE_VERIFY_EMAIL = "VERIFY_EMAIL";
    public static final ZoneId ZONE_VN = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final int COOLDOWN_SECONDS = 60;
    private static final int MAX_RESENDS_PER_HOUR = 5;
    private static final int TOKEN_EXPIRY_HOURS = 24;

    private static final Pattern EMAIL_PATTERN = Pattern.compile(
        "^[a-zA-Z0-9_+&*-]+(?:\\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,}$"
    );

    private final UserRepository userRepository;
    private final VerificationTokenRepository verificationTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenRepository refreshTokenRepository;
    private final TokenService tokenService;

    public AccountServiceImpl(
        UserRepository userRepository,
        VerificationTokenRepository verificationTokenRepository,
        PasswordEncoder passwordEncoder,
        RefreshTokenRepository refreshTokenRepository,
        TokenService tokenService
    ) {
        this.userRepository = userRepository;
        this.verificationTokenRepository = verificationTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.refreshTokenRepository = refreshTokenRepository;
        this.tokenService = tokenService;
    }

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (request == null) {
            throw new ValidationException("Dữ liệu đăng ký không hợp lệ");
        }

        // ACC-02: Họ tên có nội dung sau khi bỏ khoảng trắng đầu/cuối. Độ dài 2–100 ký tự.
        if (request.getFullName() == null) {
            throw new ValidationException("Họ tên không được để trống");
        }
        String trimmedFullName = request.getFullName().trim();
        if (trimmedFullName.isEmpty()) {
            throw new ValidationException("Họ tên không được để trống");
        }
        if (trimmedFullName.length() < 2 || trimmedFullName.length() > 100) {
            throw new ValidationException("Họ tên phải có độ dài từ 2 đến 100 ký tự");
        }

        // ACC-03: Email đúng định dạng, bỏ khoảng trắng đầu/cuối, chuyển về chữ thường trước khi kiểm tra và lưu; duy nhất trong hệ thống.
        if (request.getEmail() == null) {
            throw new ValidationException("Email không được để trống");
        }
        String trimmedEmail = request.getEmail().trim();
        if (trimmedEmail.isEmpty()) {
            throw new ValidationException("Email không được để trống");
        }
        String normalizedEmail = trimmedEmail.toLowerCase(Locale.ROOT);
        if (!EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            throw new ValidationException("Email không đúng định dạng");
        }
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateEmailException("Email đã tồn tại trong hệ thống");
        }

        // ACC-04: Mật khẩu tối thiểu 8 ký tự; xác nhận mật khẩu phải khớp. Mật khẩu được lưu dưới dạng băm và không được trả về qua API.
        if (request.getPassword() == null || request.getPassword().length() < 8) {
            throw new ValidationException("Mật khẩu phải có tối thiểu 8 ký tự");
        }
        if (request.getConfirmPassword() == null || !request.getPassword().equals(request.getConfirmPassword())) {
            throw new ValidationException("Xác nhận mật khẩu không khớp");
        }

        String passwordHash = passwordEncoder.encode(request.getPassword());
        User user = new User(trimmedFullName, normalizedEmail, passwordHash);
        // VERIFY-01: Tài khoản mới đăng ký ở trạng thái Chưa xác nhận email (is_email_verified = false)
        user.setEmailVerified(false);
        User saved = userRepository.save(user);

        // VERIFY-01, VERIFY-03: Sinh token UUID ngẫu nhiên có hiệu lực 24 giờ
        String token = UUID.randomUUID().toString();
        Instant expiresAt = Instant.now().plus(TOKEN_EXPIRY_HOURS, ChronoUnit.HOURS);
        VerificationToken verificationToken = VerificationToken.builder()
            .user(saved)
            .token(token)
            .tokenType(TOKEN_TYPE_VERIFY_EMAIL)
            .expiresAt(expiresAt)
            .revoked(false)
            .build();
        verificationTokenRepository.save(verificationToken);

        // VERIFY-05: Gửi email thất bại không được rollback/xóa tài khoản đã tạo
        sendVerificationEmail(saved.getEmail(), token);

        return UserResponse.builder()
            .id(saved.getId())
            .fullName(saved.getFullName())
            .email(saved.getEmail())
            .emailVerified(saved.isEmailVerified())
            .createdAt(saved.getCreatedAt())
            .build();
    }

    @Override
    @Transactional
    public VerifyEmailResponse verifyEmail(String token) {
        if (token == null || token.trim().isEmpty()) {
            throw new TokenNotFoundException("Token xác thực không được để trống");
        }

        VerificationToken verificationToken = verificationTokenRepository
            .findByTokenAndTokenType(token.trim(), TOKEN_TYPE_VERIFY_EMAIL)
            .orElseThrow(() -> new TokenNotFoundException("Token xác thực không tồn tại hoặc không hợp lệ"));

        // VERIFY-03: Token chỉ dùng thành công 1 lần duy nhất, có hiệu lực 24 giờ, chưa bị vô hiệu hóa
        if (verificationToken.isRevoked()) {
            throw new TokenExpiredException("Token xác thực đã bị vô hiệu hóa");
        }
        if (verificationToken.getUsedAt() != null) {
            throw new TokenExpiredException("Token xác thực đã được sử dụng");
        }
        if (verificationToken.getExpiresAt().isBefore(Instant.now())) {
            throw new TokenExpiredException("Token xác thực đã hết hạn");
        }

        User user = verificationToken.getUser();
        user.setEmailVerified(true);
        userRepository.save(user);

        verificationToken.setUsedAt(Instant.now());
        verificationTokenRepository.save(verificationToken);

        log.info("Email verified successfully for user [{}] with token [{}]", user.getEmail(), token);

        return VerifyEmailResponse.builder()
            .email(user.getEmail())
            .verified(true)
            .message("Xác nhận email thành công")
            .verifiedAt(ZonedDateTime.now(ZONE_VN))
            .build();
    }

    @Override
    @Transactional
    public void resendVerificationEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new ValidationException("Email không được để trống");
        }
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(normalizedEmail)
            .orElseThrow(() -> new NotFoundUser("Không tìm thấy người dùng với email: " + normalizedEmail));

        // Nếu đã xác thực rồi thì không cần gửi lại
        if (user.isEmailVerified()) {
            throw new EmailAlreadyVerifiedException("Tài khoản đã được xác nhận email trước đó");
        }

        // VERIFY-04: Cooldown tối thiểu 60 giây giữa 2 lần gửi
        verificationTokenRepository
            .findTopByUserIdAndTokenTypeOrderByCreatedAtDesc(user.getId(), TOKEN_TYPE_VERIFY_EMAIL)
            .ifPresent(latestToken -> {
                long secondsSinceLast = Duration.between(latestToken.getCreatedAt(), Instant.now()).getSeconds();
                if (secondsSinceLast < COOLDOWN_SECONDS) {
                    long remainingSeconds = COOLDOWN_SECONDS - secondsSinceLast;
                    throw new CooldownException(
                        "Vui lòng đợi thêm " + remainingSeconds + " giây trước khi yêu cầu gửi lại email",
                        remainingSeconds
                    );
                }
            });

        // VERIFY-04: Tối đa chỉ được gửi 5 lần/giờ cho 1 tài khoản
        Instant oneHourAgo = Instant.now().minus(1, ChronoUnit.HOURS);
        long countLastHour = verificationTokenRepository
            .countByUserIdAndTokenTypeAndCreatedAtAfter(user.getId(), TOKEN_TYPE_VERIFY_EMAIL, oneHourAgo);
        if (countLastHour >= MAX_RESENDS_PER_HOUR) {
            throw new RateLimitExceededException(
                "Bạn đã vượt quá số lần gửi lại email xác thực (tối đa 5 lần/giờ). Vui lòng thử lại sau."
            );
        }

        // VERIFY-03: Vô hiệu hóa toàn bộ token xác nhận cũ của tài khoản đó
        verificationTokenRepository.revokeAllByUserIdAndTokenType(user.getId(), TOKEN_TYPE_VERIFY_EMAIL);

        // Sinh token mới 24h
        String newToken = UUID.randomUUID().toString();
        Instant expiresAt = Instant.now().plus(TOKEN_EXPIRY_HOURS, ChronoUnit.HOURS);
        VerificationToken newVerificationToken = VerificationToken.builder()
            .user(user)
            .token(newToken)
            .tokenType(TOKEN_TYPE_VERIFY_EMAIL)
            .expiresAt(expiresAt)
            .revoked(false)
            .build();
        verificationTokenRepository.save(newVerificationToken);

        // VERIFY-05: Gửi email thất bại không được làm hỏng luồng
        sendVerificationEmail(user.getEmail(), newToken);
    }

    @Override
    @Transactional
    public LoginResponse login(LoginRequest request) {
        if (request == null || request.getEmail() == null || request.getPassword() == null) {
            throw new InvalidCredentialsException("Email hoặc mật khẩu không chính xác");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmail(normalizedEmail)
            .orElseThrow(() -> new InvalidCredentialsException("Email hoặc mật khẩu không chính xác"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException("Email hoặc mật khẩu không chính xác");
        }

        String accessToken = tokenService.generateAccessToken(user);
        RefreshToken refreshToken = tokenService.generateRefreshToken(user);

        return LoginResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken.getToken())
            .tokenType("Bearer")
            .expiresIn(TokenService.ACCESS_TOKEN_EXPIRY_SECONDS)
            .user(UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .emailVerified(user.isEmailVerified())
                .createdAt(user.getCreatedAt())
                .build())
            .build();
    }

    @Override
    @Transactional
    public TokenRefreshResponse refreshToken(RefreshTokenRequest request) {
        if (request == null || request.getRefreshToken() == null || request.getRefreshToken().trim().isEmpty()) {
            throw new InvalidRefreshTokenException("Refresh token không được để trống");
        }

        String rawToken = request.getRefreshToken().trim();
        RefreshToken refreshToken = refreshTokenRepository.findByToken(rawToken)
            .orElseThrow(() -> new InvalidRefreshTokenException("Refresh token không tồn tại"));

        if (refreshToken.isRevoked()) {
            log.warn("Detected revoked refresh token reuse attempt for user: {}", refreshToken.getUser().getEmail());
            refreshTokenRepository.revokeAllActiveTokensByUser(refreshToken.getUser());
            throw new InvalidRefreshTokenException("Refresh token đã bị thu hồi hoặc tái sử dụng không hợp lệ");
        }

        if (refreshToken.getExpiresAt().isBefore(Instant.now())) {
            throw new InvalidRefreshTokenException("Refresh token đã hết hạn");
        }

        // Vô hiệu hóa token cũ
        refreshToken.setRevoked(true);

        // Sinh refresh token mới và access token mới (Rotation)
        RefreshToken newRefreshToken = tokenService.generateRefreshToken(refreshToken.getUser());
        refreshToken.setReplacedByToken(newRefreshToken.getToken());
        refreshTokenRepository.save(refreshToken);

        String newAccessToken = tokenService.generateAccessToken(refreshToken.getUser());

        return TokenRefreshResponse.builder()
            .accessToken(newAccessToken)
            .refreshToken(newRefreshToken.getToken())
            .tokenType("Bearer")
            .expiresIn(TokenService.ACCESS_TOKEN_EXPIRY_SECONDS)
            .build();
    }

    @Override
    @Transactional
    public void logout(LogoutRequest request) {
        if (request != null && request.getRefreshToken() != null && !request.getRefreshToken().trim().isEmpty()) {
            refreshTokenRepository.findByToken(request.getRefreshToken().trim())
                .ifPresent(token -> {
                    if (!token.isRevoked()) {
                        token.setRevoked(true);
                        refreshTokenRepository.save(token);
                    }
                });
        }
    }

    private void sendVerificationEmail(String email, String token) {
        try {
            // MOCK / Log verification link (có thể mở rộng sang RabbitMQ hoặc Notification Service sau này)
            log.info("Sending verification email to [{}], verification_token: [{}], link: /api/v1/auth/verify-email?token={}",
                email, token, token);
        } catch (Exception ex) {
            log.error("Failed to dispatch verification email to [{}], error: {}", email, ex.getMessage(), ex);
        }
    }
}
