package com.dong.hr.leave.entity;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import com.dong.hr.leave.dto.LeaveDTO;

import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

public class LeaveConditions {
	public static Specification<Leave> search(LeaveDTO leaveDTO){
		return (root, query, cb) -> {
			/*
	         * Fetch join 적용
	         * count 쿼리 예외처리
	         * */
	        if (query.getResultType() != Long.class
	                && query.getResultType() != long.class) {
	            root.fetch("employee", JoinType.LEFT)
	                    .fetch("department", JoinType.LEFT);
	        }
	        
	        List<Predicate> predicates = new ArrayList<>();

	        if (leaveDTO != null) {
	            if (StringUtils.hasText(leaveDTO.getEmpno())) {
	                predicates.add(cb.equal(root.get("employee").get("empno"), leaveDTO.getEmpno()));
	            }
	            
	            if (StringUtils.hasText(leaveDTO.getDeptId())) {
	                predicates.add(cb.equal(root.get("employee").get("department").get("deptId"),leaveDTO.getDeptId()));
	            }
	            
	            predicates.add(cb.between(root.<String>get("leaveStrDt"), leaveDTO.getLeaveStrDt(), leaveDTO.getLeaveFinDt()));
	        }
	        
	        return cb.and(
		            predicates.toArray(new Predicate[0])
		        );
		};
	}
}
