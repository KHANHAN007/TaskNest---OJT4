package vn.tasknest.apigateway.config;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.web.server.authentication.HttpStatusServerEntryPoint;
@Configuration
public class SecurityConfiguration {
    @Bean
    SecurityWebFilterChain security(ServerHttpSecurity http) {
        return http.authorizeExchange(auth -> auth
                .pathMatchers("/actuator/health", "/actuator/health/**", "/api/status",
                        "/api/identity/status", "/api/work/status", "/api/notifications/status").permitAll()
                .anyExchange().denyAll())
            .exceptionHandling(errors -> errors.authenticationEntryPoint(new HttpStatusServerEntryPoint(HttpStatus.UNAUTHORIZED)))
            .csrf(Customizer.withDefaults())
            .build();
    }
}
