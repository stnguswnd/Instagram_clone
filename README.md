# 📘 Instachat - Full Stack SNS Platform

> Instagram + 실시간 채팅 + 채팅방 미리보기 통합 SNS 플랫폼

**작성자**: 김현중 (Kim Hyunjoong)

## 🧩 시스템 개요

Instachat은 Instagram 스타일의 SNS 기능과 실시간 채팅 기능을 통합한 풀스택 웹 애플리케이션입니다.

### 기술 스택

| 항목 | 기술 |
|------|------|
| **Frontend** | React 18, Redux Toolkit, React Router v6, Axios, Vite |
| **Backend** | Spring Boot 3.x, Spring Security, JPA (Hibernate) |
| **Database** | MySQL 8.x (로컬 설치) |
| **Cache & Messaging** | Redis (로컬 설치, Pub/Sub) |
| **Search** | Elasticsearch 8.x (로컬 설치) |
| **Authentication** | JWT (Access Token) |
| **Real-time Chat** | Redis Pub/Sub + WebSocket (STOMP) |
| **API Docs** | Swagger (OpenAPI 3) |
| **Build Tool** | Gradle, npm |

---

## 🎯 주요 기능

### 1. 소셜 미디어 기능 (Instagram 스타일 UI)
- ✅ 게시글 작성/삭제 (텍스트 + 이미지 URL)
- ✅ 좋아요 및 댓글 기능
- ✅ **대댓글 (Nested Comments)** - 무한 depth 지원
- ✅ 댓글/대댓글 삭제 (작성자만 가능, 하위 댓글 cascade 삭제)
- ✅ 팔로우/언팔로우 기능
- ✅ 사용자 프로필 (팔로워/팔로잉 수 표시)
- ✅ 프로필 편집 (이름, 프로필 이미지 변경)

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
- ✅ MySQL fallback 검색 (Elasticsearch 비활성화 시)
- ✅ 한글 형태소 분석 (Nori Analyzer)

### 4. 인증 및 보안
- ✅ JWT 기반 인증 (Access Token)
- ✅ BCrypt 암호화
- ✅ Spring Security 통합
- ✅ HTTP Authorization Header를 통한 토큰 전송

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
│   └── index.html
│
├── init_database.sql            # 데이터베이스 초기화 스크립트
└── README.md                    # 프로젝트 문서
```

---

## 🚀 빠른 시작

### 필수 요구사항

- **Java**: 17+
- **Node.js**: 18+
- **MySQL**: 8.x (로컬 설치)
- **Redis**: 최신 버전 (로컬 설치)
- **Elasticsearch**: 8.x (로컬 설치, 선택사항)

### 1. 로컬 서비스 설치 및 실행

#### 1.1 MySQL 설치 및 설정

```bash
# MySQL 설치 (Windows)
# https://dev.mysql.com/downloads/installer/ 에서 다운로드 후 설치

# 데이터베이스 생성
mysql -u root -p
CREATE DATABASE instachat;
USE instachat;

# schema.sql 실행 (테이블 생성)
source C:/Project/backend/src/main/resources/schema.sql;

# data.sql 실행 (초기 데이터)
# PowerShell에서:
Get-Content C:\Project\backend\src\main\resources\data.sql | mysql -u root -p1234 instachat
```

**MySQL 설정:**
- 포트: `3306`
- 비밀번호: `1234`
- 데이터베이스: `instachat`

#### 1.2 Redis 설치 및 실행

```bash
# Redis 설치 (Windows)
# https://github.com/microsoftarchive/redis/releases 에서 다운로드

# Redis 실행
redis-server
```

**Redis 설정:**
- 포트: `6379`

#### 1.3 Elasticsearch 설치 및 실행 (선택사항)

```bash
# Elasticsearch 설치 (Windows)
# https://www.elastic.co/downloads/elasticsearch 에서 다운로드

# Elasticsearch 실행 (백그라운드)
# PowerShell에서:
Start-Process -FilePath "C:\elasticsearch\bin\elasticsearch.bat" -WindowStyle Hidden
```

**Elasticsearch 설정:**
- 포트: `9200`
- 인증: `elastic` / `<your-password>`

> **참고**: Elasticsearch를 사용하지 않으려면 `application.yml`에서 `spring.data.elasticsearch.repositories.enabled: false`로 설정하세요. 이 경우 MySQL 검색으로 fallback됩니다.

### 2. 백엔드 실행

```bash
cd C:\Project\backend

# Windows
.\gradlew.bat bootRun

# Linux/Mac
./gradlew bootRun
```

백엔드가 http://localhost:8080 에서 실행됩니다.

**Swagger UI**: http://localhost:8080/swagger-ui.html

### 3. 프론트엔드 실행

```bash
cd C:\Project\frontend

# 의존성 설치 (최초 1회)
npm install

# 개발 서버 시작
npm run dev
```

프론트엔드가 http://localhost:3000 (또는 http://localhost:3001) 에서 실행됩니다.

### 4. 서비스 접속

| 서비스 | URL |
|--------|-----|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:8080 |
| **Swagger UI** | http://localhost:8080/swagger-ui.html |
| **MySQL** | localhost:3306 |
| **Redis** | localhost:6379 |
| **Elasticsearch** | https://localhost:9200 |

---

## 🔐 테스트 계정

| 사용자 | 이메일 | 비밀번호 |
|--------|--------|----------|
| **테스트1** | test1@gmail.com | 12345678 |
| **테스트2** | test2@gmail.com | 12345678 |
| **테스트3** | test2@email.com | 12345678 |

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
- `POST /api/posts/{postId}/comments` - 댓글/대댓글 작성
  ```json
  {
    "content": "댓글 내용",
    "parentCommentId": null  // 대댓글인 경우 부모 댓글 ID
  }
  ```
- `DELETE /api/posts/{postId}/comments/{commentId}` - 댓글/대댓글 삭제 (cascade)

### 사용자
- `GET /api/users/{userId}` - 사용자 프로필 조회
- `GET /api/users/{userId}/posts` - 특정 사용자의 게시글 목록
- `PUT /api/users/{userId}` - 사용자 프로필 수정
- `POST /api/users/{userId}/follow` - 팔로우/언팔로우 토글
- `GET /api/users/{userId}/follow-status` - 팔로우 상태 및 카운트 조회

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

### 로컬 서비스 관리 (PowerShell)

```powershell
# MySQL 시작/중지
net start MySQL80
net stop MySQL80

# Redis 시작 (백그라운드)
Start-Process -FilePath "redis-server.exe" -WindowStyle Hidden

# Elasticsearch 시작 (백그라운드)
Start-Process -FilePath "C:\elasticsearch\bin\elasticsearch.bat" -WindowStyle Hidden

# 백엔드 포트(8080) 사용 중인 프로세스 종료
Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | 
  Select-Object -ExpandProperty OwningProcess | 
  ForEach-Object { Stop-Process -Id $_ -Force }

# MySQL 데이터베이스 접속
mysql -u root -p1234 instachat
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
    url: jdbc:mysql://localhost:3306/instachat?serverTimezone=UTC&useSSL=false&allowPublicKeyRetrieval=true
    username: root
    password: 1234

  data:
    redis:
      host: localhost
      port: 6379
    
    elasticsearch:
      repositories:
        enabled: false  # true로 변경 시 Elasticsearch 활성화

  elasticsearch:
    uris: https://localhost:9200
    username: elastic
    password: your-elasticsearch-password

jwt:
  secret: your-very-secure-secret-key-at-least-256-bits
  access-token-expiration: 86400000  # 24시간
```

### Frontend (Vite 환경변수)

프론트엔드는 별도 환경변수 설정 없이 `http://localhost:8080` 백엔드 API를 사용합니다.

> **참고**: `vite.config.js`에서 프록시 설정을 통해 CORS 문제를 해결하거나, 백엔드에서 CORS를 허용하고 있습니다.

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
# MySQL 서비스 상태 확인
net start | findstr MySQL

# MySQL 재시작
net stop MySQL80
net start MySQL80

# 데이터베이스 연결 테스트
mysql -u root -p1234 -e "SHOW DATABASES;"
```

**해결책:**
- MySQL 비밀번호가 `1234`인지 확인
- `application.yml`의 데이터베이스 설정 확인
- 방화벽에서 포트 3306 허용

### 2. Redis 연결 오류
```bash
# Redis 프로세스 확인
tasklist | findstr redis

# Redis 연결 테스트
redis-cli ping
# 응답: PONG
```

**해결책:**
- Redis 서버가 실행 중인지 확인
- 포트 6379가 사용 가능한지 확인

### 3. Elasticsearch 연결 오류
```bash
# Elasticsearch 상태 확인 (PowerShell)
curl.exe -k -u elastic:password https://localhost:9200/_cluster/health
```

**해결책:**
- Elasticsearch가 실행 중인지 확인
- SSL 인증서 오류 시 `-k` 옵션 사용 (자체 서명 인증서 허용)
- 사용하지 않으려면 `application.yml`에서 `spring.data.elasticsearch.repositories.enabled: false` 설정

### 4. 포트 충돌 (8080)
```powershell
# 포트 8080 사용 중인 프로세스 확인
Get-NetTCPConnection -LocalPort 8080 | Select-Object OwningProcess

# 프로세스 종료
Get-NetTCPConnection -LocalPort 8080 | 
  Select-Object -ExpandProperty OwningProcess | 
  ForEach-Object { Stop-Process -Id $_ -Force }
```

### 5. 백엔드 빌드 오류
```bash
# Gradle 캐시 삭제 후 재빌드
cd backend
.\gradlew clean build --refresh-dependencies
```

### 6. 프론트엔드 오류
```bash
# node_modules 삭제 후 재설치
cd frontend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install

# 캐시 클리어 후 재시작
npm run dev -- --force
```

### 7. 한글 인코딩 오류 (data.sql)
```powershell
# PowerShell에서 올바른 인코딩으로 실행
Get-Content -Encoding UTF8 C:\Project\backend\src\main\resources\data.sql | 
  mysql -u root -p1234 instachat
```

---

## 📚 추가 리소스

- [Spring Boot 공식 문서](https://spring.io/projects/spring-boot)
- [React 공식 문서](https://react.dev/)
- [Redux Toolkit 문서](https://redux-toolkit.js.org/)
- [STOMP 프로토콜](https://stomp.github.io/)
- [Elasticsearch 문서](https://www.elastic.co/guide/)

---

## 🌟 주요 특징

### 아키텍처
- **모놀리식 아키텍처**: 백엔드와 프론트엔드 분리
- **Redis Pub/Sub**: 실시간 채팅 메시지 브로드캐스팅
- **Hybrid Search**: Elasticsearch + MySQL fallback
- **JWT 인증**: Stateless 인증 방식

### 확장 가능성
현재 구조는 다음과 같은 확장이 가능합니다:
- **MSA 전환**: 게시물 서비스, 채팅 서비스, 알림 서비스 분리
- **Kafka 도입**: 이벤트 기반 아키텍처로 전환 (대규모 트래픽 대응)
- **S3/Cloud Storage**: 실제 이미지 업로드 기능 추가
- **Docker 배포**: `docker-compose.yml` 활용한 컨테이너 배포
- **Kubernetes**: 클라우드 환경 오케스트레이션

---

## 📄 라이선스

이 프로젝트는 교육 및 포트폴리오 목적으로 작성되었습니다.

---

## 👨‍💻 개발자

**김현중 (Kim Hyunjoong)**

프로젝트에 대한 질문이나 피드백이 있으시면 언제든지 연락해주세요!

---

## 🎉 시작하기!

이제 Instachat 프로젝트를 실행하고 탐색해보세요!

```powershell
# 1. MySQL, Redis, Elasticsearch 실행 확인
net start | findstr MySQL
tasklist | findstr redis
# (Elasticsearch는 선택사항)

# 2. 백엔드 실행
cd C:\Project\backend
.\gradlew.bat bootRun

# 3. 새 터미널에서 프론트엔드 실행
cd C:\Project\frontend
npm run dev

# 4. 브라우저에서 접속
start http://localhost:3000
```

**테스트 계정으로 로그인하여 기능을 체험해보세요!** ✨

**Happy Coding! 🚀**
