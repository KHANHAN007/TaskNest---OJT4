package vn.tasknest.notificationservice.api;
import java.time.Instant;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController @RequestMapping("/api/notifications/inbox")
public class InboxController {
    private final JdbcTemplate db;
    public InboxController(JdbcTemplate db) { this.db=db; }
    public record Item(Long id,Long projectId,Long taskId,String title,String body,Instant createdAt,Instant readAt) {}
    public record Inbox(List<Item> items,long total,long unreadCount,int page,int size) {}
    @GetMapping public Inbox list(@AuthenticationPrincipal String user,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {
        if(page<0 || page>100000 || (size!=10 && size!=20 && size!=50)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        List<Item> items=db.query("SELECT id,project_id,task_id,title,body,created_at,read_at FROM notifications WHERE recipient_user_id=? ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?",(rs,n)->new Item(rs.getLong("id"),rs.getObject("project_id",Long.class),rs.getObject("task_id",Long.class),rs.getString("title"),rs.getString("body"),rs.getTimestamp("created_at").toInstant(),rs.getTimestamp("read_at")==null?null:rs.getTimestamp("read_at").toInstant()),user,size,page*size);
        return new Inbox(items,db.queryForObject("SELECT COUNT(*) FROM notifications WHERE recipient_user_id=?",Long.class,user),db.queryForObject("SELECT COUNT(*) FROM notifications WHERE recipient_user_id=? AND read_at IS NULL",Long.class,user),page,size);
    }
    @PutMapping("/{id}/read") public void read(@AuthenticationPrincipal String user,@PathVariable Long id) {
        if(db.queryForObject("SELECT COUNT(*) FROM notifications WHERE id=? AND recipient_user_id=?",Long.class,id,user)!=1) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        db.update("UPDATE notifications SET read_at=COALESCE(read_at,UTC_TIMESTAMP(6)) WHERE id=? AND recipient_user_id=?",id,user);
    }
}
