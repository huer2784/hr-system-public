package com.dong.hr.approval.submit.dto;

import java.util.List;

import com.dong.hr.approval.approval.dto.ApprovalDTO;
import com.dong.hr.approval.approval.dto.ApprovalDetailDTO;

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
public class SubmitDTO {
    private Long approvalId;
    private String typeCd;
    private String title;
    private String requesterEmpno;
    private String requesterName;
    private String statusCd;
    private String requestDttm;
    private String endDttm;
    private List<ApprovalDetailDTO> lineDetail;
}
