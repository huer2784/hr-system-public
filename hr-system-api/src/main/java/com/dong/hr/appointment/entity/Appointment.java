package com.dong.hr.appointment.entity;

import com.dong.hr.appointment.dto.AppointmentDTO;
import com.dong.hr.department.entity.Department;
import com.dong.hr.employee.entity.Employee;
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
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;

@Getter
@Entity
@Table(name = "personal_appointment")
public class Appointment extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "appointment_id")
    private Long appointmentId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "empno")
    private Employee employee;

    @Column(name = "appointment_dt")
    private String appointmentDt;

    @Column(name = "appointment_type_cd")
    private String appointmentTypeCd;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prev_dept_id")
    private Department prevDepartment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "next_dept_id")
    private Department nextDepartment;

    @Column(name = "prev_position_cd")
    private String prevPositionCd;

    @Column(name = "next_position_cd")
    private String nextPositionCd;

    @Column(name = "prev_job_id")
    private String prevJobId;

    @Column(name = "next_job_id")
    private String nextJobId;

    @Column(name = "reason")
    private String reason;

    @Column(name = "status_cd")
    private String statusCd;

    public static Appointment create(AppointmentDTO appointmentDTO, Employee employee,
            Department prevDepartment, Department nextDepartment) {
        Appointment appointment = new Appointment();
        appointment.employee = employee;
        appointment.appointmentDt = appointmentDTO.getAppointmentDt();
        appointment.appointmentTypeCd = appointmentDTO.getAppointmentTypeCd();
        appointment.prevDepartment = prevDepartment;
        appointment.nextDepartment = nextDepartment;
        appointment.prevPositionCd = appointmentDTO.getPrevPositionCd();
        appointment.nextPositionCd = appointmentDTO.getNextPositionCd();
        appointment.prevJobId = appointmentDTO.getPrevJobId();
        appointment.nextJobId = appointmentDTO.getNextJobId();
        appointment.reason = appointmentDTO.getReason();
        appointment.statusCd = appointmentDTO.getStatusCd();
        return appointment;
    }

    public void update(AppointmentDTO appointmentDTO, Employee employee,
            Department prevDepartment, Department nextDepartment) {
        if (!ValidationUtil.isEmpty(appointmentDTO.getEmpno()) && employee != null) {
            this.employee = employee;
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getAppointmentDt())) {
            this.appointmentDt = appointmentDTO.getAppointmentDt();
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getAppointmentTypeCd())) {
            this.appointmentTypeCd = appointmentDTO.getAppointmentTypeCd();
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getPrevDeptId()) && prevDepartment != null) {
            this.prevDepartment = prevDepartment;
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getNextDeptId()) && nextDepartment != null) {
            this.nextDepartment = nextDepartment;
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getPrevPositionCd())) {
            this.prevPositionCd = appointmentDTO.getPrevPositionCd();
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getNextPositionCd())) {
            this.nextPositionCd = appointmentDTO.getNextPositionCd();
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getPrevJobId())) {
            this.prevJobId = appointmentDTO.getPrevJobId();
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getNextJobId())) {
            this.nextJobId = appointmentDTO.getNextJobId();
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getReason())) {
            this.reason = appointmentDTO.getReason();
        }
        if (!ValidationUtil.isEmpty(appointmentDTO.getStatusCd())) {
            this.statusCd = appointmentDTO.getStatusCd();
        }
    }
}
