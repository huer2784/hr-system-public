package com.dong.hr.attendance.entity;

import com.dong.hr.attendance.dto.AttendanceDTO;

import java.time.OffsetDateTime;

import org.springframework.data.domain.Persistable;

import com.dong.hr.employee.entity.Employee;
import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.util.DateUtil;
import com.dong.hr.util.ValidationUtil;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;

@Getter
@Entity
@Table(name = "attendance")
public class Attendance extends BaseEntity implements Persistable<Long>{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "attendance_id")
    private Long attendanceId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "empno")
    private Employee employee;

    @Column(name = "work_dt")
    private String workDt;

    @Column(name = "check_in_dttm")
    private OffsetDateTime checkInDttm;

    @Column(name = "check_out_dttm")
    private OffsetDateTime checkOutDttm;

    @Column(name = "type_cd")
    private String typeCd;

    @Column(name = "work_time")
    private String workTime;

    @Column(name = "over_time")
    private String overTime;

	@Transient
	private boolean isNew = true;
	
    @Override
    public Long getId() {
        return attendanceId;
    }

    @Override
    @Transient
    public boolean isNew() {
        return isNew;
    }
    
    @PostLoad
    @PostPersist
    private void markNotNew() {
        this.isNew = false;
    }

    public static Attendance create(AttendanceDTO attendanceDTO, Employee employee) {
        Attendance attendance = new Attendance();

        attendance.employee = employee;
        attendance.workDt = DateUtil.getDateTimeString("yyyyMMdd");
        attendance.checkInDttm = ValidationUtil.isEmpty(attendanceDTO.getCheckInDttm())
                ? DateUtil.getDateTime()
                : DateUtil.getDateTime(attendanceDTO.getCheckInDttm(), "yyyyMMddHHmmss");
        attendance.checkOutDttm = ValidationUtil.isEmpty(attendanceDTO.getCheckOutDttm())
                ? null
                : DateUtil.getDateTime(attendanceDTO.getCheckOutDttm(), "yyyyMMddHHmmss");
        attendance.typeCd = attendanceDTO.getTypeCd();
        attendance.workTime = attendanceDTO.getWorkTime();
        attendance.overTime = attendanceDTO.getOverTime();

        return attendance;
    }
    
    /**
     * update 
     * 체크아웃시간
     * typecd : 정상 지각 조기퇴근 야근 등..
     * */
    public void update(AttendanceDTO attendanceDTO, Employee employee) {

        if (!ValidationUtil.isEmpty(attendanceDTO.getCheckOutDttm())) {
            this.checkOutDttm = DateUtil.getDateTime(attendanceDTO.getCheckOutDttm(), "yyyyMMddHHmmss");
        }

        if (!ValidationUtil.isEmpty(attendanceDTO.getTypeCd())) {
            this.typeCd = attendanceDTO.getTypeCd();
        }

        if (!ValidationUtil.isEmpty(attendanceDTO.getWorkTime())) {
            this.workTime = attendanceDTO.getWorkTime();
        }

        if (!ValidationUtil.isEmpty(attendanceDTO.getOverTime())) {
            this.overTime = attendanceDTO.getOverTime();
        }
    }
}
