package vn.tasknest.workservice.application.community;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.Statement;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;
import vn.tasknest.workservice.api.ApiValues;
import vn.tasknest.workservice.application.WorkException;
import vn.tasknest.workservice.application.security.*;
import vn.tasknest.workservice.infrastructure.identity.IdentityDirectoryClient;

@Service
public class RecruitmentService {
    private final JdbcTemplate db;
    private final ProjectPermissionService permissions;
    private final IdentityDirectoryClient directory;
    private final JsonMapper json=new JsonMapper();
    public RecruitmentService(JdbcTemplate db,ProjectPermissionService permissions,IdentityDirectoryClient directory) {
        this.db=db;this.permissions=permissions;this.directory=directory;
    }
    public record Opening(String title,String description,String skills,String workMode,int weeklyHours,int slots,LocalDate closesOn,String requestId) {}
    public record Application(String introduction,String skills,int weeklyHours) {}
    private static final String SUMMARY="""
        SELECT o.id,o.team_id,o.title,o.description,o.skills,o.work_mode,o.weekly_hours,o.slots,o.closes_on,o.status,o.version,o.created_at,t.name AS team_name,
          (SELECT COUNT(*) FROM team_applications a WHERE a.opening_id=o.id AND a.status='ACCEPTED') AS filled_slots
        FROM team_openings o JOIN dev_teams t ON t.id=o.team_id
        """;

    public Map<String,Object> board(WorkActor actor,Long team,String search,int page) {
        page(page);
        boolean owner=false;
        if(team!=null) {
            var row=one("SELECT owner_user_id FROM dev_teams WHERE id=?",team);
            owner=actor!=null&&actor.userId().equals(row.get("owner_user_id"));
        }
        String condition=" WHERE (? IS NULL OR o.team_id=?) AND LOCATE(LOWER(?),LOWER(CONCAT(o.title,' ',o.skills,' ',t.name)))>0";
        // Owners see paused/expired posts on their own profile; the public board lists vacancies only.
        if(!owner) condition+=" AND o.status='OPEN' AND o.closes_on>=UTC_DATE() AND (SELECT COUNT(*) FROM team_applications a WHERE a.opening_id=o.id AND a.status='ACCEPTED')<o.slots";
        var items=rows(SUMMARY+condition+" ORDER BY o.id DESC LIMIT 12 OFFSET ?",team,team,search,page*12);
        for(var item:items) {
            long opening=((Number)item.get("id")).longValue();
            item.put("isMember",actor!=null&&member(((Number)item.get("team_id")).longValue(),actor.userId()));
            if(actor!=null) {
                var application=rows("SELECT id,status,version FROM team_applications WHERE opening_id=? AND user_id=?",opening,actor.userId());
                item.put("myApplication",application.isEmpty()?null:application.getFirst());
            }
        }
        return Map.of("items",items,"total",count("SELECT COUNT(*) FROM team_openings o JOIN dev_teams t ON t.id=o.team_id"+condition,team,team,search),"page",page);
    }

    @Transactional
    public long create(WorkActor actor,long team,Opening input) {
        owner(actor,team);
        byte[] hash=hash(input);
        var previous=rows("SELECT id,request_hash FROM team_openings WHERE team_id=? AND request_id=?",team,input.requestId());
        if(!previous.isEmpty()) {
            if(!MessageDigest.isEqual(hash,(byte[])previous.getFirst().get("request_hash")))throw conflict("Mã đăng tin đã dùng cho nội dung khác.");
            return ((Number)previous.getFirst().get("id")).longValue();
        }
        if(!Set.of("REMOTE","HYBRID","ONSITE").contains(input.workMode()))throw invalid("Hình thức làm việc không hợp lệ.");
        if(input.closesOn().isBefore(today())||input.closesOn().isAfter(today().plusYears(1)))throw invalid("Ngày đóng tin cần nằm trong một năm tới.");
        if(input.title().strip().length()<3||input.description().strip().length()<20||input.skills().isBlank())throw invalid("Điền vị trí, mô tả công việc và kỹ năng cần tuyển.");
        var key=new GeneratedKeyHolder();
        db.update(connection->{
            var statement=connection.prepareStatement("INSERT INTO team_openings(team_id,title,description,skills,work_mode,weekly_hours,slots,closes_on,request_id,request_hash) VALUES(?,?,?,?,?,?,?,?,?,?)",Statement.RETURN_GENERATED_KEYS);
            Object[] values={team,input.title().strip(),input.description().strip(),input.skills().strip(),input.workMode(),input.weeklyHours(),input.slots(),input.closesOn(),input.requestId(),hash};
            for(int i=0;i<values.length;i++)statement.setObject(i+1,values[i]);
            return statement;
        },key);
        return Objects.requireNonNull(key.getKey()).longValue();
    }

    @Transactional
    public void status(WorkActor actor,long team,long id,String status,long version) {
        owner(actor,team);
        var opening=opening(team,id);
        if(!Set.of("OPEN","PAUSED","CLOSED").contains(status))throw invalid("Trạng thái tuyển dụng không hợp lệ.");
        if(status.equals(opening.get("status")))return;
        version(opening,version);
        if("CLOSED".equals(opening.get("status")))throw conflict("Tin đã đóng. Đăng tin mới khi đội cần tuyển thêm.");
        if("OPEN".equals(status)&&((LocalDate)opening.get("closes_on")).isBefore(today()))throw conflict("Tin đã hết hạn. Đăng tin mới với kế hoạch mới.");
        db.update("UPDATE team_openings SET status=?,version=version+1,updated_at=UTC_TIMESTAMP(6) WHERE id=?",status,id);
    }

    @Transactional
    public long apply(WorkActor actor,long team,long id,Application input) {
        permissions.requireVerified(actor);
        lockTeam(team);
        var opening=opening(team,id);
        var previous=rows("SELECT * FROM team_applications WHERE opening_id=? AND user_id=?",id,actor.userId());
        if(!previous.isEmpty()) {
            var row=previous.getFirst();
            if("PENDING".equals(row.get("status"))&&input.introduction().strip().equals(row.get("introduction"))
                &&input.skills().strip().equals(row.get("skills"))&&input.weeklyHours()==((Number)row.get("weekly_hours")).intValue())return ((Number)row.get("id")).longValue();
            throw conflict("Bạn đã gửi đơn cho tin này. Theo dõi kết quả trong Đơn ứng tuyển của tôi.");
        }
        available(opening);
        if(member(team,actor.userId()))throw conflict("Bạn đã là thành viên đội này.");
        notCustomer(team,actor.userId());
        if(input.introduction().strip().length()<20||input.skills().isBlank())throw invalid("Giới thiệu kinh nghiệm và kỹ năng phù hợp với vị trí.");
        var names=directory.names(Set.of(actor.userId()));
        String name=names.get(actor.userId());
        if(name==null)throw conflict("Không thể đọc tên tài khoản. Vui lòng thử lại.");
        var key=new GeneratedKeyHolder();
        db.update(connection->{
            var statement=connection.prepareStatement("INSERT INTO team_applications(opening_id,user_id,display_name,introduction,skills,weekly_hours) VALUES(?,?,?,?,?,?)",Statement.RETURN_GENERATED_KEYS);
            Object[] values={id,actor.userId(),name,input.introduction().strip(),input.skills().strip(),input.weeklyHours()};
            for(int i=0;i<values.length;i++)statement.setObject(i+1,values[i]);
            return statement;
        },key);
        return Objects.requireNonNull(key.getKey()).longValue();
    }

    public Map<String,Object> applications(WorkActor actor,long team,long id,int page) {
        permissions.requireVerified(actor);page(page);
        var owner=one("SELECT owner_user_id FROM dev_teams WHERE id=?",team);
        if(!actor.userId().equals(owner.get("owner_user_id")))throw forbidden();
        one("SELECT id FROM team_openings WHERE team_id=? AND id=?",team,id);
        return Map.of("items",rows("SELECT * FROM team_applications WHERE opening_id=? ORDER BY id DESC LIMIT 12 OFFSET ?",id,page*12),
            "total",count("SELECT COUNT(*) FROM team_applications WHERE opening_id=?",id));
    }

    public Map<String,Object> mine(WorkActor actor,int page) {
        permissions.requireVerified(actor);page(page);
        return Map.of("items",rows("""
            SELECT a.*,o.team_id,o.title,o.work_mode,o.status AS opening_status,o.closes_on,t.name AS team_name
            FROM team_applications a JOIN team_openings o ON o.id=a.opening_id JOIN dev_teams t ON t.id=o.team_id
            WHERE a.user_id=? ORDER BY a.id DESC LIMIT 12 OFFSET ?
            """,actor.userId(),page*12),"total",count("SELECT COUNT(*) FROM team_applications WHERE user_id=?",actor.userId()));
    }

    @Transactional
    public void withdraw(WorkActor actor,long team,long id,long application,long version) {
        permissions.requireVerified(actor);lockTeam(team);opening(team,id);
        var row=one("SELECT * FROM team_applications WHERE opening_id=? AND id=? AND user_id=? FOR UPDATE",id,application,actor.userId());
        if("WITHDRAWN".equals(row.get("status")))return;
        version(row,version);
        if(!"PENDING".equals(row.get("status")))throw conflict("Chỉ rút đơn đang chờ duyệt.");
        db.update("UPDATE team_applications SET status='WITHDRAWN',version=version+1,reviewed_at=UTC_TIMESTAMP(6) WHERE id=?",application);
    }

    @Transactional
    public void review(WorkActor actor,long team,long id,long application,boolean accepted,String feedback,long version) {
        owner(actor,team);
        var opening=opening(team,id);
        var row=one("SELECT * FROM team_applications WHERE opening_id=? AND id=? FOR UPDATE",id,application);
        String desired=accepted?"ACCEPTED":"REJECTED";
        String note=Objects.toString(feedback,"").strip();
        if(desired.equals(row.get("status"))&&note.equals(Objects.toString(row.get("feedback"),"")))return;
        version(row,version);
        if(!"PENDING".equals(row.get("status")))throw conflict("Đơn ứng tuyển đã được xử lý.");
        if(!accepted&&note.isBlank())throw invalid("Ghi phản hồi để ứng viên biết lý do chưa phù hợp.");
        if(accepted) {
            available(opening);
            String user=row.get("user_id").toString();
            if(member(team,user))throw conflict("Ứng viên đã tham gia đội qua lời mời hoặc vị trí khác.");
            notCustomer(team,user);
            db.update("INSERT INTO dev_team_members(team_id,user_id,display_name,specialty) VALUES(?,?,?,?)",team,user,row.get("display_name"),opening.get("title"));
            db.update("UPDATE dev_team_invitations SET status='ACCEPTED' WHERE team_id=? AND user_id=? AND status='PENDING'",team,user);
        }
        db.update("UPDATE team_applications SET status=?,feedback=?,version=version+1,reviewed_at=UTC_TIMESTAMP(6) WHERE id=?",desired,note,application);
    }

    private void available(Map<String,Object> opening) {
        if(!"OPEN".equals(opening.get("status"))||((LocalDate)opening.get("closes_on")).isBefore(today()))throw conflict("Tin đang tạm dừng, đã đóng hoặc đã hết hạn nhận hồ sơ.");
        long id=((Number)opening.get("id")).longValue();
        if(count("SELECT COUNT(*) FROM team_applications WHERE opening_id=? AND status='ACCEPTED'",id)>=((Number)opening.get("slots")).longValue())throw conflict("Vị trí này đã tuyển đủ số lượng.");
    }
    private void notCustomer(long team,String user) {
        if(count("SELECT COUNT(*) FROM team_engagements WHERE team_id=? AND customer_user_id=?",team,user)>0)throw conflict("Khách hàng của đội không thể gia nhập đội thực hiện để giữ xác thực đánh giá.");
    }
    private boolean member(long team,String user){return count("SELECT COUNT(*) FROM dev_team_members WHERE team_id=? AND user_id=?",team,user)>0;}
    private Map<String,Object> opening(long team,long id){return one("SELECT * FROM team_openings WHERE team_id=? AND id=? FOR UPDATE",team,id);}
    private Map<String,Object> lockTeam(long team){return one("SELECT * FROM dev_teams WHERE id=? FOR UPDATE",team);}
    private void owner(WorkActor actor,long team){permissions.requireVerified(actor);if(!actor.userId().equals(lockTeam(team).get("owner_user_id")))throw forbidden();}
    private void version(Map<String,Object> row,long version){if(((Number)row.get("version")).longValue()!=version)throw conflict("Dữ liệu đã thay đổi. Tải lại trước khi thao tác.");}
    private LocalDate today(){return LocalDate.now(ZoneOffset.UTC);}
    private void page(int page){if(page<0||page>10000)throw invalid("Trang không hợp lệ.");}
    private byte[] hash(Object input){try{return MessageDigest.getInstance("SHA-256").digest(json.writeValueAsString(input).getBytes(StandardCharsets.UTF_8));}catch(NoSuchAlgorithmException e){throw new IllegalStateException(e);}}
    private long count(String sql,Object...args){return db.queryForObject(sql,Long.class,args);}
    private List<Map<String,Object>> rows(String sql,Object...args){return ApiValues.utc(db.queryForList(sql,args));}
    private Map<String,Object> one(String sql,Object...args){var rows=rows(sql,args);if(rows.isEmpty())throw new WorkException(HttpStatus.NOT_FOUND,"RECRUITMENT_NOT_FOUND","Không tìm thấy tin tuyển dụng hoặc đơn ứng tuyển.");return rows.getFirst();}
    private WorkException invalid(String message){return new WorkException(HttpStatus.BAD_REQUEST,"INVALID_RECRUITMENT",message);}
    private WorkException conflict(String message){return new WorkException(HttpStatus.CONFLICT,"RECRUITMENT_CHANGED",message);}
    private WorkException forbidden(){return new WorkException(HttpStatus.FORBIDDEN,"RECRUITMENT_FORBIDDEN","Chỉ chủ đội được quản lý tuyển dụng và xem đơn ứng tuyển.");}
}
