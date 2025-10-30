package com.instachat.repository;

import com.instachat.entity.Like;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LikeRepository extends JpaRepository<Like, Integer> {
    Optional<Like> findByPostPostIdAndUserUserId(Integer postId, Integer userId);
    boolean existsByPostPostIdAndUserUserId(Integer postId, Integer userId);
    void deleteByPostPostIdAndUserUserId(Integer postId, Integer userId);
    long countByPostPostId(Integer postId);
}
