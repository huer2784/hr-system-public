package com.dong.hr.department.entity;

import com.dong.hr.department.dto.DepartmentDTO;

import org.springframework.data.domain.Persistable;

import com.dong.hr.employee.entity.Employee;
import com.dong.hr.framework.entity.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;

@Entity
@Table(name = "department")
@Getter
public class Department extends BaseEntity implements Persistable<String>{

    @Id
    @Column(name = "dept_id")
    private String deptId;

    /*
     * 해당 객체가 초기화될때 신규로 판단 
     * */
    @Transient
    private boolean isNew = true;

    @Override
    public String getId() {
        return deptId;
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
    
    @Column(name = "dept_nm")
    private String deptNm;

    @Column(name = "parent_dept_id")
    private String parentDeptId;
    
    @OneToOne
    @JoinColumn(name = "manager_id")
    private Employee manager;
    
    @Column(name = "sort_order")
    private int sortOrder;

    @Column(name = "status_cd")
    private String statusCd;
    
    public static Department create(DepartmentDTO departmentDTO, Employee manager) {
    	Department department = new Department();
    	
    	department.deptId 		= departmentDTO.getDeptId();
    	department.deptNm 		= departmentDTO.getDeptNm();
    	department.parentDeptId = departmentDTO.getParentDeptId();
    	department.manager 		= manager;
    	department.sortOrder 	= departmentDTO.getSortOrder();
    	department.statusCd 	= "01";
    	
    	return department;
    }
    
    public void update(DepartmentDTO departmentDTO, Employee manager) {
    	
        if (departmentDTO.getDeptNm() != null) {
            this.deptNm = departmentDTO.getDeptNm();
        }

        if (departmentDTO.getParentDeptId() != null) {
            this.parentDeptId = departmentDTO.getParentDeptId();
        }

        if (departmentDTO.getManagerId() != null) {
            this.manager = manager;
        }

        if (departmentDTO.getSortOrder() != 0) {
            this.sortOrder = departmentDTO.getSortOrder();
        }

        if (departmentDTO.getStatusCd() != null) {
            this.statusCd = departmentDTO.getStatusCd();
        }
    }
    
    public void delete() {
    	this.statusCd = "02";
    }
    
}
