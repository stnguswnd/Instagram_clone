package com.instachat.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PostDTO {
    private Integer postId;
    private UserDTO user;
    private String content;
    private List<String> mediaUrls;
    private Integer likesCount;
    private Integer commentsCount;
    private List<CommentDTO> comments;
    private Boolean isLikedByCurrentUser;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Frontend compatibility aliases
    public Integer getId() { return postId; }
    public void setId(Integer id) { this.postId = id; }

    public Integer getUserId() { return user != null ? user.getUserId() : null; }
    public String getUserName() { return user != null ? user.getName() : null; }

    public String getMediaUrl() {
        return (mediaUrls != null && !mediaUrls.isEmpty()) ? mediaUrls.get(0) : null;
    }

    public Boolean getIsLiked() { return isLikedByCurrentUser; }
}
