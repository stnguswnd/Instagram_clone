package com.instachat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SendMessageRequest {

    @NotNull(message = "Sender ID is required")
    private Integer senderId;

    @NotNull(message = "Chatroom ID is required")
    private Integer chatroomId;

    @NotBlank(message = "Content cannot be blank")
    private String content;
}
