package com.dong.hr.approval.line.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApprovalLineDetailDTO {
	private Long approvalLineDetailId;
	private Integer lineOrder;
	private String empno;
	private String name;
}
