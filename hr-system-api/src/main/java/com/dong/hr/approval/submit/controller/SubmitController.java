package com.dong.hr.approval.submit.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.approval.submit.dto.SubmitDTO;
import com.dong.hr.approval.submit.service.SubmitService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/submit")
@RestController
public class SubmitController {
	private final SubmitService submitService;
	
	@GetMapping("/list")
	public List<SubmitDTO> getSubmits(@RequestParam(required = true) String empno) {
		return submitService.getSubmits(empno);
	}
	
	@PostMapping("/update")
	public void updateSubmit(@RequestBody List<SubmitDTO> submits) {
		submitService.updateSubmit(submits);
	}
}
