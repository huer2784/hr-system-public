package com.dong.hr.login;

import java.util.List;

import com.dong.hr.system.menu.dto.MenuDTO;

public record LoginResponse(
        Long userId,
        
        String empno,
        
        String userNm,
        
        String deptId,
        
        List<String> role,
        
        List<String> permission,
        
        List<MenuDTO> menu
        
	) {
}
