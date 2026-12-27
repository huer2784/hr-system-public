package com.dong.hr.approval.approval.dto;

import java.util.List;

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
public class ApprovalDTO {
    private Long approvalId;
    private String typeCd;
    private String title;
    private String requesterEmpno;
    private String requesterName;
    private String statusCd;
    private String comment;
    private String requestDttm;
    private String endDttm;
    private List<ApprovalDetailDTO> lineDetail;
}
