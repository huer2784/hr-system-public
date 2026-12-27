package com.dong.hr.approval.approval.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.web.server.ResponseStatusException;

import com.dong.hr.approval.approval.dto.ApprovalDTO;
import com.dong.hr.approval.approval.dto.ApprovalDetailDTO;
import com.dong.hr.approval.approval.entity.Approval;
import com.dong.hr.approval.approval.repository.ApprovalRepository;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.employee.repository.EmployeeRepository;
import com.dong.hr.login.CustomUserDetails;

class ApprovalServiceTest {
    private final ApprovalRepository repository = mock(ApprovalRepository.class);
    private final EmployeeRepository employeeRepository = mock(EmployeeRepository.class);
    private final ApprovalService service = new ApprovalService(repository, employeeRepository);

    @BeforeEach
    void authenticate() {
        CustomUserDetails user = new CustomUserDetails("user", "password", java.util.List.of()).setEmpno("1001");
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities()));
    }

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void rejectsAnotherApproversListAndUpdate() {
        Approval approval = approval();
        assertEquals(403, assertThrows(ResponseStatusException.class, () -> service.getApprovals("1002"))
                .getStatusCode().value());
        CustomUserDetails other = new CustomUserDetails("other", "password", java.util.List.of()).setEmpno("1002");
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(other, null, other.getAuthorities()));
        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> service.updateApproval(java.util.List.of(request("02")))).getStatusCode().value());
        assertNull(approval.getDetails().get(0).getProcessDttm());
    }

    @Test
    void allowsOwnApprovalList() {
        Approval approval = approval();
        when(repository.findPendingApprovalsByEmpno("1001")).thenReturn(java.util.List.of(approval));
        service.updateApproval(java.util.List.of(request("02")));

        var details = service.getApprovals("1001").get(0).getLineDetail();
        assertEquals(java.util.List.of(1, 2), details.stream().map(ApprovalDetailDTO::getLineOrder).toList());
        assertNotNull(details.get(0).getProcessDttm());
        assertNull(details.get(1).getProcessDttm());
    }

    private Approval approval() {
        Employee approver = mock(Employee.class);
        when(approver.getEmpno()).thenReturn("1001");
        Approval approval = Approval.create(ApprovalDTO.builder().statusCd("01").build(), approver, approver);
        approval.addDetail(1, approver);
        approval.addDetail(2, approver);
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(approval));
        return approval;
    }

    private ApprovalDTO request(String status) {
        return ApprovalDTO.builder().approvalId(1L).statusCd(status).comment("처리 의견").build();
    }

    @Test
    void insertUsesLowestLineOrderAsFirstApprover() {
        Employee requester = mock(Employee.class);
        Employee first = mock(Employee.class);
        Employee second = mock(Employee.class);
        when(employeeRepository.findById("requester")).thenReturn(Optional.of(requester));
        when(employeeRepository.findById("first")).thenReturn(Optional.of(first));
        when(employeeRepository.findById("second")).thenReturn(Optional.of(second));
        ApprovalDTO dto = ApprovalDTO.builder().requesterEmpno("requester").statusCd("01")
                .lineDetail(java.util.List.of(
                        ApprovalDetailDTO.builder().lineOrder(2).approverEmpno("second").build(),
                        ApprovalDetailDTO.builder().lineOrder(1).approverEmpno("first").build()))
                .build();
        service.insertApproval(dto);
        org.mockito.ArgumentCaptor<Approval> saved = org.mockito.ArgumentCaptor.forClass(Approval.class);
        verify(repository).save(saved.capture());
        assertSame(first, saved.getValue().getApprover());
        assertEquals(2, saved.getValue().getDetails().size());
    }

    @Test
    void intermediateApprovalUpdatesStatusWithoutEnding() {
        Approval approval = approval();
        service.updateApproval(java.util.List.of(request("02")));
        assertEquals("02", approval.getStatusCd());
        assertNull(approval.getEndDttm());
        assertNull(approval.getDetails().get(1).getProcessDttm());
    }

    @Test
    void lastApprovalEndsRequest() {
        Approval approval = approval();
        service.updateApproval(java.util.List.of(request("02")));
        service.updateApproval(java.util.List.of(request("02")));
        assertEquals("02", approval.getStatusCd());
        assertNotNull(approval.getEndDttm());
        assertEquals(approval.getDetails().get(1).getProcessDttm(), approval.getEndDttm());
        assertEquals("처리 의견", approval.getDetails().get(1).getComment());
    }

    @Test
    void approvalAssignsNearestNextApproverRegardlessOfListOrder() {
        Employee first = mock(Employee.class);
        Employee second = mock(Employee.class);
        Employee third = mock(Employee.class);
        when(first.getEmpno()).thenReturn("1001");
        Approval approval = Approval.create(ApprovalDTO.builder().statusCd("01").build(), first, first);
        approval.addDetail(1, first);
        approval.addDetail(5, third);
        approval.addDetail(3, second);
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(approval));

        service.updateApproval(java.util.List.of(request("02")));

        assertSame(second, approval.getApprover());
        assertNull(approval.getEndDttm());
    }

    @ParameterizedTest
    @ValueSource(strings = {"03", "04"})
    void rejectionOrCancellationEndsImmediately(String status) {
        Approval approval = approval();
        service.updateApproval(java.util.List.of(request(status)));
        assertEquals(status, approval.getStatusCd());
        assertNotNull(approval.getEndDttm());
        assertEquals(approval.getDetails().get(0).getProcessDttm(), approval.getEndDttm());
        assertNull(approval.getApprover());
        assertThrows(ResponseStatusException.class, () -> service.updateApproval(java.util.List.of(request("02"))));
        assertNull(approval.getDetails().get(1).getProcessDttm());
    }

    @Test
    void rejectsDuplicateMasterIdsBeforeProcessing() {
        Approval approval = approval();
        assertEquals(400, assertThrows(ResponseStatusException.class,
                () -> service.updateApproval(java.util.List.of(request("02"), request("02")))).getStatusCode().value());
        assertNull(approval.getDetails().get(0).getProcessDttm());
        assertNull(approval.getDetails().get(1).getProcessDttm());
    }

    @Test
    void rejectsMissingOrEmptyBatch() {
        assertThrows(ResponseStatusException.class, () -> service.updateApproval(null));
        assertThrows(ResponseStatusException.class, () -> service.updateApproval(java.util.List.of()));
        verifyNoInteractions(repository);
    }

    @Test
    void cannotSkipPreviousApprover() {
        Employee first = mock(Employee.class);
        Employee second = mock(Employee.class);
        when(first.getEmpno()).thenReturn("1002");
        Approval approval = Approval.create(ApprovalDTO.builder().statusCd("01").build(), second, first);
        approval.addDetail(2, second);
        approval.addDetail(1, first);
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(approval));

        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> service.updateApproval(java.util.List.of(request("02")))).getStatusCode().value());
        assertEquals("01", approval.getStatusCd());
        assertNull(approval.getEndDttm());
    }
}
