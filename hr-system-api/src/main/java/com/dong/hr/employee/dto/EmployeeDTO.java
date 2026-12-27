package com.dong.hr.employee.dto;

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
public class EmployeeDTO {
	private String empno;
	private String name;
	private String deptId;
	private String deptNm;
	private String jobCd;
	private String positionCd;
	private String hireDt;
	private String retireDt;
	private String statusCd;
	private String telNo;
	private String phoneNo;
}
