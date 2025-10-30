package com.instachat.repository;

import com.instachat.entity.Follow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FollowRepository extends JpaRepository<Follow, Integer> {
    Optional<Follow> findBySenderUserIdAndReceiverUserId(Integer senderId, Integer receiverId);
    boolean existsBySenderUserIdAndReceiverUserId(Integer senderId, Integer receiverId);
    void deleteBySenderUserIdAndReceiverUserId(Integer senderId, Integer receiverId);
    List<Follow> findBySenderUserId(Integer senderId);
    List<Follow> findByReceiverUserId(Integer receiverId);
    long countBySenderUserId(Integer senderId);
    long countByReceiverUserId(Integer receiverId);
}
