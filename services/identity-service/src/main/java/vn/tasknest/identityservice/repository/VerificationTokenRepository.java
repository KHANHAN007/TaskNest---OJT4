package vn.tasknest.identityservice.repository;

import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import vn.tasknest.identityservice.domain.VerificationToken;

@Repository
public interface VerificationTokenRepository extends JpaRepository<VerificationToken, String> {

    Optional<VerificationToken> findByTokenAndTokenType(String token, String tokenType);

    Optional<VerificationToken> findTopByUserIdAndTokenTypeOrderByCreatedAtDesc(Long userId, String tokenType);

    long countByUserIdAndTokenTypeAndCreatedAtAfter(Long userId, String tokenType, Instant after);

    @Modifying
    @Query("UPDATE VerificationToken vt SET vt.revoked = true WHERE vt.user.id = :userId AND vt.tokenType = :tokenType AND vt.revoked = false AND vt.usedAt IS NULL")
    void revokeAllByUserIdAndTokenType(@Param("userId") Long userId, @Param("tokenType") String tokenType);
}
