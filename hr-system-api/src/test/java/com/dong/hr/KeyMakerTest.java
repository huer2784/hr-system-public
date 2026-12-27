package com.dong.hr;

import java.security.SecureRandom;
import java.util.Base64;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
public class KeyMakerTest {
	
//	@Test
	void keyMaker() {
		String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
		int keyLength = 32;
		
		SecureRandom random = new SecureRandom();
	    StringBuilder sb = new StringBuilder(keyLength);

	    for (int i = 0; i < keyLength; i++) {
	        sb.append(characters.charAt(random.nextInt(characters.length())));
	    }

	    System.out.println("=====================================");
	    System.out.println("RANDOM KEY : " + sb.toString());
	    System.out.println("=====================================");
	}
	
	@Test
	void Base64keyMaker() {

	    SecureRandom secureRandom = new SecureRandom();

	    byte[] key = new byte[32]; // 256bit

	    secureRandom.nextBytes(key);

	    String secretKey = Base64.getEncoder().encodeToString(key);

	    System.out.println("=====================================");
	    System.out.println("RANDOM KEY : " + secretKey);
	    System.out.println("=====================================");
	}
}
