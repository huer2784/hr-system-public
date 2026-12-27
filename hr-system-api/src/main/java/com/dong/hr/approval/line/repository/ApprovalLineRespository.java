package com.dong.hr.approval.line.repository;

import com.dong.hr.approval.line.entity.ApprovalLine;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ApprovalLineRespository extends JpaRepository<ApprovalLine, Long>{
	@Query("""
			select distinct line
			from ApprovalLine line
			left join fetch line.employee employee
			left join fetch line.department department
			left join fetch line.details detail
			left join fetch detail.approver
			where ((line.approvalLineType = '01' and employee.empno = :empno)
			   or (line.approvalLineType = '02' and department.deptId = :deptId))
			  and (:statusCd is null or line.statusCd = :statusCd)
			order by line.approvalLineId desc
			""")
	List<ApprovalLine> findApprovalLinesByEmpno(@Param("empno") String empno,
			@Param("deptId") String deptId, @Param("statusCd") String statusCd);
}
