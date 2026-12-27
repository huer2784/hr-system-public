package com.dong.hr.permission;

import com.dong.hr.system.permission.entity.Permission;

import com.dong.hr.system.role.entity.Role;
import com.dong.hr.framework.entity.BaseEntity;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.Getter;

@Getter
@Entity
@Table(name = "role_permission")
public class RolePermisson extends BaseEntity{
	@EmbeddedId
	private RolePermissonId id;
	
	@ManyToOne(fetch = FetchType.LAZY)
	@MapsId("roleId")
	@JoinColumn(name = "role_id")
	private Role role;
	
	@ManyToOne(fetch = FetchType.LAZY)
	@MapsId("permissionId")
	@JoinColumn(name = "permission_id")
	private Permission permission;

	public static RolePermisson create(Role role, Permission permission) {
		RolePermisson rolePermission = new RolePermisson();
		rolePermission.id = new RolePermissonId();
		rolePermission.role = role;
		rolePermission.permission = permission;
		return rolePermission;
	}
}
