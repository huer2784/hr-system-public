package com.dong.hr.leave.service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import com.dong.hr.approval.line.entity.ApprovalLine;
import com.dong.hr.approval.approval.dto.ApprovalDTO;
import com.dong.hr.approval.approval.dto.ApprovalDetailDTO;
import com.dong.hr.approval.approval.entity.Approval;
import com.dong.hr.approval.approval.service.ApprovalService;
import com.dong.hr.approval.line.dto.ApprovalLineDetailDTO;
import com.dong.hr.approval.line.repository.ApprovalLineRespository;
import com.dong.hr.department.entity.Department;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.employee.repository.EmployeeRepository;
import com.dong.hr.leave.dto.LeaveDTO;
import com.dong.hr.leave.entity.Leave;
import com.dong.hr.leave.entity.LeaveConditions;
import com.dong.hr.leave.repository.LeaveRepository;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.framework.page.PageDTO;
import com.dong.hr.framework.page.PageReponseDTO;
import com.dong.hr.framework.page.PageRequestDTO;
import com.dong.hr.framework.page.PageableFactory;
import com.dong.hr.util.ValidationUtil;
import com.dong.hr.util.CdUtil;
import com.dong.hr.util.DateUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class LeaveService {
	private final PageableFactory pageableFactory;
	
	private final LeaveRepository leaveRepository;
	
	private final EmployeeRepository employeeRepository;
	
	private final ApprovalLineRespository approvalLineRespository;
	private final ApprovalService approvalService;
	
	
	@Transactional
	public PageReponseDTO<LeaveDTO> getLeaves(PageRequestDTO<LeaveDTO> request){
		LeaveDTO params = request.getParams();
		
		if (params == null || !StringUtils.hasText(params.getLeaveStrDt()) || !StringUtils.hasText(params.getLeaveFinDt())) {
		    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "조회 시작일과 종료일을 모두 입력해주세요.");
		}
		
		Pageable pageable = pageableFactory.create(request.getPage(), Sort.by(Sort.Order.desc("leaveId"))); //entity 필드명
		
		Specification<Leave> spec = LeaveConditions.search(params);
		
		Page<Leave> leaves = leaveRepository.findAll(spec, pageable);
		
		List<LeaveDTO> result = leaves.stream()
				.map(leave -> {
					Employee employee = leave.getEmployee();
					Department department = employee.getDepartment();
					Approval approval = leave.getApproval();
					return LeaveDTO.builder()
							.leaveId(leave.getLeaveId())
							.empno(employee.getEmpno())
							.name(employee.getName())
							.deptId(!ValidationUtil.isEmpty(department) ? department.getDeptId() : null)
							.deptNm(!ValidationUtil.isEmpty(department) ? department.getDeptNm() : null)
							.leaveStrDt(leave.getLeaveStrDt())
							.leaveFinDt(leave.getLeaveFinDt())
							.dayCnt(leave.getDayCnt())
							.reason(leave.getReason())
							.typeCd(leave.getTypeCd())
							.applyDt(leave.getApplyDt())
							.approvalId(approval != null ? approval.getApprovalId() : null)
							.statusCd(approval != null ? approval.getStatusCd() : null)
							.approvalName(approval != null ? approval.getTitle() : null)
							.lineDetail(approval != null ? approval.getDetails().stream()
									.map(detail -> ApprovalLineDetailDTO.builder()
											.lineOrder(detail.getId().getLineOrder())
											.empno(detail.getApprover().getEmpno())
											.name(detail.getApprover().getName())
											.build())
									.toList() : List.of()
								)
							.build();
				})
				.toList();

		return PageReponseDTO.<LeaveDTO>builder()
				.contents(result)
				.page(PageDTO.builder()
						.page(leaves.getNumber())
						.pageSize(leaves.getSize())
						.totalCount(leaves.getTotalElements())
						.build())
				.build();
	}
	
	@Transactional
	public void insertLeave(LeaveDTO leaveDTO) {
		leaveDTO.setDayCnt(calculateDayCnt(leaveDTO.getLeaveStrDt(), leaveDTO.getLeaveFinDt()));
		Employee employee = employeeRepository.findById(leaveDTO.getEmpno()).orElseThrow(ResourceNotFoundException::employee);
		
		ApprovalLine approvalLine = approvalLineRespository.findById(leaveDTO.getApprovalLineId()).orElseThrow(ResourceNotFoundException::approval);

		DateTimeFormatter titleDateFormat = DateTimeFormatter.ofPattern("yyyy.MM.dd");
		String startDate = LocalDate.parse(leaveDTO.getLeaveStrDt(), DateTimeFormatter.BASIC_ISO_DATE).format(titleDateFormat);
		String endDate = LocalDate.parse(leaveDTO.getLeaveFinDt(), DateTimeFormatter.BASIC_ISO_DATE).format(titleDateFormat);

		ApprovalDTO approvalDTO = ApprovalDTO.builder()
				.typeCd(CdUtil.APPROVAL_TYPE_01)
				.title(employee.getName() + " 휴가 신청 (" + startDate + " ~ " + endDate + ")")
				.requesterEmpno(employee.getEmpno())
				.statusCd(CdUtil.APPROVAL_STATUS_CD_01)
				.lineDetail(approvalLine.getDetails().stream()
						.map(detail -> ApprovalDetailDTO.builder()
								.lineOrder(detail.getId().getLineOrder())
								.approverEmpno(detail.getApprover().getEmpno())
								.build())
						.toList())
				.build();
		Approval approval = approvalService.insertApproval(approvalDTO);
		
		Leave leave = Leave.create(leaveDTO, employee, approval);
		
		leaveRepository.save(leave);
	}
	
	@Transactional
	public void updateLeave(Long leaveId, LeaveDTO leaveDTO) {
		Leave leave = leaveRepository.findById(leaveId).orElseThrow(ResourceNotFoundException::leave);
		String strDt = StringUtils.hasText(leaveDTO.getLeaveStrDt()) ? leaveDTO.getLeaveStrDt() : leave.getLeaveStrDt();
		String finDt = StringUtils.hasText(leaveDTO.getLeaveFinDt()) ? leaveDTO.getLeaveFinDt() : leave.getLeaveFinDt();
		leaveDTO.setDayCnt(calculateDayCnt(strDt, finDt));
		
		Employee employee = null;
		if (!ValidationUtil.isEmpty(leaveDTO.getEmpno())) {
			employee = employeeRepository.findById(leaveDTO.getEmpno()).orElseThrow(ResourceNotFoundException::employee);
		}
		
		leave.update(leaveDTO, employee);
	}
	
	private int calculateDayCnt(String strDt, String finDt) {
		int diff = DateUtil.diffDays(strDt, finDt);
		if (diff < 0) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "휴가 종료일은 시작일보다 빠를 수 없습니다.");
		}
		return diff + 1;
	}

	@Transactional
	public void deleteLeave(Long leaveId) {
		Leave leave = leaveRepository.findById(leaveId).orElseThrow(ResourceNotFoundException::leave);
		
		leaveRepository.delete(leave);
	}
}
