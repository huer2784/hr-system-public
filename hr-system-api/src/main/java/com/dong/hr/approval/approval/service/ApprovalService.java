package com.dong.hr.approval.approval.service;

import java.util.Comparator;
import java.util.HashSet;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import com.dong.hr.approval.approval.dto.ApprovalDTO;
import com.dong.hr.approval.approval.dto.ApprovalDetailDTO;
import com.dong.hr.approval.approval.entity.Approval;
import com.dong.hr.approval.approval.entity.ApprovalDetail;
import com.dong.hr.approval.approval.repository.ApprovalRepository;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.employee.repository.EmployeeRepository;
import com.dong.hr.login.CustomUserDetails;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.framework.session.SessionContainer;
import com.dong.hr.util.CdUtil;
import com.dong.hr.util.DateUtil;
import com.dong.hr.util.ValidationUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class ApprovalService {
	private final ApprovalRepository approvalRepository;
	
	private final EmployeeRepository employeeRepository;

	@Transactional
	public List<ApprovalDTO> getApprovals(String empno) {
		if (!StringUtils.hasText(empno)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결재자 사번을 입력해주세요.");
		}
		CustomUserDetails user = SessionContainer.getSessionUser();
		if (!ValidationUtil.isEquals(empno, user.getEmpno())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "본인건만 처리할 수 있습니다.");
		}
		return approvalRepository.findPendingApprovalsByEmpno(empno).stream()
				.map(approval -> ApprovalDTO.builder()
						.approvalId(approval.getApprovalId())
						.typeCd(approval.getTypeCd())
						.title(approval.getTitle())
						.requesterEmpno(approval.getRequester().getEmpno())
						.requesterName(approval.getRequester().getName())
						.statusCd(approval.getStatusCd())
						.requestDttm(DateUtil.getDateTimeString(approval.getRequestDttm(), "yyyyMMddHHmmss"))
						.endDttm(approval.getEndDttm() == null ? null
								: DateUtil.getDateTimeString(approval.getEndDttm(), "yyyyMMddHHmmss"))
						.lineDetail(approval.getDetails().stream()
								.sorted(Comparator.comparing(detail -> detail.getId().getLineOrder()))
								.map(detail -> ApprovalDetailDTO.builder()
										.approvalId(approval.getApprovalId())
										.lineOrder(detail.getId().getLineOrder())
										.approverEmpno(detail.getApprover().getEmpno())
										.approverName(detail.getApprover().getName())
										.statusCd(detail.getStatusCd())
										.processDttm(detail.getProcessDttm() == null ? null
												: DateUtil.getDateTimeString(detail.getProcessDttm(), "yyyyMMddHHmmss"))
										.comment(detail.getComment())
										.build())
								.toList())
						.build())
				.toList();
	}
	
	@Transactional
	public Approval insertApproval(ApprovalDTO approvalDTO) {
		Employee employee = null;
		
		if(!ValidationUtil.isEmpty(approvalDTO.getRequesterEmpno())) {
			employee = employeeRepository.findById(approvalDTO.getRequesterEmpno()).orElseThrow(ResourceNotFoundException::employee);
		}
		
		if(ValidationUtil.isEmpty(approvalDTO.getLineDetail()) || approvalDTO.getLineDetail().size() < 1) {
			throw ResourceNotFoundException.approvalDetail();
		}
		
		if (approvalDTO.getLineDetail().stream().anyMatch(detail -> detail == null || detail.getLineOrder() == null)) {
			throw ResourceNotFoundException.approvalDetail();
		}
		
		ApprovalDetailDTO firstDetail = approvalDTO.getLineDetail().stream()
				.min(java.util.Comparator.comparing(ApprovalDetailDTO::getLineOrder))
				.orElseThrow(ResourceNotFoundException::approvalDetail);
		
		Employee firstApprover = employeeRepository.findById(firstDetail.getApproverEmpno())
				.orElseThrow(ResourceNotFoundException::employee);
		
		Approval approval = Approval.create(approvalDTO, employee, firstApprover);
		
		for(ApprovalDetailDTO approvalDetailDTO : approvalDTO.getLineDetail() ) {
			Employee approver = employeeRepository.findById(approvalDetailDTO.getApproverEmpno()).orElseThrow(ResourceNotFoundException::employee);
			
			approval.addDetail(approvalDetailDTO.getLineOrder(), approver);
		}
		
		return approvalRepository.save(approval);
	}
	
	@Transactional
	public void updateApproval(List<ApprovalDTO> approvals) {
		if (ValidationUtil.isEmpty(approvals) || approvals.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "처리할 결재 목록을 입력해주세요.");
		}

		var approvalIds = new HashSet<Long>();
		for (ApprovalDTO request : approvals) {
			if (request == null || request.getApprovalId() == null) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결재 ID를 입력해주세요.");
			}
			if (!approvalIds.add(request.getApprovalId())) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "같은 결재를 한 번만 요청할 수 있습니다.");
			}
		}
		for (ApprovalDTO request : approvals) {
			updateApprovalDetail(request);
		}
	}

	private void updateApprovalDetail(ApprovalDTO request) {
		if (!CdUtil.APPROVAL_STATUS_CD_02.equals(request.getStatusCd())
				&& !CdUtil.APPROVAL_STATUS_CD_03.equals(request.getStatusCd())
				&& !CdUtil.APPROVAL_STATUS_CD_04.equals(request.getStatusCd())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결재, 반려, 취소 중 처리 상태를 입력해주세요.");
		}
		
		Approval approval = approvalRepository.findByIdForUpdate(request.getApprovalId())
				.orElseThrow(() -> new ResourceNotFoundException("존재하지 않는 결재입니다."));
		
		if (!ValidationUtil.isEmpty(approval.getEndDttm())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 종료된 결재입니다.");
		}
		
		ApprovalDetail detail = approval.getDetails().stream()
				.filter(item -> item.getProcessDttm() == null)
				.min(Comparator.comparing(item -> item.getId().getLineOrder()))
				.orElseThrow(ResourceNotFoundException::approvalDetail);
		
		CustomUserDetails user = SessionContainer.getSessionUser();
		if (!ValidationUtil.isEquals(detail.getApprover().getEmpno(), user.getEmpno())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "해당 순번의 결재자만 처리할 수 있습니다.");
		}
		
		if (StringUtils.hasText(detail.getStatusCd()) && !CdUtil.APPROVAL_STATUS_CD_01.equals(detail.getStatusCd())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 처리된 결재 상세입니다.");
		}
		
		boolean previousNotApproved = approval.getDetails().stream()
				.anyMatch(item -> item.getId().getLineOrder() < detail.getId().getLineOrder()
						&& !CdUtil.APPROVAL_STATUS_CD_02.equals(item.getStatusCd()));
		
		if (previousNotApproved) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "앞 순번의 결재가 완료되어야 처리할 수 있습니다.");
		}
		
		detail.update(ApprovalDetailDTO.builder()
				.statusCd(request.getStatusCd())
				.comment(request.getComment())
				.build());
		
		approval.update(detail);
	}
}
