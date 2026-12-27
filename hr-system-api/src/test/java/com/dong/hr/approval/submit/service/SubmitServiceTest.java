package com.dong.hr.approval.submit.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import com.dong.hr.approval.approval.dto.ApprovalDTO;
import com.dong.hr.approval.approval.entity.Approval;
import com.dong.hr.approval.submit.dto.SubmitDTO;
import com.dong.hr.approval.submit.respository.SubmitRespository;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.login.CustomUserDetails;

class SubmitServiceTest {
    private final SubmitRespository repository = mock(SubmitRespository.class);
    private final SubmitService service = new SubmitService(repository);

    @BeforeEach
    void authenticate() {
        CustomUserDetails user = new CustomUserDetails("user", "password", List.of()).setEmpno("1001");
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities()));
    }

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void cancelsEveryDetailAndMasterAtTheSameTime() {
        Employee employee = mock(Employee.class);
        when(employee.getEmpno()).thenReturn("1001");
        Approval approval = Approval.create(ApprovalDTO.builder().statusCd("01").build(), employee, employee);
        Employee approver = mock(Employee.class);
        when(approver.getEmpno()).thenReturn("1002");
        approval.addDetail(1, approver);
        approval.addDetail(2, approver);
        when(repository.findPendingSubmitsByEmpno("1001")).thenReturn(List.of(approval));
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(approval));

        assertEquals(List.of(1, 2), service.getSubmits("1001").get(0).getLineDetail().stream()
                .map(detail -> detail.getLineOrder())
                .toList());
        service.updateSubmit(List.of(SubmitDTO.builder().approvalId(1L).statusCd("04").build()));

        assertEquals("04", approval.getStatusCd());
        assertNotNull(approval.getEndDttm());
        assertNull(approval.getApprover());
        approval.getDetails().forEach(detail -> {
            assertEquals("04", detail.getStatusCd());
            assertEquals(approval.getEndDttm(), detail.getProcessDttm());
        });
    }

    @Test
    void rejectsNonCancellationAndAlreadyProcessedApproval() {
        Employee employee = mock(Employee.class);
        when(employee.getEmpno()).thenReturn("1001");
        Approval approval = Approval.create(ApprovalDTO.builder().statusCd("02").build(), employee, employee);
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(approval));
        assertThrows(ResponseStatusException.class, () -> service.updateSubmit(List.of(
                SubmitDTO.builder().approvalId(1L).statusCd("02").build())));
        assertThrows(ResponseStatusException.class, () -> service.updateSubmit(List.of(
                SubmitDTO.builder().approvalId(1L).statusCd("04").build())));
    }

    @Test
    void checksSubmissionOwnerForListAndCancellation() {
        Employee requester = mock(Employee.class);
        when(requester.getEmpno()).thenReturn("1002");
        Approval approval = Approval.create(ApprovalDTO.builder().statusCd("01").build(), requester, requester);
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(approval));
        assertEquals(403, assertThrows(ResponseStatusException.class, () -> service.updateSubmit(List.of(
                SubmitDTO.builder().approvalId(1L).statusCd("04").build()))).getStatusCode().value());
        assertEquals(403, assertThrows(ResponseStatusException.class, () -> service.getSubmits("1002"))
                .getStatusCode().value());
        verify(repository, never()).findPendingSubmitsByEmpno(anyString());
        when(repository.findPendingSubmitsByEmpno("1001")).thenReturn(List.of());
        assertTrue(service.getSubmits("1001").isEmpty());
    }
}
