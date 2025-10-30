package com.instachat.repository;

import com.instachat.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Integer> {
    List<Comment> findByPostPostIdOrderByCreatedAtAsc(Integer postId);
    List<Comment> findByPostPostIdAndParentCommentIsNullOrderByCreatedAtAsc(Integer postId);
}
