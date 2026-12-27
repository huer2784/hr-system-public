package com.dong.hr.user.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dong.hr.user.entity.Users;

public interface UserRepository extends JpaRepository<Users, Long>{
//	@Query("""
//			  select distinct u
//			    from Users u
//			    join fetch u.employee e
//			    join fetch u.userRole ur
//			    join fetch ur.role r
//			    join fetch r.rolePermission rp
//			    join fetch rp.permission p
//			   where u.userId = :userId
//			""")
//	Optional<Users> findUserWithPermissions(@Param("userId") Long userId);
	
	@Query("""
		    select distinct u
		      from Users u
		      join fetch u.employee e
		      join fetch u.userRole ur
		      join fetch ur.role r
		     where u.loginId = :loginId
		    """)
	Optional<Users> findUserWithRoles(@Param("loginId") String loginId);
	
	Optional<Users> findByLoginId(String loginId);
}
