-- =========================================
-- DATABASE INIT
-- =========================================
DROP DATABASE IF EXISTS instachat;
CREATE DATABASE instachat
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
USE instachat;

-- =========================================
-- USERS
-- =========================================
CREATE TABLE users (
user_id INT PRIMARY KEY AUTO_INCREMENT,
name VARCHAR(50) NOT NULL,
email VARCHAR(50) NOT NULL UNIQUE,
phone_number VARCHAR(20),
password VARCHAR(255) NOT NULL,
profile_image VARCHAR(255),
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO users (name, email, phone_number, password, profile_image) VALUES
('테스트유저', 'test@gmail.com', '010-1234-5678', '$2a$10$ZP6BDo3l7G3q2HPLfJ5bEeFIFvKMI3pS7Km2LKktAxgcfXjrbVR4S', '/images/test.jpg'),
('김민수', 'minsu@gmail.com', '010-5555-1111', 'dummy', '/images/minsu.png'),
('이서연', 'seoyeon@gmail.com', '010-2222-3333', 'dummy', '/images/seoyeon.png'),
('박지훈', 'jihoon@gmail.com', '010-4444-9999', 'dummy', '/images/jihoon.png'),
('최유진', 'yujin@gmail.com', '010-8888-0000', 'dummy', '/images/yujin.png');

-- =========================================
-- POSTS
-- =========================================
CREATE TABLE posts (
post_id INT PRIMARY KEY AUTO_INCREMENT,
user_id INT NOT NULL,
content TEXT,
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
FOREIGN KEY (user_id) REFERENCES users(user_id)
ON DELETE CASCADE
ON UPDATE CASCADE
);

INSERT INTO posts (user_id, content) VALUES
(1, '오늘 첫 번째 Instachat 게시글이에요! 😎'),
(2, '주말엔 산책이 최고죠. 🌿'),
(3, '오늘 점심은 김치찌개~ 🍲'),
(4, '엘라스틱서치 연결 완료! 🚀'),
(5, '리액트 라우터 버전6 진짜 편하네요.');

-- =========================================
-- MEDIA
-- =========================================
CREATE TABLE media (
media_id INT PRIMARY KEY AUTO_INCREMENT,
post_id INT NOT NULL,
media_url VARCHAR(255) NOT NULL,
media_type ENUM('image', 'video') NOT NULL,
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (post_id) REFERENCES posts(post_id)
ON DELETE CASCADE
ON UPDATE CASCADE
);

INSERT INTO media (post_id, media_url, media_type) VALUES
(1, '/uploads/post1_1.jpg', 'image'),
(1, '/uploads/post1_2.jpg', 'image'),
(2, '/uploads/walk.mp4', 'video'),
(3, '/uploads/kimchi.jpg', 'image'),
(4, '/uploads/elastic.png', 'image'),
(5, '/uploads/react.png', 'image');

-- =========================================
-- COMMENTS
-- =========================================
CREATE TABLE comments (
comment_id INT PRIMARY KEY AUTO_INCREMENT,
post_id INT NOT NULL,
user_id INT NOT NULL,
parent_comment_id INT NULL,
content TEXT NOT NULL,
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
FOREIGN KEY (post_id) REFERENCES posts(post_id)
ON DELETE CASCADE
ON UPDATE CASCADE,
FOREIGN KEY (user_id) REFERENCES users(user_id)
ON DELETE CASCADE
ON UPDATE CASCADE,
FOREIGN KEY (parent_comment_id) REFERENCES comments(comment_id)
ON DELETE CASCADE
ON UPDATE CASCADE
);

INSERT INTO comments (post_id, user_id, content) VALUES
(1, 2, '좋아요! 😄'),
(1, 3, '사진 멋지네요! 📸'),
(3, 1, '김치찌개엔 밥 한공기죠 🍚'),
(4, 5, '이 프로젝트 진짜 기대돼요 🔥');

-- =========================================
-- LIKES
-- =========================================
CREATE TABLE likes (
like_id INT PRIMARY KEY AUTO_INCREMENT,
post_id INT NOT NULL,
user_id INT NOT NULL,
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (post_id) REFERENCES posts(post_id)
ON DELETE CASCADE
ON UPDATE CASCADE,
FOREIGN KEY (user_id) REFERENCES users(user_id)
ON DELETE CASCADE
ON UPDATE CASCADE,
CONSTRAINT unique_like UNIQUE (post_id, user_id)
);

INSERT INTO likes (post_id, user_id) VALUES
(1, 2), (1, 3), (2, 1), (3, 5), (4, 3), (5, 2);

-- =========================================
-- FOLLOWS
-- =========================================
CREATE TABLE follows (
follow_id INT PRIMARY KEY AUTO_INCREMENT,
sender_id INT NOT NULL,
receiver_id INT NOT NULL,
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (sender_id) REFERENCES users(user_id)
ON DELETE CASCADE
ON UPDATE CASCADE,
FOREIGN KEY (receiver_id) REFERENCES users(user_id)
ON DELETE CASCADE
ON UPDATE CASCADE,
CONSTRAINT unique_follow UNIQUE (sender_id, receiver_id)
);

INSERT INTO follows (sender_id, receiver_id) VALUES
(1, 2), (1, 3), (2, 1), (3, 4), (4, 5), (5, 1);

-- =========================================
-- CHATROOMS (✨ updated)
-- =========================================
CREATE TABLE chatrooms (
chatroom_id INT PRIMARY KEY AUTO_INCREMENT,
creator_id INT NULL,
name VARCHAR(255),
is_group BOOLEAN DEFAULT FALSE,
last_message TEXT NULL,
last_message_time DATETIME NULL,
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (creator_id) REFERENCES users(user_id)
ON DELETE SET NULL
ON UPDATE CASCADE
);

INSERT INTO chatrooms (creator_id, name, is_group) VALUES
(1, '김민수', FALSE),
(2, '김민수 외 3명', TRUE),
(3, '지훈', FALSE);

-- =========================================
-- PARTICIPANTS
-- =========================================
CREATE TABLE chat_participants (
id INT PRIMARY KEY AUTO_INCREMENT,
chatroom_id INT NOT NULL,
user_id INT NOT NULL,
status ENUM('JOINED', 'LEFT') DEFAULT 'JOINED',
joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
left_at DATETIME NULL,
FOREIGN KEY (chatroom_id) REFERENCES chatrooms(chatroom_id)
ON DELETE CASCADE
ON UPDATE CASCADE,
FOREIGN KEY (user_id) REFERENCES users(user_id)
ON DELETE CASCADE
ON UPDATE CASCADE,
CONSTRAINT unique_participant UNIQUE (chatroom_id, user_id)
);

INSERT INTO chat_participants (chatroom_id, user_id) VALUES
(1, 1), (1, 2),
(2, 1), (2, 2), (2, 3), (2, 4), (2, 5),
(3, 3), (3, 4);

-- =========================================
-- MESSAGES
-- =========================================
CREATE TABLE messages (
message_id INT PRIMARY KEY AUTO_INCREMENT,
chatroom_id INT NOT NULL,
sender_id INT NOT NULL,
content TEXT NOT NULL,
sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (chatroom_id) REFERENCES chatrooms(chatroom_id)
ON DELETE CASCADE
ON UPDATE CASCADE,
FOREIGN KEY (sender_id) REFERENCES users(user_id)
ON DELETE CASCADE
ON UPDATE CASCADE
);

-- 메시지 전송 시 트리거로 chatrooms.last_message, last_message_time 업데이트
DELIMITER $$
CREATE TRIGGER update_chatroom_preview
AFTER INSERT ON messages
FOR EACH ROW
BEGIN
    UPDATE chatrooms
    SET last_message = NEW.content,
        last_message_time = NEW.sent_at
    WHERE chatroom_id = NEW.chatroom_id;
END$$
DELIMITER ;

INSERT INTO messages (chatroom_id, sender_id, content) VALUES
(1, 1, '안녕 민수야 👋'),
(1, 2, '테스트야 안녕! 프로젝트 잘 돼가?'),
(2, 3, '오늘 회의는 오후 3시야 ☕'),
(2, 5, '넵, 노트북 챙겨갈게요 💻'),
(3, 3, '지훈아 밥 먹었어? 🍱'),
(3, 4, '응 방금 먹었어 ㅎㅎ');
