package com.dong.hr.system.role.entity;

import java.util.ArrayList;
import java.util.List;

import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.permission.RolePermisson;
import com.dong.hr.system.permission.entity.Permission;
import com.dong.hr.system.role.dto.RoleDTO;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;

@Getter
@Table(name = "role")
@Entity
public class Role extends BaseEntity{
	@Id
	@Column(name = "role_id")
	private String roleId;
	
	@Column(name = "role_nm")
	private String roleNm;

	@Column(name = "description")
	private String description;

	@Column(name = "status_cd")
	private String statusCd;
	
	@OneToMany(mappedBy = "role", fetch = FetchType.LAZY, cascade = CascadeType.PERSIST, orphanRemoval = true)
	private List<RolePermisson> rolePermission = new ArrayList<>();
	
	public String getRoleToString() {
		return "ROLE_" + this.roleId;
	}

	public static Role create(RoleDTO roleDTO) {
		Role role = new Role();
		role.roleId = roleDTO.getRoleId();
		role.roleNm = roleDTO.getRoleNm();
		role.description = roleDTO.getDescription();
		role.statusCd = roleDTO.getStatusCd();
		return role;
	}

	public void update(RoleDTO roleDTO) {
		if (roleDTO.getRoleNm() != null) {
			this.roleNm = roleDTO.getRoleNm();
		}
		if (roleDTO.getDescription() != null) {
			this.description = roleDTO.getDescription();
		}
		if (roleDTO.getStatusCd() != null) {
			this.statusCd = roleDTO.getStatusCd();
		}
	}

	public void clearPermissions() {
		rolePermission.clear();
	}

	public void addPermission(Permission permission) {
		rolePermission.add(RolePermisson.create(this, permission));
	}
}
