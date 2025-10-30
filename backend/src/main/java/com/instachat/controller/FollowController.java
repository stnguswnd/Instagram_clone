package com.instachat.controller;

import com.instachat.dto.UserDTO;
import com.instachat.security.JwtUtil;
import com.instachat.service.FollowService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FollowController {

    private final FollowService followService;
    private final JwtUtil jwtUtil;

    private Integer getUserIdFromRequest(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                return jwtUtil.getUserIdFromToken(token);
            } catch (Exception e) {
                return null;
            }
        }
        return null;
    }

    @PostMapping("/{userId}/follow")
    public ResponseEntity<Map<String, Object>> toggleFollow(
            @PathVariable Integer userId,
            HttpServletRequest request) {
        try {
            Integer currentUserId = getUserIdFromRequest(request);
            if (currentUserId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            boolean followed = followService.toggleFollow(currentUserId, userId);
            Map<String, Integer> counts = followService.getFollowCounts(userId);
            
            return ResponseEntity.ok(Map.of(
                "followed", followed,
                "followersCount", counts.get("followersCount"),
                "followingCount", counts.get("followingCount")
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/{userId}/follow-status")
    public ResponseEntity<Map<String, Object>> getFollowStatus(
            @PathVariable Integer userId,
            HttpServletRequest request) {
        try {
            Integer currentUserId = getUserIdFromRequest(request);
            if (currentUserId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            boolean isFollowing = followService.isFollowing(currentUserId, userId);
            Map<String, Integer> counts = followService.getFollowCounts(userId);
            
            return ResponseEntity.ok(Map.of(
                "isFollowing", isFollowing,
                "followersCount", counts.get("followersCount"),
                "followingCount", counts.get("followingCount")
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/{userId}/followers")
    public ResponseEntity<List<UserDTO>> getFollowers(@PathVariable Integer userId) {
        List<UserDTO> followers = followService.getFollowers(userId);
        return ResponseEntity.ok(followers);
    }

    @GetMapping("/{userId}/following")
    public ResponseEntity<List<UserDTO>> getFollowing(@PathVariable Integer userId) {
        List<UserDTO> following = followService.getFollowing(userId);
        return ResponseEntity.ok(following);
    }
}
