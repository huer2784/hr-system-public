package com.dong.hr.approval.line.entity;

import java.io.Serializable;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.EqualsAndHashCode;
import lombok.Getter;

@Embeddable
@Getter
@EqualsAndHashCode
public class ApprovalLineDetailId implements Serializable {

    private static final long serialVersionUID = 1L;

    @Column(name = "approval_line_id")
    private Long approvalLineId;

    @Column(name = "line_order")
    private Integer lineOrder;

    protected ApprovalLineDetailId() {
    }

    public ApprovalLineDetailId(Long approvalLineId, Integer lineOrder) {
        this.approvalLineId = approvalLineId;
        this.lineOrder = lineOrder;
    }
}
