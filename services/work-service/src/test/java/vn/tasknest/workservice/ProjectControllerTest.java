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
import vn.tasknest.workservice.application.project.UpdateProjectService;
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
    @MockitoBean UpdateProjectService updating;
    @MockitoBean vn.tasknest.workservice.application.project.ArchiveProjectService archiving;
    @MockitoBean vn.tasknest.workservice.application.project.ReadProjectService reading;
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
    @Test void updatesProjectDetailsForOwnerOrManagerWithNormalizedWhitespace() throws Exception {
        String updateBody = "{\"name\":\"  TaskNest   Portal  \",\"description\":\"  Mô tả dự án cập nhật hợp lệ  \",\"startsOn\":\"2026-10-19\",\"endsOn\":\"2026-11-20\",\"version\":2}";
        when(updating.update(any(), eq(7L), any())).thenReturn(new ProjectResponse(7L,"TaskNest Portal","Mô tả dự án cập nhật hợp lệ",USER,null,
            ProjectStatus.ACTIVE,ProjectRole.MANAGER,LocalDate.of(2026,10,19),LocalDate.of(2026,11,20),false,3L,Instant.EPOCH,Instant.EPOCH));
        mvc.perform(put("/api/work/projects/7").header("Authorization","Bearer test-token").contentType("application/json").content(updateBody))
            .andExpect(status().isOk()).andExpect(jsonPath("$.code").value("PROJECT_UPDATED"))
            .andExpect(jsonPath("$.data.name").value("TaskNest Portal"))
            .andExpect(jsonPath("$.data.role").value("MANAGER"));
        verify(updating).update(eq(new WorkActor(USER,true)),eq(7L),argThat(input ->
            input.name().equals("TaskNest Portal") && input.description().equals("Mô tả dự án cập nhật hợp lệ") && input.version().equals(2L)));
    }
    @Test void rejectsUpdateWhenMemberOrInvalidDateRange() throws Exception {
        String invalidDates = "{\"name\":\"TaskNest Portal\",\"description\":\"Mô tả dự án cập nhật hợp lệ\",\"startsOn\":\"2026-11-20\",\"endsOn\":\"2026-10-19\",\"version\":1}";
        mvc.perform(put("/api/work/projects/7").header("Authorization","Bearer test-token").contentType("application/json").content(invalidDates))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(updating);
    }
    @Test void listsOnlyProjectsResolvedForAuthenticatedActor() throws Exception {
        when(reading.list(any())).thenReturn(java.util.List.of());
        mvc.perform(get("/api/work/projects").header("Authorization", "Bearer test-token"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data").isArray());
        verify(reading).list(new WorkActor(USER, true));
    }
    @Test void readEndpointsRejectGuestsAndNonNumericIds() throws Exception {
        mvc.perform(get("/api/work/projects")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/work/projects/7")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/work/projects/p-2").header("Authorization", "Bearer test-token"))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(reading);
    }
    @Test void detailReadPreservesNotFoundForOutsider() throws Exception {
        when(reading.get(any(), eq(7L))).thenThrow(new WorkException(org.springframework.http.HttpStatus.NOT_FOUND,
            "PROJECT_NOT_FOUND", "Không tìm thấy dự án hoặc không có quyền truy cập."));
        mvc.perform(get("/api/work/projects/7").header("Authorization", "Bearer test-token"))
            .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("PROJECT_NOT_FOUND"));
    }
    @Test void archivesAndReopensProjectWithVersionCheckForOwner() throws Exception {
        when(archiving.archive(any(), eq(7L), any())).thenReturn(new ProjectResponse(7L,"TaskNest","Mô tả dự án TaskNest",USER,null,
            ProjectStatus.ARCHIVED,ProjectRole.OWNER,LocalDate.of(2026,10,19),LocalDate.of(2026,11,15),false,2L,Instant.EPOCH,Instant.EPOCH));
        mvc.perform(post("/api/work/projects/7/archive").header("Authorization","Bearer test-token")
            .contentType("application/json").content("{\"version\":1}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.code").value("PROJECT_ARCHIVED"))
            .andExpect(jsonPath("$.data.status").value("ARCHIVED"))
            .andExpect(jsonPath("$.data.version").value(2));
        verify(archiving).archive(eq(new WorkActor(USER,true)), eq(7L), eq(new ProjectStatusChangeRequest(1L)));

        when(archiving.reopen(any(), eq(7L), any())).thenReturn(new ProjectResponse(7L,"TaskNest","Mô tả dự án TaskNest",USER,null,
            ProjectStatus.ACTIVE,ProjectRole.OWNER,LocalDate.of(2026,10,19),LocalDate.of(2026,11,15),false,3L,Instant.EPOCH,Instant.EPOCH));
        mvc.perform(post("/api/work/projects/7/reopen").header("Authorization","Bearer test-token")
            .contentType("application/json").content("{\"version\":2}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.code").value("PROJECT_REOPENED"))
            .andExpect(jsonPath("$.data.status").value("ACTIVE"))
            .andExpect(jsonPath("$.data.version").value(3));
        verify(archiving).reopen(eq(new WorkActor(USER,true)), eq(7L), eq(new ProjectStatusChangeRequest(2L)));
    }
    @Test void rejectsArchiveWhenProjectHasRunningTimerOrMissingVersion() throws Exception {
        mvc.perform(post("/api/work/projects/7/archive").header("Authorization","Bearer test-token")
            .contentType("application/json").content("{}"))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(archiving);

        when(archiving.archive(any(), eq(7L), any())).thenThrow(new WorkException(
            org.springframework.http.HttpStatus.CONFLICT, "PROJECT_HAS_RUNNING_TIMER",
            "Không thể lưu trữ dự án khi vẫn còn phiên ghi giờ đang chạy. Vui lòng dừng tất cả phiên ghi giờ trước."));
        mvc.perform(post("/api/work/projects/7/archive").header("Authorization","Bearer test-token")
            .contentType("application/json").content("{\"version\":1}"))
            .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("PROJECT_HAS_RUNNING_TIMER"));
    }

}
