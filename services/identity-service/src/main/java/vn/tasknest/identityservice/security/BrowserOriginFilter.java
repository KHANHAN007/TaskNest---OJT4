package vn.tasknest.identityservice.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.http.HttpMethod;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.filter.OncePerRequestFilter;
import vn.tasknest.identityservice.config.IdentityProperties;

/** Origin policy complements CSRF; it is not a replacement for a valid CSRF token. */
public class BrowserOriginFilter extends OncePerRequestFilter {
    private static final List<RequestMatcher> REQUESTS = List.of(
        PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.PUT, "/api/identity/profile"),
        PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/identity/auth/login"),
        PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/identity/auth/refresh-token"),
        PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/identity/auth/logout"));
    private final IdentityProperties properties;
    public BrowserOriginFilter(IdentityProperties properties) { this.properties = properties; }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
        throws ServletException, IOException {
        if (REQUESTS.stream().anyMatch(matcher -> matcher.matches(request))) {
            String origin = request.getHeader("Origin");
            if (origin == null || !properties.getAllowedOrigins().contains(origin)) {
                response.setStatus(403);
                response.setCharacterEncoding("UTF-8");
                response.setContentType("application/json");
                response.getWriter().write("{\"success\":false,\"message\":\"Origin không được phép\",\"status\":\"FORBIDDEN\"}");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
