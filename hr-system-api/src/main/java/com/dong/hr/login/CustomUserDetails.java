package com.dong.hr.login;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;

import lombok.Getter;
import lombok.Setter;
import lombok.experimental.Accessors;

@Getter
@Setter
@Accessors(chain = true)
public class CustomUserDetails extends User{
	
	private static final long serialVersionUID = 1L;
	
	private Long user_id;
	
	private String empno;
	
	private String user_nm;
	
	private String dept_id;
	
	private List<String> role;
	
	private List<String> permission;
	
	
    public CustomUserDetails(String username, String password, Collection<? extends GrantedAuthority> authorities) {
        super(username, password, authorities);
    }
    
}
