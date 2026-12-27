package com.dong.hr.dashboard.dto;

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
    private long submitNotApprovalCnt;
    private long submitApprovalCnt;
    private long submitCompleteCnt;
    private long submitRefuseCnt;
    private long submitCancelCnt;
    private long approvalCnt;
}
