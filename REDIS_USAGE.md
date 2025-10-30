# Redis 사용 현황 분석

## 📋 개요

InstaChat 프로젝트에서 Redis는 **설정되어 있지만 현재 활성화되지 않은 상태**입니다.

---

## 🔧 Redis 설정 현황

### 1. **`RedisConfig.java`** - Redis 연결 및 기본 설정
**위치**: `backend/src/main/java/com/instachat/config/RedisConfig.java`

#### 주요 설정
- **연결 정보**:
  - 호스트: `localhost` (기본값)
  - 포트: `6379` (기본값)
  - 연결 팩토리: `LettuceConnectionFactory` 사용

- **RedisTemplate 설정**:
  - Key 직렬화: `StringRedisSerializer` (String 형식)
  - Value 직렬화: `GenericJackson2JsonRedisSerializer` (JSON 형식)
  - Hash Key/Value도 동일한 직렬화 방식 사용

- **RedisMessageListenerContainer**:
  - Pub/Sub 메시지 수신을 위한 컨테이너 설정

```java
@Bean
public RedisConnectionFactory redisConnectionFactory() {
    RedisStandaloneConfiguration config = new RedisStandaloneConfiguration();
    config.setHostName(redisHost);  // localhost
    config.setPort(redisPort);      // 6379
    return new LettuceConnectionFactory(config);
}
```

---

### 2. **`RedisMessagePublisher.java`** - Redis Pub/Sub 발행자
**위치**: `backend/src/main/java/com/instachat/config/RedisMessagePublisher.java`

#### 기능
- Redis 채널에 메시지를 발행 (Publish)
- 채팅 메시지를 특정 채팅방 채널로 전송

#### 주요 메서드
| 메서드 | 설명 |
|--------|------|
| `publish(String channel, Object message)` | 범용 메시지 발행 |
| `publishChatMessage(Integer chatroomId, Object message)` | 채팅방별 메시지 발행 (`chatroom:{id}` 채널) |

```java
public void publishChatMessage(Integer chatroomId, Object message) {
    String channel = "chatroom:" + chatroomId;
    publish(channel, message);
}
```

---

### 3. **`RedisMessageSubscriber.java`** - Redis Pub/Sub 구독자
**위치**: `backend/src/main/java/com/instachat/config/RedisMessageSubscriber.java`

#### 기능
- Redis 채널에서 메시지를 수신 (Subscribe)
- 수신한 메시지를 WebSocket을 통해 클라이언트에 전달

#### 메시지 흐름
```
Redis Channel (chatroom:8) 
  ↓ 
RedisMessageSubscriber 
  ↓ 
WebSocket (/topic/chatroom.8) 
  ↓ 
Frontend Clients
```

---

## ✅ 현재 사용 상태: **활성화됨**

### Redis Pub/Sub 활성화 완료

1. **ChatWebSocketController**에서 **RedisMessagePublisher** 사용:
```java
// Publish message to Redis (for multi-server support)
redisPublisher.publishChatMessage(request.getChatroomId(), message);
```

2. **RedisConfig**에 **MessageListenerAdapter** 설정:
```java
container.addMessageListener(messageListenerAdapter, new PatternTopic("chatroom:*"));
```

3. **RedisMessageSubscriber**가 메시지 수신 후 WebSocket으로 전달:
```java
messagingTemplate.convertAndSend("/topic/chatroom." + chatroomId, parsedMessage);
```

---

## 🔄 현재 채팅 메시지 흐름 (Redis Pub/Sub 사용)

```
Client A (WebSocket - Server 1)
  ↓ /app/chat.send
ChatWebSocketController (Server 1)
  ↓ messageService.sendMessage()
MySQL + Elasticsearch 저장
  ↓ redisPublisher.publishChatMessage()
Redis Pub/Sub (chatroom:8)
  ↙                    ↘
Server 1              Server 2
RedisMessageSubscriber  RedisMessageSubscriber
  ↓                      ↓
WebSocket               WebSocket
  ↓                      ↓
Client A (same server)  Client B (different server)
```

### 장점
- ✅ **다중 서버 환경 지원** - 로드 밸런싱 가능
- ✅ **수평 확장 가능** - 서버를 추가해도 모든 클라이언트가 메시지 수신
- ✅ **서버 간 메시지 동기화** - Redis가 중앙 메시지 브로커 역할

---

## 🚀 Redis를 활성화해야 하는 경우

### 1. **다중 서버 환경 (Load Balancing)**
서버 A에 연결된 사용자와 서버 B에 연결된 사용자가 같은 채팅방에 있을 때, Redis Pub/Sub를 통해 메시지를 공유해야 합니다.

```
Server A                    Server B
  ↓                           ↓
Redis Pub/Sub Channel
  ↓                           ↓
Client A                    Client B
```

### 2. **세션 공유 (Session Management)**
로그인 세션, JWT 블랙리스트 등을 여러 서버에서 공유할 때 Redis를 사용할 수 있습니다.

### 3. **캐싱 (Caching)**
자주 조회되는 데이터(사용자 프로필, 채팅방 정보)를 Redis에 캐싱하여 데이터베이스 부하를 줄일 수 있습니다.

---

## ✅ Redis 활성화 완료

### 적용된 변경사항

#### 1. **ChatWebSocketController.java** - Redis Publisher 통합
```java
@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {
    private final MessageService messageService;
    private final RedisMessagePublisher redisPublisher;  // ✅ 추가됨

    @MessageMapping("/chat.send")
    public void sendMessage(@Payload SendMessageRequest request) {
        MessageDTO message = messageService.sendMessage(request.getSenderId(), request);
        
        // ✅ Redis로 발행 (기존 SimpMessagingTemplate 제거)
        redisPublisher.publishChatMessage(request.getChatroomId(), message);
    }
}
```

#### 2. **RedisConfig.java** - MessageListenerAdapter 설정
```java
@Bean
public MessageListenerAdapter messageListenerAdapter(RedisMessageSubscriber subscriber) {
    return new MessageListenerAdapter(subscriber, "onMessage");
}

@Bean
public RedisMessageListenerContainer redisMessageListenerContainer(
        RedisConnectionFactory connectionFactory,
        MessageListenerAdapter messageListenerAdapter) {
    
    RedisMessageListenerContainer container = new RedisMessageListenerContainer();
    container.setConnectionFactory(connectionFactory);
    
    // ✅ 모든 chatroom:* 채널 구독
    container.addMessageListener(messageListenerAdapter, new PatternTopic("chatroom:*"));
    
    return container;
}
```

#### 3. **RedisMessageSubscriber.java** - 자동 WebSocket 전달
```java
@Override
public void onMessage(Message message, byte[] pattern) {
    String channel = new String(message.getChannel());
    String messageBody = new String(message.getBody());
    Object parsedMessage = objectMapper.readValue(messageBody, Object.class);
    
    if (channel.startsWith("chatroom:")) {
        String chatroomId = channel.substring("chatroom:".length());
        // ✅ WebSocket으로 자동 전달
        messagingTemplate.convertAndSend("/topic/chatroom." + chatroomId, parsedMessage);
    }
}
```

---

## 🔍 Redis 서비스 확인

### Redis 실행 확인
```powershell
# Redis 프로세스 확인
Get-Process redis-server -ErrorAction SilentlyContinue

# Redis 연결 테스트
redis-cli ping
# 응답: PONG
```

### Redis 시작/중지
```powershell
# 시작 (Windows Service)
net start Redis

# 중지
net stop Redis

# 또는 직접 실행
redis-server.exe
```

---

## 📊 비교: Simple Broker vs Redis Pub/Sub

| 특징 | Simple Broker (이전) | Redis Pub/Sub (현재) |
|------|---------------------|----------------------|
| **단일 서버** | ✅ 작동 | ✅ 작동 |
| **다중 서버** | ❌ 불가능 | ✅ 가능 |
| **설정 복잡도** | 간단 | 중간 |
| **외부 의존성** | 없음 | Redis 서버 필요 |
| **확장성** | 제한적 | 높음 |
| **현재 상태** | ❌ **비활성** | ✅ **활성** |

---

## 🎯 결론

### 현재 상황
- ✅ Redis Pub/Sub **활성화 완료**
- ✅ WebSocket 메시지 브로커는 **Redis 기반**으로 변경됨
- ✅ **다중 서버 환경 지원 가능**

### 적용 완료 사항
1. ✅ **ChatWebSocketController** - RedisMessagePublisher 사용
2. ✅ **RedisConfig** - MessageListenerAdapter 및 PatternTopic 설정
3. ✅ **RedisMessageSubscriber** - 메시지 수신 후 WebSocket 전달

### 테스트 방법
1. **Redis 서버 실행 확인**:
```powershell
Get-Process redis-server -ErrorAction SilentlyContinue
```

2. **채팅 메시지 전송**:
   - 백엔드 콘솔에서 `✅ Message published to Redis channel: chatroom:X` 확인
   - Redis 연결 로그: `✅ Redis Pub/Sub initialized - listening to chatroom:* channels`

3. **Redis 채널 모니터링** (선택사항):
```powershell
redis-cli
> PSUBSCRIBE chatroom:*
```

### 다음 단계
- [x] Redis Pub/Sub 활성화
- [ ] 로드 밸런서 설정 (다중 서버 배포 시)
- [ ] Redis 캐싱 전략 수립 (선택사항)

---

## 📚 관련 파일

| 파일 | 경로 | 상태 |
|------|------|------|
| RedisConfig.java | `backend/src/main/java/com/instachat/config/` | ✅ 활성화 (MessageListenerAdapter 설정) |
| RedisMessagePublisher.java | `backend/src/main/java/com/instachat/config/` | ✅ **활성 사용 중** |
| RedisMessageSubscriber.java | `backend/src/main/java/com/instachat/config/` | ✅ **활성 사용 중** |
| WebSocketConfig.java | `backend/src/main/java/com/instachat/config/` | ✅ Simple Broker 사용 중 (Redis와 함께) |
| ChatWebSocketController.java | `backend/src/main/java/com/instachat/controller/` | ✅ **Redis Publisher 사용 중** |
| application.yml | `backend/src/main/resources/` | ✅ Redis 연결 정보 설정됨 |

---

**작성일**: 2025-10-29  
**프로젝트**: InstaChat  
**Redis 버전**: Standalone (localhost:6379)

