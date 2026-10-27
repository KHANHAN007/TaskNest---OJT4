package vn.tasknest.identityservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
public class SecurityConfiguration {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain security(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/identity/status",
                    "/api/identity/register",
                    "/api/identity/auth/register",
                    "/api/identity/login",
                    "/api/identity/auth/login",
                    "/api/identity/refresh-token",
                    "/api/identity/auth/refresh-token",
                    "/api/identity/logout",
                    "/api/identity/auth/logout",
                    "/api/identity/verify-email",
                    "/api/identity/auth/verify-email",
                    "/api/identity/resend-verification",
                    "/api/identity/auth/resend-verification",
                    "/api/identity/.well-known/**",
                    "/.well-known/**",
                    "/api/v1/auth/**",
                    "/actuator/health",
                    "/actuator/health/**"
                ).permitAll()
                .anyRequest().denyAll()
            )
            .exceptionHandling(errors -> errors.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .csrf(csrf -> csrf.ignoringRequestMatchers(
                "/api/identity/register",
                "/api/identity/auth/register",
                "/api/identity/login",
                "/api/identity/auth/login",
                "/api/identity/refresh-token",
                "/api/identity/auth/refresh-token",
                "/api/identity/logout",
                "/api/identity/auth/logout",
                "/api/identity/resend-verification",
                "/api/identity/auth/resend-verification",
                "/api/identity/.well-known/**",
                "/.well-known/**",
                "/api/v1/auth/**"
            ))
            .build();
    }
}
