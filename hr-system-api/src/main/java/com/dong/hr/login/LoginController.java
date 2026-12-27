package com.dong.hr.login;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.framework.config.AppConfigHolder;
import com.dong.hr.system.menu.dto.MenuDTO;
import com.dong.hr.system.menu.service.MenuService;
import com.dong.hr.token.JwtService;
import com.dong.hr.util.ValidationUtil;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api")
public class LoginController {
	
	private static final Logger logger = LoggerFactory.getLogger(LoginController.class);
	
	private final JwtService jwtService;
	
	private final AuthenticationManager authenticationManager;
	
	private final AppConfigHolder appConfigHolder;
	
	private final LoginService loginService;
	
	private final MenuService menuService;
	
	private static final String REFRESH_TOKEN_PATH = "/token/auth";
	private static final String REFRESH_COOKIE_PATH = "/api" + REFRESH_TOKEN_PATH;
	
	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest){
		UsernamePasswordAuthenticationToken creds = new UsernamePasswordAuthenticationToken(loginRequest.username(), loginRequest.password()); // 검증받을 객체생성
		
		try {
			Authentication auth = authenticationManager.authenticate(creds); // 검증해줘 : UserDetailsService 구현체 찾아서 loadUserByUsername 실행
			
			CustomUserDetails user = (CustomUserDetails) auth.getPrincipal();
			
			String accessToken = jwtService.createToken(user);
			
			
			String refreshToken = user.getUser_id() + "." + UUID.randomUUID();
			
			loginService.loginSuccess(user, refreshToken);
			
//			logger.info("###################################################################");
//			logger.info("accessToken : {}", accessToken);
//			logger.info("refreshToken : {}", refreshToken);
//			logger.info("###################################################################");
			
			
			LoginResponse loginResponse = createLoginResponse(user);
			
			/*
			 * refreshToken 발급 및 세팅 
			 * */
			ResponseCookie.ResponseCookieBuilder cookieBuilder = ResponseCookie.from("refreshToken", refreshToken)
															  .httpOnly(true)
															  .secure(appConfigHolder.httpSsl())
															  .path(REFRESH_COOKIE_PATH)
															  .sameSite("Strict");
			
			Duration times = Duration.ofDays(appConfigHolder.sessionCookieDays());
			
			if(ValidationUtil.isEquals(loginRequest.remember(), "1")) {
				times = Duration.ofDays(appConfigHolder.continueCookieDays());
				cookieBuilder.maxAge(times); //7일
			}
			
			loginService.storeRefreshToken(user.getUser_id(), refreshToken, times);
			
			
			ResponseCookie cookie =  cookieBuilder.build();
			
			return ResponseEntity.ok().header(HttpHeaders.ACCESS_CONTROL_EXPOSE_HEADERS, "Authorization")
									  .header(HttpHeaders.AUTHORIZATION, "Bearer "+accessToken)
									  .header(HttpHeaders.SET_COOKIE, cookie.toString())
									  .body(loginResponse);
			
		} catch (Exception  e) {
			/*
			 * 1. 로그인실패카운트 update 
			 * */
			e.printStackTrace();
			loginService.loginFail(loginRequest.username());
			
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
								 .body("입력한 정보가 올바르지 않습니다.");
		}
	}

	@PostMapping(REFRESH_TOKEN_PATH)
	public ResponseEntity<LoginResponse> refresh(@CookieValue(name = "refreshToken", required = false) String refreshToken) {
		
		if(ValidationUtil.isEmpty(refreshToken)) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
		}

		try {
			CustomUserDetails user = loginService.loadUserByRefreshToken(refreshToken);
			
			String accessToken = jwtService.createToken(user);
			
			return ResponseEntity.ok()
					.header(HttpHeaders.ACCESS_CONTROL_EXPOSE_HEADERS, HttpHeaders.AUTHORIZATION)
					.header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
					.body(createLoginResponse(user));
			
		} catch (UsernameNotFoundException ex) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
		}
	}

	private LoginResponse createLoginResponse(CustomUserDetails user) {
		List<MenuDTO> menus = menuService.findMenus();
		return new LoginResponse(user.getUser_id(), user.getEmpno(), user.getUser_nm(),
				user.getDept_id(), user.getRole(), user.getPermission(), menus);
	}
	
	@PostMapping(REFRESH_TOKEN_PATH + "/logout")
	public ResponseEntity<Void> logout(@CookieValue(name = "refreshToken", required = false) String refreshToken) {
	    loginService.revokeRefreshToken(refreshToken);

	    ResponseCookie expiredCookie = ResponseCookie.from("refreshToken", "")
	            .httpOnly(true)
	            .secure(appConfigHolder.httpSsl())
	            .path(REFRESH_COOKIE_PATH)
	            .sameSite("Strict")
	            .maxAge(Duration.ZERO)
	            .build();

	    return ResponseEntity.noContent()
	            .header(HttpHeaders.SET_COOKIE, expiredCookie.toString())
	            .build();
	}
}
