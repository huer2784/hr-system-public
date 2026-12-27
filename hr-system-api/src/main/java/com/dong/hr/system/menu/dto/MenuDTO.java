package com.dong.hr.system.menu.dto;

import java.util.List;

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
public class MenuDTO {
    private String menuId;
    private String menuNm;
    private String typeCd;
    private String menuUrl;
    private String menuFullUrl;
    private String description;
    private String parentMenuId;
    private Integer sortOrder;
    private String statusCd;
    private List<MenuDTO> childrens;
}
