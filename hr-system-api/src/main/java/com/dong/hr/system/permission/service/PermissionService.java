package com.dong.hr.system.permission.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.dong.hr.system.permission.dto.PermissonDTO;
import com.dong.hr.system.permission.entity.Permission;
import com.dong.hr.system.permission.repository.PermissonRepository;
import com.dong.hr.security.exeption.ResourceNotFoundException;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class PermissionService {

	private final PermissonRepository permissionRepository;

	public List<PermissonDTO> getPermissions() {
		return permissionRepository.findAll().stream()
				.map(permission -> PermissonDTO.builder()
						.permissionId(permission.getPermissionId())
						.resourceCd(permission.getResourceCd())
						.typeCd(permission.getTypeCd())
						.actionCd(permission.getActionCd())
						.description(permission.getDescription())
						.build())
				.toList();
	}

	@Transactional
	public void insertPermission(PermissonDTO permissionDTO) {
		permissionRepository.save(Permission.create(permissionDTO));
	}

	@Transactional
	public void updatePermission(Long id, PermissonDTO permissionDTO) {
		findPermission(id).update(permissionDTO);
	}

	@Transactional
	public void deletePermission(Long id) {
		permissionRepository.delete(findPermission(id));
	}

	private Permission findPermission(Long id) {
		return permissionRepository.findById(id).orElseThrow(ResourceNotFoundException::permission);
	}
}
