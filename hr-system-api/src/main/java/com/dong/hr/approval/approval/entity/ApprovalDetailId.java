package com.dong.hr.approval.approval.entity;

import java.io.Serializable;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.EqualsAndHashCode;
import lombok.Getter;

@Embeddable
@Getter
@EqualsAndHashCode
public class ApprovalDetailId implements Serializable {

    private static final long serialVersionUID = 1L;

    @Column(name = "approval_id", nullable = false)
    private Long approvalId;

    @Column(name = "line_order", nullable = false)
    private Integer lineOrder;

    protected ApprovalDetailId() {
    }

    public ApprovalDetailId(Long approvalId, Integer lineOrder) {
        this.approvalId = approvalId;
        this.lineOrder = lineOrder;
    }
}
