package com.dong.hr.employee.controller;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.employee.dto.EmployeeDTO;
import com.dong.hr.employee.service.EmployeeService;
import com.dong.hr.framework.page.PageReponseDTO;
import com.dong.hr.framework.page.PageRequestDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/employee")
@RestController
public class EmployeeController {
	private static final Logger logger = LoggerFactory.getLogger(EmployeeController.class);
	
	private final EmployeeService employeeService;
	
	@PostMapping("/list")
	public PageReponseDTO<EmployeeDTO> getEmployees(@Valid @RequestBody PageRequestDTO<EmployeeDTO> request) {
		return employeeService.getEmployees(request);
	}
	
	@GetMapping("/detail/{id}")
	public EmployeeDTO getEmployee(@PathVariable("id") String id) {
		return employeeService.getEmployee(id);
	}
	
	@PostMapping("/insert")
	public void insertDepartment(@RequestBody EmployeeDTO employeeDTO) {
		employeeService.insertEmployee(employeeDTO);
	}
	
	@PatchMapping("/update/{id}")
	public void updateDepartment(@PathVariable String id, @RequestBody EmployeeDTO employeeDTO) {
		employeeService.updateEmployee(id, employeeDTO);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deleteDepartment(@PathVariable String id) {
		employeeService.deleteEmployeee(id);
	}
	
	@GetMapping("/list")
	public List<EmployeeDTO> getEmployeesByDepartment(@RequestParam("deptId") String deptId){
		return employeeService.getEmployeesByDepartment(deptId);
	}
}
