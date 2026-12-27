package com.dong.hr.approval.approval.entity;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Persistable;

import com.dong.hr.approval.approval.dto.ApprovalDTO;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.util.DateUtil;
import com.dong.hr.util.CdUtil;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;

@Getter
@Entity
@Table(name = "approval")
public class Approval extends BaseEntity implements Persistable<Long> {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "approval_id", nullable = false)
    private Long approvalId;

    @Column(name = "type_cd", nullable = false, length = 20)
    private String typeCd;

    @Column(name = "title", nullable = false, length = 1000)
    private String title;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "requester_empno", nullable = false)
    private Employee requester;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "approver_empno")
    private Employee approver;

    @Column(name = "status_cd", length = 20)
    private String statusCd;

    @Column(name = "request_dttm", nullable = false)
    private OffsetDateTime requestDttm;

    @Column(name = "end_dttm")
    private OffsetDateTime endDttm;

    @OneToMany(mappedBy = "approval", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id.lineOrder ASC")
    private List<ApprovalDetail> details = new ArrayList<>();

    @Transient
    private boolean isNew = true;

    @Override
    public Long getId() {
        return approvalId;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }

    @PostLoad
    @PostPersist
    private void markNotNew() {
        this.isNew = false;
    }

    public static Approval create(ApprovalDTO approvalDTO, Employee requester, Employee approver) {
        Approval approval = new Approval();
        approval.typeCd = approvalDTO.getTypeCd();
        approval.title = approvalDTO.getTitle();
        approval.requester = requester;
        approval.approver = approver;
        approval.statusCd = approvalDTO.getStatusCd();
        approval.requestDttm = DateUtil.getDateTime();
        return approval;
    }

    public void addDetail(int lineOrder, Employee approver) {
        this.details.add(ApprovalDetail.create(this, lineOrder, approver));
    }

    public void update(ApprovalDetail detail) {
        this.statusCd = detail.getStatusCd();
        
        ApprovalDetail nextDetail = this.details.stream()
                .filter(item -> item.getId().getLineOrder() > detail.getId().getLineOrder())
                .min(java.util.Comparator.comparing(item -> item.getId().getLineOrder()))
                .orElse(null);
        
        //결재시 다음결재자가 있는경우 approver 변경
        if (CdUtil.APPROVAL_STATUS_CD_02.equals(this.statusCd) && nextDetail != null) {
            this.approver = nextDetail.getApprover();
        }
        
        //반려, 결재(마지막) 인경우(결재로직 최종) approval end_dttm 처리
        if (	CdUtil.APPROVAL_STATUS_CD_03.equals(this.statusCd)
                || (CdUtil.APPROVAL_STATUS_CD_02.equals(this.statusCd) && nextDetail == null)) {
            this.endDttm = detail.getProcessDttm();
            this.approver = null;
        }
        
        //취소시 approval end_dttm 처리
        if(CdUtil.APPROVAL_STATUS_CD_04.equals(this.statusCd)) {
        	this.endDttm = detail.getProcessDttm();
            this.approver = null;
        }
    }
}
