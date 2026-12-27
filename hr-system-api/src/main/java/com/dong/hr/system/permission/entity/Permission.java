package com.dong.hr.system.permission.entity;

import com.dong.hr.system.permission.dto.PermissonDTO;
import com.dong.hr.framework.entity.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;

@Getter
@Entity
@Table(name = "permission")
public class Permission extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "permission_id")
    private Long permissionId;

    @Column(name = "resource_cd", length = 20)
    private String resourceCd;

    @Column(name = "type_cd", length = 20)
    private String typeCd;

    @Column(name = "action_cd", length = 20)
    private String actionCd;

    @Column(name = "description", length = 1000)
    private String description;

    public static Permission create(PermissonDTO permissionDTO) {
        Permission permission = new Permission();
        permission.resourceCd = permissionDTO.getResourceCd();
        permission.typeCd = permissionDTO.getTypeCd();
        permission.actionCd = permissionDTO.getActionCd();
        permission.description = permissionDTO.getDescription();
        return permission;
    }

    public void update(PermissonDTO permissionDTO) {
        if (permissionDTO.getResourceCd() != null) {
            this.resourceCd = permissionDTO.getResourceCd();
        }
        if (permissionDTO.getTypeCd() != null) {
            this.typeCd = permissionDTO.getTypeCd();
        }
        if (permissionDTO.getActionCd() != null) {
            this.actionCd = permissionDTO.getActionCd();
        }
        if (permissionDTO.getDescription() != null) {
            this.description = permissionDTO.getDescription();
        }
    }

    public String getPermissionToString() {
        return this.resourceCd + "_" + this.typeCd + "_" + this.actionCd;
    }
}
