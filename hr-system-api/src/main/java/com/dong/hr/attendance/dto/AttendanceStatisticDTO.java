package com.dong.hr.attendance.dto;

import com.dong.hr.attendance.entity.Attendance;

import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AttendanceStatisticDTO {
    private List<AttendanceDailyStatisticDTO> work;
    private List<AttendanceDailyStatisticDTO> leave;
    private List<AttendanceDailyStatisticDTO> etc;
    private List<AttendanceStatisticHistoryDTO> hist;
}
