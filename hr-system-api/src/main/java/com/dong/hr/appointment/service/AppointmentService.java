package com.dong.hr.appointment.service;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import com.dong.hr.appointment.dto.AppointmentDTO;
import com.dong.hr.appointment.entity.Appointment;
import com.dong.hr.appointment.entity.AppointmentConditions;
import com.dong.hr.appointment.repository.AppointmentRepository;
import com.dong.hr.department.entity.Department;
import com.dong.hr.department.repository.DepartmentRepository;
import com.dong.hr.employee.entity.Employee;
import com.dong.hr.employee.repository.EmployeeRepository;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.framework.page.PageDTO;
import com.dong.hr.framework.page.PageReponseDTO;
import com.dong.hr.framework.page.PageRequestDTO;
import com.dong.hr.framework.page.PageableFactory;
import com.dong.hr.util.ValidationUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class AppointmentService {
	private static final Logger logger = LoggerFactory.getLogger(AppointmentService.class);
	
	private final PageableFactory pageableFactory;
	
	private final AppointmentRepository appointmentRepository;
	private final EmployeeRepository employeeRepository;
	private final DepartmentRepository departmentRepository;
	
	public PageReponseDTO<AppointmentDTO> getAppointments(PageRequestDTO<AppointmentDTO> request){
		
		Pageable pageable = pageableFactory.create(request.getPage(), Sort.by(Sort.Order.desc("updtDttm"))); //entity 필드명
		
		Specification<Appointment> spec = AppointmentConditions.search(request.getParams());
		
		Page<Appointment> appointments = appointmentRepository.findAll(spec, pageable);
		
		List<AppointmentDTO> result = appointments.stream()
		        .map(appointment -> AppointmentDTO.builder()
		                .appointmentId(appointment.getAppointmentId())
		                .empno(!ValidationUtil.isEmpty(appointment.getEmployee()) ? appointment.getEmployee().getEmpno() : null)
		                .name(!ValidationUtil.isEmpty(appointment.getEmployee()) ? appointment.getEmployee().getName() : null)
		                .appointmentDt(appointment.getAppointmentDt())
		                .appointmentTypeCd(appointment.getAppointmentTypeCd())
		                .prevDeptId(!ValidationUtil.isEmpty(appointment.getPrevDepartment()) ? appointment.getPrevDepartment().getDeptId() : null)
		                .prevDeptNm(!ValidationUtil.isEmpty(appointment.getPrevDepartment()) ? appointment.getPrevDepartment().getDeptNm() : null)
		                .nextDeptId(!ValidationUtil.isEmpty(appointment.getNextDepartment()) ? appointment.getNextDepartment().getDeptId() : null)
		                .nextDeptNm(!ValidationUtil.isEmpty(appointment.getNextDepartment()) ? appointment.getNextDepartment().getDeptNm() : null)
		                .prevPositionCd(appointment.getPrevPositionCd())
		                .nextPositionCd(appointment.getNextPositionCd())
		                .prevJobId(appointment.getPrevJobId())
		                .nextJobId(appointment.getNextJobId())
		                .reason(appointment.getReason())
		                .statusCd(appointment.getStatusCd())
		                .build())
		        .toList();

		return PageReponseDTO.<AppointmentDTO>builder()
		        .contents(result)
		        .page(PageDTO.builder()
		                .page(appointments.getNumber())
		                .pageSize(appointments.getSize())
		                .totalCount(appointments.getTotalElements())
		                .build())
		        .build();
	}

	@Transactional
	public void insertAppointment(AppointmentDTO appointmentDTO) {
		Employee employee = employeeRepository.findById(appointmentDTO.getEmpno()).orElseThrow(ResourceNotFoundException::employee);
		Department prevDepartment = findDepartment(appointmentDTO.getPrevDeptId());
		Department nextDepartment = findDepartment(appointmentDTO.getNextDeptId());
		Appointment appointment = Appointment.create(appointmentDTO, employee, prevDepartment, nextDepartment);
		appointmentRepository.save(appointment);
	}

	@Transactional
	public void updateAppointment(Long appointmentId, AppointmentDTO appointmentDTO) {
		Appointment appointment = appointmentRepository.findById(appointmentId).orElseThrow(ResourceNotFoundException::appointment);
		Employee employee = null;
		if (!ValidationUtil.isEmpty(appointmentDTO.getEmpno())) {
			employee = employeeRepository.findById(appointmentDTO.getEmpno()).orElseThrow(ResourceNotFoundException::employee);
		}
		Department prevDepartment = findDepartment(appointmentDTO.getPrevDeptId());
		Department nextDepartment = findDepartment(appointmentDTO.getNextDeptId());
		appointment.update(appointmentDTO, employee, prevDepartment, nextDepartment);
	}

	private Department findDepartment(String deptId) {
		if (ValidationUtil.isEmpty(deptId)) {
			return null;
		}
		return departmentRepository.findById(deptId).orElseThrow(ResourceNotFoundException::department);
	}

	@Transactional
	public void deleteAppointment(Long appointmentId) {
		Appointment appointment = appointmentRepository.findById(appointmentId).orElseThrow(ResourceNotFoundException::appointment);
		appointmentRepository.delete(appointment);
	}
}
