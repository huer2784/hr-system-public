package com.dong.hr.permission;

import java.io.Serializable;
import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.EqualsAndHashCode;

@EqualsAndHashCode
@Embeddable
public class RolePermissonId implements Serializable{
	private static final long serialVersionUID = 1L;

    @Column(name = "role_id")
    private String roleId;
    
	@Column(name = "permission_id")
	private Long permissionId;
}
