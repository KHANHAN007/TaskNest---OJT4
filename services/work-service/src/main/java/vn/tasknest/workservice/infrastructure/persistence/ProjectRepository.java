package vn.tasknest.workservice.infrastructure.persistence;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import vn.tasknest.workservice.domain.project.*;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    boolean existsByOwnerUserIdAndStatusAndNameIgnoreCase(String ownerUserId, ProjectStatus status, String name);
    boolean existsByOwnerUserIdAndStatusAndNameIgnoreCaseAndIdNot(String ownerUserId, ProjectStatus status, String name, Long id);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Project p where p.id = :id")
    Optional<Project> findForUpdate(@Param("id") Long id);
}
