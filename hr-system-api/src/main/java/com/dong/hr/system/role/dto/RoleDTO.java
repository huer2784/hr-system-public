package com.dong.hr.system.role.dto;

import java.util.List;

import com.dong.hr.system.permission.dto.PermissonDTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoleDTO {
	private String roleId;
	private String roleNm;
	private String description;
	private String statusCd;
	private List<PermissonDTO> permissions;
}
