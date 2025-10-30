package com.instachat.service;

import com.instachat.dto.MessageDTO;
import com.instachat.dto.SendMessageRequest;
import com.instachat.dto.UserDTO;
import com.instachat.entity.Chatroom;
import com.instachat.entity.Message;
import com.instachat.entity.User;
import com.instachat.repository.ChatroomRepository;
import com.instachat.repository.MessageRepository;
import com.instachat.repository.MessageSearchRepository;
import com.instachat.repository.UserRepository;
import com.instachat.search.MessageSearch;
import org.springframework.beans.factory.annotation.Autowired;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    @Autowired(required = false)
    private MessageSearchRepository messageSearchRepository;
    private final ChatroomRepository chatroomRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<MessageDTO> getMessagesByChatroomId(Integer chatroomId) {
        List<Message> messages = messageRepository.findByChatroomChatroomIdOrderBySentAtAsc(chatroomId);
        return messages.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public MessageDTO sendMessage(Integer senderId, SendMessageRequest request) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new IllegalArgumentException("Sender not found with id: " + senderId));

        Chatroom chatroom = chatroomRepository.findById(request.getChatroomId())
                .orElseThrow(() -> new IllegalArgumentException("Chatroom not found with id: " + request.getChatroomId()));

        Message message = Message.builder()
                .chatroom(chatroom)
                .sender(sender)
                .content(request.getContent())
                .build();

        message = messageRepository.save(message);

        // 비동기로 Elasticsearch 인덱싱 (메시지 전송 속도 향상)
        indexMessageAsync(message);

        // Update chatroom's last message
        chatroom.setLastMessage(request.getContent());
        chatroom.setLastMessageTime(message.getSentAt());
        chatroomRepository.save(chatroom);

        return convertToDTO(message);
    }

    @Transactional(readOnly = true)
    public List<MessageDTO> searchMessages(String keyword) {
        // Elasticsearch 우선 사용, 실패 시 DB fallback
        if (messageSearchRepository != null) {
            try {
                var docs = messageSearchRepository.findByContentContaining(keyword);
                var ids = docs.stream().map(MessageSearch::getMessageId).toList();
                List<Message> messages = messageRepository.findAllById(ids);
                return messages.stream()
                        .map(this::convertToDTO)
                        .collect(Collectors.toList());
            } catch (Exception e) {
                System.err.println("Elasticsearch search failed, falling back to database: " + e.getMessage());
            }
        }
        
        // Fallback: 데이터베이스 검색
        List<Message> messages = messageRepository.searchByContentContaining(keyword);
        return messages.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * 비동기로 Elasticsearch에 메시지 인덱싱
     * 채팅 메시지 전송 속도를 빠르게 하기 위해 별도 스레드에서 처리
     */
    @Async
    public void indexMessageAsync(Message message) {
        if (messageSearchRepository != null) {
            try {
                MessageSearch doc = MessageSearch.builder()
                        .messageId(message.getMessageId())
                        .chatroomId(message.getChatroom().getChatroomId())
                        .senderId(message.getSender().getUserId())
                        .content(message.getContent())
                        .sentAt(message.getSentAt())
                        .build();
                messageSearchRepository.save(doc);
                System.out.println("✅ Message indexed in Elasticsearch (async): ID=" + message.getMessageId());
            } catch (Exception e) {
                System.err.println("❌ Failed to index message in Elasticsearch: " + e.getMessage());
            }
        }
    }

    private MessageDTO convertToDTO(Message message) {
        UserDTO senderDTO = UserDTO.builder()
                .userId(message.getSender().getUserId())
                .name(message.getSender().getName())
                .email(message.getSender().getEmail())
                .profileImage(message.getSender().getProfileImage())
                .build();

        return MessageDTO.builder()
                .messageId(message.getMessageId())
                .chatroomId(message.getChatroom().getChatroomId())
                .sender(senderDTO)
                .content(message.getContent())
                .sentAt(message.getSentAt())
                .build();
    }
}
