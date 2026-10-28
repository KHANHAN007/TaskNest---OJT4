package vn.tasknest.workservice.api.project;

import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.tasknest.workservice.api.WorkResponse;
import vn.tasknest.workservice.application.project.CreateProjectService;
import vn.tasknest.workservice.application.security.WorkActor;

@RestController @RequestMapping("/api/work/projects")
public class ProjectController {
    private final CreateProjectService creation;
    public ProjectController(CreateProjectService creation) { this.creation = creation; }
    @PostMapping
    public ResponseEntity<WorkResponse<ProjectResponse>> create(@AuthenticationPrincipal WorkActor actor,
            @Valid @RequestBody CreateProjectRequest request) {
        ProjectResponse result = creation.create(actor, request);
        return ResponseEntity.created(URI.create("/api/work/projects/" + result.id())).body(WorkResponse.created(result));
    }
}
