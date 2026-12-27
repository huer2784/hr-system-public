package com.dong.hr.approval.approval.dto;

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
public class ApprovalDetailDTO {
    private Long approvalId;
    private Integer lineOrder;
    private String approverEmpno;
    private String approverName;
    private String statusCd;
    private String processDttm;
    private String comment;
}
