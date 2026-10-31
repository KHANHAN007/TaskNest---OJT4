package vn.tasknest.workservice.api.collaboration;

import java.util.UUID;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.tasknest.workservice.application.WorkException;
import vn.tasknest.workservice.application.security.*;
import vn.tasknest.workservice.infrastructure.identity.IdentityDirectoryClient;

@RestController
public class MemberAvatarController {
    private final ProjectPermissionService permissions;
    private final JdbcTemplate db;
    private final IdentityDirectoryClient directory;
    public MemberAvatarController(ProjectPermissionService permissions, JdbcTemplate db, IdentityDirectoryClient directory) {
        this.permissions=permissions;this.db=db;this.directory=directory;
    }
    @GetMapping("/api/work/projects/{projectId}/members/{userId}/avatar")
    public ResponseEntity<byte[]> get(@AuthenticationPrincipal WorkActor actor,@PathVariable long projectId,@PathVariable UUID userId) {
        permissions.requireMember(projectId,actor);
        if(db.queryForObject("SELECT COUNT(*) FROM project_memberships WHERE project_id=? AND user_id=? AND status='ACTIVE'",Long.class,projectId,userId.toString())!=1)
            throw new WorkException(HttpStatus.NOT_FOUND,"MEMBER_NOT_FOUND","Không tìm thấy thành viên.");
        return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG).cacheControl(CacheControl.noStore())
            .header("X-Content-Type-Options","nosniff").body(directory.avatar(userId.toString()));
    }
}
