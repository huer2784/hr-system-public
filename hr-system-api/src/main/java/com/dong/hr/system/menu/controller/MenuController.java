package com.dong.hr.system.menu.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.system.menu.dto.MenuDTO;
import com.dong.hr.system.menu.service.MenuService;

import lombok.RequiredArgsConstructor;

@RequestMapping("/api/menu")
@RequiredArgsConstructor
@RestController
public class MenuController {
	private final MenuService menuService;
	
	@GetMapping("/list")
	public List<MenuDTO> getMenus(@RequestParam(name = "includeInactive", defaultValue = "false") boolean includeInactive) {
		return menuService.findMenus(includeInactive);
	}
	
	@PostMapping("/insert")
	public void insertMenu(@RequestBody MenuDTO menu) {
		menuService.insertMenu(menu);
	}
	
	@PatchMapping("/update/{id}")
	public void updateMenu(@PathVariable String id, @RequestBody MenuDTO menu) {
		menuService.updateMenu(id, menu);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deleteMenu(@PathVariable String id) {
		menuService.deleteMenu(id);
	}
	
	
	
}
