package com.dong.hr.system.role.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dong.hr.system.role.entity.Role;

import jakarta.persistence.LockModeType;

public interface RoleRepository extends JpaRepository<Role, String> {
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select r from Role r where r.roleId = :roleId")
	Optional<Role> findByIdForUpdate(@Param("roleId") String roleId);

	@Query("""
		    select distinct r
		      from Role r
		      left join fetch r.rolePermission rp
		      left join fetch rp.permission
		    """)
	List<Role> findAllWithPermissions();

	@Query("""
		    select distinct r
		      from Role r
		      join fetch r.rolePermission rp
		      join fetch rp.permission p
		     where r.roleId in :roleIds
		    """)
	List<Role> findRolesWithPermissions(@Param("roleIds") List<String> roleIds);
}
