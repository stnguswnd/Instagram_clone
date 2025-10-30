package com.instachat.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)  // Redis 역직렬화 시 추가 필드 무시
public class MessageDTO {
    private Integer messageId;
    private Integer chatroomId;
    private UserDTO sender;
    private String content;
    private LocalDateTime sentAt;
    
    // 프론트엔드 호환성을 위한 필드 별칭들 (직렬화 시에만 사용)
    @JsonProperty("id")
    public Integer getId() {
        return messageId;
    }
    
    @JsonProperty("senderId")
    public Integer getSenderId() {
        return sender != null ? sender.getUserId() : null;
    }
    
    @JsonProperty("senderName")
    public String getSenderName() {
        return sender != null ? sender.getName() : null;
    }
    
    @JsonProperty("timestamp")
    public LocalDateTime getTimestamp() {
        return sentAt;
    }
}
