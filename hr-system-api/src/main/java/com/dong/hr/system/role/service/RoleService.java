package com.dong.hr.system.role.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.system.permission.dto.PermissonDTO;
import com.dong.hr.system.permission.entity.Permission;
import com.dong.hr.system.permission.repository.PermissonRepository;
import com.dong.hr.system.role.dto.RoleDTO;
import com.dong.hr.system.role.entity.Role;
import com.dong.hr.system.role.repository.RoleRepository;

import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class RoleService {
	private final RoleRepository roleRepository;
	private final PermissonRepository permissionRepository;
	private final EntityManager entityManager;

	public List<RoleDTO> getRoles() {
		return roleRepository.findAllWithPermissions().stream()
				.map(role -> RoleDTO.builder()
						.roleId(role.getRoleId())
						.roleNm(role.getRoleNm())
						.description(role.getDescription())
						.statusCd(role.getStatusCd())
						.permissions(role.getRolePermission().stream()
								.map(rolePermission -> rolePermission.getPermission())
								.map(permission -> PermissonDTO.builder()
										.permissionId(permission.getPermissionId())
										.resourceCd(permission.getResourceCd())
										.typeCd(permission.getTypeCd())
										.actionCd(permission.getActionCd())
										.description(permission.getDescription())
										.build())
								.toList())
						.build())
				.toList();
	}

	@Transactional
	public void insertRole(RoleDTO roleDTO) {
		String roleId = roleDTO.getRoleId();
		
		if (roleId == null || roleId.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "역할 ID를 입력해주세요.");
		}
		
		if (roleRepository.existsById(roleId)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 존재하는 역할입니다.");
		}
		
		//permission 체크
		List<Permission> permissions = findPermissions(roleDTO.getPermissions());
		
		//role 생성
		Role role = Role.create(roleDTO);
		
		//rolePermission 생성
		permissions.forEach(permission -> role.addPermission(permission));
		
		//insert 할때 pk 가 이미 있으면 update 를 진행하기 때문에 무조건 insert 로만 처리하기위해 persist 처리
		entityManager.persist(role);
	}

	@Transactional
	public void updateRole(String roleId, RoleDTO roleDTO) {
		Role role = roleRepository.findByIdForUpdate(roleId).orElseThrow(ResourceNotFoundException::role);
		List<Permission> permissions = findPermissions(roleDTO.getPermissions());
		role.update(roleDTO);
		
		//rolePermission 은 삭제+삽입 처리
		role.clearPermissions();	
		// 같은 복합 키의 권한도 다시 삽입할 수 있도록 삭제를 먼저 반영한다.
		entityManager.flush();
		permissions.forEach(permission -> role.addPermission(permission));
	}

	@Transactional
	public void deleteRole(String roleId) {
		Role role = roleRepository.findByIdForUpdate(roleId).orElseThrow(ResourceNotFoundException::role);
		roleRepository.delete(role);
	}

	private List<Permission> findPermissions(List<PermissonDTO> permissions) {
		if (permissions == null) {
			return List.of();
		}
		return permissions.stream()
				.map(permission -> {
					if (permission == null || permission.getPermissionId() == null) {
						throw ResourceNotFoundException.permission();
					}
					return permission.getPermissionId();
				})
				.distinct()
				.map(id -> permissionRepository.findById(id).orElseThrow(ResourceNotFoundException::permission))
				.toList();
	}
}
