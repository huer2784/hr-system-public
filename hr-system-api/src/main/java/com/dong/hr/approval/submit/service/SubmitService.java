package com.dong.hr.approval.submit.service;

import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import com.dong.hr.approval.approval.dto.ApprovalDetailDTO;
import com.dong.hr.approval.approval.entity.Approval;
import com.dong.hr.approval.approval.entity.ApprovalDetail;
import com.dong.hr.approval.submit.dto.SubmitDTO;
import com.dong.hr.approval.submit.respository.SubmitRespository;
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
public class SubmitService {
	
	private final SubmitRespository submitRespository;
	
	@Transactional
	public List<SubmitDTO> getSubmits(String empno) {
		
		if (!StringUtils.hasText(empno)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "상신자 사번을 입력해주세요.");
		}
		CustomUserDetails user = SessionContainer.getSessionUser();
		if (!ValidationUtil.isEquals(empno, user.getEmpno())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "본인건만 처리할 수 있습니다.");
		}
		return submitRespository.findPendingSubmitsByEmpno(empno).stream()
				.map(approval -> SubmitDTO.builder()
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
	public void updateSubmit(List<SubmitDTO> submits) {
		if (ValidationUtil.isEmpty(submits) || submits.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "처리할 상신 목록을 입력해주세요.");
		}
		for (SubmitDTO submit : submits) {
			updateSubmit(submit);
		}
	}
	
	//상신에서 본인건을 수정하는것은 오직 아직 신청중인애를 취소하는것뿐임
	private void updateSubmit(SubmitDTO submit) {
		if (submit == null || submit.getApprovalId() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결재 ID를 입력해주세요.");
		}
		
		if (!CdUtil.APPROVAL_STATUS_CD_04.equals(submit.getStatusCd())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "취소 상태를 입력해주세요.");
		}
		

		
		Approval approval = submitRespository.findByIdForUpdate(submit.getApprovalId()).orElseThrow(() -> new ResourceNotFoundException("존재하지 않는 결재입니다."));
		
		CustomUserDetails user = SessionContainer.getSessionUser();
		
		String empno = user.getEmpno();
		
		if(!ValidationUtil.isEquals(approval.getRequester().getEmpno(), empno)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "본인건만 처리할 수 있습니다.");
		}
		
		if(!CdUtil.APPROVAL_STATUS_CD_01.equals(approval.getStatusCd())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "신청중인 건만 취소할 수 있습니다.");
		}
		
		if(!ValidationUtil.isEmpty(approval.getEndDttm())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 종료된 결재입니다.");
		}
		
		if (approval.getDetails().isEmpty()) {
			throw ResourceNotFoundException.approvalDetail();
		}
		
		ApprovalDetailDTO cancellation = ApprovalDetailDTO.builder()
				.statusCd(CdUtil.APPROVAL_STATUS_CD_04)
				.processDttm(DateUtil.getDateTimeString(DateUtil.getDateTime(), "yyyyMMddHHmmss"))
				.comment("상신취소")
				.build();
		
		for (ApprovalDetail detail : approval.getDetails()) {
			detail.update(cancellation);
		}
		
		approval.update(approval.getDetails().get(0));
	}
}
