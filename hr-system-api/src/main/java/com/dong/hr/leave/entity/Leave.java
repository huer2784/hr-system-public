package com.dong.hr.leave.entity;

import com.dong.hr.approval.approval.entity.Approval;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.leave.dto.LeaveDTO;
import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.util.ValidationUtil;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;

@Getter
@Entity
@Table(name = "leave")
public class Leave extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "leave_id", nullable = false)
    private Long leaveId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false) // employee 필수 optional = false
    @JoinColumn(name = "empno", nullable = false)
    private Employee employee;

    @Column(name = "type_cd", nullable = false, length = 20)
    private String typeCd;

    @Column(name = "apply_dt", length = 8)
    private String applyDt;

    @Column(name = "leave_str_dt", nullable = false, length = 8)
    private String leaveStrDt;

    @Column(name = "leave_fin_dt", nullable = false, length = 8)
    private String leaveFinDt;

    @Column(name = "day_cnt", nullable = false)
    private int dayCnt;

    @Column(name = "reason", nullable = false, length = 1000)
    private String reason;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "approval_id", nullable = false)
    private Approval approval;

    public static Leave create(LeaveDTO leaveDTO, Employee employee, Approval approval) {
        Leave leave = new Leave();
        leave.employee = employee;
        leave.typeCd = leaveDTO.getTypeCd();
        leave.applyDt = leaveDTO.getApplyDt();
        leave.leaveStrDt = leaveDTO.getLeaveStrDt();
        leave.leaveFinDt = leaveDTO.getLeaveFinDt();
        leave.dayCnt = leaveDTO.getDayCnt();
        leave.reason = leaveDTO.getReason();
        leave.approval = approval;
        return leave;
    }

    public void update(LeaveDTO leaveDTO, Employee employee) {
        if (!ValidationUtil.isEmpty(leaveDTO.getEmpno()) && employee != null) {
            this.employee = employee;
        }
        if (!ValidationUtil.isEmpty(leaveDTO.getTypeCd())) {
            this.typeCd = leaveDTO.getTypeCd();
        }
        if (!ValidationUtil.isEmpty(leaveDTO.getApplyDt())) {
            this.applyDt = leaveDTO.getApplyDt();
        }
        if (!ValidationUtil.isEmpty(leaveDTO.getLeaveStrDt())) {
            this.leaveStrDt = leaveDTO.getLeaveStrDt();
        }
        if (!ValidationUtil.isEmpty(leaveDTO.getLeaveFinDt())) {
            this.leaveFinDt = leaveDTO.getLeaveFinDt();
        }
        if (leaveDTO.getDayCnt() > 0) {
            this.dayCnt = leaveDTO.getDayCnt();
        }
        if (!ValidationUtil.isEmpty(leaveDTO.getReason())) {
            this.reason = leaveDTO.getReason();
        }
    }
}
