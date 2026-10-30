package vn.tasknest.workservice.application.workspace;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
@Service
public class TaskAlertScheduler {
    private final JdbcTemplate db;private final WorkNotificationService notifications;private final TransactionTemplate tx;private final Clock clock;
    public TaskAlertScheduler(JdbcTemplate db,WorkNotificationService notifications,TransactionTemplate tx,Clock clock){this.db=db;this.notifications=notifications;this.tx=tx;this.clock=clock;}
    @Scheduled(fixedDelay=10000) public void evaluate(){var tasks=db.queryForList("SELECT t.id,t.project_id FROM tasks t JOIN projects p ON p.id=t.project_id WHERE p.status='ACTIVE' AND t.status IN ('TODO','IN_PROGRESS','IN_REVIEW') ORDER BY t.project_id,t.id");for(var row:tasks)tx.executeWithoutResult(status->{long project=((Number)row.get("project_id")).longValue(),task=((Number)row.get("id")).longValue();if(db.queryForList("SELECT id FROM projects WHERE id=? AND status='ACTIVE' FOR UPDATE",project).isEmpty())return;var values=db.queryForList("SELECT * FROM tasks WHERE id=? AND status IN ('TODO','IN_PROGRESS','IN_REVIEW') FOR UPDATE",task);if(values.isEmpty())return;var current=values.getFirst();String phase=current.get("status").toString();LocalDate deadline=((java.sql.Date)current.get("deadline_on")).toLocalDate();var recipients=new LinkedHashSet<>(notifications.managers(project));recipients.add((String)current.get("assignee_user_id"));
        BigDecimal spent=db.queryForObject("SELECT COALESCE(SUM(TIMESTAMPDIFF(MICROSECOND,started_at,COALESCE(ended_at,UTC_TIMESTAMP(6)))),0) FROM time_entries WHERE task_id=?",BigDecimal.class,task);BigDecimal estimate=BigDecimal.valueOf(((Number)current.get("estimated_seconds")).longValue()).multiply(BigDecimal.valueOf(1000000));
        if(spent.compareTo(estimate)>0)raise(current,"OVERRUN",null,recipients,"Nhiệm vụ vượt thời gian ước tính",spent.longValue());else if(spent.multiply(BigDecimal.valueOf(10)).compareTo(estimate.multiply(BigDecimal.valueOf(8)))>=0)raise(current,"RISK",null,recipients,"Nhiệm vụ có rủi ro vượt ước tính",spent.longValue());
        if(deadline.isBefore(LocalDate.now(clock.withZone(ZoneId.of("Asia/Ho_Chi_Minh"))))){if(phase.equals("IN_REVIEW"))raise(current,"REVIEW_OVERDUE",((Number)current.get("latest_submission_id")).longValue(),notifications.managers(project),"Nhiệm vụ chờ duyệt sau deadline; cần xem xét kết quả",null);else raise(current,"OVERDUE",null,recipients,"Nhiệm vụ đã quá hạn thực hiện",null);}
    });}
    private void raise(Map<String,Object> task,String type,Long submission,Collection<String> recipients,String title,Long observed){long id=((Number)task.get("id")).longValue(),project=((Number)task.get("project_id")).longValue();if(db.update("INSERT IGNORE INTO task_alerts(project_id,task_id,alert_type,submission_id,observed_microseconds,estimated_seconds_snapshot,deadline_on_snapshot,raised_at) VALUES(?,?,?,?,?,?,?,?)",project,id,type,submission,observed,task.get("estimated_seconds"),task.get("deadline_on"),Timestamp.from(clock.instant()))==0)return;notifications.task(project,id,null,recipients,"work.task.alert."+type.toLowerCase(Locale.ROOT),title);db.update("INSERT INTO activity_logs(project_id,task_id,action,entity_type,entity_id) VALUES(?,?,'TASK_ALERT','TASK',?)",project,id,String.valueOf(id));}
}
