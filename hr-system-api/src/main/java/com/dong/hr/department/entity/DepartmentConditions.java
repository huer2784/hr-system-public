package com.dong.hr.department.entity;

import com.dong.hr.department.dto.DepartmentDTO;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import com.dong.hr.employee.entity.Employee;
import com.dong.hr.util.ValidationUtil;

import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

public class DepartmentConditions {
	public static Specification<Department> search(
		DepartmentDTO departmentDTO
//			String empno, String name, String deptId, String jobCd, String positionCd, String statusCd
		) {
		/*
		 * root : 엔티티
		 * query : 만들어지는 전체 쿼리
		 * cb : 조건
		 * */
	    return (root, query, cb) -> {
	    	// Fetch join 적용
	        root.fetch("manager", JoinType.LEFT);
	        
	        List<Predicate> predicates = new ArrayList<>();

	        // 상태
	        if (!ValidationUtil.isEmpty(departmentDTO) && StringUtils.hasText(departmentDTO.getStatusCd())) {
	            predicates.add(
	                cb.equal(root.get("statusCd"),departmentDTO.getStatusCd())
	            );
	        }

	        return cb.and(
	            predicates.toArray(new Predicate[0])
	        );
	    };
	}
}
