package com.dong.hr.framework.page;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PageRequestDTO<T> {
	private T params;
	@Valid
	@NotNull(message = "페이지 정보는 필수입니다.")
	private PageDTO page;
	
	
}
