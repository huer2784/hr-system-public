package com.dong.hr.employee.entity;

import com.dong.hr.employee.dto.EmployeeDTO;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

public class EmployeeConditions {
	
	public static Specification<Employee> search(
			EmployeeDTO employeeDTO
//			String empno, String name, String deptId, String jobCd, String positionCd, String statusCd
			) {
		/*
		 * root : 엔티티
		 * query : 만들어지는 전체 쿼리
		 * cb : 조건
		 * */
	    return (root, query, cb) -> {
	        /*
	         * Fetch join 적용
	         * count 쿼리 예외처리
	         * */
	        if (query.getResultType() != Long.class
	                && query.getResultType() != long.class) {
	            root.fetch("department", JoinType.LEFT);
	        }
	        
	        List<Predicate> predicates = new ArrayList<>();

	        // 사번
	        if (StringUtils.hasText(employeeDTO.getEmpno())) {
	            predicates.add(cb.equal(root.get("empno"), employeeDTO.getEmpno()));
	        }

	        // 이름
	        if (StringUtils.hasText(employeeDTO.getName())) {
	            predicates.add(cb.like(root.get("name"), "%" + employeeDTO.getName() + "%"));
	        }

	        // 부서
	        if (StringUtils.hasText(employeeDTO.getDeptId())) {
	            predicates.add(cb.equal(root.get("department").get("deptId"), employeeDTO.getDeptId()));
	        }

	        // 직급
	        if (StringUtils.hasText(employeeDTO.getJobCd())) {
	            predicates.add(cb.equal(root.get("jobCd"), employeeDTO.getJobCd()));
	        }

	        // 직책
	        if (StringUtils.hasText(employeeDTO.getPositionCd())) {
	            predicates.add(cb.equal(root.get("positionCd"), employeeDTO.getPositionCd()));
	        }

	        // 상태
	        if (StringUtils.hasText(employeeDTO.getStatusCd())) {
	            predicates.add(cb.equal(root.get("statusCd"), employeeDTO.getStatusCd()));
	        }

	        return cb.and(
	            predicates.toArray(new Predicate[0])
	        );
	    };
	}
}
