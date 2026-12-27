package com.dong.hr.framework.config;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.TimeZone;

import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.dong.hr.util.DateUtil;
import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;

import jakarta.annotation.PostConstruct;

@Configuration
public class TimeZoneConfig {
    @PostConstruct
    public void configureDefaultTimeZone() {
        TimeZone.setDefault(TimeZone.getTimeZone(DateUtil.SEOUL_ZONE));
    }

    @Bean
    public Jackson2ObjectMapperBuilderCustomizer seoulDateTimeCustomizer() {
        return builder -> builder
                .timeZone(TimeZone.getTimeZone(DateUtil.SEOUL_ZONE))
                .serializerByType(OffsetDateTime.class, new JsonSerializer<OffsetDateTime>() {
                    @Override
                    public void serialize(OffsetDateTime value, JsonGenerator generator,
                            SerializerProvider serializers) throws IOException {
                        generator.writeString(value.atZoneSameInstant(DateUtil.SEOUL_ZONE)
                                .format(DateTimeFormatter.ISO_OFFSET_DATE_TIME));
                    }
                });
    }
}
