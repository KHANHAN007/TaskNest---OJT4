package vn.tasknest.workservice.api.project;

import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.tasknest.workservice.api.WorkResponse;
import vn.tasknest.workservice.application.project.CreateProjectService;
import vn.tasknest.workservice.application.project.UpdateProjectService;
import vn.tasknest.workservice.application.security.WorkActor;

@RestController @RequestMapping("/api/work/projects")
public class ProjectController {
    private final CreateProjectService creation;
    private final UpdateProjectService updating;
    public ProjectController(CreateProjectService creation, UpdateProjectService updating) {
        this.creation = creation;
        this.updating = updating;
    }
    @PostMapping
    public ResponseEntity<WorkResponse<ProjectResponse>> create(@AuthenticationPrincipal WorkActor actor,
            @Valid @RequestBody CreateProjectRequest request) {
        ProjectResponse result = creation.create(actor, request);
        return ResponseEntity.created(URI.create("/api/work/projects/" + result.id())).body(WorkResponse.created(result));
    }
    @PutMapping("/{projectId}")
    public ResponseEntity<WorkResponse<ProjectResponse>> update(@AuthenticationPrincipal WorkActor actor,
            @PathVariable Long projectId, @Valid @RequestBody UpdateProjectRequest request) {
        ProjectResponse result = updating.update(actor, projectId, request);
        return ResponseEntity.ok(WorkResponse.updated(result));
    }
}
