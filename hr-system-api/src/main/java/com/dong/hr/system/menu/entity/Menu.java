package com.dong.hr.system.menu.entity;

import org.springframework.data.domain.Persistable;

import com.dong.hr.system.menu.dto.MenuDTO;
import com.dong.hr.framework.entity.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;

@Getter
@Entity
@Table(name = "menu")
public class Menu extends BaseEntity implements Persistable<String>{
	
    @Id
    @Column(name = "menu_id")
    private String menuId;

    @Column(name = "menu_nm")
    private String menuNm;

    @Column(name = "type_cd")
    private String typeCd;

    @Column(name = "menu_url")
    private String menuUrl;

    @Column(name = "description")
    private String description;

    @Column(name = "parent_menu_id")
    private String parentMenuId;

    @Column(name = "sort_order")
    private Integer sortOrder;

    @Column(name = "status_cd")
    private String statusCd;
    
    /*
     * 해당 객체가 초기화될때 신규로 판단 
     * */
    @Transient
    private boolean isNew = true;

    @Override
    public String getId() {
        return menuId;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }

    @PostLoad
    @PostPersist
    private void markNotNew() {
        this.isNew = false;
    }
    
    public static Menu create(MenuDTO menuDTO) {
        Menu menu = new Menu();
        menu.menuId = menuDTO.getMenuId();
        menu.menuNm = menuDTO.getMenuNm();
        menu.typeCd = menuDTO.getTypeCd();
        menu.menuUrl = menuDTO.getMenuUrl();
        menu.description = menuDTO.getDescription();
        menu.parentMenuId = menuDTO.getParentMenuId();
        menu.sortOrder = menuDTO.getSortOrder();
        menu.statusCd = menuDTO.getStatusCd();
        return menu;
    }
    
    public void update(MenuDTO menuDTO) {
        if (menuDTO.getMenuNm() != null) {
            this.menuNm = menuDTO.getMenuNm();
        }
        if (menuDTO.getTypeCd() != null) {
            this.typeCd = menuDTO.getTypeCd();
        }
        if (menuDTO.getMenuUrl() != null) {
            this.menuUrl = menuDTO.getMenuUrl();
        }
        if (menuDTO.getDescription() != null) {
            this.description = menuDTO.getDescription();
        }
        if (menuDTO.getParentMenuId() != null) {
            this.parentMenuId = menuDTO.getParentMenuId();
        }
        if (menuDTO.getSortOrder() != null) {
            this.sortOrder = menuDTO.getSortOrder();
        }
        if (menuDTO.getStatusCd() != null) {
            this.statusCd = menuDTO.getStatusCd();
        }
    }
}
