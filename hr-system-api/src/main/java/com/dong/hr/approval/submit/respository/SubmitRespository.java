package com.dong.hr.approval.submit.respository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dong.hr.approval.approval.entity.Approval;

public interface SubmitRespository extends JpaRepository<Approval, Long>{
    @Query(value = """
            SELECT a.*
            FROM approval a
            WHERE a.requester_empno = :empno
              AND a.end_dttm IS NULL
            ORDER BY a.request_dttm DESC, a.approval_id DESC
            """, nativeQuery = true)
    List<Approval> findPendingSubmitsByEmpno(@Param("empno") String empno);
    
    @Query(value = """
            SELECT a.*
            FROM approval a
            WHERE a.approval_id = :approvalId
            FOR UPDATE
            """, nativeQuery = true)
    Optional<Approval> findByIdForUpdate(@Param("approvalId") Long approvalId);
}
