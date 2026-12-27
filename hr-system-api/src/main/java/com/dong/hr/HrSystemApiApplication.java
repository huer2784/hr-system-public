package com.dong.hr;

import java.util.TimeZone;
import com.dong.hr.util.DateUtil;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class HrSystemApiApplication {
	private static final Logger logger = LoggerFactory.getLogger(HrSystemApiApplication.class);
	

	public static void main(String[] args) {
		TimeZone.setDefault(TimeZone.getTimeZone(DateUtil.SEOUL_ZONE));
		logger.info("###################################################################");
		logger.info("Start HR-System Application...");
		logger.info("###################################################################");
		
		SpringApplication.run(HrSystemApiApplication.class, args);
	}

}
