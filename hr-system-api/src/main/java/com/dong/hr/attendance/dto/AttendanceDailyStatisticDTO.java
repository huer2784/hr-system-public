package com.dong.hr.attendance.dto;

import com.dong.hr.attendance.entity.Attendance;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AttendanceDailyStatisticDTO {
    private String targetDt;
    private String empno;
    private String deptId;
    private String deptNm;
    private Long count;
}
