package com.dong.hr.security.filter;

import java.io.IOException;

import org.springframework.http.HttpMethod;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.dong.hr.login.CustomUserDetails;
import com.dong.hr.login.LoginController;
import com.dong.hr.token.JwtService;

import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Component
public class AuthenticationFilter extends OncePerRequestFilter{
	private static final Logger logger = LoggerFactory.getLogger(AuthenticationFilter.class);
	
	private final JwtService jwtService;

	private final AntPathRequestMatcher refreshRequest =
			new AntPathRequestMatcher("/token/refresh", HttpMethod.POST.name());

	@Override
	protected boolean shouldNotFilter(HttpServletRequest request) {
		return refreshRequest.matches(request);
	}
	
	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {
		
		try {
			
			String authorization = request.getHeader(HttpHeaders.AUTHORIZATION);
			
			if(authorization != null) {
				
				CustomUserDetails user = jwtService.getAuthUser(request);		
				
				Authentication authentication = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
				
				SecurityContextHolder.getContext().setAuthentication(authentication);
				
			}
			
			filterChain.doFilter(request, response);

		} catch (ExpiredJwtException  e) {
			String authorization = request.getHeader(HttpHeaders.AUTHORIZATION);
			
			if(authorization != null) {
				logger.info("###################################################################");
				logger.info("status : {}", HttpServletResponse.SC_UNAUTHORIZED);
				logger.info("token : {}", authorization);
				logger.info("###################################################################");
			}
			
		    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
		    response.setContentType("application/json;charset=UTF-8");

		    response.getWriter().write("""
		        {
		            "code": "TOKEN_EXPIRED",
		            "message": "Access Token이 만료되었습니다."
		        }
		    """);

		    return;
		}
		
	}
	
}
