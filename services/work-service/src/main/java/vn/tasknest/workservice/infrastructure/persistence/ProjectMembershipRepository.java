package vn.tasknest.workservice.infrastructure.persistence;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tasknest.workservice.domain.project.*;

public interface ProjectMembershipRepository extends JpaRepository<ProjectMembership, MembershipId> {
    boolean existsByIdAndStatus(MembershipId id, MembershipStatus status);
}
