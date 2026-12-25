package com.dailylogger.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "uid")
    private Long uid;

    @Column(name = "uname", nullable = false, length = 120)
    private String uname;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "pwd", length = 255)
    private String pwd;

    @Enumerated(EnumType.STRING)
    @Column(name = "auth_provider", nullable = false, length = 20)
    private AuthProvider authProvider;

    @Column(name = "google_sub", unique = true, length = 255)
    private String googleSub;

    public User() {
    }

    public User(String uname, String email, String pwd, AuthProvider authProvider, String googleSub) {
        this.uname = uname;
        this.email = email;
        this.pwd = pwd;
        this.authProvider = authProvider;
        this.googleSub = googleSub;
    }

    public Long getUid() {
        return uid;
    }

    public void setUid(Long uid) {
        this.uid = uid;
    }

    public String getUname() {
        return uname;
    }

    public void setUname(String uname) {
        this.uname = uname;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPwd() {
        return pwd;
    }

    public void setPwd(String pwd) {
        this.pwd = pwd;
    }

    public AuthProvider getAuthProvider() {
        return authProvider;
    }

    public void setAuthProvider(AuthProvider authProvider) {
        this.authProvider = authProvider;
    }

    public String getGoogleSub() {
        return googleSub;
    }

    public void setGoogleSub(String googleSub) {
        this.googleSub = googleSub;
    }
}
