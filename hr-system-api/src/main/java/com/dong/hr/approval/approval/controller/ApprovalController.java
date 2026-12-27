package com.dong.hr.approval.approval.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.approval.approval.dto.ApprovalDTO;
import com.dong.hr.approval.approval.service.ApprovalService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/approval")
@RestController
public class ApprovalController {
	private final ApprovalService approvalService;
	
	@GetMapping("/list")
	public List<ApprovalDTO> getApprovals(@RequestParam(required = true) String empno) {
		return approvalService.getApprovals(empno);
	}
	
	@PostMapping("/update")
	public void updateApproval(@RequestBody List<ApprovalDTO> approvals) {
		approvalService.updateApproval(approvals);
	}
	
}
