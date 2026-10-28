package vn.tasknest.workservice.infrastructure.persistence;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import vn.tasknest.workservice.domain.project.*;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    boolean existsByOwnerUserIdAndStatusAndNameIgnoreCase(String ownerUserId, ProjectStatus status, String name);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Project p where p.id = :id")
    Optional<Project> findForUpdate(@Param("id") Long id);

    @Query(
        value = """
            select p from Project p
            join ProjectMembership m on m.id.projectId = p.id
            where m.id.userId = :userId
              and m.status = :membershipStatus
              and (:status is null or p.status = :status)
              and (
                  :roleFilter = 'ALL'
                  or (:roleFilter = 'OWNER' and p.ownerUserId = :userId)
                  or (:roleFilter = 'MANAGER' and p.managerUserId = :userId and p.ownerUserId <> :userId)
                  or (:roleFilter = 'MEMBER' and p.ownerUserId <> :userId and (p.managerUserId is null or p.managerUserId <> :userId))
              )
              and (:qPattern = '' or lower(p.name) like lower(:qPattern) escape '\\')
            """,
        countQuery = """
            select count(p) from Project p
            join ProjectMembership m on m.id.projectId = p.id
            where m.id.userId = :userId
              and m.status = :membershipStatus
              and (:status is null or p.status = :status)
              and (
                  :roleFilter = 'ALL'
                  or (:roleFilter = 'OWNER' and p.ownerUserId = :userId)
                  or (:roleFilter = 'MANAGER' and p.managerUserId = :userId and p.ownerUserId <> :userId)
                  or (:roleFilter = 'MEMBER' and p.ownerUserId <> :userId and (p.managerUserId is null or p.managerUserId <> :userId))
              )
              and (:qPattern = '' or lower(p.name) like lower(:qPattern) escape '\\')
            """
    )
    Page<Project> findMemberProjects(
        @Param("userId") String userId,
        @Param("membershipStatus") MembershipStatus membershipStatus,
        @Param("status") ProjectStatus status,
        @Param("roleFilter") String roleFilter,
        @Param("qPattern") String qPattern,
        Pageable pageable
    );
}
