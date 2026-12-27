package com.dong.hr.system.code.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dong.hr.system.code.entity.Code;
import com.dong.hr.system.code.entity.CodeId;

public interface CodeRepository extends JpaRepository<Code, CodeId> {
    @Query("""
            select c from Code c
            where c.id.groupCd = :groupCd
            order by c.sortOrder asc, c.id.code asc
            """)
    List<Code> findByGroupCd(@Param("groupCd") String groupCd);
}
