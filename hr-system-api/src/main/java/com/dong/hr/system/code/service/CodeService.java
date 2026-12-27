package com.dong.hr.system.code.service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import com.dong.hr.framework.page.PageDTO;
import com.dong.hr.framework.page.PageReponseDTO;
import com.dong.hr.framework.page.PageRequestDTO;
import com.dong.hr.framework.page.PageableFactory;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.system.code.dto.CodeDTO;
import com.dong.hr.system.code.dto.CodeGroupDTO;
import com.dong.hr.system.code.entity.Code;
import com.dong.hr.system.code.entity.CodeGroup;
import com.dong.hr.system.code.entity.CodeGroupConditions;
import com.dong.hr.system.code.repository.CodeGroupRepository;
import com.dong.hr.system.code.repository.CodeRepository;
import com.dong.hr.util.RedisUtil;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class CodeService {
    private final CodeGroupRepository codeGroupRepository;
    private final CodeRepository codeRepository;
    private final PageableFactory pageableFactory;
    private final EntityManager entityManager;
    private final RedisUtil redisUtil;

    @Transactional(readOnly = true)
    public PageReponseDTO<CodeGroupDTO> getCodes(PageRequestDTO<CodeGroupDTO> request) {
        Pageable pageable = pageableFactory.create(request.getPage(), Sort.by("sortOrder", "groupCd"));
        
        Specification<CodeGroup> spec =  CodeGroupConditions.search(request.getParams());
        
        Page<CodeGroup> groups = codeGroupRepository.findAll(spec, pageable);

        return PageReponseDTO.<CodeGroupDTO>builder()
                .contents(groups.stream().map(group -> toGroupDTO(group).build()).toList())
                .page(PageDTO.builder()
                        .page(groups.getNumber())
                        .pageSize(groups.getSize())
                        .totalCount(groups.getTotalElements())
                        .build())
                .build();
    }

    @Transactional(readOnly = true)
    public CodeGroupDTO getCode(String groupCd, String useYn) {
        CodeGroup group = codeGroupRepository.findById(groupCd).orElseThrow(ResourceNotFoundException::codeGroup);
        boolean filterByUseYn = StringUtils.hasText(useYn);
        List<CodeDTO> details = codeRepository.findByGroupCd(groupCd).stream()
                .filter(code -> !filterByUseYn || useYn.equals(code.getUseYn()))
                .map(code -> CodeDTO.builder()
                        .groupCd(code.getId().getGroupCd())
                        .code(code.getId().getCode())
                        .codeNm(code.getCodeNm())
                        .sortOrder(code.getSortOrder())
                        .useYn(code.getUseYn())
                        .build())
                .toList();

        return toGroupDTO(group).details(details).build();
    }

    @Transactional
    public void insertCode(CodeGroupDTO dto) {
        if (!StringUtils.hasText(dto.getGroupCd()) || !StringUtils.hasText(dto.getGroupNm())
                || dto.getSortOrder() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "그룹 코드, 그룹명, 정렬 순서를 입력해주세요.");
        }
        if (codeGroupRepository.existsById(dto.getGroupCd())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 존재하는 공통코드 그룹입니다.");
        }

        CodeGroup group = CodeGroup.create(dto);
        entityManager.persist(group);
        if (dto.getDetails() != null) {
            indexDetails(dto.getDetails()).values()
                    .forEach(detail -> entityManager.persist(Code.create(group, detail)));
        }
        
        evictCodeCacheAfterCommit(dto.getGroupCd());
    }

    @Transactional
    public void updateCode(String groupCd, CodeGroupDTO dto) {
        CodeGroup group = codeGroupRepository.findByIdForUpdate(groupCd).orElseThrow(ResourceNotFoundException::codeGroup);
        group.update(dto);
        
        if (dto.getDetails() == null) {
            return;
        }

        /*
         * 1.화면에서 들어온 상세코드들을 map화 시킨다
         * 2.db 에 상세코드들 조회
         * 3.화면에서 들어온 상세코드들에서 db 조회코드들 조회
         * 4-1.대상건에서 조회되면 update
         * 4-2.대상건에서 조회안되면 delete
         * 4-3.map 에서 삭제시키고 남은대상건들은 insert(persist)
         * */
        Map<String, CodeDTO> details = indexDetails(dto.getDetails());
        
        for (Code code : codeRepository.findByGroupCd(groupCd)) {
            CodeDTO detail = details.remove(code.getId().getCode()); // remove -> return : 삭제건 ex) remove(a) -> a가 튀어나옴
            
            if (detail == null) {
                codeRepository.delete(code);
            } else {
                code.update(detail);
            }
        }
        
        details.values().forEach(detail -> entityManager.persist(Code.create(group, detail)));
        
        evictCodeCacheAfterCommit(groupCd);
    }

    @Transactional
    public void deleteCode(String groupCd) {
        CodeGroup group = codeGroupRepository.findByIdForUpdate(groupCd).orElseThrow(ResourceNotFoundException::codeGroup);
        codeRepository.deleteAll(codeRepository.findByGroupCd(groupCd));
        codeGroupRepository.delete(group);
        
        evictCodeCacheAfterCommit(groupCd);
    }

    /*
     * transaction commit 성공 후 redis에 code 삭제(필요한곳에서 조회했을때 알아서 캐싱되도록 냅둠)
     * */
    private void evictCodeCacheAfterCommit(String groupCd) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                redisUtil.delete("code:" + groupCd);
            }
        });
    }

    private static CodeGroupDTO.CodeGroupDTOBuilder toGroupDTO(CodeGroup group) {
        return CodeGroupDTO.builder()
                .groupCd(group.getGroupCd())
                .groupNm(group.getGroupNm())
                .description(group.getDescription())
                .sortOrder(group.getSortOrder())
                .useYn(group.getUseYn());
    }

    private static Map<String, CodeDTO> indexDetails(List<CodeDTO> details) {
        Map<String, CodeDTO> indexed = new LinkedHashMap<>();
        for (CodeDTO detail : details) {
            if (detail == null || !StringUtils.hasText(detail.getCode()) || !StringUtils.hasText(detail.getCodeNm())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "상세 코드와 코드명을 입력해주세요.");
            }
            if (indexed.putIfAbsent(detail.getCode(), detail) != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "상세 코드가 중복되었습니다.");
            }
        }
        return indexed;
    }


}
