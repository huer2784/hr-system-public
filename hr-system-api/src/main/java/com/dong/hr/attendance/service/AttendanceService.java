package com.dong.hr.attendance.service;

import com.dong.hr.attendance.dto.AttendanceStatisticHistoryDTO;

import com.dong.hr.attendance.dto.AttendanceDailyStatisticDTO;

import com.dong.hr.attendance.dto.AttendanceStatisticDTO;

import com.dong.hr.attendance.dto.AttendanceDTO;

import com.dong.hr.attendance.entity.Attendance;

import com.dong.hr.attendance.repository.AttendanceRepository;

import com.dong.hr.attendance.repository.AttendanceStatistic;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.dong.hr.employee.entity.Employee;
import com.dong.hr.employee.repository.EmployeeRepository;
import com.dong.hr.security.exeption.ResourceNotFoundException;
import com.dong.hr.util.DateUtil;
import com.dong.hr.util.ValidationUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class AttendanceService {
	
	private static final Logger logger = LoggerFactory.getLogger(AttendanceService.class);
	
	private final AttendanceRepository attendanceRepository;
	
	private final EmployeeRepository employeeRepository;

	public AttendanceStatisticDTO getAttendanceStatistic(String deptId, String empno, String strDt, String finDt) {
		if (strDt == null || finDt == null || !strDt.matches("\\d{8}") || !finDt.matches("\\d{8}")) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "조회 날짜는 yyyyMMdd 형식으로 입력해주세요.");
		}
		LocalDate start;
		LocalDate end;
		try {
			start = LocalDate.parse(strDt, DateTimeFormatter.BASIC_ISO_DATE);
			end = LocalDate.parse(finDt, DateTimeFormatter.BASIC_ISO_DATE);
		} catch (java.time.format.DateTimeParseException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "올바른 조회 날짜를 입력해주세요.");
		}
		if (end.isBefore(start)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "조회 종료일은 시작일 이후로 입력해주세요.");
		}
		if (end.isAfter(start.plusDays(6))) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "조회 기간은 시작일과 종료일을 포함하여 최대 7일입니다.");
		}
		String departmentId = ValidationUtil.isEmpty(deptId) || ValidationUtil.isEmpty(deptId.trim()) ? null : deptId.trim();
		
		String employeeNo = ValidationUtil.isEmpty(empno) ? null : empno.trim();
		employeeNo = ValidationUtil.isEmpty(employeeNo) ? null : employeeNo;
		
		List<AttendanceStatistic> statistics = !ValidationUtil.isEmpty(employeeNo)
				? attendanceRepository.findAttendanceDailyStatisticByEmployee(
						departmentId, employeeNo, strDt, finDt)
				: attendanceRepository.findAttendanceDailyStatisticByDepartment(
						departmentId, strDt, finDt);

		List<AttendanceStatisticHistoryDTO> history = attendanceRepository
				.findStatisticHistory(departmentId, employeeNo, strDt, finDt)
				.stream().map(item -> AttendanceStatisticHistoryDTO.builder()
						.targetDt(item.getWorkDt())
						.empno(item.getEmpno())
						.name(item.getName())
						.deptId(item.getDeptId())
						.deptNm(item.getDeptNm())
						.positionCd(item.getPositionCd())
						.status(item.getStatus())
						.build()).toList();

		List<AttendanceDailyStatisticDTO> dailyStatistic = statistics.stream()
				.map(statistic -> AttendanceDailyStatisticDTO.builder()
						.targetDt(statistic.getWorkDt())
						.empno(statistic.getEmpno())
						.deptId(statistic.getDeptId())
						.deptNm(statistic.getDeptNm())
						.count(statistic.getWorkCount())
						.build()).toList();

		return AttendanceStatisticDTO.builder()
				.work(dailyStatistic)
				.leave(List.of())
				.etc(List.of())
				.hist(history)
				.build();
	}
	
	public AttendanceDTO getAttendanceHistory(String empno) {
		String strDt = DateUtil.getDateTimeString(DateUtil.addDateTime(DateUtil.getDateTime(), -7), "yyyyMMdd");
		String finDt = DateUtil.getDateTimeString("yyyyMMdd");
		
		List<Attendance> result = attendanceRepository.findHistory(empno, strDt, finDt);
		
		//미퇴근기록 데이터 세팅
		AttendanceDTO dto = attendanceRepository.findOpenAttendance(empno)
				.map(this::toAttendanceDTO).orElseGet(() -> AttendanceDTO.builder().build());
		List<AttendanceDTO> history = new ArrayList<>();

		for (int i = 0; i < result.size(); i++) {
			Attendance attendance = result.get(i);
			AttendanceDTO historyDTO = toAttendanceDTO(attendance);
			//미퇴근기록이 없으면 마지막 근무일세팅
			if (dto.getAttendanceId() == null && i == 0) {
				dto.setAttendanceId(historyDTO.getAttendanceId());
				dto.setEmpno(historyDTO.getEmpno());
				dto.setName(historyDTO.getName());
				dto.setWorkDt(historyDTO.getWorkDt());
				dto.setCheckInDttm(historyDTO.getCheckInDttm());
				dto.setCheckOutDttm(historyDTO.getCheckOutDttm());
				dto.setTypeCd(historyDTO.getTypeCd());
				dto.setWorkTime(historyDTO.getWorkTime());
				dto.setOverTime(historyDTO.getOverTime());
			}

			history.add(historyDTO);
		}

		dto.setHist(history);
		
		//최근 7일간의 일자별 근무시간 내림차순
		Map<String, Long> statisticMap = new HashMap<String, Long>();
		
		history.forEach(item -> {
			String time = item.getWorkTime();
		    if (time == null) return;

		    long seconds =
		            Long.parseLong(time.substring(0, 2)) * 3600
		            + Long.parseLong(time.substring(2, 4)) * 60
		            + Long.parseLong(time.substring(4, 6));

		    statisticMap.merge(item.getWorkDt(), seconds, Long::sum);
		});
		
		//최근 7일간 껍데기생성 (없는 날짜도 표시하기 위함)
		List<Map<String, Object>> statisticList = new ArrayList<>();

		LocalDate start = LocalDate.parse(strDt, DateTimeFormatter.BASIC_ISO_DATE);
		LocalDate end = LocalDate.parse(finDt, DateTimeFormatter.BASIC_ISO_DATE);

		// 최신 날짜부터
		for (LocalDate date = end; !date.isBefore(start); date = date.minusDays(1)) {
		    String workDt = date.format(DateTimeFormatter.BASIC_ISO_DATE); //특수문자 제거 yyyymmdd
		    
		    if(ValidationUtil.isEmpty(statisticMap.get(workDt)) && ValidationUtil.isEquals(workDt, finDt)) continue;

		    Map<String, Object> map = new HashMap<>();
		    map.put("workDt", workDt);
		    map.put("dayOfWeek", DateUtil.getDayOfWeek(workDt, "short"));
		    map.put("workTimeSeconds", statisticMap.get(workDt));

		    statisticList.add(map);
		}
		
		dto.setWorkStatistic(statisticList);
		
		return dto;
	}

	private AttendanceDTO toAttendanceDTO(Attendance attendance) {
		return AttendanceDTO.builder()
				.attendanceId(attendance.getAttendanceId())
				.empno(attendance.getEmployee() != null ? attendance.getEmployee().getEmpno() : null)
				.name(attendance.getEmployee() != null ? attendance.getEmployee().getName() : null)
				.workDt(attendance.getWorkDt())
				.checkInDttm(attendance.getCheckInDttm() != null
						? DateUtil.getDateTimeString(attendance.getCheckInDttm(), "yyyyMMddHHmmss") : null)
				.checkOutDttm(attendance.getCheckOutDttm() != null
						? DateUtil.getDateTimeString(attendance.getCheckOutDttm(), "yyyyMMddHHmmss") : null)
				.typeCd(attendance.getTypeCd())
				.workTime(attendance.getWorkTime())
				.overTime(attendance.getOverTime())
				.build();
	}
	
	@Transactional
	public void insertAttendance(AttendanceDTO attendanceDTO) {
		Employee employee = employeeRepository.findById(attendanceDTO.getEmpno()).orElseThrow(ResourceNotFoundException::employee);
		if (attendanceRepository.existsOpenAttendance(employee.getEmpno())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 출근하셨습니다");
		}
		if (ValidationUtil.isEmpty(attendanceDTO.getWorkDt())) {
			OffsetDateTime checkIn = ValidationUtil.isEmpty(attendanceDTO.getCheckInDttm())
					? DateUtil.getDateTime()
					: DateUtil.getDateTime(attendanceDTO.getCheckInDttm(), "yyyyMMddHHmmss");
			attendanceDTO.setWorkDt(DateUtil.getDateTimeString(checkIn, "yyyyMMdd"));
		}
		attendanceRepository.save(Attendance.create(attendanceDTO, employee));
	}

	@Transactional
	public void updateAttendance(long id, AttendanceDTO attendanceDTO) {
		Attendance attendance = findAttendance(id);
		if (attendance.getCheckOutDttm() != null) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 퇴근하셨습니다");
		}
		OffsetDateTime checkIn = attendance.getCheckInDttm();
		OffsetDateTime checkOut = ValidationUtil.isEmpty(attendanceDTO.getCheckOutDttm())
				? DateUtil.getDateTime()
				: DateUtil.getDateTime(attendanceDTO.getCheckOutDttm(), "yyyyMMddHHmmss");
		if (checkIn == null || checkOut.isBefore(checkIn)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "출퇴근 시간을 확인해주세요.");
		}

		// 근무 구간에 점심시간 전체가 포함되는 날마다 1시간을 차감한다.
//		var zone = DateUtil.SEOUL_ZONE;
//		OffsetDateTime adjustedCheckOut = checkOut;
//		LocalDate lastDate = checkOut.atZoneSameInstant(zone).toLocalDate();
//		for (LocalDate date = checkIn.atZoneSameInstant(zone).toLocalDate();
//				!date.isAfter(lastDate); date = date.plusDays(1)) {
//			OffsetDateTime lunchStart = date.atTime(LocalTime.of(11, 30)).atZone(zone).toOffsetDateTime();
//			OffsetDateTime lunchEnd = date.atTime(LocalTime.of(13, 0)).atZone(zone).toOffsetDateTime();
//			
//			if (!checkIn.isAfter(lunchStart) && !checkOut.isBefore(lunchEnd)) {
//				adjustedCheckOut = adjustedCheckOut.minusHours(1);
//			}
//		}
		attendanceDTO.setCheckOutDttm(DateUtil.getDateTimeString(checkOut, "yyyyMMddHHmmss"));
		attendanceDTO.setWorkTime(DateUtil.diffDateTimeString(checkIn, checkOut));
		attendance.update(attendanceDTO, attendance.getEmployee());
	}

	@Transactional
	public void deleteAttendance(long id) {
		attendanceRepository.delete(findAttendance(id));
	}

	private Attendance findAttendance(long id) {
		return attendanceRepository.findById(id).orElseThrow(ResourceNotFoundException::attendance);
	}
	
}
