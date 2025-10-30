package com.instachat.service;

import com.instachat.dto.UserDTO;
import com.instachat.entity.Follow;
import com.instachat.entity.User;
import com.instachat.repository.FollowRepository;
import com.instachat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FollowService {

    private final FollowRepository followRepository;
    private final UserRepository userRepository;

    @Transactional
    public boolean toggleFollow(Integer senderId, Integer receiverId) {
        if (senderId.equals(receiverId)) {
            throw new IllegalArgumentException("Cannot follow yourself");
        }

        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new IllegalArgumentException("Sender not found with id: " + senderId));

        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new IllegalArgumentException("Receiver not found with id: " + receiverId));

        boolean exists = followRepository.existsBySenderUserIdAndReceiverUserId(senderId, receiverId);

        if (exists) {
            followRepository.deleteBySenderUserIdAndReceiverUserId(senderId, receiverId);
            return false; // unfollowed
        } else {
            Follow follow = Follow.builder()
                    .sender(sender)
                    .receiver(receiver)
                    .build();
            followRepository.save(follow);
            return true; // followed
        }
    }

    @Transactional(readOnly = true)
    public List<UserDTO> getFollowers(Integer userId) {
        List<Follow> follows = followRepository.findByReceiverUserId(userId);
        return follows.stream()
                .map(follow -> convertToDTO(follow.getSender()))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UserDTO> getFollowing(Integer userId) {
        List<Follow> follows = followRepository.findBySenderUserId(userId);
        return follows.stream()
                .map(follow -> convertToDTO(follow.getReceiver()))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public boolean isFollowing(Integer senderId, Integer receiverId) {
        return followRepository.existsBySenderUserIdAndReceiverUserId(senderId, receiverId);
    }

    @Transactional(readOnly = true)
    public Map<String, Integer> getFollowCounts(Integer userId) {
        int followersCount = followRepository.findByReceiverUserId(userId).size();
        int followingCount = followRepository.findBySenderUserId(userId).size();
        
        return Map.of(
            "followersCount", followersCount,
            "followingCount", followingCount
        );
    }

    private UserDTO convertToDTO(User user) {
        return UserDTO.builder()
                .userId(user.getUserId())
                .name(user.getName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .profileImage(user.getProfileImage())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
