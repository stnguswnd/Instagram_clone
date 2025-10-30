# Elasticsearch 설정 가이드

## 현재 상태
✅ **Elasticsearch 9.2.0** - `C:\elasticsearch`에 설치됨
✅ **포트**: 9200 (HTTPS)
✅ **인증**: elastic / pnqBAQduF6BS*2krk*E+

## 서비스 관리

### Elasticsearch 시작
```powershell
Start-Process -FilePath "C:\elasticsearch\bin\elasticsearch.bat" -WindowStyle Hidden
```

### Elasticsearch 중지
```powershell
Get-Process | Where-Object {$_.ProcessName -eq "java" -and $_.Path -like "*elasticsearch*"} | Stop-Process -Force
```

또는:
```powershell
Get-NetTCPConnection -LocalPort 9200 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

### Elasticsearch 상태 확인
```powershell
curl.exe -k -u elastic:pnqBAQduF6BS*2krk*E+ https://localhost:9200
```

### MySQL 시작/중지
```powershell
# 시작
net start MySQL80

# 중지
net stop MySQL80

# 상태 확인
Get-Service MySQL80
```

### Redis 관리 (포트 6379)
```powershell
# Redis 프로세스 확인
Get-Process redis-server -ErrorAction SilentlyContinue

# Redis 중지
Get-NetTCPConnection -LocalPort 6379 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

## 백엔드 설정

### application.yml 설정
```yaml
spring:
  data:
    elasticsearch:
      repositories:
        enabled: true  # Elasticsearch 활성화

  elasticsearch:
    uris: https://localhost:9200
    username: elastic
    password: "pnqBAQduF6BS*2krk*E+"
```

## 검색 기능 작동 방식

### MySQL + Elasticsearch 하이브리드 검색
1. **Elasticsearch 우선**: 먼저 Elasticsearch로 빠른 전문 검색 시도
2. **MySQL Fallback**: Elasticsearch 실패 시 MySQL LIKE 검색으로 대체
3. **자동 인덱싱**: 새로운 메시지가 저장될 때 자동으로 Elasticsearch에 인덱싱

### 검색 API 사용
```javascript
// Frontend: SearchPage.jsx
const response = await chatService.searchMessages(searchQuery);
```

```java
// Backend: MessageService.java
public List<MessageDTO> searchMessages(String keyword) {
    // 1. Elasticsearch 시도
    if (messageSearchRepository != null) {
        try {
            var docs = messageSearchRepository.findByContentContaining(keyword);
            // ... Elasticsearch 결과 반환
        } catch (Exception e) {
            // 2. Elasticsearch 실패 시 MySQL 사용
        }
    }
    
    // 3. MySQL LIKE 검색
    List<Message> messages = messageRepository.searchByContentContaining(keyword);
    return messages.stream().map(this::convertToDTO).collect(Collectors.toList());
}
```

## 테스트 방법

1. **채팅 메시지 전송** - 메시지가 자동으로 Elasticsearch에 인덱싱됨
2. **Search 페이지** - 검색어 입력 후 검색
3. **결과 확인** - 메시지 목록이 표시되면 성공

## 서비스 전체 시작 순서

```powershell
# 1. Elasticsearch 시작
Start-Process -FilePath "C:\elasticsearch\bin\elasticsearch.bat" -WindowStyle Hidden
Start-Sleep -Seconds 40  # Elasticsearch 시작 대기

# 2. MySQL 확인 (이미 실행 중인 경우 생략)
Get-Service MySQL80

# 3. Redis 확인 (필요시)
# redis-server

# 4. 백엔드 시작
cd C:\Project\backend
.\gradlew.bat bootRun

# 5. 프론트엔드 시작 (별도 터미널)
cd C:\Project\frontend
npm run dev
```

## 서비스 전체 중지

```powershell
# 1. 백엔드 중지 (8080)
Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }

# 2. Elasticsearch 중지 (9200)
Get-NetTCPConnection -LocalPort 9200 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }

# 3. MySQL 중지 (선택사항)
# net stop MySQL80

# 4. Redis 중지 (6379)
Get-NetTCPConnection -LocalPort 6379 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

## 로그 확인

### Elasticsearch 로그
```
C:\elasticsearch\logs\elasticsearch.log
```

### 백엔드 로그
터미널에서 실시간으로 확인 가능

## 문제 해결

### Elasticsearch 연결 실패
1. Elasticsearch가 실행 중인지 확인
2. 인증 정보 (elastic / password) 확인
3. SSL 인증서 문제: `-k` 옵션으로 우회 (이미 적용됨)

### 검색 결과가 없음
1. 메시지를 먼저 전송해서 Elasticsearch에 데이터 생성
2. MySQL 검색이 작동하는지 확인 (Fallback)
3. 백엔드 로그에서 에러 확인

### 포트 충돌
```powershell
# 포트 사용 중인 프로세스 확인
Get-NetTCPConnection -LocalPort [포트번호] | Select-Object -Property OwningProcess
```

