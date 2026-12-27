package com.dong.hr.appointment.dto;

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
public class AppointmentDTO {
    private Long appointmentId;
    private String empno;
    private String name;
    private String appointmentDt;
    private String appointmentTypeCd;
    private String prevDeptId;
    private String prevDeptNm;
    private String nextDeptId;
    private String nextDeptNm;
    private String prevPositionCd;
    private String nextPositionCd;
    private String prevJobId;
    private String nextJobId;
    private String reason;
    private String statusCd;
}
