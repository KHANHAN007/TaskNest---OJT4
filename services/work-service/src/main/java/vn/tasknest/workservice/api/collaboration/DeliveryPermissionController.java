package vn.tasknest.workservice.api.collaboration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
@RestController
public class DeliveryPermissionController {
    private final JdbcTemplate db;public DeliveryPermissionController(JdbcTemplate db){this.db=db;}
    @GetMapping("/internal/work/delivery") public boolean allowed(@RequestParam long project,@RequestParam String user,@RequestParam(required=false) Long task){
        return db.queryForObject("SELECT COUNT(*) FROM project_memberships WHERE project_id=? AND user_id=? AND status='ACTIVE'",Long.class,project,user)==1&&(task==null||db.queryForObject("SELECT COUNT(*) FROM tasks WHERE id=? AND project_id=?",Long.class,task,project)==1);
    }
}
