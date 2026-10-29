package vn.tasknest.workservice.infrastructure.persistence;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import vn.tasknest.workservice.domain.project.*;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    boolean existsByOwnerUserIdAndStatusAndNameIgnoreCase(String ownerUserId, ProjectStatus status, String name);
    boolean existsByOwnerUserIdAndStatusAndNameIgnoreCaseAndIdNot(String ownerUserId, ProjectStatus status, String name, Long id);
    @Query("select p from Project p where exists (select m from ProjectMembership m where m.id.projectId = p.id and m.id.userId = :userId and m.status = :status) order by p.updatedAt desc, p.id desc")
    List<Project> findAccessible(@Param("userId") String userId, @Param("status") MembershipStatus status);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Project p where p.id = :id")
    Optional<Project> findForUpdate(@Param("id") Long id);
    @Query(value = "SELECT COUNT(*) FROM time_entries WHERE project_id = :projectId AND ended_at IS NULL", nativeQuery = true)
    long countRunningTimersByProjectId(@Param("projectId") Long projectId);
}
