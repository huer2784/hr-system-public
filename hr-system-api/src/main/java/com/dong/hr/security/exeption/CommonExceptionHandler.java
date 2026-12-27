package com.dong.hr.security.exeption;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

/**
 * CommonExceptionHandler
 * 
 *  MethodArgumentNotValidException : Controller, DTO @valid 적용
 * */
@RestControllerAdvice
public class CommonExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatusException(ResponseStatusException e) {
        Map<String, Object> body = new HashMap<>();
        body.put("code", e.getStatusCode().value());
        body.put("message", e.getReason());
        return ResponseEntity.status(e.getStatusCode()).body(body);
    }

    // @Valid 검증 실패 처리
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, Object>> handleValidationException(
	        MethodArgumentNotValidException e) {

	    // validation 메시지를 문자열 하나로 합침
	    String message = e.getBindingResult()
	            .getFieldErrors()
	            .stream()
	            .map(FieldError::getDefaultMessage)
	            .collect(Collectors.joining(" "));

	    Map<String, Object> body = new HashMap<>();
	    body.put("code", "VALIDATION_ERROR");

	    body.put("message", message);

	    return ResponseEntity
	            .badRequest()
	            .body(body);
	}
}
