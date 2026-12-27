package com.dong.hr.employee.service;

import com.dong.hr.employee.entity.Employee;
import com.dong.hr.employee.entity.EmployeeConditions;
import com.dong.hr.employee.dto.EmployeeDTO;
import com.dong.hr.employee.repository.EmployeeRepository;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import com.dong.hr.department.entity.Department;
import com.dong.hr.department.repository.DepartmentRepository;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.framework.config.AppConfigHolder;
import com.dong.hr.framework.page.PageDTO;
import com.dong.hr.framework.page.PageReponseDTO;
import com.dong.hr.framework.page.PageRequestDTO;
import com.dong.hr.framework.page.PageableFactory;
import com.dong.hr.util.ValidationUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class EmployeeService {
	private static final Logger logger = LoggerFactory.getLogger(EmployeeService.class);
	
	private final AppConfigHolder appConfigHolder;
	
	private final EmployeeRepository employeeRepository;
	
	private final DepartmentRepository departmentRepository;
	
	private final PageableFactory pageableFactory;
	
	public PageReponseDTO<EmployeeDTO> getEmployees(PageRequestDTO<EmployeeDTO> request) {
		
		Pageable pageable = pageableFactory.create(request.getPage(), Sort.by(Sort.Order.asc("empno")));
		
		Specification<Employee> spec = EmployeeConditions.search(request.getParams());
		
		Page<Employee> employees = employeeRepository.findAll(spec, pageable);
		
		List<EmployeeDTO> result = employees.stream()
		        .map((employee) -> EmployeeDTO.builder()
		                .empno(employee.getEmpno())
		                .name(employee.getName())
		                .deptId(
		                	    (employee.getDepartment() != null)
		                	        ? employee.getDepartment().getDeptId()
		                	        : null
		                	)
		                .deptNm(
		                	    (employee.getDepartment() != null)
		                	        ? employee.getDepartment().getDeptNm()
		                	        : null
		                	)
		                .jobCd(employee.getJobCd())
		                .positionCd(employee.getPositionCd())
		                .hireDt(employee.getHireDt())
		                .retireDt(employee.getRetireDt())
		                .statusCd(employee.getStatusCd())
		                .phoneNo(employee.getPhoneNo())
		                .telNo(employee.getTelNo())
		                .build()
		        )
		        .toList();
		
		return PageReponseDTO.<EmployeeDTO>builder()
			    .contents(result)
			    .page(PageDTO.builder()
			        .page(employees.getNumber())
			        .pageSize(employees.getSize())
			        .totalCount(employees.getTotalElements())
			        .build())
			    .build();
	}
	
//	public List<EmployeeDTO> getEmployees(EmployeeDTO employeeDTO) {
//		
//		List<Employee> employees = employeeRepository.findAll(EmployeeConditions.search(employeeDTO));
//		
//		List<EmployeeDTO> result = employees.stream()
//				.map((employee) -> EmployeeDTO.builder()
//						.empno(employee.getEmpno())
//						.name(employee.getName())
//						.deptId(
//								(employee.getDepartment() != null)
//								? employee.getDepartment().getDeptId()
//										: null
//								)
//						.deptNm(
//								(employee.getDepartment() != null)
//								? employee.getDepartment().getDeptNm()
//										: null
//								)
//						.jobCd(employee.getJobCd())
//						.positionCd(employee.getPositionCd())
//						.hireDt(employee.getHireDt())
//						.retireDt(employee.getRetireDt())
//						.statusCd(employee.getStatusCd())
//						.phoneNo(employee.getPhoneNo())
//						.telNo(employee.getTelNo())
//						.build()
//						)
//				.toList();
//		
//		return result;
//	}
	
	public EmployeeDTO getEmployee(String empno) {
		Employee employee = employeeRepository.findById(empno).orElseGet(() -> new Employee()); //orElse 는 조회가 성공해도 수행됨, orElseGet 는 실패시에만 수행
		
		return EmployeeDTO.builder()
		        .empno(employee.getEmpno())
		        .name(employee.getName())
		        .deptId(
		        	    (employee.getDepartment() != null)
		        	        ? employee.getDepartment().getDeptId()
		        	        : null
		        	)
		        .deptNm(
		        	    (employee.getDepartment() != null)
		        	        ? employee.getDepartment().getDeptNm()
		        	        : null
		        	)
		        .jobCd(employee.getJobCd())
		        .positionCd(employee.getPositionCd())
		        .hireDt(employee.getHireDt())
		        .retireDt(employee.getRetireDt())
		        .statusCd(employee.getStatusCd())
		        .phoneNo(employee.getPhoneNo())
                .telNo(employee.getTelNo())
		        .build();
	}
	
	@Transactional
	public void insertEmployee(EmployeeDTO employeeDTO) {
		Department department = null;
		
		if(!ValidationUtil.isEmpty(employeeDTO.getDeptId())) {
			department = departmentRepository.findById(employeeDTO.getDeptId()).orElseThrow(ResourceNotFoundException::department);
		}
		
		Employee employee = Employee.create(employeeDTO, department);
		
		employeeRepository.save(employee);
	}
	
	@Transactional
	public void updateEmployee(String empno, EmployeeDTO employeeDTO) {
		Employee employee = employeeRepository.findById(empno).orElseThrow(ResourceNotFoundException::employee);

		Department department = null;
		
		if(!ValidationUtil.isEmpty(employeeDTO) && !ValidationUtil.isEmpty(employeeDTO.getDeptId())) {
			department = departmentRepository.findById(employeeDTO.getDeptId()).orElseThrow(ResourceNotFoundException::department);
		}
		
		employee.update(employeeDTO, department);
	}
	
	@Transactional
	public void deleteEmployeee(String empno) {
		Employee employee = employeeRepository.findById(empno).orElseThrow(ResourceNotFoundException::employee);
		
		employeeRepository.delete(employee);
	}
	
	@Transactional
	public List<EmployeeDTO> getEmployeesByDepartment(String deptId) {
		return employeeRepository.findEmployeesByDepartment(deptId).stream()
				.map(employee -> EmployeeDTO.builder()
						.empno(employee.getEmpno())
						.name(employee.getName())
						.deptId(employee.getDepartment().getDeptId())
						.deptNm(employee.getDepartment().getDeptNm())
						.jobCd(employee.getJobCd())
						.positionCd(employee.getPositionCd())
						.hireDt(employee.getHireDt())
						.retireDt(employee.getRetireDt())
						.statusCd(employee.getStatusCd())
						.phoneNo(employee.getPhoneNo())
						.telNo(employee.getTelNo())
						.build())
				.toList();
	}
}
