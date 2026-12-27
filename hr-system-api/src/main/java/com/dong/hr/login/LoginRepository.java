package com.dong.hr.login;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dong.hr.user.entity.Users;

public interface LoginRepository extends JpaRepository<Users, Long>{
	Optional<Users> findByLoginId(String loginId);
}
