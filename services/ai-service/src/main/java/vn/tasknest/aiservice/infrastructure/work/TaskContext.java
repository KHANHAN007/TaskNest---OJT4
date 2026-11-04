package vn.tasknest.aiservice.infrastructure.work;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.*;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.*;
import vn.tasknest.aiservice.application.AiException;

@Component
public class TaskContext {
    private final RestClient client;
    public TaskContext(@Qualifier("aiWorkClient") RestClient client) { this.client = client; }
    public Snapshot read(String token, long taskId) {
        Envelope result;
        try {
            // Work rechecks the caller's live membership and time visibility. No service/admin identity.
            result = client.get().uri("/api/work/projects/workspace")
                .headers(h -> h.setBearerAuth(token)).retrieve().body(Envelope.class);
        } catch (RestClientResponseException ex) {
            if (ex.getStatusCode().value() == 401 || ex.getStatusCode().value() == 403)
                throw new AiException(HttpStatus.FORBIDDEN, "AI_CONTEXT_DENIED", "Không còn quyền đọc dữ liệu nhiệm vụ.");
            throw unavailable();
        } catch (RestClientException ex) { throw unavailable(); }
        if (result == null || result.data() == null || result.data().tasks() == null) throw unavailable();
        var task = result.data().tasks().stream().filter(t -> t.id() == taskId).findFirst()
            .orElseThrow(() -> new AiException(HttpStatus.NOT_FOUND, "AI_TASK_NOT_FOUND", "Nhiệm vụ không tồn tại hoặc bạn không còn quyền xem."));
        // Explicit allowlist: never forward descriptions, comments, files, invitations or hidden hours.
        var fields = new LinkedHashMap<String,Object>();
        fields.put("currentDateVietnam", java.time.LocalDate.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).toString());
        fields.put("id", task.id()); fields.put("title", task.title() == null ? "" : task.title().substring(0, Math.min(120, task.title().length())));
        fields.put("status", task.status()); fields.put("priority", task.priority());
        fields.put("startsOn", task.startsOn()); fields.put("deadlineOn", task.deadlineOn());
        fields.put("estimatedHours", task.estimatedSeconds() / 3600.0); fields.put("blocked", task.blocked());
        fields.put("visibleSpentHours", task.spentSeconds() == null ? "không có quyền xem" : task.spentSeconds() / 3600.0);
        return new Snapshot(fields, new Source("TSK-" + task.id(), "/tasks/" + task.id(), task.deadlineOn(), task.estimatedSeconds() / 3600.0, task.spentSeconds() == null ? null : task.spentSeconds() / 3600.0));
    }
    private static AiException unavailable() { return new AiException(HttpStatus.SERVICE_UNAVAILABLE, "AI_CONTEXT_UNAVAILABLE", "Chưa tải được dữ liệu thật. Vui lòng thử lại sau."); }
    public record Source(String label, String href, String deadline, double estimatedHours, Double visibleSpentHours) {}
    public record Snapshot(Map<String,Object> fields, Source source) {}
    @JsonIgnoreProperties(ignoreUnknown = true) public record Envelope(Data data) {}
    @JsonIgnoreProperties(ignoreUnknown = true) public record Data(List<Task> tasks) {}
    @JsonIgnoreProperties(ignoreUnknown = true) public record Task(long id, String title, String status, String priority, String startsOn, String deadlineOn, long estimatedSeconds, boolean blocked, Double spentSeconds) {}
}
