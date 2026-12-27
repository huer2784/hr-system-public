package com.dong.hr.system.menu.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dong.hr.system.menu.entity.Menu;

public interface MenuRepository extends JpaRepository<Menu, String>{
	@Query("""
			SELECT m
			  FROM Menu m
			 WHERE m.statusCd = :statusCd
			ORDER BY sortOrder ASC
	""")
	List<Menu> findMenus (@Param("statusCd") String statusCd);
}
