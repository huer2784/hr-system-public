package com.dong.hr.employee.entity;

import com.dong.hr.employee.dto.EmployeeDTO;

import org.springframework.data.domain.Persistable;

import com.dong.hr.department.entity.Department;
import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.user.entity.Users;
import com.dong.hr.util.ValidationUtil;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;

@Getter
@Entity
@Table(name = "employee")
public class Employee extends BaseEntity implements Persistable<String>{
	@Id
	private String empno;
	
	@OneToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id")
	private Users user;
	
	@Column(name = "name")
	private String name;

	@Column(name = "tel_no")
	private String telNo;

	@Column(name = "phone_no")
	private String phoneNo;
	
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "dept_id")
	private Department department;

	@Column(name = "job_cd")
	private String jobCd;

	@Column(name = "position_cd")
	private String positionCd;

	@Column(name = "hire_dt")
	private String hireDt;

	@Column(name = "retire_dt")
	private String retireDt;

	@Column(name = "status_cd")
	private String statusCd;
	
	@Transient
	private boolean isNew = true;
	
	@Override
	public String getId() {
		return empno;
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
	
	public static Employee create(EmployeeDTO employeeDTO, Department department) {
	    Employee employee = new Employee();

	    employee.empno = employeeDTO.getEmpno();
	    employee.name = employeeDTO.getName();
	    employee.telNo = employeeDTO.getTelNo();
	    employee.phoneNo = employeeDTO.getPhoneNo();

	    employee.department = department;

	    employee.jobCd = employeeDTO.getJobCd();
	    employee.positionCd = employeeDTO.getPositionCd();
	    employee.hireDt = employeeDTO.getHireDt();
	    employee.retireDt = employeeDTO.getRetireDt();
	    employee.statusCd = employeeDTO.getStatusCd();

	    return employee;
		
	}
	
	public void update(EmployeeDTO employeeDTO, Department department) {
	    if (!ValidationUtil.isEmpty(employeeDTO.getName())) {
	        this.name = employeeDTO.getName();
	    }

	    if (!ValidationUtil.isEmpty(employeeDTO.getTelNo())) {
	        this.telNo = employeeDTO.getTelNo();
	    }

	    if (!ValidationUtil.isEmpty(employeeDTO.getPhoneNo())) {
	        this.phoneNo = employeeDTO.getPhoneNo();
	    }

	    if (!ValidationUtil.isEmpty(employeeDTO.getDeptId())
	            && !ValidationUtil.isEmpty(department)) {
	        this.department = department;
	    }

	    if (!ValidationUtil.isEmpty(employeeDTO.getJobCd())) {
	        this.jobCd = employeeDTO.getJobCd();
	    }

	    if (!ValidationUtil.isEmpty(employeeDTO.getPositionCd())) {
	        this.positionCd = employeeDTO.getPositionCd();
	    }

	    if (!ValidationUtil.isEmpty(employeeDTO.getHireDt())) {
	        this.hireDt = employeeDTO.getHireDt();
	    }

	    if (!ValidationUtil.isEmpty(employeeDTO.getRetireDt())) {
	        this.retireDt = employeeDTO.getRetireDt();
	    }

	    if (!ValidationUtil.isEmpty(employeeDTO.getStatusCd())) {
	        this.statusCd = employeeDTO.getStatusCd();
	    }
	}
}
