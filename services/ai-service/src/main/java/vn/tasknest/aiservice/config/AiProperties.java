package vn.tasknest.aiservice.config;



import jakarta.validation.constraints.*;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("tasknest.ai")
public record AiProperties(boolean enabled, String apiKey,
        @NotBlank @Pattern(regexp = "groq|openrouter") String provider,
        @NotBlank @Pattern(regexp = "[A-Za-z0-9._:/-]{1,120}") String model,
        @Min(1) @Max(20) int userDailyLimit,
        @Min(1) @Max(100) int globalDailyLimit,
        @Min(1) @Max(10) int requestsPerMinute,
        @Min(1) @Max(8000) int tokensPerMinute,
        @Min(1) @Max(200000) int tokensPerDay,
        @Min(256) @Max(1500) int maxCompletionTokens) {
    public boolean configured() { return enabled && apiKey != null && !apiKey.isBlank(); }
    @Override public String toString() { return "AiProperties[enabled=" + enabled + ", provider=" + provider + ", model=" + model + "]"; }
}
