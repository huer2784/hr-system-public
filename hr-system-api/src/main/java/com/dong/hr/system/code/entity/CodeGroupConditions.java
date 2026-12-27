package com.dong.hr.system.code.entity;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import com.dong.hr.system.code.dto.CodeGroupDTO;

import jakarta.persistence.criteria.Predicate;

public class CodeGroupConditions {
	
	public static Specification<CodeGroup> search(CodeGroupDTO codeGroupDTO){
		/*
		 * root : 엔티티
		 * query : 만들어지는 전체 쿼리
		 * cb : 조건
		 * */
		return (root, query, cb) -> {
	        if (codeGroupDTO == null) {
	            return cb.conjunction(); //SQL로 비유하면 WHERE 1 = 1
	        }
	        
	        List<Predicate> predicates = new ArrayList<>();
	        
	        // 그룹 코드
	        if (StringUtils.hasText(codeGroupDTO.getGroupCd())) {
	            predicates.add(cb.like(root.get("groupCd"), "%" + codeGroupDTO.getGroupCd() + "%"));
	        }
	        
	        // 그룹명
	        if (StringUtils.hasText(codeGroupDTO.getGroupNm())) {
	            predicates.add(cb.like(root.get("groupNm"), "%" + codeGroupDTO.getGroupNm() + "%"));
	        }
	        
	        return cb.and(
	            predicates.toArray(new Predicate[0])
	        );
		};
	}
}
