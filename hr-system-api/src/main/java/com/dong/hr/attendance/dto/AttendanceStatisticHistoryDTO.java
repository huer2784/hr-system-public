package com.dong.hr.attendance.dto;

import com.dong.hr.attendance.entity.Attendance;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AttendanceStatisticHistoryDTO {
    private String targetDt;
    private String empno;
    private String name;
    private String deptId;
    private String deptNm;
    private String positionCd;
    private String status;
}
