package com.dong.hr.dashboard.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import com.dong.hr.approval.approval.entity.Approval;

public interface DashboardRepository extends Repository<Approval, Long> {
	interface ApprovalCounts {
        long getSubmitNotApprovalCnt();
        long getSubmitApprovalCnt();
        long getSubmitCompleteCnt();
        long getSubmitRefuseCnt();
        long getSubmitCancelCnt();
        long getApprovalCnt();
    }
	
    @Query(value = """
            SELECT
                COALESCE(SUM(CASE WHEN a.requester_empno = :empno AND a.status_cd = '01' AND a.end_dttm IS NULL THEN 1 ELSE 0 END), 0) AS "submitNotApprovalCnt",
                COALESCE(SUM(CASE WHEN a.requester_empno = :empno AND a.status_cd = '02' AND a.end_dttm IS NULL THEN 1 ELSE 0 END), 0) AS "submitApprovalCnt",
                COALESCE(SUM(CASE WHEN a.requester_empno = :empno AND a.status_cd = '02' AND a.approver_empno IS NULL AND a.end_dttm IS NOT NULL THEN 1 ELSE 0 END), 0) AS "submitCompleteCnt",
                COALESCE(SUM(CASE WHEN a.requester_empno = :empno AND a.status_cd = '03' THEN 1 ELSE 0 END), 0) AS "submitRefuseCnt",
                COALESCE(SUM(CASE WHEN a.requester_empno = :empno AND a.status_cd = '04' THEN 1 ELSE 0 END), 0) AS "submitCancelCnt",
                COALESCE(SUM(CASE WHEN a.approver_empno = :empno AND a.status_cd IN ('01', '02') AND a.end_dttm IS NULL THEN 1 ELSE 0 END), 0) AS "approvalCnt"
            FROM approval a
            WHERE a.request_dttm >= date_trunc('month', CURRENT_DATE)
              AND a.request_dttm < CURRENT_DATE + 1
              AND (a.approver_empno = :empno OR a.requester_empno = :empno)
            """, nativeQuery = true)
    ApprovalCounts findApprovalCounts(@Param("empno") String empno);

    
}
