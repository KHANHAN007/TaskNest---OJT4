package vn.tasknest.aiservice.api;

import vn.tasknest.aiservice.config.AiProperties;
import vn.tasknest.aiservice.application.AiChatService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final AiChatService service;
    private final AiProperties properties;
    public AiController(AiChatService service, AiProperties properties) { this.service = service; this.properties = properties; }
    @GetMapping("/status") public Map<String, Object> status() {
        return Map.of("success", true, "data", Map.of("service", "ai-service", "stage", "foundation", "provider", "groq", "model", properties.model(), "configured", properties.configured(), "businessDataAccess", false));
    }
    @PostMapping("/chat") public Map<String, Object> chat(Principal user, @Valid @RequestBody ChatRequest request) {
        return Map.of("success", true, "data", service.chat(user.getName(), request.message().strip()));
    }
    public record ChatRequest(@NotBlank @Size(max = 1000) String message) {}
}
