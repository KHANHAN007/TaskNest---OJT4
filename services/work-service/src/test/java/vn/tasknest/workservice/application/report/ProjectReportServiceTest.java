package vn.tasknest.workservice.application.report;

import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.*;
import java.util.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import vn.tasknest.workservice.application.WorkException;
import vn.tasknest.workservice.application.security.*;
import vn.tasknest.workservice.domain.project.*;
import vn.tasknest.workservice.infrastructure.identity.IdentityDirectoryClient;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static vn.tasknest.workservice.application.report.ProjectReportService.ReportType.*;

class ProjectReportServiceTest {
    private static final String USER = "00000000-0000-4000-8000-000000000001";
    private final WorkActor actor = new WorkActor(USER, true);
    private final LocalDate day = LocalDate.of(2026, 11, 4);
    private final NamedParameterJdbcTemplate db = mock(NamedParameterJdbcTemplate.class);
    private final ProjectPermissionService permissions = mock(ProjectPermissionService.class);
    private final IdentityDirectoryClient directory = mock(IdentityDirectoryClient.class);
    private final Clock clock = Clock.fixed(Instant.parse("2026-11-04T05:00:00Z"), ZoneOffset.UTC);
    private final ProjectReportService service = new ProjectReportService(db, permissions, directory, clock);

    @BeforeEach void setup() {
        role(ProjectRole.MEMBER);
        when(directory.names(anySet())).thenReturn(Map.of(USER, "Nguyễn An"));
        when(db.queryForList(anyString(), anyMap())).thenReturn(List.of());
    }

    private void role(ProjectRole role) {
        var project = Project.create(USER, "Dự án thử", "Mô tả", day, day.plusDays(10), clock.instant());
        when(permissions.requireMember(7L, actor)).thenReturn(new ProjectAccess(project, role));
    }

    @Test void memberTaskExportScopesBothAssignmentAndTimeAtTheDatabase() {
        var row = new HashMap<String, Object>();
        row.putAll(Map.of("id", 2L, "name", "Nộp kết quả", "assignee_user_id", USER, "status", "IN_REVIEW",
            "priority", "HIGH", "starts_on", day, "deadline_on", day, "estimated_seconds", 7200L, "logged_seconds", 1800));
        when(db.queryForList(anyString(), anyMap())).thenReturn(List.of(row));
        var result = service.export(actor, 7, TASKS, day, day);
        String csv = new String(result.content(), StandardCharsets.UTF_8);
        assertTrue(csv.contains("Nguyễn An"));
        assertTrue(csv.contains("Chờ duyệt"));
        assertTrue(csv.contains("\"2.0000\",\"0.5000\""));
        assertEquals("tasknest-project-7-tasks-2026-11-04-2026-11-04.csv", result.filename());
        verify(db).queryForList(argThat(sql -> sql.contains("AND t.assignee_user_id=:user")
            && sql.contains("AND e.user_id=:user") && sql.contains("t.project_id=:project")),
            argThat((Map<String, ?> params) -> USER.equals(params.get("user")) && Long.valueOf(7L).equals(params.get("project"))));
    }

    @Test void managerAndOwnerCanExportProjectTimeWithoutTheMemberFilter() {
        for (var role : List.of(ProjectRole.OWNER, ProjectRole.MANAGER)) {
            role(role);
            service.export(actor, 7, TIME, day, day);
        }
        verify(db, times(2)).queryForList(argThat(sql -> sql.contains("e.project_id=:project")
            && !sql.contains("e.user_id=:user")), anyMap());
    }

    @Test void rejectsOutsidersBeforeReadingAnyReportData() {
        when(permissions.requireMember(7L, actor)).thenThrow(new WorkException(HttpStatus.NOT_FOUND, "PROJECT_NOT_FOUND", "Không có quyền."));
        assertThrows(WorkException.class, () -> service.export(actor, 7, TIME, day, day));
        verifyNoInteractions(db, directory);
    }


}
