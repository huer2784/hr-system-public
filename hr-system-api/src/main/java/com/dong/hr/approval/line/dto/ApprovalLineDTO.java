package com.dong.hr.approval.line.dto;

import java.util.List;

import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApprovalLineDTO {
	private Long approvalLineId;
	private String approvalLineType;
	private String deptId;
	private String deptNm;
	private String empno;
	private String name;
	private String approvalName;
	private String statusCd;
	private List<ApprovalLineDetailDTO> lineDetail;
}
