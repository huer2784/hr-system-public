package com.dong.hr.user.entity;

import java.time.OffsetDateTime;
import java.util.List;

import com.dong.hr.employee.entity.Employee;
import com.dong.hr.system.role.entity.UserRole;
import com.dong.hr.framework.entity.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Users extends BaseEntity{
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "user_id")
	private Long userId;

	@Column(name = "login_id")
	private String loginId;

	@Column(name = "password")
	private String password;

	@Column(name = "status_cd")
	private String statusCd;

	@Column(name = "login_fail_cnt")
	private int loginFailCnt;

	@Column(name = "last_login_dttm")
	private OffsetDateTime lastLoginDttm;

	@Column(name = "password_chng_dttm")
	private OffsetDateTime passwordChngDttm;

	@Column(name = "lock_dttm")
	private OffsetDateTime lockDttm;
	
	@OneToOne(mappedBy = "user", fetch = FetchType.LAZY)
	private Employee employee;
	
    @OneToMany(mappedBy = "user", fetch = FetchType.LAZY)
    private List<UserRole> userRole;
    
}
