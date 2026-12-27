package com.dong.hr.system.permission.dto;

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
public class PermissonDTO {
	private Long permissionId;
	private String resourceCd;
	private String typeCd;
	private String actionCd;
	private String description;
}
