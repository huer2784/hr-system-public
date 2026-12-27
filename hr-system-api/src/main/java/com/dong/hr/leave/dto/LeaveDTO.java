package com.dong.hr.leave.dto;

import java.util.List;
import com.dong.hr.approval.line.dto.ApprovalLineDetailDTO;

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
public class LeaveDTO {
	private Long leaveId;
	private String empno;
	private String name;
	private String deptId;
	private String deptNm;
	private String typeCd;
	private String applyDt;
	private String leaveStrDt;
	private String leaveFinDt;
	private int dayCnt;
	private String reason;
	private Long approvalLineId;
	private Long approvalId;
	private String statusCd;
	private String approvalName;
	private List<ApprovalLineDetailDTO> lineDetail;
}
