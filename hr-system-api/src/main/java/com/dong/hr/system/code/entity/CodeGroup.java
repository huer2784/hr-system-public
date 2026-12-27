package com.dong.hr.system.code.entity;

import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.system.code.dto.CodeGroupDTO;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;

@Getter
@Table(name = "common_code_group", schema = "public")
@Entity
public class CodeGroup extends BaseEntity {
    @Id
    @Column(name = "group_cd", nullable = false, length = 20)
    private String groupCd;

    @Column(name = "group_nm", nullable = false, length = 200)
    private String groupNm;

    @Column(name = "description", length = 1000)
    private String description;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @Column(name = "use_yn", nullable = false, length = 1)
    private String useYn = "0";
    public static CodeGroup create(CodeGroupDTO dto) {
        CodeGroup group = new CodeGroup();
        group.groupCd = dto.getGroupCd();
        group.update(dto);
        return group;
    }

    public void update(CodeGroupDTO dto) {
        if (dto.getGroupNm() != null) {
            groupNm = dto.getGroupNm();
        }
        if (dto.getDescription() != null) {
            description = dto.getDescription();
        }
        if (dto.getSortOrder() != null) {
            sortOrder = dto.getSortOrder();
        }
        if (dto.getUseYn() != null) {
            useYn = dto.getUseYn();
        }
    }
}
