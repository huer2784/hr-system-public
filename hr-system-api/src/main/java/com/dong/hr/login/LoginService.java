package com.dong.hr.login;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.dong.hr.permission.RolePermisson;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.system.role.entity.Role;
import com.dong.hr.system.role.entity.UserRole;
import com.dong.hr.system.role.repository.RoleRepository;
import com.dong.hr.token.RefreshTokenRepository;
import com.dong.hr.user.entity.Users;
import com.dong.hr.user.repository.UserRepository;
import com.dong.hr.util.DateUtil;
import com.dong.hr.util.RedisUtil;
import com.dong.hr.util.ValidationUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class LoginService implements UserDetailsService{
	
	private static final Logger logger = LoggerFactory.getLogger(LoginService.class);
	
	private final UserRepository userRepository;
	
	private final RoleRepository roleRepository;
	
	private final RefreshTokenRepository refreshTokenRepository; 

	private final RedisUtil redisUtil;

	private String refreshTokenKey(Long userId) {
		return "user_id:" + userId + ":refreshToken";
	}

	public void storeRefreshToken(Long userId, String refreshToken, Duration ttl) {
		redisUtil.set(refreshTokenKey(userId), refreshToken, ttl);
	}

	@Transactional
	public CustomUserDetails loadUserByRefreshToken(String refreshToken) {
		int separator = refreshToken.indexOf('.');
		if (separator <= 0) {
			throw new UsernameNotFoundException("Invalid refresh token");
		}

		Long userId;
		try {
			userId = Long.valueOf(refreshToken.substring(0, separator));
		} catch (NumberFormatException ex) {
			throw new UsernameNotFoundException("Invalid refresh token");
		}

		String storedToken = redisUtil.get(refreshTokenKey(userId));
		
		if (storedToken == null || !MessageDigest.isEqual(storedToken.getBytes(StandardCharsets.UTF_8), refreshToken.getBytes(StandardCharsets.UTF_8))) {
			throw new UsernameNotFoundException("Invalid refresh token");
		}

		Users user = userRepository.findById(userId).orElseThrow(ResourceNotFoundException::user);
		
		return (CustomUserDetails) loadUserByUsername(user.getLoginId());
	}
	
	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

		Users user = userRepository.findUserWithRoles(username).orElseThrow(() -> new UsernameNotFoundException(username));

		List<String> authorityRole = new ArrayList<String>();
		
		List<String> roleIds 	 = new ArrayList<String>();
		List<String> permissions = new ArrayList<String>();

	    for (UserRole ur : user.getUserRole()) {
	        roleIds.add(ur.getRole().getRoleId());
	        authorityRole.add(ur.getRole().getRoleToString());
	    }
	    
	    for (Role role : roleRepository.findRolesWithPermissions(roleIds)) {
	        for (RolePermisson rp : role.getRolePermission()) {
	            permissions.add(rp.getPermission().getPermissionToString());
	            authorityRole.add(rp.getPermission().getPermissionToString());
	        }
	    }
	    
	    System.out.println("authorityRole : " + authorityRole);
	    
	    List<GrantedAuthority> authorities = new ArrayList<>();

		for (int i = 0; i < authorityRole.size(); i++) {
		    authorities.add(new SimpleGrantedAuthority(authorityRole.get(i)));
		}
	    
	    CustomUserDetails userDetail = new CustomUserDetails(user.getLoginId(), user.getPassword(), authorities);
		
	    userDetail.setUser_id(user.getUserId());
	    userDetail.setEmpno(user.getEmployee().getEmpno());
	    userDetail.setUser_nm(user.getEmployee().getName());
	    userDetail.setDept_id(user.getEmployee().getDepartment().getDeptId());
	    userDetail.setRole(roleIds);
	    userDetail.setPermission(permissions);
	    
	    return userDetail;
	}
	
	/**
	 * Update users
	 *   login_fail_cnt : 0
	 *   last_login_dttm : DateUtil.getDateTime
	 * */
	@Transactional
	public void loginSuccess(CustomUserDetails user, String refreshToken) {
		
		// 1. 로그인 성공 → 실패 횟수 초기화
		Users loginUser = userRepository.findById(user.getUser_id()).orElseThrow();
		
		//JPA 영속상태 자동 Update
		loginUser.setLoginFailCnt(0);
		loginUser.setLastLoginDttm(DateUtil.getDateTime());
		loginUser.setUpdtEmpno(user.getEmpno());
		
	    // 3. RefreshToken 엔티티 생성
	    /*
	    RefreshToken refreshTokenEntity = new RefreshToken();

	    refreshTokenEntity.setUser(loginUser);
	    refreshTokenEntity.setToken(refreshToken);
	    OffsetDateTime now = DateUtil.getDateTime();
	    refreshTokenEntity.setCreateDttm(now);
	    refreshTokenEntity.setExpireDttm(now.plusDays(7));
	    refreshTokenEntity.setInptEmpno(user.getEmpno());
	    refreshTokenEntity.setUpdtEmpno(user.getEmpno());

	    // 4. DB 저장
	    refreshTokenRepository.save(refreshTokenEntity);
	    */
	}
	
	/**
	 * Update users
	 *   login_fail_cnt : +1
	 * */
	@Transactional
	public void loginFail(String username) {
		Users loginUser = userRepository.findByLoginId(username).orElseThrow();
		
		loginUser.setLoginFailCnt(loginUser.getLoginFailCnt() + 1);
	}
	
	public void revokeRefreshToken(String refreshToken) {
		if(ValidationUtil.isEmpty(refreshToken)) {
			return;
		}
		
	    int separator = refreshToken.indexOf('.');
	    if (separator <= 0) return;

	    Long userId;
	    try {
	        userId = Long.valueOf(refreshToken.substring(0, separator));
	    } catch (NumberFormatException ex) {
	        return;
	    }

	    redisUtil.deleteIfValueMatches(refreshTokenKey(userId), refreshToken);
	}
}
