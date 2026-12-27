package com.dong.hr.approval.approval.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import java.util.List;
import jakarta.persistence.LockModeType;

import com.dong.hr.approval.approval.entity.Approval;

public interface ApprovalRepository extends JpaRepository<Approval, Long>{
    @Query(value = """
            SELECT a.*
            FROM approval a
            WHERE a.approver_empno = :empno
              AND a.end_dttm IS NULL
            ORDER BY a.request_dttm DESC, a.approval_id DESC
            """, nativeQuery = true)
    List<Approval> findPendingApprovalsByEmpno(@Param("empno") String empno);

    @Lock(LockModeType.PESSIMISTIC_WRITE) //select for update
    @Query("select approval from Approval approval where approval.approvalId = :approvalId")
    Optional<Approval> findByIdForUpdate(@Param("approvalId") Long approvalId);
}
