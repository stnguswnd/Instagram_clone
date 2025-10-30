package com.instachat.config;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class RedisMessagePublisher {

    private final RedisTemplate<String, Object> redisTemplate;

    /**
     * Publish a message to a Redis channel
     *
     * @param channel The Redis channel name
     * @param message The message to publish
     */
    public void publish(String channel, Object message) {
        try {
            redisTemplate.convertAndSend(channel, message);
        } catch (Exception e) {
            System.err.println("Error publishing message to Redis channel '" + channel + "': " + e.getMessage());
        }
    }

    /**
     * Publish a chat message to a chatroom-specific channel
     *
     * @param chatroomId The chatroom ID
     * @param message The message to publish
     */
    public void publishChatMessage(Integer chatroomId, Object message) {
        String channel = "chatroom:" + chatroomId;
        publish(channel, message);
    }
}
