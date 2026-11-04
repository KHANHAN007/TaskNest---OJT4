package vn.tasknest.aiservice;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.http.*;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import vn.tasknest.aiservice.infrastructure.work.TaskContext;
import vn.tasknest.aiservice.application.AiException;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class TaskContextTest {
    MockRestServiceServer server;
    TaskContext context;
    @BeforeEach void setup() {
        var builder = RestClient.builder().baseUrl("http://work-service");
        server = MockRestServiceServer.bindTo(builder).build(); context = new TaskContext(builder.build());
    }
    @Test void forwardsCallerAndOnlyAllowlistedSelectedTask() {
        server.expect(requestTo("http://work-service/api/work/projects/workspace"))
            .andExpect(header("Authorization", "Bearer caller"))
            .andRespond(withSuccess("""
                {"data":{"tasks":[{"id":1,"title":"Selected","status":"IN_PROGRESS","priority":"HIGH","startsOn":"2026-11-01","deadlineOn":"2026-11-03","estimatedSeconds":3600,"blocked":false,"spentSeconds":null,"description":"private omitted"},{"id":2,"title":"Other private task","estimatedSeconds":0,"blocked":false}],"invitations":["secret invitation"]}}
                """,MediaType.APPLICATION_JSON));
        var result = context.read("caller",1);
        assertThat(result.fields().toString()).doesNotContain("Other private", "private omitted", "secret invitation");
        assertThat(result.fields().get("visibleSpentHours")).isEqualTo("không có quyền xem");
        assertThat(result.source().href()).isEqualTo("/tasks/1"); server.verify();
        assertThat(result.source().estimatedHours()).isEqualTo(1.0);
        assertThat(result.source().visibleSpentHours()).isNull();
        assertThat(result.source().deadline()).isEqualTo("2026-11-03");
    }
    @Test void inaccessibleTaskIsNeverInvented() {
        server.expect(anything()).andRespond(withSuccess("{\"data\":{\"tasks\":[]}}",MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> context.read("caller",999)).isInstanceOf(AiException.class).hasMessageContaining("quyền xem");
    }
    @Test void failsClosedWhenMembershipRevoked() {
        server.expect(anything()).andRespond(withStatus(HttpStatus.FORBIDDEN));
        assertThatThrownBy(() -> context.read("caller",1)).isInstanceOf(AiException.class).hasMessageContaining("quyền");
    }
    @Test void doesNotFallbackToInventedContextOnOutage() {
        server.expect(anything()).andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE).body("sensitive server error"));
        assertThatThrownBy(() -> context.read("caller",1)).isInstanceOf(AiException.class).hasMessageNotContaining("sensitive");
    }
}
