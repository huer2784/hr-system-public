package com.dong.hr.system.permission.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.system.permission.dto.PermissonDTO;
import com.dong.hr.system.permission.service.PermissionService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/permission")
@RestController
public class PermissonController {
	private final PermissionService permissionService;
	
	@GetMapping("/list")
	public List<PermissonDTO> getPermissions() {
		return permissionService.getPermissions();
	}
	
	@PostMapping("/insert")
	public void insertPermission(@RequestBody PermissonDTO permission) {
		permissionService.insertPermission(permission);
	}
	
	@PatchMapping("/update/{id}")
	public void updatePermission(@PathVariable("id") Long id, @RequestBody PermissonDTO permission) {
		permissionService.updatePermission(id, permission);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deletePermission(@PathVariable("id") Long id) {
		permissionService.deletePermission(id);
	}
}
