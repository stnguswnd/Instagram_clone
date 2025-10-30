USE instachat;

-- =========================================
-- USERS
-- =========================================
INSERT INTO users (name, email, phone_number, password, profile_image) VALUES
('테스트유저', 'test@gmail.com', '010-1234-5678', '$2a$10$ZP6BDo3l7G3q2HPLfJ5bEeFIFvKMI3pS7Km2LKktAxgcfXjrbVR4S', '/images/test.jpg'),
('김민수', 'minsu@gmail.com', '010-5555-1111', 'dummy', '/images/minsu.png'),
('이서연', 'seoyeon@gmail.com', '010-2222-3333', 'dummy', '/images/seoyeon.png'),
('박지훈', 'jihoon@gmail.com', '010-4444-9999', 'dummy', '/images/jihoon.png'),
('최유진', 'yujin@gmail.com', '010-8888-0000', 'dummy', '/images/yujin.png');

-- =========================================
-- POSTS
-- =========================================
INSERT INTO posts (user_id, content) VALUES
(1, '오늘 첫 번째 Instachat 게시글이에요! 😎'),
(2, '주말엔 산책이 최고죠. 🌿'),
(3, '오늘 점심은 김치찌개~ 🍲'),
(4, '엘라스틱서치 연결 완료! 🚀'),
(5, '리액트 라우터 버전6 진짜 편하네요.');

-- =========================================
-- MEDIA
-- =========================================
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
INSERT INTO comments (post_id, user_id, content) VALUES
(1, 2, '좋아요! 😄'),
(1, 3, '사진 멋지네요! 📸'),
(3, 1, '김치찌개엔 밥 한공기죠 🍚'),
(4, 5, '이 프로젝트 진짜 기대돼요 🔥');

-- =========================================
-- LIKES
-- =========================================
INSERT INTO likes (post_id, user_id) VALUES
(1, 2), (1, 3), (2, 1), (3, 5), (4, 3), (5, 2);

-- =========================================
-- FOLLOWS
-- =========================================
INSERT INTO follows (sender_id, receiver_id) VALUES
(1, 2), (1, 3), (2, 1), (3, 4), (4, 5), (5, 1);

-- =========================================
-- CHATROOMS
-- =========================================
INSERT INTO chatrooms (creator_id, name, is_group) VALUES
(1, '김민수', FALSE),
(2, '김민수 외 3명', TRUE),
(3, '지훈', FALSE);

-- =========================================
-- PARTICIPANTS
-- =========================================
INSERT INTO chat_participants (chatroom_id, user_id) VALUES
(1, 1), (1, 2),
(2, 1), (2, 2), (2, 3), (2, 4), (2, 5),
(3, 3), (3, 4);

-- =========================================
-- MESSAGES
-- =========================================
INSERT INTO messages (chatroom_id, sender_id, content) VALUES
(1, 1, '안녕 민수야 👋'),
(1, 2, '테스트야 안녕! 프로젝트 잘 돼가?'),
(2, 3, '오늘 회의는 오후 3시야 ☕'),
(2, 5, '넵, 노트북 챙겨갈게요 💻'),
(3, 3, '지훈아 밥 먹었어? 🍱'),
(3, 4, '응 방금 먹었어 ㅎㅎ');
