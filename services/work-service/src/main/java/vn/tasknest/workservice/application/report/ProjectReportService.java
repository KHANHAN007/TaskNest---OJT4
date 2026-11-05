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
        throw new WorkException(HttpStatus.NOT_IMPLEMENTED, "REPORT_NOT_IMPLEMENTED",
            "Loại báo cáo chưa được triển khai.");
    }
}
