package vn.tasknest.workservice.api.project;

import java.time.Instant;
import java.time.LocalDate;
import vn.tasknest.workservice.domain.project.*;

public record ProjectResponse(Long id, String name, String description, String ownerUserId,
    String managerUserId, ProjectStatus status, ProjectRole role, LocalDate startsOn, LocalDate endsOn,
    boolean hasAvatar, Long version, Instant createdAt, Instant updatedAt) {
    public static ProjectResponse from(Project project, ProjectRole role) {
        return new ProjectResponse(project.getId(), project.getName(), project.getDescription(), project.getOwnerUserId(),
            project.getManagerUserId(), project.getStatus(), role, project.getStartsOn(), project.getEndsOn(),
            project.getAvatarStorageKey() != null, project.getVersion(), project.getCreatedAt(), project.getUpdatedAt());
    }
}
