package com.dong.hr.department.controller;

import com.dong.hr.department.dto.DepartmentDTO;
import com.dong.hr.department.service.DepartmentService;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/department")
@RestController
public class DepartmentController {
	private static final Logger logger = LoggerFactory.getLogger(DepartmentController.class);
	
	private final DepartmentService departmentService;
	
	@GetMapping("/list")
	public List<DepartmentDTO> getDepartments(DepartmentDTO departmentDTO) {
		return departmentService.getDepartments(departmentDTO);
	}
	
//	어차피 list 선택시 detail 제공
//	@GetMapping("/detail/{id}")
//	public DepartmentDTO findDepartment(@PathVariable String id) {
//		return null;
//	}
	
	@PostMapping("/insert")
	public void insertDepartment(@Valid @RequestBody DepartmentDTO department) {
		departmentService.insertDepartment(department);
	}
	
	@PatchMapping("/update/{id}")
	public void updateDepartment(@PathVariable String id, @RequestBody DepartmentDTO department) {
		departmentService.updateDepartment(id, department);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deleteDepartment(@PathVariable String id) {
		departmentService.deleteDepartment(id);
	}
}
