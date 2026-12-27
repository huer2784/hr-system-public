package com.dong.hr.framework.page;

import com.dong.hr.framework.config.AppConfigHolder;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class PageableFactory {

    private final AppConfigHolder appConfigHolder;

    /**
     * page : 0부터 시작
     * */
    public Pageable create(PageDTO pageDTO, Sort sort) {
        int page = Math.max(0, pageDTO.getPage());
        
        int pageSize = pageDTO.getPageSize() <= 0
                ? appConfigHolder.pageSize()
                : pageDTO.getPageSize();

        return PageRequest.of(page, pageSize, sort);
    }
}