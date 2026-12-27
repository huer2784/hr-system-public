package com.dong.hr.attendance.repository;

public interface AttendanceStatistic {
    String getWorkDt();
    String getEmpno();
    String getDeptId();
    String getDeptNm();
	Long getWorkCount();
}
