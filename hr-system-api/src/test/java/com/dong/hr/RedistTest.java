package com.dong.hr;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.data.redis.DataRedisTest;
import org.springframework.context.annotation.Import;

import com.dong.hr.util.RedisUtil;

@DataRedisTest
@Import(RedisUtil.class)
public class RedistTest {

    @Autowired
    private RedisUtil redisUtil;

    @Test
    void setAndGet() {
    }
}
