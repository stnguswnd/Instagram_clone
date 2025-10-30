package com.instachat.service;

import com.instachat.dto.CommentDTO;
import com.instachat.dto.PostDTO;
import com.instachat.dto.UserDTO;
import com.instachat.entity.Comment;
import com.instachat.entity.Media;
import com.instachat.entity.Post;
import com.instachat.entity.User;
import com.instachat.repository.LikeRepository;
import com.instachat.repository.PostRepository;
import com.instachat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final LikeRepository likeRepository;

    @Transactional(readOnly = true)
    public List<PostDTO> getAllPosts(Integer currentUserId) {
        List<Post> posts = postRepository.findAllWithUserAndMedia();
        return posts.stream()
                .map(post -> convertToDTO(post, currentUserId))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PostDTO> getUserPosts(Integer userId) {
        List<Post> posts = postRepository.findByUserUserIdOrderByCreatedAtDesc(userId);
        return posts.stream()
                .map(post -> convertToDTO(post, userId))
                .collect(Collectors.toList());
    }

    @Transactional
    public PostDTO createPost(Integer userId, String content, List<String> mediaUrls) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));

        Post post = Post.builder()
                .user(user)
                .content(content)
                .build();

        post = postRepository.save(post);

        if (mediaUrls != null && !mediaUrls.isEmpty()) {
            Post finalPost = post;
            List<Media> mediaList = mediaUrls.stream()
                    .map(url -> Media.builder()
                            .post(finalPost)
                            .mediaUrl(url)
                            .mediaType(Media.MediaType.image) // 기본값으로 image 설정
                            .build())
                    .collect(Collectors.toList());
            post.getMediaList().addAll(mediaList);
            post = postRepository.save(post);
        }

        return convertToDTO(post, userId);
    }

    @Transactional
    public void deletePost(Integer postId, Integer userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with id: " + postId));

        if (!post.getUser().getUserId().equals(userId)) {
            throw new IllegalArgumentException("You are not authorized to delete this post");
        }

        postRepository.delete(post);
    }

    private PostDTO convertToDTO(Post post, Integer currentUserId) {
        UserDTO userDTO = UserDTO.builder()
                .userId(post.getUser().getUserId())
                .name(post.getUser().getName())
                .email(post.getUser().getEmail())
                .profileImage(post.getUser().getProfileImage())
                .build();

        List<String> mediaUrls = post.getMediaList().stream()
                .map(Media::getMediaUrl)
                .collect(Collectors.toList());

        long likesCount = likeRepository.countByPostPostId(post.getPostId());
        boolean isLikedByCurrentUser = currentUserId != null &&
                likeRepository.existsByPostPostIdAndUserUserId(post.getPostId(), currentUserId);

            // Convert comments to DTOs (최상위 댓글만)
            List<CommentDTO> commentDTOs = post.getComments() != null
                    ? post.getComments().stream()
                            .filter(comment -> comment.getParentComment() == null)
                            .map(this::convertCommentToDTO)
                            .collect(Collectors.toList())
                    : new ArrayList<>();

        return PostDTO.builder()
                .postId(post.getPostId())
                .user(userDTO)
                .content(post.getContent())
                .mediaUrls(mediaUrls)
                .likesCount((int) likesCount)
                .commentsCount(commentDTOs.size())
                .comments(commentDTOs)
                .isLikedByCurrentUser(isLikedByCurrentUser)
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .build();
    }

    private CommentDTO convertCommentToDTO(Comment comment) {
        UserDTO userDTO = UserDTO.builder()
                .userId(comment.getUser().getUserId())
                .name(comment.getUser().getName())
                .email(comment.getUser().getEmail())
                .profileImage(comment.getUser().getProfileImage())
                .build();

        // 대댓글 재귀적으로 변환
        List<CommentDTO> replies = comment.getReplies() != null
                ? comment.getReplies().stream()
                        .map(this::convertCommentToDTO)
                        .collect(Collectors.toList())
                : new ArrayList<>();

        return CommentDTO.builder()
                .commentId(comment.getCommentId())
                .postId(comment.getPost().getPostId())
                .user(userDTO)
                .parentCommentId(comment.getParentComment() != null ? comment.getParentComment().getCommentId() : null)
                .content(comment.getContent())
                .replies(replies)
                .createdAt(comment.getCreatedAt())
                .build();
    }
}
