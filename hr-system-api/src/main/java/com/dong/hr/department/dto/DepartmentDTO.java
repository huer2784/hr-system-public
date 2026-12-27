package com.dong.hr.department.dto;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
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
public class DepartmentDTO {
	
	@NotBlank(message = "부서코드는 필수입니다.")
    private String deptId;
	@NotBlank(message = "부서명은 필수입니다.")
    private String deptNm;
    private String parentDeptId;
    private String parentDeptNm;
    private String managerId;
    private String managerNm;
    private int sortOrder;
    private String statusCd;
    private String inptDttm;
    private String inptEmpno;
    private String updtDttm;
    private String updtEmpno;
    private List<DepartmentDTO> childrens;
}
