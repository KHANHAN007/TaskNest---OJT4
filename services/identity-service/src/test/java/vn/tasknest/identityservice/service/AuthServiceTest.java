package vn.tasknest.identityservice.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import vn.tasknest.identityservice.api.dto.auth.request.RegisterRequest;
import vn.tasknest.identityservice.api.dto.user.response.UserResponse;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private AccountService accountService;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(accountService);
    }

    @Test
    void register_delegatesToAccountService() {
        RegisterRequest request = new RegisterRequest("Nguyen Van A", "user@example.com", "password123", "password123");
        UserResponse expectedResponse = UserResponse.builder()
            .id(1L)
            .fullName("Nguyen Van A")
            .email("user@example.com")
            .createdAt(Instant.now())
            .build();

        when(accountService.register(request)).thenReturn(expectedResponse);

        UserResponse actualResponse = authService.register(request);

        assertNotNull(actualResponse);
        assertEquals(expectedResponse.getId(), actualResponse.getId());
        assertEquals(expectedResponse.getFullName(), actualResponse.getFullName());
        verify(accountService).register(request);
    }
}
