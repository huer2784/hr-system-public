package com.dong.hr.approval.line.entity;

import com.dong.hr.employee.entity.Employee;
import com.dong.hr.framework.entity.BaseEntity;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.Getter;

@Entity
@Table(name = "approval_line_detail")
@Getter
public class ApprovalLineDetail extends BaseEntity {

    @EmbeddedId
    private ApprovalLineDetailId id;

    @MapsId("approvalLineId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "approval_line_id", nullable = false)
    private ApprovalLine approvalLine;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "approver_empno", nullable = false)
    private Employee approver;
    
    public static ApprovalLineDetail create(ApprovalLine approvalLine, int lineOrder, Employee approver) {
        ApprovalLineDetail detail = new ApprovalLineDetail();

        detail.approvalLine = approvalLine; // 부모 참조
        detail.id = new ApprovalLineDetailId(null, lineOrder); // 복합키
        detail.approver = approver;

        return detail;
    }
}
