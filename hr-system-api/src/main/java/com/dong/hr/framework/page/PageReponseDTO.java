package com.dong.hr.framework.page;

import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PageReponseDTO<T> {
    private List<T> contents;
    private PageDTO page;
}
