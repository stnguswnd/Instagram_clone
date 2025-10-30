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
public class CommentDTO {
    private Integer commentId;
    private Integer postId;
    private UserDTO user;
    private Integer parentCommentId;
    private String content;
    private List<CommentDTO> replies;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Frontend compatibility aliases
    public Integer getId() { return commentId; }
    public void setId(Integer id) { this.commentId = id; }

    public String getUserName() { return user != null ? user.getName() : null; }
}
