package com.dong.hr.approval.line.service;

import java.util.List;
import com.dong.hr.approval.line.entity.ApprovalLine;
import com.dong.hr.approval.line.dto.ApprovalLineDTO;
import com.dong.hr.approval.line.dto.ApprovalLineDetailDTO;
import com.dong.hr.approval.line.repository.ApprovalLineRespository;

import org.springframework.stereotype.Service;

import com.dong.hr.department.entity.Department;
import com.dong.hr.department.repository.DepartmentRepository;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.employee.repository.EmployeeRepository;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.util.ValidationUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class ApprovalLineService {
	
	private final ApprovalLineRespository approvalLineRespository;
	
	private final EmployeeRepository employeeRepository;
	
	private final DepartmentRepository departmentRepository;
	
	@Transactional
	public void insertApprovalLine(ApprovalLineDTO approvalLineDTO) {
		Department department = null;
		
		if(!ValidationUtil.isEmpty(approvalLineDTO.getDeptId())) {
			department = departmentRepository.findById(approvalLineDTO.getDeptId()).orElseThrow(ResourceNotFoundException::department);
		}
		
		Employee employee = null;
		
		if(!ValidationUtil.isEmpty(approvalLineDTO.getEmpno())) {
			employee = employeeRepository.findById(approvalLineDTO.getEmpno()).orElseThrow(ResourceNotFoundException::employee);
		}
		
		ApprovalLine approvalLine = ApprovalLine.create(approvalLineDTO, department, employee);

		int lineOrder = 1;
		
		if (!ValidationUtil.isEmpty(approvalLineDTO.getLineDetail())) {
			for(ApprovalLineDetailDTO detail : approvalLineDTO.getLineDetail()) {
				Employee detailEmployee = employeeRepository.findById(detail.getEmpno()).orElseThrow(ResourceNotFoundException::employee);
				approvalLine.addDetail(lineOrder++, detailEmployee);
			}
		}
		
		approvalLineRespository.save(approvalLine);
		
	}
	
	@Transactional
	public void updateApprovalLine(Long id, ApprovalLineDTO approvalLineDTO) {
		ApprovalLine approvalLine = approvalLineRespository.findById(id).orElseThrow(ResourceNotFoundException::approval);
		
		approvalLine.update(approvalLineDTO);

		//flush() : JPA가 메모리에 모아둔 변경 사항을 SQL로 만들어 DB에 실행하는 것
		if (!ValidationUtil.isEmpty(approvalLineDTO.getLineDetail())) {
			List<Employee> approvers = approvalLineDTO.getLineDetail().stream()
					.map(detail -> employeeRepository.findById(detail.getEmpno()).orElseThrow(ResourceNotFoundException::employee))
					.toList();

			// 같은 복합키로 다시 추가하기 전에 기존 상세 DELETE를 먼저 반영한다.
			approvalLine.removeDetails(); // 메모리에서 기존 상세 제거
			approvalLineRespository.flush();  // DB에 DELETE 실행

			int lineOrder = 1;
			for (Employee approver : approvers) {
				approvalLine.addDetail(lineOrder++, approver);
			}
			approvalLineRespository.flush();
		}
	}

	@Transactional
	public List<ApprovalLineDTO> getApprovalLine(String empno, String statusCd) {
		Employee employee = employeeRepository.findById(empno).orElseThrow(ResourceNotFoundException::employee);
		
		String deptId = !ValidationUtil.isEmpty(employee.getDepartment()) ? employee.getDepartment().getDeptId() : null;
		
		return approvalLineRespository.findApprovalLinesByEmpno(empno, deptId, statusCd).stream()
				.map(line -> ApprovalLineDTO.builder()
						.approvalLineId(line.getApprovalLineId())
						.approvalLineType(line.getApprovalLineType())
						.deptId(!ValidationUtil.isEmpty(line.getDepartment()) ? line.getDepartment().getDeptId() : null)
						.deptNm(!ValidationUtil.isEmpty(line.getDepartment()) ? line.getDepartment().getDeptNm() : null)
						.empno(!ValidationUtil.isEmpty(line.getEmployee()) ? line.getEmployee().getEmpno() : null)
						.name(!ValidationUtil.isEmpty(line.getEmployee()) ? line.getEmployee().getName() : null)
						.approvalName(line.getApprovalLineNm())
						.statusCd(line.getStatusCd())
						.lineDetail(line.getDetails().stream()
								.map(detail -> ApprovalLineDetailDTO.builder()
										.lineOrder(detail.getId().getLineOrder())
										.empno(detail.getApprover().getEmpno())
										.name(detail.getApprover().getName())
										.build()
									)
								.toList())
						.build()
					)
				.toList();
	}
	
	@Transactional
	public void deleteApprovalLine(Long id) {
		ApprovalLine approvalLine = approvalLineRespository.findById(id).orElseThrow(ResourceNotFoundException::approval);
		
		approvalLineRespository.delete(approvalLine);
	}
}
