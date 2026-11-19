package vn.tasknest.workservice.application.community;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import vn.tasknest.workservice.application.WorkException;
import vn.tasknest.workservice.application.security.ProjectPermissionService;
import vn.tasknest.workservice.application.security.WorkActor;
import vn.tasknest.workservice.application.workspace.WorkNotificationService;
import vn.tasknest.workservice.infrastructure.identity.IdentityDirectoryClient;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class MessagingServiceTest {
    private static final String USER = "00000000-0000-4000-8000-000000000001";
    private static final String PEER = "00000000-0000-4000-8000-000000000002";
    private static final String SEARCH_SQL = "SELECT id,sender_user_id,sender_name,body,created_at,image_id FROM chat_messages WHERE conversation_id=? AND LOCATE(LOWER(?),LOWER(body))>0 ORDER BY id DESC LIMIT 20";
    private final WorkActor actor = new WorkActor(USER, true);

    @Test void searchesOnlyMessagesInsideAnAuthorizedConversationAndTreatsQueryAsData() {
        var db = mock(JdbcTemplate.class);
        var room = directRoom(USER, PEER);
        when(db.queryForList("SELECT * FROM chat_conversations WHERE id=?", 7L)).thenReturn(List.of(room));
        var match = new HashMap<String, Object>();
        match.put("id", 12L);
        match.put("sender_user_id", PEER);
        match.put("sender_name", "Minh");
        match.put("body", "Bàn về %_ kế hoạch");
        match.put("created_at", "2026-11-20T00:00:00Z");
        match.put("image_id", null);
        when(db.queryForList(SEARCH_SQL, 7L, "%_")).thenReturn(List.of(match));
        var service = service(db);

        var result = service.search(actor, 7L, "  %_  ");

        assertEquals(1, result.size());
        assertEquals(12L, result.getFirst().get("id"));
        assertEquals(false, result.getFirst().get("has_image"));
        verify(db).queryForList(SEARCH_SQL, 7L, "%_");
    }

    @Test void rejectsShortSearchTerms() {
        var db = mock(JdbcTemplate.class);
        when(db.queryForList("SELECT * FROM chat_conversations WHERE id=?", 7L)).thenReturn(List.of(
            directRoom(USER, PEER)));
        var error = assertThrows(WorkException.class, () -> service(db).search(actor, 7L, " "));
        assertEquals(HttpStatus.BAD_REQUEST, error.status());
        verify(db, never()).queryForList(startsWith("SELECT id,sender_user_id"), any(Object[].class));
    }

    @Test void doesNotSearchMessagesWhenTheViewerIsNotAConversationMember() {
        var db = mock(JdbcTemplate.class);
        when(db.queryForList("SELECT * FROM chat_conversations WHERE id=?", 7L)).thenReturn(List.of(
            directRoom(PEER, "00000000-0000-4000-8000-000000000003")));
        var error = assertThrows(WorkException.class, () -> service(db).search(actor, 7L, "kế hoạch"));
        assertEquals(HttpStatus.NOT_FOUND, error.status());
        verify(db, never()).queryForList(startsWith("SELECT id,sender_user_id"), any(Object[].class));
    }

    private MessagingService service(JdbcTemplate db) {
        return new MessagingService(db, mock(ProjectPermissionService.class), mock(IdentityDirectoryClient.class), mock(WorkNotificationService.class));
    }

    private Map<String, Object> directRoom(String low, String high) {
        var room = new HashMap<String, Object>();
        room.put("id", 7L);
        room.put("kind", "DIRECT");
        room.put("user_low", low);
        room.put("user_high", high);
        return room;
    }
}
