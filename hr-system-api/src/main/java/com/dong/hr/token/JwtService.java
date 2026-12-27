package com.dong.hr.token;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import com.dong.hr.login.CustomUserDetails;
import com.dong.hr.system.permission.entity.Permission;
import com.dong.hr.system.role.entity.Role;
import com.dong.hr.framework.config.AppConfigHolder;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.HttpServletRequest;

@Component
public class JwtService {
	private static final Logger logger = LoggerFactory.getLogger(JwtService.class);
	
	public JwtService(AppConfigHolder configHolder) {
		/*
		 * expire time	 : 7일
		 * authorization : Bearer
		 * */
		this.EXPIRETIME = configHolder.jwtExpire();
		this.KEY = configHolder.jwtSecret();
		this.PREFIX_AUTHORIZATION = configHolder.jwtAuthorization() + " ";
		
	}
	
	private final long EXPIRETIME;
	private final String KEY;
	private final String PREFIX_AUTHORIZATION;
	
	public String createToken(CustomUserDetails user) {
		
		String token = Jwts.builder()
			            .setSubject(user.getUsername())
			            .setIssuedAt(new Date())
			            .setExpiration(new Date(System.currentTimeMillis() + EXPIRETIME))
			            .signWith(Keys.hmacShaKeyFor(KEY.getBytes(StandardCharsets.UTF_8)))	// 생성
						.claim("user_id"			, user.getUser_id()				)
						.claim("empno"				, user.getEmpno()				)
						.claim("user_nm"			, user.getUser_nm()				)
						.claim("dept_id"			, user.getDept_id()				)
						.claim("role"				, user.getRole()				)
						.claim("permission"			, user.getPermission()			)
						.compact();
	    
	    return token;
	}
	
	/*
	 * 요청의 authorizition 헤더에서 토큰 가져온 뒤
	 * 토큰을 확인하고 사용자 이름 가져옴
	 * */
	@SuppressWarnings("unchecked")
	public CustomUserDetails getAuthUser(HttpServletRequest request) {
		String token = request.getHeader(HttpHeaders.AUTHORIZATION);
		
		if(token != null && token.startsWith(PREFIX_AUTHORIZATION)) {
			token = token.substring(PREFIX_AUTHORIZATION.length());
			
			Claims claims = Jwts.parserBuilder()
					.setSigningKey(Keys.hmacShaKeyFor(KEY.getBytes(StandardCharsets.UTF_8))) //검증
			        .build()
			        .parseClaimsJws(token)
			        .getBody();
			
			List<String> role = (List<String>) claims.get("role");
			
			List<String> authorityRole = new ArrayList<String>();
			
			for(int i=0;i<role.size();i++) {
				authorityRole.add("ROLE_"+role.get(i));
			}
			
			
			List<String> permission = (List<String>) claims.get("permission");
			
			for(int i=0;i<permission.size();i++) {
				authorityRole.add(permission.get(i));
			}
			
			List<GrantedAuthority> authorities = new ArrayList<>();

			for (int i = 0; i < authorityRole.size(); i++) {
			    authorities.add(new SimpleGrantedAuthority(authorityRole.get(i)));
			}
			
			return new CustomUserDetails(claims.getSubject(), "N/A", authorities)
					.setUser_id(((Number) claims.get("user_id")).longValue())
					.setEmpno((String) claims.get("empno"))
					.setUser_nm((String) claims.get("user_nm"))
					.setDept_id((String) claims.get("dept_id"))
					;
		}
		
		return null;
	}

}
