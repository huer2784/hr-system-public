package com.dong.hr.approval.approval.entity;

import java.time.OffsetDateTime;

import com.dong.hr.approval.approval.dto.ApprovalDetailDTO;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.util.DateUtil;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.Getter;

@Getter
@Entity
@Table(name = "approval_detail")
public class ApprovalDetail extends BaseEntity {

    @EmbeddedId
    private ApprovalDetailId id;

    @MapsId("approvalId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "approval_id", nullable = false)
    private Approval approval;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "approver_empno", nullable = false)
    private Employee approver;

    @Column(name = "status_cd", length = 20)
    private String statusCd;

    @Column(name = "process_dttm")
    private OffsetDateTime processDttm;

    @Column(name = "comment", length = 1000)
    private String comment;

    public static ApprovalDetail create(Approval approval, int lineOrder, Employee approver) {
        ApprovalDetail detail = new ApprovalDetail();
        detail.approval = approval;
        detail.id = new ApprovalDetailId(null, lineOrder);
        detail.approver = approver;
        detail.statusCd = "";
        return detail;
    }

    public void update(ApprovalDetailDTO approvalDetailDTO) {
        this.statusCd = approvalDetailDTO.getStatusCd();
        this.processDttm = approvalDetailDTO.getProcessDttm() != null
                ? DateUtil.getDateTime(approvalDetailDTO.getProcessDttm(), "yyyyMMddHHmmss") : DateUtil.getDateTime();
        if (approvalDetailDTO.getComment() != null) {
            this.comment = approvalDetailDTO.getComment();
        }
    }
}
