package com.dong.hr.system.code.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodeDTO {
    private String groupCd;
    private String code;
    private String codeNm;
    private Integer sortOrder;
    private String useYn;
}
