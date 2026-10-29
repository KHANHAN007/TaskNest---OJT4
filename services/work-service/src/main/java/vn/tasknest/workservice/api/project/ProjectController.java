package vn.tasknest.workservice.api.project;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import vn.tasknest.workservice.application.project.ReadProjectService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.tasknest.workservice.api.WorkResponse;
import vn.tasknest.workservice.application.project.ArchiveProjectService;
import vn.tasknest.workservice.application.project.CreateProjectService;
import vn.tasknest.workservice.application.project.UpdateProjectService;
import vn.tasknest.workservice.application.security.WorkActor;

@RestController @RequestMapping("/api/work/projects")
public class ProjectController {
    private final CreateProjectService creation;
    private final UpdateProjectService updating;
    private final ArchiveProjectService archiving;
    private final ReadProjectService reading;
    public ProjectController(CreateProjectService creation, UpdateProjectService updating,
            ArchiveProjectService archiving, ReadProjectService reading) {
        this.reading = reading;
        this.creation = creation;
        this.updating = updating;
        this.archiving = archiving;
    }
    @GetMapping
    public WorkResponse<List<ProjectResponse>> list(@AuthenticationPrincipal WorkActor actor) {
        return WorkResponse.read(reading.list(actor));
    }
    @GetMapping("/{projectId}")
    public WorkResponse<ProjectResponse> get(@AuthenticationPrincipal WorkActor actor, @PathVariable Long projectId) {
        return WorkResponse.read(reading.get(actor, projectId));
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
    @PostMapping("/{projectId}/archive")
    public ResponseEntity<WorkResponse<ProjectResponse>> archive(@AuthenticationPrincipal WorkActor actor,
            @PathVariable Long projectId, @Valid @RequestBody ProjectStatusChangeRequest request) {
        ProjectResponse result = archiving.archive(actor, projectId, request);
        return ResponseEntity.ok(WorkResponse.archived(result));
    }
    @PostMapping("/{projectId}/reopen")
    public ResponseEntity<WorkResponse<ProjectResponse>> reopen(@AuthenticationPrincipal WorkActor actor,
            @PathVariable Long projectId, @Valid @RequestBody ProjectStatusChangeRequest request) {
        ProjectResponse result = archiving.reopen(actor, projectId, request);
        return ResponseEntity.ok(WorkResponse.reopened(result));
    }
}
