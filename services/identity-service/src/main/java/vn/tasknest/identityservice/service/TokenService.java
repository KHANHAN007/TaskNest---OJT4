package vn.tasknest.identityservice.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tasknest.identityservice.config.RsaKeyConfiguration;
import vn.tasknest.identityservice.domain.RefreshToken;
import vn.tasknest.identityservice.domain.User;
import vn.tasknest.identityservice.repository.RefreshTokenRepository;

@Service
@RequiredArgsConstructor
@Slf4j
public class TokenService {

    public static final long ACCESS_TOKEN_EXPIRY_SECONDS = 900L; // 15 phút
    public static final long REFRESH_TOKEN_EXPIRY_DAYS = 7L;    // 7 ngày
    public static final String ISSUER = "https://identity.tasknest.vn";

    private final JwtEncoder jwtEncoder;
    private final RefreshTokenRepository refreshTokenRepository;

    public String generateAccessToken(User user) {
        Instant now = Instant.now();
        Instant expiresAt = now.plus(ACCESS_TOKEN_EXPIRY_SECONDS, ChronoUnit.SECONDS);

        JwsHeader header = JwsHeader.with(SignatureAlgorithm.RS256)
            .keyId(RsaKeyConfiguration.KEY_ID)
            .build();

        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer(ISSUER)
            .issuedAt(now)
            .expiresAt(expiresAt)
            .subject(String.valueOf(user.getId()))
            .claim("email", user.getEmail())
            .claim("fullName", user.getFullName())
            .claim("email_verified", user.isEmailVerified())
            .build();

        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    @Transactional
    public RefreshToken generateRefreshToken(User user) {
        Instant now = Instant.now();
        Instant expiresAt = now.plus(REFRESH_TOKEN_EXPIRY_DAYS, ChronoUnit.DAYS);
        String tokenValue = UUID.randomUUID().toString().replace("-", "") + UUID.randomUUID().toString().replace("-", "");

        RefreshToken refreshToken = RefreshToken.builder()
            .user(user)
            .token(tokenValue)
            .expiresAt(expiresAt)
            .revoked(false)
            .createdAt(now)
            .build();

        return refreshTokenRepository.save(refreshToken);
    }
}
