package vn.tasknest.workservice.api.workspace;
import java.time.*;
import java.util.List;
public record WorkspaceResponse(List<Member> members, List<Task> tasks, List<TimeEntry> timeEntries,
        List<Invitation> invitations, List<JoinRequest> joinRequests) {
    public record Member(Long projectId, String id, String name, String role) {}
    public record Task(Long id, Long projectId, String title, String description, String assigneeId,
        String priority, String status, LocalDate startsOn, LocalDate deadlineOn, long estimatedSeconds,
        boolean blocked, String blockedReason, Double spentSeconds, long version, Instant createdAt, Instant completedAt, Instant acceptedSubmittedAt, LocalDate acceptedDeadlineOn) {}
    public record TimeEntry(Long id, Long projectId, Long taskId, String taskTitle, String projectName,
        Instant startedAt, Instant endedAt, String source, long version) {}
    public record Invitation(Long id, Long projectId, String projectName, String inviterId,
        String inviterName, String inviterRole, String status, Instant createdAt, Instant expiresAt) {}
    public record JoinRequest(Long id, Long projectId, String projectName, String reason, String status, Instant createdAt) {}
}
