package vn.tasknest.identityservice.service;

import org.springframework.stereotype.Service;
import vn.tasknest.identityservice.api.dto.auth.request.LoginRequest;
import vn.tasknest.identityservice.api.dto.auth.request.LogoutRequest;
import vn.tasknest.identityservice.api.dto.auth.request.RefreshTokenRequest;
import vn.tasknest.identityservice.api.dto.auth.request.RegisterRequest;
import vn.tasknest.identityservice.api.dto.auth.response.LoginResponse;
import vn.tasknest.identityservice.api.dto.auth.response.TokenRefreshResponse;
import vn.tasknest.identityservice.api.dto.user.response.UserResponse;

@Service
public class AuthService {

    private final AccountService accountService;

    public AuthService(AccountService accountService) {
        this.accountService = accountService;
    }

    public UserResponse register(RegisterRequest request) {
        return accountService.register(request);
    }

    public LoginResponse login(LoginRequest request) {
        return accountService.login(request);
    }

    public TokenRefreshResponse refreshToken(RefreshTokenRequest request) {
        return accountService.refreshToken(request);
    }

    public void logout(LogoutRequest request) {
        accountService.logout(request);
    }
}
