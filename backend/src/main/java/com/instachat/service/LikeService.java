package com.instachat.service;

import com.instachat.entity.Like;
import com.instachat.entity.Post;
import com.instachat.entity.User;
import com.instachat.repository.LikeRepository;
import com.instachat.repository.PostRepository;
import com.instachat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class LikeService {

    private final LikeRepository likeRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;

    @Transactional
    public boolean toggleLike(Integer postId, Integer userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with id: " + postId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));

        boolean exists = likeRepository.existsByPostPostIdAndUserUserId(postId, userId);

        if (exists) {
            likeRepository.deleteByPostPostIdAndUserUserId(postId, userId);
            return false; // unliked
        } else {
            Like like = Like.builder()
                    .post(post)
                    .user(user)
                    .build();
            likeRepository.save(like);
            return true; // liked
        }
    }
}
