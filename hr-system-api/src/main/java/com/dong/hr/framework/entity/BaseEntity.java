package com.dong.hr.framework.entity;

import java.time.OffsetDateTime;

import jakarta.persistence.EntityListeners;
import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;

@EntityListeners(BaseEntityListener.class)
@Getter
@Setter
@MappedSuperclass
public abstract class BaseEntity {
	@Column(name = "inpt_dttm")
	private OffsetDateTime inptDttm;
	
	@Column(name = "inpt_empno")
	private String inptEmpno;
	
	@Column(name = "updt_dttm")
	private OffsetDateTime updtDttm;
	
	@Column(name = "updt_empno")
	private String updtEmpno;
	
}
