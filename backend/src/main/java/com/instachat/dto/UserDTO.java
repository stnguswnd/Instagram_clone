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
public class UserDTO {
    @JsonProperty("userId")
    private Integer userId;
    
    private String name;
    private String email;
    private String phoneNumber;
    private String profileImage;
    private LocalDateTime createdAt;
    
    // Alias for frontend compatibility
    @JsonProperty("id")
    public Integer getId() {
        return userId;
    }
    
    public void setId(Integer id) {
        this.userId = id;
    }
}
