package com.dailylogger.service;

import com.dailylogger.dto.AuthDtos.AuthResponse;
import com.dailylogger.dto.AuthDtos.GoogleAuthRequest;
import com.dailylogger.dto.AuthDtos.LoginRequest;
import com.dailylogger.dto.AuthDtos.RegisterRequest;
import com.dailylogger.dto.AuthDtos.UserDto;
import com.dailylogger.entity.AuthProvider;
import com.dailylogger.entity.User;
import com.dailylogger.exception.ApiException;
import com.dailylogger.repository.UserRepository;
import com.dailylogger.service.GoogleTokenVerifierService.GoogleProfile;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final DefaultLogTypeSeeder defaultLogTypeSeeder;
    private final GoogleTokenVerifierService googleTokenVerifierService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            DefaultLogTypeSeeder defaultLogTypeSeeder,
            GoogleTokenVerifierService googleTokenVerifierService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.defaultLogTypeSeeder = defaultLogTypeSeeder;
        this.googleTokenVerifierService = googleTokenVerifierService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        User user = new User(
                request.uname().trim(),
                email,
                passwordEncoder.encode(request.pwd()),
                AuthProvider.LOCAL,
                null
        );
        user = userRepository.save(user);
        defaultLogTypeSeeder.seedDefaultsForUser(user);

        return toAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (user.getPwd() == null || user.getPwd().isBlank()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "This account uses Google Sign-In. Please continue with Google."
            );
        }

        if (!passwordEncoder.matches(request.pwd(), user.getPwd())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        return toAuthResponse(user);
    }

    @Transactional
    public AuthResponse googleLogin(GoogleAuthRequest request) {
        GoogleProfile profile = googleTokenVerifierService.verify(request.idToken());
        String email = profile.email().trim().toLowerCase();

        Optional<User> bySub = userRepository.findByGoogleSub(profile.sub());
        if (bySub.isPresent()) {
            return toAuthResponse(bySub.get());
        }

        Optional<User> byEmail = userRepository.findByEmailIgnoreCase(email);
        if (byEmail.isPresent()) {
            User existing = byEmail.get();
            if (existing.getGoogleSub() == null) {
                existing.setGoogleSub(profile.sub());
                existing = userRepository.save(existing);
            }
            return toAuthResponse(existing);
        }

        User newUser = new User(
                profile.name(),
                email,
                null,
                AuthProvider.GOOGLE,
                profile.sub()
        );
        newUser = userRepository.save(newUser);
        defaultLogTypeSeeder.seedDefaultsForUser(newUser);

        return toAuthResponse(newUser);
    }

    private AuthResponse toAuthResponse(User user) {
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, new UserDto(user.getUid(), user.getUname(), user.getEmail()));
    }
}
