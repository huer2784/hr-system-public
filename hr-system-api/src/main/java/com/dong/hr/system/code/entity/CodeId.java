package com.dong.hr.system.code.entity;

import java.io.Serializable;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
@Embeddable
public class CodeId implements Serializable {
    private static final long serialVersionUID = 1L;

    @Column(name = "group_cd", nullable = false, length = 20)
    private String groupCd;

    @Column(name = "code", nullable = false, length = 20)
    private String code;
}
