package com.dong.hr.approval.line.entity;

import com.dong.hr.approval.line.dto.ApprovalLineDTO;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Persistable;

import com.dong.hr.department.entity.Department;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.util.ValidationUtil;

import jakarta.persistence.Column;
import jakarta.persistence.CascadeType;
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

@Entity
@Table(name = "approval_line")
@Getter
public class ApprovalLine extends BaseEntity implements Persistable<Long> {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "approval_line_id")
    private Long approvalLineId;

    //01 : 부서, 02: 개인
    @Column(name = "approval_line_type", nullable = false, length = 20)
    private String approvalLineType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dept_id")
    private Department department;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empno")
    private Employee employee;

    @Column(name = "approval_line_nm", length = 1000)
    private String approvalLineNm;

    @Column(name = "status_cd", length = 20)
    private String statusCd;

    //mappedBy : 상대 필드명
    @OneToMany(mappedBy = "approvalLine", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id.lineOrder ASC")
    private List<ApprovalLineDetail> details = new ArrayList<>();

    @Transient
    private boolean isNew = true;

    @Override
    public Long getId() {
        return approvalLineId;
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
    
    public static ApprovalLine create(ApprovalLineDTO approvalLineDTO, Department department, Employee employee) {
    	// String type, String name, 
        ApprovalLine line = new ApprovalLine();
        line.approvalLineType = approvalLineDTO.getApprovalLineType();
        line.approvalLineNm = approvalLineDTO.getApprovalName();

        line.statusCd = approvalLineDTO.getStatusCd();
    	line.department = department;
    	line.employee = employee;
        
        return line;
    }

    public void update(ApprovalLineDTO approvalLineDTO) {
        if (!ValidationUtil.isEmpty(approvalLineDTO.getApprovalLineType())) {
            this.approvalLineType = approvalLineDTO.getApprovalLineType();
        }

        if (!ValidationUtil.isEmpty(approvalLineDTO.getApprovalName())) {
            this.approvalLineNm = approvalLineDTO.getApprovalName();
        }

        if (!ValidationUtil.isEmpty(approvalLineDTO.getStatusCd())) {
            this.statusCd = approvalLineDTO.getStatusCd();
        }
    }

    public void addDetail(int lineOrder, Employee approver) {
        ApprovalLineDetail detail = ApprovalLineDetail.create(this, lineOrder, approver);

        this.details.add(detail);
    }

    public void removeDetail(int lineOrder) {
        this.details.removeIf(detail -> detail.getId().getLineOrder().equals(lineOrder));
    }

    public void removeDetails() {
        this.details.clear();
    }
}
