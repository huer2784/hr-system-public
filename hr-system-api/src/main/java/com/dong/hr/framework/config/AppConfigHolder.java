package com.dong.hr.framework.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppConfigHolder (
		int pageSize,
		boolean httpSsl,
		int continueCookieDays,
		int sessionCookieDays,
		String jwtSecret,
		long jwtExpire,
		String jwtAuthorization
	) {
}
