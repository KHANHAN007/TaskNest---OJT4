package vn.tasknest.identityservice.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.nimbusds.jose.jwk.RSAKey;
import java.security.KeyPair;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import vn.tasknest.identityservice.config.RsaKeyConfiguration;
import vn.tasknest.identityservice.domain.RefreshToken;
import vn.tasknest.identityservice.domain.User;
import vn.tasknest.identityservice.repository.RefreshTokenRepository;

@ExtendWith(MockitoExtension.class)
class TokenServiceTest {

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    private TokenService tokenService;
    private JwtDecoder jwtDecoder;

    @BeforeEach
    void setUp() throws Exception {
        RsaKeyConfiguration rsaConfig = new RsaKeyConfiguration();
        KeyPair keyPair = rsaConfig.rsaKeyPair();
        RSAKey rsaKey = rsaConfig.rsaKey(keyPair);
        JwtEncoder jwtEncoder = rsaConfig.jwtEncoder(rsaConfig.jwkSource(rsaKey));
        jwtDecoder = rsaConfig.jwtDecoder(rsaKey);

        tokenService = new TokenService(jwtEncoder, refreshTokenRepository);
    }

    @Test
    void generateAccessToken_createsValidRs256SignedJwt() {
        User user = new User("Nguyen Van A", "user@example.com", "hash");
        user.setEmailVerified(true);

        String token = tokenService.generateAccessToken(user);

        assertNotNull(token);
        assertFalse(token.isEmpty());

        // Giải mã và kiểm tra chữ ký RS256
        Jwt decoded = jwtDecoder.decode(token);
        assertEquals("RS256", decoded.getHeaders().get("alg"));
        assertEquals("tasknest-key-1", decoded.getHeaders().get("kid"));
        assertEquals("https://identity.tasknest.vn", decoded.getIssuer().toString());
        assertEquals("user@example.com", decoded.getClaimAsString("email"));
        assertEquals("Nguyen Van A", decoded.getClaimAsString("fullName"));
        assertEquals(true, decoded.getClaimAsBoolean("email_verified"));
        assertTrue(decoded.getExpiresAt().isAfter(Instant.now()));
    }

    @Test
    void generateRefreshToken_persistsAndReturnsRefreshToken() {
        User user = new User("Nguyen Van A", "user@example.com", "hash");
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RefreshToken refreshToken = tokenService.generateRefreshToken(user);

        assertNotNull(refreshToken);
        assertNotNull(refreshToken.getToken());
        assertFalse(refreshToken.isRevoked());
        assertTrue(refreshToken.getExpiresAt().isAfter(Instant.now()));
        verify(refreshTokenRepository).save(any(RefreshToken.class));
    }
}
