package com.instachat.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.instachat.dto.MessageDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

@Component
@RequiredArgsConstructor
public class RedisMessageSubscriber implements MessageListener {

    private final SimpMessagingTemplate messagingTemplate;
    private final ObjectMapper objectMapper;

    /**
     * Handle messages received from Redis channels
     *
     * This subscriber listens to Redis pub/sub channels and forwards
     * messages to WebSocket clients via STOMP
     */
    @Override
    public void onMessage(Message message, byte[] pattern) {
        try {
            // Get the channel name (UTF-8 인코딩 명시)
            String channel = new String(message.getChannel(), StandardCharsets.UTF_8);
            String messageBody = new String(message.getBody(), StandardCharsets.UTF_8);

            System.out.println("📩 Received from Redis channel: " + channel);
            System.out.println("📩 Message body: " + messageBody);

            // Forward to WebSocket clients
            if (channel.startsWith("chatroom:")) {
                // Extract chatroom ID from channel name
                String chatroomId = channel.substring("chatroom:".length());
                
                // Parse as MessageDTO for proper type handling
                MessageDTO parsedMessage = objectMapper.readValue(messageBody, MessageDTO.class);
                
                String destination = "/topic/chatroom." + chatroomId;
                System.out.println("🔄 Broadcasting to WebSocket: " + destination);
                
                messagingTemplate.convertAndSend(destination, parsedMessage);
                
                System.out.println("✅ Message broadcasted successfully to chatroom " + chatroomId);
            } else {
                // For other channels, parse as generic object
                Object parsedMessage = objectMapper.readValue(messageBody, Object.class);
                messagingTemplate.convertAndSend("/topic/" + channel, parsedMessage);
            }

        } catch (Exception e) {
            System.err.println("❌ Error processing Redis message: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
