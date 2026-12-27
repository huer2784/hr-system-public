package com.dong.hr.attendance.controller;

import com.dong.hr.attendance.dto.AttendanceStatisticDTO;

import com.dong.hr.attendance.dto.AttendanceDTO;

import com.dong.hr.attendance.service.AttendanceService;

import com.dong.hr.attendance.entity.Attendance;


import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RequestMapping("/api/attendance")
@RestController
public class AttendanceController {
	private final AttendanceService attendanceService;

	@GetMapping("/statistic")
	public AttendanceStatisticDTO getAttendanceStatistic(
			@RequestParam(name = "deptId", required = false) String deptId,
			@RequestParam(name = "empno", required = false) String empno,
			@RequestParam("strDt") String strDt,
			@RequestParam("finDt") String finDt) {
		return attendanceService.getAttendanceStatistic(deptId, empno, strDt, finDt);
	}
	
	@GetMapping("/detail/{id}")
	public AttendanceDTO getAttendance(@PathVariable(name = "id") String empno) {
		return attendanceService.getAttendanceHistory(empno);
	}
	
	@PostMapping("/insert")
	public void insertAttendance(@RequestBody AttendanceDTO attendanceDTO) {
		attendanceService.insertAttendance(attendanceDTO);
	}
	
	@PatchMapping("/update/{id}")
	public void updateAttendance(@PathVariable(name = "id") long id, @RequestBody AttendanceDTO attendanceDTO) {
		attendanceService.updateAttendance(id, attendanceDTO);
	}
	
	@DeleteMapping("/delete/{id}")
	public void deleteAttendance(@PathVariable(name = "id") long id) {
//		attendanceService.deleteAttendance(id);
	}
}
