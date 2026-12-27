package com.dong.hr.system.menu.service;

import java.util.Comparator;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.dong.hr.system.menu.dto.MenuDTO;
import com.dong.hr.system.menu.entity.Menu;
import com.dong.hr.system.menu.repository.MenuRepository;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.util.CdUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class MenuService {
	
	private static final Logger logger = LoggerFactory.getLogger(MenuService.class);
	
	private final MenuRepository menuRepository;
	
	@Transactional
	public List<MenuDTO> findMenus() {
	    return findMenus(false);
	}

	@Transactional
	public List<MenuDTO> findMenus(boolean includeInactive) {
	    List<Menu> menus = includeInactive ? menuRepository.findAll() : menuRepository.findMenus(CdUtil.USE_YN_01);

	    return menus.stream()
	            .filter(menu -> "ROOT".equals(menu.getParentMenuId()))
	            .sorted(Comparator.comparing(Menu::getSortOrder))
	            .map(menu -> createMenuTree(menu, menus, ""))
	            .toList();
	}
	
	private MenuDTO createMenuTree(Menu menu, List<Menu> menus, String parentUrl) {
		String currentUrl = menu.getMenuUrl();
		String menuFullUrl = currentUrl == null || currentUrl.isBlank()
		        ? parentUrl
		        : parentUrl + currentUrl.trim();
	    
	    List<MenuDTO> childrens = menus.stream()
	            .filter(child -> menu.getMenuId().equals(child.getParentMenuId()))
	            .sorted(Comparator.comparing(Menu::getSortOrder))
	            .map(child -> createMenuTree(child, menus, menuFullUrl))
	            .toList();

	    return MenuDTO.builder()
	            .menuId(menu.getMenuId())
	            .menuNm(menu.getMenuNm())
	            .typeCd(menu.getTypeCd())
	            .menuUrl(menu.getMenuUrl())
	            .menuFullUrl(menuFullUrl)
	            .description(menu.getDescription())
	            .parentMenuId(menu.getParentMenuId())
	            .sortOrder(menu.getSortOrder())
	            .statusCd(menu.getStatusCd())
	            .childrens(childrens)
	            .build();
	}
	
	@Transactional
	public void insertMenu(MenuDTO menuDTO) {
		menuRepository.save(Menu.create(menuDTO));
	}
	
	@Transactional
	public void updateMenu(String id, MenuDTO menuDTO) {
		Menu menu = findMenu(id);
		menu.update(menuDTO);
	}
	
	@Transactional
	public void deleteMenu(String id) {
		menuRepository.delete(findMenu(id));
	}

	private Menu findMenu(String id) {
		return menuRepository.findById(id).orElseThrow(ResourceNotFoundException::menu);
	}
}
