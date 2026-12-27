package com.dong.hr.attendance.dto;

import com.dong.hr.attendance.entity.Attendance;

import java.util.List;
import java.util.Map;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceDTO {
    private Long attendanceId;
    private String empno;
    private String name;
    private String workDt;
    private String checkInDttm;
    private String checkOutDttm;
    private String typeCd;
    private String workTime;
    private String overTime;
    private List<AttendanceDTO> hist; //7일 이력
    private List<Map<String, Object>> workStatistic; // 7일간 근무통계
}
