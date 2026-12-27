package com.dong.hr.attendance.repository;

import com.dong.hr.attendance.entity.Attendance;


import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AttendanceRepository extends JpaRepository<Attendance, Long>{
	//출근전 미퇴근기록 데이터 유효성검사
	@Query(value = """
		    SELECT EXISTS (
		        SELECT 1
		        FROM attendance
		        WHERE empno = :empno
		          AND check_out_dttm IS NULL
		    )
	    """, nativeQuery = true)
	boolean existsOpenAttendance(@Param("empno") String empno);

	//미퇴근기록 데이터
	@Query(value = """
		    SELECT * FROM attendance
		     WHERE empno = :empno 
		      AND check_out_dttm IS NULL
		    ORDER BY check_in_dttm DESC, attendance_id DESC
		    LIMIT 1
	    """, nativeQuery = true)
	Optional<Attendance> findOpenAttendance(@Param("empno") String empno);

	@Query(value = """
		    SELECT *
		    FROM attendance
		    WHERE empno = :empno
		      AND work_dt BETWEEN :startDt AND :endDt
		    ORDER BY work_dt DESC, attendance_id DESC
	    """, nativeQuery = true)
	List<Attendance> findHistory(
	        @Param("empno") String empno,
	        @Param("startDt") String startDt,
	        @Param("endDt") String endDt);
	
	//같은 일자·사원의 중복 출근 기록을 제거한 이력
	@Query(value = """
	    SELECT DISTINCT a.work_dt AS workDt,
	           a.empno AS empno,
	           b.name AS name,
	           c.dept_id AS deptId,
	           c.dept_nm AS deptNm,
	           b.position_cd AS positionCd,
	           '출근' AS status
	    FROM attendance a
	    JOIN employee b ON a.empno = b.empno
	    LEFT JOIN department c ON b.dept_id = c.dept_id
	    WHERE a.work_dt BETWEEN :strDt AND :finDt
	      AND (:empno IS NULL OR a.empno = :empno)
	      AND (:deptId IS NULL OR b.dept_id = :deptId)
	      AND a.check_in_dttm IS NOT NULL
	    ORDER BY a.work_dt DESC, a.empno
	    """, nativeQuery = true)
	List<AttendanceStatisticHistory> findStatisticHistory(
	    @Param("deptId") String deptId,
	    @Param("empno") String empno,
	    @Param("strDt") String strDt,
	    @Param("finDt") String finDt
	);

	//사람별 일별 출근 기록 건수
	@Query(value = """
	    SELECT a.work_dt AS workDt,
	           a.empno AS empno,
	           COUNT(DISTINCT a.empno) AS workCount
	    FROM attendance a
	    JOIN employee b ON a.empno = b.empno
	    WHERE a.work_dt BETWEEN :strDt AND :finDt
	      AND a.empno = :empno
	      AND (:deptId IS NULL OR b.dept_id = :deptId)
	      AND a.check_in_dttm IS NOT NULL
	    GROUP BY a.work_dt, a.empno
	    ORDER BY a.work_dt, a.empno
	    """, nativeQuery = true)
	List<AttendanceStatistic> findAttendanceDailyStatisticByEmployee(
	    @Param("deptId") String deptId,
	    @Param("empno") String empno,
	    @Param("strDt") String strDt,
	    @Param("finDt") String finDt
	);
	
	//조직별 일별 출근 인원
	@Query(value = """
	    SELECT a.work_dt AS workDt,
	           c.dept_id AS deptId,
	           c.dept_nm AS deptNm,
	           COUNT(DISTINCT a.empno) AS workCount
	    FROM attendance a
	    JOIN employee b 
		  ON a.empno = b.empno
	    LEFT JOIN department c
	      ON b.dept_id = c.dept_id
	    WHERE a.work_dt BETWEEN :strDt AND :finDt
	      AND (:deptId IS NULL OR b.dept_id = :deptId)
	      AND a.check_in_dttm IS NOT NULL
	    GROUP BY a.work_dt, c.dept_id, c.dept_nm
	    ORDER BY a.work_dt, c.dept_id
	    """, nativeQuery = true)
	List<AttendanceStatistic> findAttendanceDailyStatisticByDepartment(
			@Param("deptId") String deptId,
			@Param("strDt") String strDt,
			@Param("finDt") String finDt
			);
	
}
