package com.dong.hr.token;

import java.time.OffsetDateTime;

import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.user.entity.Users;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class RefreshToken extends BaseEntity{
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "refresh_token_id")
	private Long refreshTokenId;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id")
	private Users user;

	@Column(name = "token")
	private String token;

	@Column(name = "create_dttm")
	private OffsetDateTime createDttm;

	@Column(name = "expire_dttm")
	private OffsetDateTime expireDttm;

	@Column(name = "revoke_dttm")
	private OffsetDateTime revokeDttm;
	
	
}
