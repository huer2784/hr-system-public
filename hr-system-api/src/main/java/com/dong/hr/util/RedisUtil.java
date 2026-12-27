package com.dong.hr.util;

import java.time.Duration;
import java.util.List;
import java.util.Map;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class RedisUtil {
    private final StringRedisTemplate redisTemplate;
    
    //find redis key and remove
    private static final DefaultRedisScript<Long> DELETE_IF_VALUE_MATCHES = new DefaultRedisScript<>("""
                if redis.call('GET', KEYS[1]) == ARGV[1] then
                    return redis.call('DEL', KEYS[1])
                end
                return 0
                """, Long.class);
    
    public Map<String, String> getHashEntries(String key) {
    	return redisTemplate.<String, String>opsForHash().entries(key);
    }

    public String getHashValue(String key, String field) {
    	return redisTemplate.<String, String>opsForHash().get(key, field);
    }
    
    public void setHash(String key, Map<String, String> values, Duration ttl) {
    	redisTemplate.<String, String>opsForHash().putAll(key, values);
    	redisTemplate.expire(key, ttl);
    }

    public void set(String key, String value, Duration ttl) {
        redisTemplate.opsForValue().set(key, value, ttl);
    }

    public String get(String key) {
        return redisTemplate.opsForValue().get(key);
    }
    
    public boolean delete(String key) {
        return Boolean.TRUE.equals(redisTemplate.delete(key));
    }
    
    public void deleteIfValueMatches(String key, String expectedValue) {
        redisTemplate.execute(DELETE_IF_VALUE_MATCHES, List.of(key), expectedValue);
    }
}
