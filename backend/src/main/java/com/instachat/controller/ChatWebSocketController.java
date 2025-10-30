package com.instachat.controller;

import com.instachat.config.RedisMessagePublisher;
import com.instachat.dto.MessageDTO;
import com.instachat.dto.SendMessageRequest;
import com.instachat.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {

    private final MessageService messageService;
    private final RedisMessagePublisher redisPublisher;

    /**
     * Handle messages sent from clients through WebSocket
     * Endpoint: /app/chat.send
     *
     * Expected payload format:
     * {
     *   "senderId": 1,
     *   "chatroomId": 10,
     *   "content": "Hello, world!"
     * }
     */
    @MessageMapping("/chat.send")
    public void sendMessage(@Payload SendMessageRequest request) {
        try {
            System.out.println("📩 [WebSocket] Received message request:");
            System.out.println("  - Chatroom ID: " + request.getChatroomId());
            System.out.println("  - Sender ID: " + request.getSenderId());
            System.out.println("  - Content: " + request.getContent());

            // Save message to database and Elasticsearch
            MessageDTO message = messageService.sendMessage(request.getSenderId(), request);
            System.out.println("✅ [DB] Message saved with ID: " + message.getMessageId());

            // Publish message to Redis (for multi-server support)
            // Redis will broadcast to all connected servers
            redisPublisher.publishChatMessage(request.getChatroomId(), message);

            System.out.println("✅ [Redis] Message published to channel: chatroom:" + request.getChatroomId());
            System.out.println("📤 [Redis] Published message: " + message);
        } catch (Exception e) {
            // Log error and optionally send error message back
            System.err.println("❌ [Error] Failed to send message: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
