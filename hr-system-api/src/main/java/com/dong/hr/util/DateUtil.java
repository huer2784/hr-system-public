package com.dong.hr.util;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

public class DateUtil {
	public static final ZoneId SEOUL_ZONE = ZoneId.of("Asia/Seoul");
	
	/**
	 * 현재시간
	 * */
	public static OffsetDateTime getDateTime() {
		return OffsetDateTime.now(SEOUL_ZONE);
	}
	
    /**
     * 문자열 -> OffsetDateTime
     */
    public static OffsetDateTime getDateTime(String dateTimeString, String format) {

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern(format);

        return LocalDateTime.parse(dateTimeString, formatter)
                .atZone(SEOUL_ZONE)
                .toOffsetDateTime();
    }
    
	/**
	 * 현재시간 원하는 포맷 -> 문자열
	 * */
	public static String getDateTimeString(String format) {
		return getDateTime().format(DateTimeFormatter.ofPattern(format));
	}
	
	
	/**
	 * 원하는 시간 포맷 -> 문자열
	 * dateTimeString : yyyyMMddHHmmss
	 * */
	public static String getDateTimeString(String dateTimeString, String format) {
		return getDateTime(dateTimeString, "yyyyMMddHHmmss").format(DateTimeFormatter.ofPattern(format));
	}
	
	/**
	 * OffsetDateTime -> 원하는 포맷문자열
	 * */
	public static String getDateTimeString(OffsetDateTime offsetDateTime, String format) {
		return offsetDateTime.atZoneSameInstant(SEOUL_ZONE).format(DateTimeFormatter.ofPattern(format));
	}
	
	public static OffsetDateTime addDateTime(OffsetDateTime offsetDateTime, int days) {
		return offsetDateTime.atZoneSameInstant(SEOUL_ZONE).plusDays(days).toOffsetDateTime();
	}

	/**
	 * yyyyMMdd 날짜의 한국어 요일 반환 (short: 월, full: 월요일)
	 */
	public static String getDayOfWeek(String date, String type) {
		TextStyle style;
		if ("short".equalsIgnoreCase(type)) {
			style = TextStyle.SHORT;
		} else if ("full".equalsIgnoreCase(type)) {
			style = TextStyle.FULL;
		} else {
			style = TextStyle.SHORT;
		}
		return LocalDate.parse(date, DateTimeFormatter.BASIC_ISO_DATE).getDayOfWeek().getDisplayName(style, Locale.KOREAN);
	}
	
	/**
	 * return : hhmmss
	 * */
	public static String diffDateTimeString(OffsetDateTime strDateTime, OffsetDateTime finDateTime) {
		Duration diff = Duration.between(strDateTime, finDateTime);

		long seconds = Math.abs(diff.getSeconds());
		String result = String.format("%s%02d%02d%02d",
		        diff.isNegative() ? "-" : "",
		        seconds / 3600,
		        (seconds % 3600) / 60,
		        seconds % 60);
		
		return result;
	}
	
	/**
	 * 두 날짜 사이의 일수
	 * */
	public static int diffDays(String strDt, String finDt) {
		LocalDate start = LocalDate.parse(strDt, DateTimeFormatter.BASIC_ISO_DATE);
		LocalDate end = LocalDate.parse(finDt, DateTimeFormatter.BASIC_ISO_DATE);
		return Math.toIntExact(ChronoUnit.DAYS.between(start, end));
	}
}
