package vn.tasknest.aiservice;

import vn.tasknest.aiservice.config.AiProperties;
import vn.tasknest.aiservice.config.AiSecurity;
import vn.tasknest.aiservice.api.AiController;
import vn.tasknest.aiservice.api.AiErrors;
import vn.tasknest.aiservice.application.AiException;
import vn.tasknest.aiservice.application.AiChatService;
import vn.tasknest.aiservice.application.AiProvider;
import vn.tasknest.aiservice.infrastructure.identity.IdentitySessions;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = AiController.class, properties = {"spring.config.import=", "spring.cloud.config.enabled=false"})
@Import({AiSecurity.class, AiErrors.class})
class AiSecurityTest {
    @Autowired MockMvc mvc;
    @MockitoBean IdentitySessions sessions;
    @MockitoBean AiChatService service;
    @MockitoBean AiProperties properties;
    @Test void anonymousCannotCallChat() throws Exception {
        mvc.perform(post("/api/ai/chat").contentType(MediaType.APPLICATION_JSON).content("{\"message\":\"Xin chào\"}"))
            .andExpect(status().isUnauthorized()); verifyNoInteractions(service);
    }
    @Test void rejectsRevokedSessionBeforeProvider() throws Exception {
        when(sessions.verify("revoked")).thenThrow(new AiException(HttpStatus.UNAUTHORIZED, "INVALID_SESSION", "Hết phiên"));
        mvc.perform(post("/api/ai/chat").header("Authorization", "Bearer revoked").contentType(MediaType.APPLICATION_JSON).content("{\"message\":\"Xin chào\"}"))
            .andExpect(status().isUnauthorized()); verifyNoInteractions(service);
    }
    @Test void rejectsUnverifiedEmail() throws Exception {
        when(sessions.verify("unverified")).thenThrow(new AiException(HttpStatus.FORBIDDEN, "EMAIL_NOT_VERIFIED", "Chưa xác minh"));
        mvc.perform(get("/api/ai/status").header("Authorization", "Bearer unverified")).andExpect(status().isForbidden());
    }
    @Test void usesIdentityUserInsteadOfClientSuppliedUser() throws Exception {
        when(sessions.verify("valid")).thenReturn("real-user");
        when(service.chat("real-user", "Xin chào")).thenReturn(new AiProvider.Answer("Xin chào", "model", 10, 10));
        mvc.perform(post("/api/ai/chat").header("Authorization", "Bearer valid").contentType(MediaType.APPLICATION_JSON)
            .content("{\"message\":\"Xin chào\",\"userId\":\"victim\",\"model\":\"other\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.text").value("Xin chào"));
        verify(service).chat("real-user", "Xin chào");
    }
    @Test void boundsJsonBodyBeforeDeserialization() throws Exception {
        when(sessions.verify("valid")).thenReturn("real-user");
        mvc.perform(post("/api/ai/chat").header("Authorization", "Bearer valid").contentType(MediaType.APPLICATION_JSON)
            .content("{\"message\":\"" + "x".repeat(9000) + "\"}"))
            .andExpect(status().isPayloadTooLarge()); verifyNoInteractions(service);
    }
    @Test void validatesMessageBeforeCallingProvider() throws Exception {
        when(sessions.verify("valid")).thenReturn("real-user");
        mvc.perform(post("/api/ai/chat").header("Authorization", "Bearer valid").contentType(MediaType.APPLICATION_JSON).content("{\"message\":\" \"}"))
            .andExpect(status().isBadRequest()); verifyNoInteractions(service);
    }
}
