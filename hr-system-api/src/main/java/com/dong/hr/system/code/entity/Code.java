package com.dong.hr.system.code.entity;

import com.dong.hr.framework.entity.BaseEntity;
import com.dong.hr.system.code.dto.CodeDTO;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.Getter;

@Getter
@Table(name = "common_code", schema = "public")
@Entity
public class Code extends BaseEntity {
    @EmbeddedId
    private CodeId id;

    @MapsId("groupCd")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_cd", nullable = false)
    private CodeGroup codeGroup;

    @Column(name = "code_nm", nullable = false, length = 200)
    private String codeNm;

    @Column(name = "sort_order")
    private Integer sortOrder;

    @Column(name = "use_yn", length = 1)
    private String useYn = "0";

    public static Code create(CodeGroup group, CodeDTO dto) {
        Code code = new Code();
        code.id = new CodeId(group.getGroupCd(), dto.getCode());
        code.codeGroup = group;
        code.update(dto);
        return code;
    }

    public void update(CodeDTO dto) {
        codeNm = dto.getCodeNm();
        sortOrder = dto.getSortOrder();
        useYn = dto.getUseYn() == null ? "0" : dto.getUseYn();
    }
}
