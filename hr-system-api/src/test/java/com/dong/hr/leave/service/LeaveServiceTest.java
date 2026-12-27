package com.dong.hr.leave.service;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import com.dong.hr.approval.approval.dto.ApprovalDTO;
import com.dong.hr.approval.approval.entity.Approval;
import com.dong.hr.approval.approval.service.ApprovalService;
import com.dong.hr.approval.line.entity.ApprovalLine;
import com.dong.hr.approval.line.repository.ApprovalLineRespository;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.employee.repository.EmployeeRepository;
import com.dong.hr.leave.dto.LeaveDTO;
import com.dong.hr.leave.entity.Leave;
import com.dong.hr.leave.repository.LeaveRepository;
import com.dong.hr.framework.page.PageableFactory;

class LeaveServiceTest {
    @Test
    void insertLinksLeaveToSavedApproval() {
        LeaveRepository leaves = mock(LeaveRepository.class);
        EmployeeRepository employees = mock(EmployeeRepository.class);
        ApprovalLineRespository lines = mock(ApprovalLineRespository.class);
        ApprovalService approvals = mock(ApprovalService.class);
        LeaveService service = new LeaveService(mock(PageableFactory.class), leaves, employees, lines, approvals);
        Employee employee = mock(Employee.class);
        ApprovalLine line = mock(ApprovalLine.class);
        Approval savedApproval = mock(Approval.class);
        when(employees.findById("1001")).thenReturn(Optional.of(employee));
        when(lines.findById(6L)).thenReturn(Optional.of(line));
        when(line.getDetails()).thenReturn(java.util.List.of());
        when(approvals.insertApproval(any(ApprovalDTO.class))).thenReturn(savedApproval);

        service.insertLeave(LeaveDTO.builder().empno("1001").approvalLineId(6L)
                .leaveStrDt("20261118").leaveFinDt("20261119").build());

        ArgumentCaptor<Leave> savedLeave = ArgumentCaptor.forClass(Leave.class);
        var order = inOrder(approvals, leaves);
        order.verify(approvals).insertApproval(any(ApprovalDTO.class));
        order.verify(leaves).save(savedLeave.capture());
        assertSame(savedApproval, savedLeave.getValue().getApproval());
    }
}
