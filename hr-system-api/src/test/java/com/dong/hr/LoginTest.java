package com.dong.hr;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ConfigurationPropertiesScan
public class LoginTest {
	@Autowired
	private MockMvc mockMvc;
	
	@Test
	public void testAuthentication() throws Exception{
		String username = "admin";
		String password = "admin12#";
		
		this.mockMvc
		.perform(post("/api/login").content("{\"username\":\""+username+"\",\"password\":\""+password+"\"}")
				.header(HttpHeaders.CONTENT_TYPE, "application/json"))
		.andDo(print()).andExpect(status().isOk());
	}
	
	public void confirmPassword() {
		String password = "admin12#";
		
		password = new BCryptPasswordEncoder().encode(password);
		
		System.out.println(password);
	}
}
