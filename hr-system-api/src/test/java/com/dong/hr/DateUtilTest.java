package com.dong.hr;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.TimeZone;

import org.junit.jupiter.api.Test;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;

import com.dong.hr.framework.config.TimeZoneConfig;
import com.dong.hr.util.DateUtil;

class DateUtilTest {
    @Test
    void calculatesDateDifference() {
        assertEquals(0, DateUtil.diffDays("20261117", "20261117"));
        assertEquals(2, DateUtil.diffDays("20261117", "20261119"));
        assertEquals(-2, DateUtil.diffDays("20261119", "20261117"));
        assertEquals(2, DateUtil.diffDays("20240228", "20240301"));
        assertEquals(1, DateUtil.diffDays("20261231", "20270101"));
    }

    @Test
    void formatsDatabaseUtcTimeInSeoul() {
        OffsetDateTime databaseTime = OffsetDateTime.parse("2026-10-24T11:39:41.779279Z");
        assertEquals("20261024203941", DateUtil.getDateTimeString(databaseTime, "yyyyMMddHHmmss"));
    }

    @Test
    void usesSeoulDateAcrossMidnight() {
        assertEquals("20261025", DateUtil.getDateTimeString(
                OffsetDateTime.parse("2026-10-24T15:30:00Z"), "yyyyMMdd"));
    }

    @Test
    void parsesSeoulTimeIndependentlyOfServerTimeZone() {
        TimeZone original = TimeZone.getDefault();
        try {
            TimeZone.setDefault(TimeZone.getTimeZone("America/New_York"));
            OffsetDateTime parsed = DateUtil.getDateTime("20261024203941", "yyyyMMddHHmmss");
            assertEquals(ZoneOffset.ofHours(9), parsed.getOffset());
            assertEquals("2026-10-24T11:39:41Z", parsed.toInstant().toString());
            assertEquals(ZoneOffset.ofHours(9), DateUtil.getDateTime().getOffset());
        } finally {
            TimeZone.setDefault(original);
        }
    }

    @Test
    void serializesOffsetDateTimeInSeoul() throws Exception {
        Jackson2ObjectMapperBuilder builder = new Jackson2ObjectMapperBuilder();
        new TimeZoneConfig().seoulDateTimeCustomizer().customize(builder);
        assertEquals("\"2026-10-24T20:39:41.779279+09:00\"",
                builder.build().writeValueAsString(OffsetDateTime.parse("2026-10-24T11:39:41.779279Z")));
    }

    @Test
    void durationDoesNotDependOnOffset() {
        assertEquals("090000", DateUtil.diffDateTimeString(
                OffsetDateTime.parse("2026-10-24T00:00:00Z"),
                OffsetDateTime.parse("2026-10-24T18:00:00+09:00")));
    }
}
