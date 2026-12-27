package com.dong.hr.dashboard.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dong.hr.dashboard.dto.ApprovalDTO;
import com.dong.hr.dashboard.dto.DashboardDTO;
import com.dong.hr.dashboard.repository.DashboardRepository;
import com.dong.hr.dashboard.repository.DashboardRepository.ApprovalCounts;
import com.dong.hr.framework.session.SessionContainer;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class DashboardService {
    private final DashboardRepository dashboardRepository;

    @Transactional(readOnly = true)
    public DashboardDTO getDashboard() {
        String empno = SessionContainer.getSessionUser().getEmpno();
        ApprovalCounts counts = dashboardRepository.findApprovalCounts(empno);

        ApprovalDTO approval = ApprovalDTO.builder()
                .submitNotApprovalCnt(counts.getSubmitNotApprovalCnt())
                .submitApprovalCnt(counts.getSubmitApprovalCnt())
                .submitCompleteCnt(counts.getSubmitCompleteCnt())
                .submitRefuseCnt(counts.getSubmitRefuseCnt())
                .submitCancelCnt(counts.getSubmitCancelCnt())
                .approvalCnt(counts.getApprovalCnt())
                .build();

        return DashboardDTO.builder()
                .approval(approval)
                .build();
    }
}
