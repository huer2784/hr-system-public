package com.dong.hr.system.code.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dong.hr.system.code.entity.CodeGroup;

import jakarta.persistence.LockModeType;

public interface CodeGroupRepository extends JpaRepository<CodeGroup, String>, JpaSpecificationExecutor<CodeGroup> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select g from CodeGroup g where g.groupCd = :groupCd")
    Optional<CodeGroup> findByIdForUpdate(@Param("groupCd") String groupCd);
}
