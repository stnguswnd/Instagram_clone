package com.instachat.controller;

import com.instachat.dto.MessageDTO;
import com.instachat.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MessageController {

    private final MessageService messageService;

    @GetMapping("/search")
    public ResponseEntity<List<MessageDTO>> searchMessages(@RequestParam(required = false) String q) {
        if (q == null || q.trim().isEmpty()) {
            return ResponseEntity.ok(new ArrayList<>());
        }
        try {
            List<MessageDTO> messages = messageService.searchMessages(q);
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            return ResponseEntity.ok(new ArrayList<>());
        }
    }
}
