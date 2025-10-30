# 📘 Instachat - Full Stack SNS Platform

> Instagram + 실시간 채팅 + 채팅방 미리보기 통합 SNS 플랫폼

**작성자**: 김현중 (Kim Hyunjoong)

## 🧩 시스템 개요

Instachat은 Instagram 스타일의 SNS 기능과 실시간 채팅 기능을 통합한 풀스택 웹 애플리케이션입니다.

### 기술 스택

| 항목 | 기술 |
|------|------|
| **Frontend** | React 18, Redux Toolkit, React Router v6, Axios |
| **Backend** | Spring Boot 3.x, Spring Security, JPA (Hibernate) |
| **Database** | MySQL 8.x |
| **Authentication** | JWT (Access + Refresh Token) |
| **Real-time Chat** | Redis Pub/Sub + WebSocket (STOMP) |
| **Search** | Elasticsearch (채팅 내 검색) |
| **API Docs** | Swagger (OpenAPI 3) |
| **Infra** | Docker, Gradle |

---

## 🎯 주요 기능

### 1. 소셜 미디어 기능
- ✅ 게시글 작성/삭제 (텍스트 + 이미지/비디오)
- ✅ 좋아요 및 댓글 기능
- ✅ 팔로우/팔로워 관리
- ✅ 사용자 프로필

### 2. 실시간 채팅
- ✅ 1:1 채팅 및 그룹 채팅
- ✅ WebSocket (STOMP) 기반 실시간 메시징
- ✅ Redis Pub/Sub을 통한 메시지 브로드캐스팅
- ✅ 채팅방 미리보기 (마지막 메시지 표시)
- ✅ **스마트 채팅방 이름 자동 생성**
  - 1:1 채팅: 상대방 이름 자동 지정
  - 그룹 채팅: "A 외 n명" 형식 자동 지정
  - 채팅방 이름 변경 가능

### 3. 검색
- ✅ Elasticsearch를 활용한 채팅 메시지 검색
- ✅ 한글 형태소 분석 (Nori Analyzer)

### 4. 인증 및 보안
- ✅ JWT 기반 인증 (Access Token + Refresh Token)
- ✅ BCrypt 암호화
- ✅ Spring Security 통합

---

## 📂 프로젝트 구조

```
C:\Project\
├── backend/                     # Spring Boot 백엔드
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/instachat/
│   │   │   │   ├── config/      # Redis, WebSocket, Security, Elasticsearch, Swagger 설정
│   │   │   │   ├── controller/  # REST API 컨트롤러
│   │   │   │   ├── dto/         # 데이터 전송 객체
│   │   │   │   ├── entity/      # JPA 엔티티
│   │   │   │   ├── repository/  # JPA/Elasticsearch 리포지토리
│   │   │   │   ├── security/    # JWT 유틸, 필터, UserDetailsService
│   │   │   │   └── service/     # 비즈니스 로직
│   │   │   └── resources/
│   │   │       ├── application.yml
│   │   │       ├── schema.sql   # 데이터베이스 스키마
│   │   │       └── data.sql     # 초기 데이터
│   │   └── test/
│   ├── build.gradle
│   ├── Dockerfile
│   └── gradlew, gradlew.bat
│
├── frontend/                    # React 프론트엔드
│   ├── src/
│   │   ├── components/          # 재사용 가능한 컴포넌트
│   │   ├── pages/               # 페이지 컴포넌트
│   │   ├── services/            # API 서비스, WebSocket
│   │   ├── store/               # Redux 스토어 및 슬라이스
│   │   ├── utils/               # 유틸리티 함수
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   └── nginx.conf
│
└── docker-compose.yml           # 전체 서비스 오케스트레이션
```

---

## 🚀 빠른 시작

### 필수 요구사항

- **Java**: 17+
- **Node.js**: 18+
- **Docker & Docker Compose**: 최신 버전

### 1. Docker Compose로 실행 (권장)

```bash
# 프로젝트 디렉토리로 이동
cd C:\Project

# 모든 서비스 시작 (MySQL, Redis, Elasticsearch, Backend, Frontend)
docker-compose up -d

# 로그 확인
docker-compose logs -f
```

서비스 접속:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **MySQL**: localhost:3306
- **Redis**: localhost:6379
- **Elasticsearch**: http://localhost:9200

### 2. 로컬 개발 환경에서 실행

#### 2.1 데이터베이스 및 서비스 준비

```bash
# Docker로 MySQL, Redis, Elasticsearch만 실행
docker-compose up -d mysql redis elasticsearch
```

#### 2.2 백엔드 실행

```bash
cd backend

# Windows
gradlew.bat bootRun

# Linux/Mac
./gradlew bootRun
```

백엔드가 http://localhost:8080 에서 실행됩니다.

#### 2.3 프론트엔드 실행

```bash
cd frontend

# 의존성 설치
npm install

# 환경 변수 설정
copy .env.example .env

# 개발 서버 시작
npm run dev
```

프론트엔드가 http://localhost:3000 에서 실행됩니다.

---

## 🔐 테스트 계정

| 항목 | 값 |
|------|-----|
| **Email** | test@gmail.com |
| **Password** | 12345678 |

---

## 📊 데이터베이스 스키마

### 주요 테이블

- **users** - 사용자 정보
- **posts** - 게시글
- **media** - 게시글 미디어 (이미지/비디오)
- **comments** - 댓글 (대댓글 지원)
- **likes** - 좋아요
- **follows** - 팔로우 관계
- **chatrooms** - 채팅방 (이름, 그룹 여부, 마지막 메시지)
- **chat_participants** - 채팅방 참여자
- **messages** - 채팅 메시지

### 채팅방 이름 로직

| 상황 | 규칙 |
|------|------|
| **1:1 채팅 생성** | 상대방 이름 자동 지정 |
| **그룹 채팅 생성** | "A 외 n명" 자동 지정 |
| **채팅방 이름 변경** | PATCH /api/chatrooms/{id} |

### 채팅 미리보기

- `chatrooms` 테이블의 `last_message`, `last_message_time` 컬럼
- 최신 메시지 자동 반영 (트리거 사용)
- 최근 `last_message_time DESC` 기준 정렬

---

## 🔌 주요 API 엔드포인트

### 인증
- `POST /api/auth/register` - 회원가입
- `POST /api/auth/login` - 로그인
- `POST /api/auth/refresh` - 토큰 갱신

### 게시글
- `GET /api/posts` - 게시글 목록
- `POST /api/posts` - 게시글 작성
- `DELETE /api/posts/{id}` - 게시글 삭제
- `POST /api/posts/{postId}/like` - 좋아요 토글

### 댓글
- `GET /api/posts/{postId}/comments` - 댓글 목록
- `POST /api/posts/{postId}/comments` - 댓글 작성

### 팔로우
- `POST /api/users/{userId}/follow` - 팔로우 토글
- `GET /api/users/{userId}/followers` - 팔로워 목록
- `GET /api/users/{userId}/following` - 팔로잉 목록

### 채팅
- `GET /api/chatrooms` - 채팅방 목록
- `POST /api/chatrooms` - 채팅방 생성
- `PATCH /api/chatrooms/{id}` - 채팅방 이름 변경
- `GET /api/chatrooms/{id}/messages` - 메시지 목록

### 검색
- `GET /api/messages/search?q={keyword}` - 메시지 검색

### WebSocket
- **연결**: `ws://localhost:8080/ws`
- **구독**: `/topic/chatroom.{chatroomId}`
- **전송**: `/app/chat.send`

---

## 🛠️ 개발 도구

### Swagger API 문서

http://localhost:8080/swagger-ui.html 에서 전체 API 문서를 확인하고 테스트할 수 있습니다.

### Gradle 명령어

```bash
# 빌드
./gradlew build

# 테스트
./gradlew test

# 클린 빌드
./gradlew clean build
```

### Docker 명령어

```bash
# 모든 서비스 시작
docker-compose up -d

# 특정 서비스만 시작
docker-compose up -d mysql redis

# 서비스 중지
docker-compose down

# 로그 확인
docker-compose logs -f backend

# 컨테이너 재시작
docker-compose restart backend
```

---

## 🎨 프론트엔드 주요 기능

### Redux 상태 관리
- **authSlice**: 사용자 인증 상태 (user, tokens)
- **postsSlice**: 게시글 목록 및 상태
- **chatSlice**: 채팅방 및 메시지 상태

### Axios 인터셉터
- 자동 JWT 토큰 추가
- 401 에러 시 자동 토큰 갱신
- 갱신 실패 시 로그아웃 및 리다이렉트

### WebSocket 연결
- STOMP 프로토콜 사용
- 실시간 메시지 수신 및 Redux 업데이트
- 자동 재연결 지원

---

## 🔧 환경 변수

### Backend (application.yml)

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/instachat
    username: root
    password: root

  data:
    redis:
      host: localhost
      port: 6379

  elasticsearch:
    uris: http://localhost:9200

jwt:
  secret: your-secret-key-here
  access-token-expiration: 3600000
  refresh-token-expiration: 604800000
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:8080
VITE_WS_URL=http://localhost:8080/ws
```

---

## 📝 초기 데이터

프로젝트 시작 시 자동으로 다음 데이터가 생성됩니다:
- 5명의 테스트 사용자
- 5개의 샘플 게시글
- 댓글, 좋아요, 팔로우 관계
- 3개의 채팅방 (1:1 및 그룹)
- 채팅 메시지

---

## 🐛 트러블슈팅

### 1. MySQL 연결 오류
```bash
# MySQL 컨테이너 상태 확인
docker-compose ps mysql

# MySQL 로그 확인
docker-compose logs mysql
```

### 2. Redis 연결 오류
```bash
# Redis 연결 테스트
docker exec -it instachat-redis redis-cli ping
```

### 3. Elasticsearch 연결 오류
```bash
# Elasticsearch 상태 확인
curl http://localhost:9200/_cluster/health
```

### 4. 포트 충돌
기본 포트가 사용 중인 경우 `docker-compose.yml`에서 포트를 변경하세요.

---

## 📚 추가 리소스

- [Spring Boot 공식 문서](https://spring.io/projects/spring-boot)
- [React 공식 문서](https://react.dev/)
- [Redux Toolkit 문서](https://redux-toolkit.js.org/)
- [STOMP 프로토콜](https://stomp.github.io/)
- [Elasticsearch 문서](https://www.elastic.co/guide/)

---

## 📄 라이선스

이 프로젝트는 교육 목적으로 작성되었습니다.

---

## 👨‍💻 개발자

**김현중 (Kim Hyunjoong)**

프로젝트에 대한 질문이나 피드백이 있으시면 언제든지 연락해주세요!

---

## 🎉 완성!

이제 Instachat 프로젝트를 실행하고 탐색해보세요!

```bash
# 전체 시스템 시작
docker-compose up -d

# 브라우저에서 접속
open http://localhost:3000
```

**Happy Coding! 🚀**
