package com.dong.hr.system.role.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.system.role.dto.RoleDTO;
import com.dong.hr.system.role.service.RoleService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/role")
@RestController
public class RoleController {
	private final RoleService roleService;
	
	@GetMapping("/list")
	public List<RoleDTO> getRoles() {
		return roleService.getRoles();
	}
	
	@PostMapping("/insert")
	public void insertRole(@RequestBody RoleDTO roleDTO) {
		roleService.insertRole(roleDTO);
	}
	
	@PatchMapping("/update/{id}")
	public void updateRole(@PathVariable("id") String roleId, @RequestBody RoleDTO roleDTO) {
		roleService.updateRole(roleId, roleDTO);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deleteRole(@PathVariable("id") String roleId) {
		roleService.deleteRole(roleId);
	}
	
}
