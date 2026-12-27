package com.dong.hr.system.code.dto;

import java.util.List;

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
public class CodeGroupDTO {
	private String groupCd;
	private String groupNm;
	private String description;
	private Integer sortOrder;
	private String useYn;
	List<CodeDTO> details;
}
