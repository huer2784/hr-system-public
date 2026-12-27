package com.dong.hr.appointment.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dong.hr.appointment.dto.AppointmentDTO;
import com.dong.hr.appointment.service.AppointmentService;
import com.dong.hr.framework.page.PageReponseDTO;
import com.dong.hr.framework.page.PageRequestDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/appointment")
@RestController
public class AppointmentController {
	private static final Logger logger = LoggerFactory.getLogger(AppointmentController.class);
	
	private final AppointmentService appointmentService;
	
	@PostMapping("/list")
	public PageReponseDTO<AppointmentDTO> getAppointments(@Valid @RequestBody PageRequestDTO<AppointmentDTO> request) {
		return appointmentService.getAppointments(request);
	}
	
	@PostMapping("/insert")
	public void insertAppointment(@RequestBody AppointmentDTO appointmentDTO) {
		appointmentService.insertAppointment(appointmentDTO);
	}
	
	@PatchMapping("/update/{id}")
	public void updateAppointment(@PathVariable long id, @RequestBody AppointmentDTO appointmentDTO) {
		appointmentService.updateAppointment(id, appointmentDTO);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deleteAppointment(@PathVariable long id) {
		appointmentService.deleteAppointment(id);
	}
}
