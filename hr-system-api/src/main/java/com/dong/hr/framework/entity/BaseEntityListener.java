package com.dong.hr.framework.entity;

import java.time.OffsetDateTime;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import com.dong.hr.login.CustomUserDetails;
import com.dong.hr.util.DateUtil;

import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;

public class BaseEntityListener {

    @PrePersist
    public void prePersist(BaseEntity entity) {

        OffsetDateTime now = DateUtil.getDateTime();

        entity.setInptDttm(now);
        entity.setUpdtDttm(now);

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication != null
                && authentication.isAuthenticated()
                && authentication.getPrincipal() instanceof CustomUserDetails user) {

            entity.setInptEmpno(user.getEmpno());
            entity.setUpdtEmpno(user.getEmpno());

        } else {

            entity.setInptEmpno("system");
            entity.setUpdtEmpno("system");
        }
    }

    @PreUpdate
    public void preUpdate(BaseEntity entity) {

        entity.setUpdtDttm(DateUtil.getDateTime());

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication != null
                && authentication.isAuthenticated()
                && authentication.getPrincipal() instanceof CustomUserDetails user) {

            entity.setUpdtEmpno(user.getEmpno());
        }
    }
}
