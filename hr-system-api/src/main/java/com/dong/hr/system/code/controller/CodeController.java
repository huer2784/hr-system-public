package com.dong.hr.system.code.controller;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.framework.page.PageReponseDTO;
import com.dong.hr.framework.page.PageRequestDTO;
import com.dong.hr.system.code.dto.CodeGroupDTO;
import com.dong.hr.system.code.service.CodeService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/code")
@RestController
public class CodeController {
	private final CodeService codeService;
	
	@PostMapping("/list")
	public PageReponseDTO<CodeGroupDTO> getCodes(@Valid @RequestBody PageRequestDTO<CodeGroupDTO> request) {
		return codeService.getCodes(request);
	}
	
	@GetMapping("/detail/{id}")
	public CodeGroupDTO getCode(@PathVariable("id") String id, @RequestParam(name = "useYn", required = false) String useYn) {
		return codeService.getCode(id, useYn);
	}
	
	@PostMapping("/insert")
	public void insertCode(@RequestBody CodeGroupDTO codeDTO) {
		codeService.insertCode(codeDTO);
	}
	
	@PatchMapping("/update/{id}")
	public void updateCode(@PathVariable String id, @RequestBody CodeGroupDTO  codeDTO) {
		codeService.updateCode(id, codeDTO);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deleteCode(@PathVariable String id) {
		codeService.deleteCode(id);
	}
}
