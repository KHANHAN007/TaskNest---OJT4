package vn.tasknest.workservice.api.community;

import java.util.ArrayList;
import java.util.Map;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.tasknest.workservice.api.ApiValues;
import vn.tasknest.workservice.api.WorkResponse;
import vn.tasknest.workservice.application.WorkException;

@RestController
@RequestMapping("/api/work/community/feed")
public class DiscoveryFeedController {
    private static final String POSTS = """
        FROM (
            SELECT r.id, 'REQUEST' kind, r.title, r.description, r.skills,
                   r.customer_name author, NULL team_id, r.updated_at published_at
            FROM customer_project_requests r
            WHERE r.status='OPEN' AND r.desired_delivery >= UTC_DATE()
            UNION ALL
            SELECT o.id, 'OPENING', o.title, o.description, o.skills,
                   t.name, t.id, o.created_at
            FROM team_openings o JOIN dev_teams t ON t.id=o.team_id
            WHERE o.status='OPEN' AND o.closes_on >= UTC_DATE()
              AND (SELECT COUNT(*) FROM team_applications a
                   WHERE a.opening_id=o.id AND a.status='ACCEPTED') < o.slots
        ) posts
        WHERE LOCATE(LOWER(?), LOWER(CONCAT(title,' ',description,' ',skills,' ',author))) > 0
        """;
    private final JdbcTemplate db;

    public DiscoveryFeedController(JdbcTemplate db) {
        this.db = db;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public WorkResponse<Map<String,Object>> list(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String skill,
            @RequestParam(defaultValue = "ALL") String kind,
            @RequestParam(defaultValue = "0") int page) {
        if (page < 0 || page > 10000 || search.length() > 100 || skill.length() > 300
                || !Set.of("ALL", "REQUEST", "OPENING").contains(kind)) {
            throw new WorkException(HttpStatus.BAD_REQUEST, "INVALID_FEED_FILTER", "Bộ lọc bảng tin không hợp lệ.");
        }
        var params = new ArrayList<Object>();
        params.add(search.strip());
        String query = POSTS;
        if (!kind.equals("ALL")) {
            query += " AND kind=?";
            params.add(kind);
        }
        if (!skill.isBlank()) {
            query += " AND LOCATE(CONCAT(',', LOWER(?), ','), CONCAT(',', REGEXP_REPLACE(LOWER(TRIM(skills)), '[[:space:]]*[,，;/|]+[[:space:]]*', ','), ',')) > 0";
            params.add(skill.strip());
        }
        Long total = db.queryForObject("SELECT COUNT(*) " + query, Long.class, params.toArray());
        params.add(page * 12);
        var items = db.queryForList("SELECT * " + query + " ORDER BY published_at DESC, kind, id DESC LIMIT 12 OFFSET ?", params.toArray());
        return WorkResponse.read(Map.of("items", ApiValues.utc(items), "total", total));
    }
}
