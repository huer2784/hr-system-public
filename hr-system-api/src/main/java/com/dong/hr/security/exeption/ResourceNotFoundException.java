package com.dong.hr.security.exeption;

/**
 * JPA Exception hadnler
 * */
public class ResourceNotFoundException extends RuntimeException {

	private static final long serialVersionUID = 1L;

	public ResourceNotFoundException(String message) {
        super(message);
    }

	public static ResourceNotFoundException user() {
		return new ResourceNotFoundException("존재하지 않는 사용자입니다.");
	}
	
    public static ResourceNotFoundException employee() {
        return new ResourceNotFoundException("존재하지 않는 직원입니다.");
    }

    public static ResourceNotFoundException department() {
        return new ResourceNotFoundException("존재하지 않는 부서입니다.");
    }

    public static ResourceNotFoundException appointment() {
        return new ResourceNotFoundException("존재하지 않는 발령입니다.");
    }

    public static ResourceNotFoundException attendance() {
        return new ResourceNotFoundException("존재하지 않는 근태 내역입니다.");
    }

    public static ResourceNotFoundException approval() {
        return new ResourceNotFoundException("존재하지 않는 결재선입니다.");
    }

    public static ResourceNotFoundException approvalDetail() {
        return new ResourceNotFoundException("결재 상세 내역이 없습니다.");
    }

    public static ResourceNotFoundException leave() {
        return new ResourceNotFoundException("존재하지 않는 휴가 내역입니다.");
    }

    public static ResourceNotFoundException menu() {
        return new ResourceNotFoundException("존재하지 않는 메뉴입니다.");
    }

    public static ResourceNotFoundException permission() {
        return new ResourceNotFoundException("존재하지 않는 권한입니다.");
    }

    public static ResourceNotFoundException role() {
        return new ResourceNotFoundException("존재하지 않는 역할입니다.");
    }
    
    public static ResourceNotFoundException codeGroup() {
        return new ResourceNotFoundException("존재하지 않는 공통코드 그룹입니다.");
    }
}
