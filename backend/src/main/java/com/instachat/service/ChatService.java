package com.instachat.service;

import com.instachat.dto.ChatroomDTO;
import com.instachat.dto.CreateChatroomRequest;
import com.instachat.dto.UserDTO;
import com.instachat.entity.ChatParticipant;
import com.instachat.entity.Chatroom;
import com.instachat.entity.User;
import com.instachat.repository.ChatParticipantRepository;
import com.instachat.repository.ChatroomRepository;
import com.instachat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatroomRepository chatroomRepository;
    private final ChatParticipantRepository chatParticipantRepository;
    private final UserRepository userRepository;

    @Transactional
    public ChatroomDTO createChatroom(Integer creatorId, CreateChatroomRequest request) {
        System.out.println("🔥 Creating chatroom - Creator ID: " + creatorId);
        System.out.println("🔥 Participant IDs from request: " + request.getParticipantIds());
        System.out.println("🔥 Custom name: " + request.getCustomName());
        
        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new IllegalArgumentException("Creator not found with id: " + creatorId));

        // Start with creator
        List<User> participants = new ArrayList<>();
        participants.add(creator);

        // Add other participants if provided
        if (request.getParticipantIds() != null && !request.getParticipantIds().isEmpty()) {
            for (Integer participantId : request.getParticipantIds()) {
                // Skip if it's the creator (avoid duplicates)
                if (!participantId.equals(creatorId)) {
                    User participant = userRepository.findById(participantId)
                            .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + participantId));
                    participants.add(participant);
                    System.out.println("✅ Added participant: " + participant.getName() + " (ID: " + participant.getUserId() + ")");
                }
            }
        }

        System.out.println("🔥 Total participants: " + participants.size());

        // Validate minimum participants (at least 2 for a chat)
        if (participants.size() < 2) {
            throw new IllegalArgumentException("At least one other participant is required to create a chatroom");
        }

        // Determine if it's a group chat
        boolean isGroup = participants.size() > 2;

        // Generate chatroom name
        String chatroomName;
        if (request.getCustomName() != null && !request.getCustomName().trim().isEmpty()) {
            // Use custom name if provided
            chatroomName = request.getCustomName().trim();
        } else if (isGroup) {
            // For group chats: "A 외 n명" format
            String firstUserName = participants.get(0).getName();
            int othersCount = participants.size() - 1;
            chatroomName = firstUserName + " 외 " + othersCount + "명";
        } else {
            // For 1:1 chats: use the other person's name
            chatroomName = participants.stream()
                    .filter(u -> !u.getUserId().equals(creatorId))
                    .findFirst()
                    .map(User::getName)
                    .orElse(creator.getName()); // Fallback to creator's name if only one participant
        }

        // Create chatroom
        Chatroom chatroom = Chatroom.builder()
                .creator(creator)
                .name(chatroomName)
                .isGroup(isGroup)
                .build();

        chatroom = chatroomRepository.save(chatroom);
        System.out.println("✅ Chatroom saved - ID: " + chatroom.getChatroomId() + ", Name: " + chatroom.getName() + ", IsGroup: " + chatroom.getIsGroup());

        // Add participants
        for (User participant : participants) {
            ChatParticipant chatParticipant = ChatParticipant.builder()
                    .chatroom(chatroom)
                    .user(participant)
                    .status(ChatParticipant.ParticipantStatus.JOINED)
                    .build();
            chatParticipantRepository.save(chatParticipant);
            System.out.println("✅ Saved ChatParticipant - User: " + participant.getName() + " (ID: " + participant.getUserId() + ") to Chatroom ID: " + chatroom.getChatroomId());
        }

        System.out.println("🎉 Chatroom creation completed - ID: " + chatroom.getChatroomId());
        return convertToDTO(chatroom);
    }

    @Transactional
    public ChatroomDTO updateChatroomName(Integer chatroomId, String newName, Integer userId) {
        Chatroom chatroom = chatroomRepository.findById(chatroomId)
                .orElseThrow(() -> new IllegalArgumentException("Chatroom not found with id: " + chatroomId));

        // Verify user is a participant
        List<ChatParticipant> participants = chatParticipantRepository
                .findByChatroomChatroomIdAndStatus(chatroomId, ChatParticipant.ParticipantStatus.JOINED);

        boolean isParticipant = participants.stream()
                .anyMatch(p -> p.getUser().getUserId().equals(userId));

        if (!isParticipant) {
            throw new IllegalArgumentException("You are not a participant of this chatroom");
        }

        chatroom.setName(newName);
        chatroom = chatroomRepository.save(chatroom);

        return convertToDTO(chatroom);
    }

    @Transactional(readOnly = true)
    public List<ChatroomDTO> getChatroomsByUserId(Integer userId) {
        System.out.println("🔍 Fetching chatrooms for user ID: " + userId);
        List<Chatroom> chatrooms = chatroomRepository.findChatroomsByUserId(userId);
        System.out.println("📋 Found " + chatrooms.size() + " chatrooms for user ID: " + userId);
        
        for (Chatroom chatroom : chatrooms) {
            System.out.println("  - Chatroom ID: " + chatroom.getChatroomId() + ", Name: " + chatroom.getName());
        }
        
        return chatrooms.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private ChatroomDTO convertToDTO(Chatroom chatroom) {
        List<ChatParticipant> participants = chatParticipantRepository
                .findByChatroomChatroomIdAndStatus(chatroom.getChatroomId(), ChatParticipant.ParticipantStatus.JOINED);

        List<UserDTO> participantDTOs = participants.stream()
                .map(p -> UserDTO.builder()
                        .userId(p.getUser().getUserId())
                        .name(p.getUser().getName())
                        .email(p.getUser().getEmail())
                        .profileImage(p.getUser().getProfileImage())
                        .build())
                .collect(Collectors.toList());

        return ChatroomDTO.builder()
                .chatroomId(chatroom.getChatroomId())
                .name(chatroom.getName())
                .isGroup(chatroom.getIsGroup())
                .participants(participantDTOs)
                .lastMessage(chatroom.getLastMessage())
                .lastMessageTime(chatroom.getLastMessageTime())
                .createdAt(chatroom.getCreatedAt())
                .build();
    }
}
