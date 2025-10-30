package com.instachat.controller;

import com.instachat.dto.ChatroomDTO;
import com.instachat.dto.CreateChatroomRequest;
import com.instachat.dto.MessageDTO;
import com.instachat.security.JwtUtil;
import com.instachat.service.ChatService;
import com.instachat.service.MessageService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chatrooms")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ChatController {

    private final ChatService chatService;
    private final MessageService messageService;
    private final JwtUtil jwtUtil;

    private Integer getUserIdFromRequest(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                return jwtUtil.getUserIdFromToken(token);
            } catch (Exception e) {
                return null;
            }
        }
        return null;
    }

    @GetMapping
    public ResponseEntity<List<ChatroomDTO>> getChatrooms(HttpServletRequest request) {
        Integer userId = getUserIdFromRequest(request);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<ChatroomDTO> chatrooms = chatService.getChatroomsByUserId(userId);
        return ResponseEntity.ok(chatrooms);
    }

    @PostMapping
    public ResponseEntity<ChatroomDTO> createChatroom(
            @Valid @RequestBody CreateChatroomRequest requestBody,
            HttpServletRequest request) {
        try {
            Integer creatorId = getUserIdFromRequest(request);
            if (creatorId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }
            ChatroomDTO chatroom = chatService.createChatroom(creatorId, requestBody);
            return ResponseEntity.status(HttpStatus.CREATED).body(chatroom);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ChatroomDTO> updateChatroomName(
            @PathVariable Integer id,
            @RequestBody Map<String, Object> requestBody,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromRequest(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            String newName = (String) requestBody.get("name");
            if (newName == null || newName.trim().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
            }

            ChatroomDTO chatroom = chatService.updateChatroomName(id, newName, userId);
            return ResponseEntity.ok(chatroom);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/{id}/messages")
    public ResponseEntity<List<MessageDTO>> getMessages(@PathVariable Integer id) {
        List<MessageDTO> messages = messageService.getMessagesByChatroomId(id);
        return ResponseEntity.ok(messages);
    }
}
