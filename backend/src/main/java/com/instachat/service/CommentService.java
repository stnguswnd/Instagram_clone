package com.instachat.service;

import com.instachat.dto.CommentDTO;
import com.instachat.dto.UserDTO;
import com.instachat.entity.Comment;
import com.instachat.entity.Post;
import com.instachat.entity.User;
import com.instachat.repository.CommentRepository;
import com.instachat.repository.PostRepository;
import com.instachat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<CommentDTO> getCommentsByPostId(Integer postId) {
        // 최상위 댓글만 가져오기 (parentComment가 null인 것들)
        List<Comment> comments = commentRepository.findByPostPostIdAndParentCommentIsNullOrderByCreatedAtAsc(postId);
        return comments.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public CommentDTO createComment(Integer postId, Integer userId, String content, Integer parentCommentId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with id: " + postId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));

        Comment.CommentBuilder commentBuilder = Comment.builder()
                .post(post)
                .user(user)
                .content(content);

        if (parentCommentId != null) {
            Comment parentComment = commentRepository.findById(parentCommentId)
                    .orElseThrow(() -> new IllegalArgumentException("Parent comment not found with id: " + parentCommentId));
            commentBuilder.parentComment(parentComment);
        }

        Comment comment = commentBuilder.build();
        comment = commentRepository.save(comment);

        return convertToDTO(comment);
    }

    @Transactional
    public void deleteComment(Integer commentId, Integer userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Comment not found with id: " + commentId));

        // 댓글 작성자만 삭제 가능
        if (!comment.getUser().getUserId().equals(userId)) {
            throw new IllegalArgumentException("You are not authorized to delete this comment");
        }

        // Post와의 관계를 명시적으로 제거
        Post post = comment.getPost();
        if (post != null && post.getComments() != null) {
            post.getComments().remove(comment);
        }

        // 대댓글이 있는 경우 모두 삭제됨 (Comment 엔티티의 CascadeType.ALL 설정으로 자동 처리)
        commentRepository.delete(comment);
    }

    private CommentDTO convertToDTO(Comment comment) {
        UserDTO userDTO = UserDTO.builder()
                .userId(comment.getUser().getUserId())
                .name(comment.getUser().getName())
                .email(comment.getUser().getEmail())
                .profileImage(comment.getUser().getProfileImage())
                .build();

        List<CommentDTO> replies = comment.getReplies().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return CommentDTO.builder()
                .commentId(comment.getCommentId())
                .postId(comment.getPost().getPostId())
                .user(userDTO)
                .parentCommentId(comment.getParentComment() != null ? comment.getParentComment().getCommentId() : null)
                .content(comment.getContent())
                .replies(replies)
                .createdAt(comment.getCreatedAt())
                .updatedAt(comment.getUpdatedAt())
                .build();
    }
}
