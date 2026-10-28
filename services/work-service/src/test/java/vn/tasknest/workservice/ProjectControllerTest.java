package vn.tasknest.workservice;

import java.time.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import vn.tasknest.workservice.api.*;
import vn.tasknest.workservice.api.project.*;
import vn.tasknest.workservice.application.*;
import vn.tasknest.workservice.application.project.CreateProjectService;
import vn.tasknest.workservice.application.security.*;
import vn.tasknest.workservice.config.SecurityConfiguration;
import vn.tasknest.workservice.domain.project.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = ProjectController.class, properties = {"spring.config.import=", "spring.cloud.config.enabled=false"})
@Import({SecurityConfiguration.class, WorkExceptionHandler.class})
class ProjectControllerTest {
    static final String USER = "00000000-0000-4000-8000-000000000001";
    static final String BODY = "{\"name\":\"  TaskNest  \",\"description\":\"  Mô tả dự án TaskNest  \",\"startsOn\":\"2026-10-19\",\"endsOn\":\"2026-11-15\"}";
    @Autowired MockMvc mvc;
    @MockitoBean IdentitySessionVerifier verifier;
    @MockitoBean CreateProjectService creation;
    @BeforeEach void session() { when(verifier.verify("test-token")).thenReturn(new WorkActor(USER, true)); }
    @Test void createsWithSessionPrincipalAndTrimmedInputWithoutCsrfCookie() throws Exception {
        when(creation.create(any(), any())).thenReturn(new ProjectResponse(7L,"TaskNest","Mô tả dự án TaskNest",USER,null,
            ProjectStatus.ACTIVE,ProjectRole.OWNER,LocalDate.of(2026,10,19),LocalDate.of(2026,11,15),false,0L,Instant.EPOCH,Instant.EPOCH));
        mvc.perform(post("/api/work/projects").header("Authorization","Bearer test-token").contentType("application/json").content(BODY))
            .andExpect(status().isCreated()).andExpect(header().string("Location","/api/work/projects/7"))
            .andExpect(jsonPath("$.data.role").value("OWNER"));
        verify(creation).create(eq(new WorkActor(USER,true)),argThat(input -> input.name().equals("TaskNest") && input.description().equals("Mô tả dự án TaskNest")));
    }
    @Test void ignoresForgedOwnerAndRoleFields() throws Exception {
        when(creation.create(any(), any())).thenReturn(new ProjectResponse(7L,"TaskNest","Mô tả dự án TaskNest",USER,null,
            ProjectStatus.ACTIVE,ProjectRole.OWNER,LocalDate.of(2026,10,19),LocalDate.of(2026,11,15),false,0L,Instant.EPOCH,Instant.EPOCH));
        mvc.perform(post("/api/work/projects").header("Authorization","Bearer test-token").contentType("application/json")
            .content(BODY.replace("{", "{\"ownerUserId\":\"someone-else\",\"role\":\"OWNER\",")))
            .andExpect(status().isCreated());
        verify(creation).create(eq(new WorkActor(USER,true)),any());
    }
    @Test void rejectsForgedHeadersAndCookieOnlyRequest() throws Exception {
        mvc.perform(post("/api/work/projects").header("X-User-Id",USER).header("X-Role","OWNER")
            .cookie(new jakarta.servlet.http.Cookie("accessToken","test-token")).contentType("application/json").content(BODY))
            .andExpect(status().isUnauthorized());
        verifyNoInteractions(verifier,creation);
    }
    @Test void rejectsUnverifiedEmail() throws Exception {
        when(verifier.verify(anyString())).thenReturn(new WorkActor(USER,false));
        mvc.perform(post("/api/work/projects").header("Authorization","Bearer test-token").contentType("application/json").content(BODY))
            .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("EMAIL_NOT_VERIFIED"));
        verifyNoInteractions(creation);
    }
    @Test void rejectsRevokedSession() throws Exception {
        when(verifier.verify(anyString())).thenThrow(new WorkException(org.springframework.http.HttpStatus.UNAUTHORIZED,"INVALID_SESSION","Phiên đã thu hồi."));
        mvc.perform(post("/api/work/projects").header("Authorization","Bearer test-token").contentType("application/json").content(BODY))
            .andExpect(status().isUnauthorized());
        verifyNoInteractions(creation);
    }
    @Test void failsClosedWhenIdentityUnavailable() throws Exception {
        when(verifier.verify(anyString())).thenThrow(new WorkException(org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE,"IDENTITY_UNAVAILABLE","Không thể kiểm tra phiên."));
        mvc.perform(post("/api/work/projects").header("Authorization","Bearer test-token").contentType("application/json").content(BODY))
            .andExpect(status().isServiceUnavailable());
        verifyNoInteractions(creation);
    }
    @Test void rejectsInvalidDateRange() throws Exception {
        mvc.perform(post("/api/work/projects").header("Authorization","Bearer test-token").contentType("application/json").content(BODY.replace("2026-11-15","2026-10-18")))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(creation);
    }
    @Test void rejectsBlankNameAfterTrimming() throws Exception {
        mvc.perform(post("/api/work/projects").header("Authorization","Bearer test-token").contentType("application/json").content(BODY.replace("TaskNest  ","  ")))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(creation);
    }
}
