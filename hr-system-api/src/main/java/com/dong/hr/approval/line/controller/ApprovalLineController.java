package com.dong.hr.approval.line.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.dong.hr.approval.line.dto.ApprovalLineDTO;
import com.dong.hr.approval.line.service.ApprovalLineService;
import com.dong.hr.util.ValidationUtil;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/approvalLine")
@RestController
public class ApprovalLineController {
	
	private final ApprovalLineService approvalLineService;
	
	@GetMapping("/list")
	public List<ApprovalLineDTO> getAttendanceLine(@RequestParam(required = false) String empno, @RequestParam(required = false) String deptId,
	        @RequestParam(required = false) String statusCd) {
//		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
//
//		if (authentication == null
//		        || !(authentication.getPrincipal() instanceof CustomUserDetails user)) {
//		    throw new IllegalStateException("로그인이 필요합니다.");
//		}
//
//		Long userId = user.getUser_id();
//		String empno = user.getEmpno();
	    if (ValidationUtil.isEmpty(empno) && ValidationUtil.isEmpty(deptId)) {
	        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "사번 또는 조직번호 중 하나는 입력해야 합니다.");
	    }
	    
		return approvalLineService.getApprovalLine(empno, statusCd);
	}
	
	@PostMapping("/insert")
	public void insertApprovalLine(@RequestBody ApprovalLineDTO approvalLineDTO) {
		approvalLineService.insertApprovalLine(approvalLineDTO);
	}
	
	@PatchMapping("/update/{id}")
	public void updateApprovalLine(@PathVariable("id") Long id, @RequestBody ApprovalLineDTO approvalLineDTO) {
		approvalLineService.updateApprovalLine(id, approvalLineDTO);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deleteApprovalLine(@PathVariable("id") Long id) {
		approvalLineService.deleteApprovalLine(id);
	}
	

}
