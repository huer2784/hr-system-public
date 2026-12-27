package com.dong.hr.util;

public class ValidationUtil {

    public static boolean isEmpty(String value) {
        return value == null || value.isEmpty();
    }
    
    public static boolean isEmpty(Object object) {
    	return object == null;
    }
    
    public static boolean isEquals(String value1, String value2) {
    	if(value1 == null || value2 == null) return false;
    	
    	return value1.equals(value2);
    }
}
