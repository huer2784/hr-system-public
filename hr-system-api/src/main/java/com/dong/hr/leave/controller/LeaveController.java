package com.dong.hr.leave.controller;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.leave.dto.LeaveDTO;
import com.dong.hr.leave.service.LeaveService;
import com.dong.hr.framework.page.PageReponseDTO;
import com.dong.hr.framework.page.PageRequestDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/leave")
@RestController
public class LeaveController {
	private final LeaveService leaveService;
	
	@PostMapping("/list")
	public PageReponseDTO<LeaveDTO> getLeaves(@Valid @RequestBody PageRequestDTO<LeaveDTO> request) {
		return leaveService.getLeaves(request);
	}
	
//	@GetMapping("/detail")
//	public void getLeave() {
//		
//	}
	
	@PostMapping("/insert")
	public void insertLeave(@RequestBody LeaveDTO leaveDTO) {
		leaveService.insertLeave(leaveDTO);
	}
	
	@PatchMapping("/update/{id}")
	public void updateLeave(@PathVariable long id, @RequestBody LeaveDTO leaveDTO) {
		leaveService.updateLeave(id, leaveDTO);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deleteLeave(@PathVariable long id) {
		leaveService.deleteLeave(id);
	}
	
}
