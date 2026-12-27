package com.dong.hr.department.service;

import com.dong.hr.department.entity.Department;
import com.dong.hr.department.entity.DepartmentConditions;
import com.dong.hr.department.dto.DepartmentDTO;
import com.dong.hr.department.repository.DepartmentRepository;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.dong.hr.employee.entity.Employee;
import com.dong.hr.employee.repository.EmployeeRepository;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.util.DateUtil;
import com.dong.hr.util.JsonUtil;
import com.dong.hr.util.ValidationUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class DepartmentService {
	
	private static final Logger logger = LoggerFactory.getLogger(DepartmentService.class);
	
	private final DepartmentRepository departmentRepository;

	private final EmployeeRepository employeeRepository;
	
	/**
	 * 조직목록 전체조회
	 */
	public List<DepartmentDTO> getDepartments(DepartmentDTO departmentDTO) {
		List<Department> departments = departmentRepository.findAll(DepartmentConditions.search(departmentDTO));

        Map<String, Department> departmentMap = departments.stream().collect(Collectors.toMap(Department::getDeptId, department -> department));

        // 자식 부서 찾을 때 사용
        Map<String, List<Department>> childrenMap = 
        		departments
        		.stream()
        		.filter(dept -> !ValidationUtil.isEmpty(dept.getParentDeptId()))
        		.collect(Collectors.groupingBy(Department::getParentDeptId)); //groupingBy(무엇을 기준으로 묶을지) → Map<기준값, List<원래객체>>

        List<DepartmentDTO> result = childrenMap.getOrDefault("ROOT", List.of())
		                .stream()
		                .sorted(Comparator.comparing(Department::getSortOrder))
		                .map(department -> createDepartmentTree(
					                                department,
					                                departmentMap,
					                                childrenMap
		                        )
		                )
		                .toList();
        
        logger.info("\n{}",JsonUtil.jsonBeautifyString(result));
        
        return result;
		
	}
	
    private DepartmentDTO createDepartmentTree(Department department, Map<String, Department> departmentMap, Map<String, List<Department>> childrenMap) {
		
        // 현재 부서의 자식들
        List<DepartmentDTO> childrens = childrenMap
	                        .getOrDefault(department.getDeptId(), List.of())
	                        .stream()
	                        .sorted(Comparator.comparing(Department::getSortOrder))
	                        .map(child ->  createDepartmentTree(
	                                        child,
	                                        departmentMap,
	                                        childrenMap
	                                	)
	                        )
	                        .toList();
        
		Department parent = departmentMap.get(department.getParentDeptId());
        
		String parentDeptNm = (parent != null) ? parent.getDeptNm() : "";
        
		
		return DepartmentDTO.builder()
							.deptId(department.getDeptId())
							.deptNm(department.getDeptNm())
							.parentDeptId(department.getParentDeptId())
							.parentDeptNm(parentDeptNm)
							.managerId(department.getManager() != null ? department.getManager().getEmpno() : "")
							.managerNm(department.getManager() != null ? department.getManager().getName() : "")
							.sortOrder(department.getSortOrder())
							.statusCd(department.getStatusCd())
							.inptDttm(DateUtil.getDateTimeString(department.getInptDttm(), "yyyy-MM-dd HH:mm:ss"))
							.inptEmpno(department.getInptEmpno())
							.updtDttm(DateUtil.getDateTimeString(department.getUpdtDttm() ,"yyyy-MM-dd HH:mm:ss"))
							.updtEmpno(department.getUpdtEmpno())
							.childrens(childrens)
							.build();
	}
    
    /**
     * 조직입력
     */
    @Transactional
    public void insertDepartment(DepartmentDTO departmentDTO) {
    	
    	Employee manager = null;
    	
    	if(departmentDTO.getManagerId() != null && !"".equals(departmentDTO.getManagerId())) {
    		manager = employeeRepository.findById(departmentDTO.getManagerId()).orElseThrow(ResourceNotFoundException::employee);
    	}
    	
    	Department department = Department.create(departmentDTO, manager);
    	
    	departmentRepository.save(department);
    	
    }
    
    
    /**
     * 조직수정
     */
    @Transactional
    public void updateDepartment(String deptId, DepartmentDTO departmentDTO) {
    	Department department = departmentRepository.findById(deptId).orElseThrow(ResourceNotFoundException::department);
    	
    	Employee manager = null;
    	
    	if(departmentDTO.getManagerId() != null && !"".equals(departmentDTO.getManagerId())) {
    		manager = employeeRepository.findById(departmentDTO.getManagerId()).orElseThrow(ResourceNotFoundException::employee);
    	}
    	
    	
    	department.update(departmentDTO, manager);
    }
    
    /**
     * 조직삭제
     */
    @Transactional
    public void deleteDepartment(String deptId) {
    	Department department = departmentRepository.findById(deptId).orElseThrow(ResourceNotFoundException::department);
    	
    	departmentRepository.delete(department);
    	
//    	department.delete();
    }
    
}
