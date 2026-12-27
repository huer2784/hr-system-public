package com.dong.hr.framework.session;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import com.dong.hr.login.CustomUserDetails;

public final class SessionContainer {

    private SessionContainer() {
    }

    public static CustomUserDetails getSessionUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof CustomUserDetails user)) {
            throw new IllegalStateException("로그인이 필요합니다.");
        }
        return user;
    }
}
