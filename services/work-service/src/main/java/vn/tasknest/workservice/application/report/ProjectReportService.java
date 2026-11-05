package vn.tasknest.workservice.application.report;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Timestamp;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tasknest.workservice.application.WorkException;
import vn.tasknest.workservice.application.security.*;
import vn.tasknest.workservice.domain.project.ProjectRole;
import vn.tasknest.workservice.infrastructure.identity.IdentityDirectoryClient;

@Service
public class ProjectReportService {
    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final int MAX_ROWS = 10000;
    public enum ReportType { TASKS, TIME }
    public record Export(String filename, byte[] content) {}

    private final NamedParameterJdbcTemplate db;
    private final ProjectPermissionService permissions;
    private final IdentityDirectoryClient directory;
    private final Clock clock;

    public ProjectReportService(NamedParameterJdbcTemplate db, ProjectPermissionService permissions,
            IdentityDirectoryClient directory, Clock clock) {
        this.db = db;
        this.permissions = permissions;
        this.directory = directory;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public Export export(WorkActor actor, long projectId, ReportType type, LocalDate from, LocalDate to) {
        var access = permissions.requireMember(projectId, actor);
        if (type == null || from == null || to == null || from.isAfter(to)
                || from.getYear() < 1000 || to.getYear() > 9999
                || ChronoUnit.DAYS.between(from, to) >= 366) {
            throw new WorkException(HttpStatus.BAD_REQUEST, "INVALID_REPORT_PERIOD",
                "Chọn khoảng ngày hợp lệ, tối đa 366 ngày (tính cả ngày đầu và cuối).");
        }
        if (type != ReportType.TASKS) {
            throw new WorkException(HttpStatus.NOT_IMPLEMENTED, "REPORT_NOT_IMPLEMENTED",
                "Loại báo cáo chưa được triển khai.");
        }
        Instant now = clock.instant();
        Instant start = from.atStartOfDay(BUSINESS_ZONE).toInstant();
        Instant end = to.plusDays(1).atStartOfDay(BUSINESS_ZONE).toInstant();
        if (end.isAfter(now)) end = now;
        boolean manager = access.role() != ProjectRole.MEMBER;
        Map<String, Object> params = new HashMap<>();
        params.put("project", projectId);
        params.put("user", actor.userId());
        params.put("from", from);
        params.put("to", to);
        params.put("start", Timestamp.from(start));
        params.put("end", Timestamp.from(end));
        params.put("limit", MAX_ROWS + 1);

        List<Map<String, Object>> rows = tasks(params, manager);
        if (rows.size() > MAX_ROWS) {
            throw new WorkException(HttpStatus.UNPROCESSABLE_ENTITY, "REPORT_TOO_LARGE",
                "Báo cáo vượt 10.000 dòng. Hãy chọn khoảng ngày ngắn hơn.");
        }
        String userColumn = "assignee_user_id";
        Set<String> ids = new HashSet<>();
        rows.forEach(row -> ids.add((String) row.get(userColumn)));
        Map<String, String> names = directory.names(ids);
        var csv = new CsvDocument();
        String projectName = access.project().getName();
        String generatedAt = display(now);
        if (type == ReportType.TASKS) {
            csv.row("ID dự án", "Dự án", "Từ ngày", "Đến ngày", "ID nhiệm vụ", "Nhiệm vụ",
                "ID người phụ trách", "Người phụ trách", "Trạng thái hiện tại", "Ưu tiên", "Ngày bắt đầu",
                "Deadline", "Giờ ước tính toàn nhiệm vụ", "Giờ đã ghi trong kỳ", "Xuất lúc (giờ Việt Nam)");
            for (var row : rows) {
                String user = (String) row.get("assignee_user_id");
                csv.row(projectId, projectName, from, to, row.get("id"), row.get("name"), user,
                    names.getOrDefault(user, user), status((String) row.get("status")), row.get("priority"),
                    row.get("starts_on"), row.get("deadline_on"), hours(row.get("estimated_seconds")),
                    hours(row.get("logged_seconds")), generatedAt);
            }
        }
        return new Export("tasknest-project-" + projectId + "-" + type.name().toLowerCase(Locale.ROOT)
            + "-" + from + "-" + to + ".csv", csv.bytes());
    }

    private List<Map<String, Object>> tasks(Map<String, Object> params, boolean manager) {
        String timeScope = manager ? "" : " AND e.user_id=:user";
        String taskScope = manager ? "" : " AND t.assignee_user_id=:user";
        return db.queryForList("""
            SELECT t.id,t.name,t.assignee_user_id,t.status,t.priority,t.starts_on,t.deadline_on,t.estimated_seconds,
                COALESCE((SELECT SUM(GREATEST(0,TIMESTAMPDIFF(MICROSECOND,
                    GREATEST(e.started_at,:start),LEAST(COALESCE(e.ended_at,:end),:end))))/1000000.0
                    FROM time_entries e WHERE e.project_id=t.project_id AND e.task_id=t.id
                    AND e.started_at<:end AND COALESCE(e.ended_at,:end)>:start
            """ + timeScope + """
                ),0) logged_seconds
            FROM tasks t WHERE t.project_id=:project AND t.deadline_on BETWEEN :from AND :to
            """ + taskScope + " ORDER BY t.deadline_on,t.id LIMIT :limit", params);
    }

    private static String display(Instant instant) {
        return instant.atZone(BUSINESS_ZONE).toOffsetDateTime().toString();
    }

    private static String hours(Object seconds) {
        return new BigDecimal(seconds.toString()).divide(BigDecimal.valueOf(3600), 4, RoundingMode.HALF_UP).toPlainString();
    }

    private static String status(String value) {
        return switch (value) {
            case "TODO" -> "Chưa bắt đầu";
            case "IN_PROGRESS" -> "Đang thực hiện";
            case "IN_REVIEW" -> "Chờ duyệt";
            case "DONE" -> "Hoàn thành";
            case "CANCELLED" -> "Đã hủy";
            default -> value;
        };
    }
}
