package com.dailylogger.service;

import com.dailylogger.config.AppProperties;
import com.dailylogger.exception.ApiException;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class GoogleTokenVerifierService {

    public record GoogleProfile(String sub, String email, String name) {
    }

    private final AppProperties appProperties;

    public GoogleTokenVerifierService(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    public GoogleProfile verify(String idTokenString) {
        String clientId = appProperties.getGoogle().getClientId();
        if (clientId == null || clientId.isBlank()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Google Sign-In is not configured on this server (missing GOOGLE_CLIENT_ID)."
            );
        }

        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(),
                    GsonFactory.getDefaultInstance()
            )
                    .setAudience(Collections.singletonList(clientId.trim()))
                    .build();

            GoogleIdToken idToken = verifier.verify(idTokenString);
            if (idToken == null) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired Google ID token");
            }

            GoogleIdToken.Payload payload = idToken.getPayload();
            Boolean emailVerified = payload.getEmailVerified();
            if (Boolean.FALSE.equals(emailVerified)) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Google account email is not verified");
            }

            String sub = payload.getSubject();
            String email = payload.getEmail();
            Object nameObj = payload.get("name");
            String name = (nameObj instanceof String s && !s.isBlank())
                    ? s.trim()
                    : email.split("@")[0];

            return new GoogleProfile(sub, email, name);
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Unable to verify Google ID token");
        }
    }
}
