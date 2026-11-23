package vn.tasknest.workservice.application.community;

import java.util.Base64;
import java.util.List;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import vn.tasknest.workservice.application.WorkException;
import vn.tasknest.workservice.application.collaboration.FileValidation;

public final class DiscoveryPostImage {
    public enum Kind {
        REQUEST("request_post_images"), OPENING("opening_post_images");

        private final String table;
        Kind(String table) { this.table = table; }
    }

    private DiscoveryPostImage() {}

    public static void write(JdbcTemplate db, Kind kind, long post, String base64, boolean remove) {
        if (base64 == null) {
            if (remove) db.update("DELETE FROM " + kind.table + " WHERE post_id=?", post);
            return;
        }
        byte[] bytes;
        try {
            bytes = Base64.getDecoder().decode(base64);
            if (bytes.length == 0 || bytes.length > 1024 * 1024 || remove) throw new IllegalArgumentException();
        } catch (IllegalArgumentException invalid) {
            throw new WorkException(HttpStatus.BAD_REQUEST,"INVALID_POST_IMAGE","Chọn ảnh PNG hoặc JPG tối đa 1 MB.");
        }
        String extension = (bytes[0] & 0xff) == 0x89 ? "png" : "jpg";
        String mime = FileValidation.validate("post." + extension, bytes, true);
        db.update("INSERT INTO " + kind.table + " (post_id,mime_type,image_data) VALUES (?,?,?) AS incoming "
            + "ON DUPLICATE KEY UPDATE mime_type=incoming.mime_type,image_data=incoming.image_data", post,mime,bytes);
    }

    public static ResponseEntity<byte[]> read(JdbcTemplate db, Kind kind, long post, String viewer) {
        String access = switch (kind) {
            case REQUEST -> """
                JOIN customer_project_requests p ON p.id=i.post_id
                WHERE i.post_id=? AND (p.status<>'DRAFT' OR p.customer_user_id=?)
                """;
            case OPENING -> """
                JOIN team_openings p ON p.id=i.post_id JOIN dev_teams t ON t.id=p.team_id
                WHERE i.post_id=? AND (t.owner_user_id=? OR (p.status='OPEN' AND p.closes_on>=UTC_DATE()
                   AND (SELECT COUNT(*) FROM team_applications a WHERE a.opening_id=p.id AND a.status='ACCEPTED')<p.slots))
                """;
        };
        List<ResponseEntity<byte[]>> images = db.query("SELECT i.mime_type,i.image_data FROM " + kind.table + " i " + access,
            (row,index) -> ResponseEntity.ok().contentType(MediaType.parseMediaType(row.getString(1)))
                .cacheControl(CacheControl.noStore()).header("X-Content-Type-Options","nosniff").body(row.getBytes(2)),
            post,viewer);
        return images.isEmpty() ? ResponseEntity.notFound().build() : images.getFirst();
    }
}
