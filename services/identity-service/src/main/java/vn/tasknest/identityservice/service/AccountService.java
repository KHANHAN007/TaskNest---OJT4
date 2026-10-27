package vn.tasknest.identityservice.service;

import vn.tasknest.identityservice.api.dto.auth.request.LoginRequest;
import vn.tasknest.identityservice.api.dto.auth.request.LogoutRequest;
import vn.tasknest.identityservice.api.dto.auth.request.RefreshTokenRequest;
import vn.tasknest.identityservice.api.dto.auth.request.RegisterRequest;
import vn.tasknest.identityservice.api.dto.auth.response.LoginResponse;
import vn.tasknest.identityservice.api.dto.auth.response.TokenRefreshResponse;
import vn.tasknest.identityservice.api.dto.auth.response.VerifyEmailResponse;
import vn.tasknest.identityservice.api.dto.user.response.UserResponse;

public interface AccountService {

    UserResponse register(RegisterRequest request);

    VerifyEmailResponse verifyEmail(String token);

    void resendVerificationEmail(String email);

    LoginResponse login(LoginRequest request);

    TokenRefreshResponse refreshToken(RefreshTokenRequest request);

    void logout(LogoutRequest request);
}
