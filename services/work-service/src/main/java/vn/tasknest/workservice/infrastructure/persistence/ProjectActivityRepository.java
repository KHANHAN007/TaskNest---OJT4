package vn.tasknest.workservice.infrastructure.persistence;

import java.sql.Timestamp;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import vn.tasknest.workservice.domain.project.Project;

/** Uses the same datasource/transaction as JPA; no user or role information comes from the body. */
@Repository
public class ProjectActivityRepository {
    private final JdbcTemplate jdbc;
    public ProjectActivityRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }
    public void recordCreated(Project project, String actorId) {
        jdbc.update("""
            INSERT INTO activity_logs(project_id,actor_user_id,action,entity_type,entity_id,entity_version,after_data,created_at)
            VALUES (?,?,'PROJECT_CREATED','PROJECT',?,?,JSON_OBJECT('name',?,'startsOn',?,'endsOn',?),?)
            """, project.getId(), actorId, project.getId().toString(), project.getVersion(), project.getName(),
            project.getStartsOn().toString(), project.getEndsOn().toString(), Timestamp.from(project.getCreatedAt()));
    }
}
