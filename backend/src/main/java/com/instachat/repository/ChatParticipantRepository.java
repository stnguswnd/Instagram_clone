package com.instachat.repository;

import com.instachat.entity.ChatParticipant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatParticipantRepository extends JpaRepository<ChatParticipant, Integer> {
    List<ChatParticipant> findByChatroomChatroomIdAndStatus(Integer chatroomId, ChatParticipant.ParticipantStatus status);
}
