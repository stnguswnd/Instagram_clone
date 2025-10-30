package com.instachat.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateChatroomRequest {

    @NotNull(message = "Participant IDs cannot be null")
    private List<Integer> participantIds = new ArrayList<>();

    @JsonProperty("name")  // 프론트엔드 호환성 (name 필드를 customName으로 매핑)
    private String customName; // Optional custom name for group chats
}
