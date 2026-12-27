package com.dong.hr.util;

import java.time.Duration;
import java.util.Collections;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.dong.hr.system.code.dto.CodeDTO;
import com.dong.hr.system.code.dto.CodeGroupDTO;
import com.dong.hr.system.code.service.CodeService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Component
public class CdUtil {
	private final CodeService codeService;
	private final RedisUtil redisUtil;
	
	public static final String APPROVAL_TYPE_01 = "01"; //휴가

	public static final String APPROVAL_STATUS_CD_01 = "01"; //신청
	public static final String APPROVAL_STATUS_CD_02 = "02"; //결재
	public static final String APPROVAL_STATUS_CD_03 = "03"; //반려
	public static final String APPROVAL_STATUS_CD_04 = "04"; //취소
	
	public static final String USE_YN_00 = "00"; // 미사용
	public static final String USE_YN_01 = "01"; // 사용

	
	public static final String PERMISSION_RESOURCE_EMPLOYEE 	= "EMPLOYEEE";
	public static final String PERMISSION_RESOURCE_DEPARTMENT 	= "DEPARTMENT";
	public static final String PERMISSION_RESOURCE_APPOINTMENT 	= "APPOINTMENT";
	public static final String PERMISSION_RESOURCE_ATTENDANCE 	= "ATTENDANCE";
	public static final String PERMISSION_RESOURCE_APPROVAL		= "APPROVAL";
	public static final String PERMISSION_RESOURCE_LEAVE 		= "LEAVE";
	
	public static final String PERMISSION_TYPE_MENU 	= "MENU";
	public static final String PERMISSION_TYPE_SCREEN 	= "SCREEN";
	public static final String PERMISSION_TYPE_API 		= "API";
	
	public static final String PERMISSION_ACTION_READ 	= "READ";
	public static final String PERMISSION_ACTION_LIST 	= "LIST";
	public static final String PERMISSION_ACTION_DETAIL = "DETAIL";
	public static final String PERMISSION_ACTION_INSERT = "INSERT";
	public static final String PERMISSION_ACTION_UPDATE = "UPDATE";
	public static final String PERMISSION_ACTION_DELETE = "DELETE";
	
	public Map<String, String> getCodeList(String groupCd) {
		String key = "code:" + groupCd;
		
		Map<String, String> codeMap = redisUtil.getHashEntries(key);
		
		if(codeMap.isEmpty()) {
			codeMap = registCdToRedis(groupCd);
		}
		
		return codeMap;
	}
	
	public String getCodeNm(String groupCd, String code) {
		String key = "code:" + groupCd;
		
		String codeNm = redisUtil.getHashValue(key, code);
		
		if(!ValidationUtil.isEmpty(codeNm)) {
			return codeNm;
		}
		
		return getCodeList(groupCd).get(code);
	}
	
	public Map<String, String> registCdToRedis(String groupCd) {
		CodeGroupDTO group = codeService.getCode(groupCd, null);
		
		if(group == null || group.getDetails() == null) {
			return Collections.emptyMap();
		}
		
		Map<String, String> codeMap = group.getDetails().stream()
				.filter(code -> ValidationUtil.isEquals(code.getUseYn(), "1"))
				.collect(Collectors.toMap(CodeDTO::getCode, CodeDTO::getCodeNm));
		
		if(!codeMap.isEmpty()) {
			String key = "code:" + groupCd;
			redisUtil.setHash(key, codeMap, Duration.ofHours(1));
		}
		
		return codeMap;
	}
}
