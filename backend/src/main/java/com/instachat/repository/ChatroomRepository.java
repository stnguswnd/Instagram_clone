package com.instachat.repository;

import com.instachat.entity.Chatroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatroomRepository extends JpaRepository<Chatroom, Integer> {

    @Query("SELECT DISTINCT c FROM Chatroom c " +
           "JOIN c.participants p " +
           "WHERE p.user.userId = :userId AND p.status = 'JOINED' " +
           "ORDER BY c.lastMessageTime DESC NULLS LAST")
    List<Chatroom> findChatroomsByUserId(@Param("userId") Integer userId);

    @Query("SELECT c FROM Chatroom c " +
           "JOIN FETCH c.participants p " +
           "WHERE c.chatroomId = :chatroomId")
    Chatroom findByIdWithParticipants(@Param("chatroomId") Integer chatroomId);
}
