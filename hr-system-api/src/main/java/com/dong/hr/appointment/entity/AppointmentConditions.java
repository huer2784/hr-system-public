package com.dong.hr.appointment.entity;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import com.dong.hr.appointment.dto.AppointmentDTO;

import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

public class AppointmentConditions {
	public static Specification<Appointment> search(AppointmentDTO appointmentDTO){
		return (root, query, cb) -> {
			/*
	         * Fetch join 적용
	         * count 쿼리 예외처리
	         * */
	        if (query.getResultType() != Long.class
	                && query.getResultType() != long.class) {
	            root.fetch("employee", JoinType.LEFT);
	            root.fetch("prevDepartment", JoinType.LEFT);
	            root.fetch("nextDepartment", JoinType.LEFT);
	        }
	        
	        List<Predicate> predicates = new ArrayList<>();

	        if (appointmentDTO != null) {
	            if (StringUtils.hasText(appointmentDTO.getEmpno())) {
	                predicates.add(cb.equal(root.get("employee").get("empno"), appointmentDTO.getEmpno()));
	            }
	            if (StringUtils.hasText(appointmentDTO.getAppointmentDt())) {
	                predicates.add(cb.equal(root.get("appointmentDt"), appointmentDTO.getAppointmentDt()));
	            }
	            if (StringUtils.hasText(appointmentDTO.getAppointmentTypeCd())) {
	                predicates.add(cb.equal(root.get("appointmentTypeCd"), appointmentDTO.getAppointmentTypeCd()));
	            }
	            if (StringUtils.hasText(appointmentDTO.getPrevDeptId())) {
	                predicates.add(cb.equal(root.get("prevDepartment").get("deptId"), appointmentDTO.getPrevDeptId()));
	            }
	            if (StringUtils.hasText(appointmentDTO.getNextDeptId())) {
	                predicates.add(cb.equal(root.get("nextDepartment").get("deptId"), appointmentDTO.getNextDeptId()));
	            }
	        }
	        
	        return cb.and(
		            predicates.toArray(new Predicate[0])
		        );
		};
	}
}
