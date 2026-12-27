package com.dong.hr.util;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.ObjectWriter;

public class JsonUtil {
	/**
	 * JsonBeatutify 
	 * */
	public static <T>  String jsonBeautifyString(T jsonData) {
		try {
			ObjectMapper objectMapper = new ObjectMapper();
			
			ObjectWriter writer = objectMapper.writerWithDefaultPrettyPrinter();
		
			return writer.writeValueAsString(jsonData);
		} catch (JsonProcessingException e) {
			// TODO Auto-generated catch block
			throw new RuntimeException(e);
		}
	}
}