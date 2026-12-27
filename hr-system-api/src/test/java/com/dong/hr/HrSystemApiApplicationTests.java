package com.dong.hr;

import java.sql.Connection;
import java.util.ArrayList;
import java.util.List;

import javax.sql.DataSource;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.dong.hr.system.permission.entity.Permission;
import com.dong.hr.permission.RolePermisson;
import com.dong.hr.system.role.entity.Role;
import com.dong.hr.system.role.repository.RoleRepository;
import com.dong.hr.system.role.entity.UserRole;
import com.dong.hr.framework.config.AppConfigHolder;
import com.dong.hr.user.repository.UserRepository;
import com.dong.hr.user.entity.Users;
import com.dong.hr.util.DateUtil;

@SpringBootTest
class HrSystemApiApplicationTests {
	
	@Autowired
	private AppConfigHolder appConfigHolder; // boot test 는 생성자주입이 안되서 autowired 로 처리 (하려면 하는데 추가설정때문에 간단하게)
	
	@Autowired
	private DataSource dataSource;
	
	@Autowired
	private UserRepository userRepository;
	
	@Autowired
	private RoleRepository roleRepository;
	
	void utilTest() {
		System.out.println(DateUtil.getDateTime());
		System.out.println(DateUtil.getDateTime("20240906132451", "yyyyMMddHHmmss"));
		System.out.println(DateUtil.getDateTimeString("yyyy-MM-dd"));
		System.out.println(DateUtil.getDateTimeString("20260725174300", "yyyy.MM.dd HH:mm:ss"));
		System.out.println(appConfigHolder.pageSize());
	}

	
	void jdbcConnectionTest() throws Exception{
		try (Connection connection = dataSource.getConnection()) {
            System.out.println("DB 연결 성공!");
            System.out.println("DB URL = " + connection.getMetaData().getURL());
            System.out.println("DB 사용자 = " + connection.getMetaData().getUserName());
        }
	}
	
	@Test
	void findUserTest() {
	    Users user = userRepository.findUserWithRoles("admin")
	            .orElseThrow();

	    System.out.println("===== Employee =====");
	    System.out.println(user.getEmployee().getEmpno());
	    System.out.println(user.getEmployee().getDepartment().getDeptId());
	    System.out.println("");
	    
	    List<String> roleIds = new ArrayList<>();

	    for (UserRole ur : user.getUserRole()) {
	        roleIds.add(ur.getRole().getRoleId());
	    }
	    
	    System.out.println("===== ROLE LIST=====");
	    System.out.println(roleIds);
	    System.out.println("");

	    List<Role> roles = roleRepository.findRolesWithPermissions(roleIds);

	    for (Role role : roles) {

	        System.out.println("===== ROLE =====");
	        System.out.println("roleId = " + role.getRoleId());
	        System.out.println("");

	        for (RolePermisson rp : role.getRolePermission()) {

	            Permission permission = rp.getPermission();

	            System.out.println("permissionId = " + permission.getPermissionId());
	            System.out.println("resourceCd = " + permission.getResourceCd());
	            System.out.println("typeCd = " + permission.getTypeCd());
	            System.out.println("actionCd = " + permission.getActionCd());
	            System.out.println("");
	        }
	    }
	}
}
