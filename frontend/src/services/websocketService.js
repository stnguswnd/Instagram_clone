import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { store } from '../store/store';
import { addMessage } from '../store/chatSlice';

class WebSocketService {
  constructor() {
    this.client = null;
    this.subscriptions = {};
    this.connected = false;
  }

  connect() {
    return new Promise((resolve, reject) => {
      const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

      this.client = new Client({
        webSocketFactory: () => new SockJS(wsUrl),
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        debug: (str) => {
          console.log('STOMP: ' + str);
        },
        onConnect: () => {
          console.log('✅ [WebSocket] Connected successfully');
          console.log('✅ [WebSocket] Client ID:', this.client.connectionId);
          this.connected = true;
          resolve();
        },
        onStompError: (frame) => {
          console.error('STOMP error', frame);
          this.connected = false;
          reject(new Error('WebSocket connection failed'));
        },
        onWebSocketClose: () => {
          console.log('WebSocket closed');
          this.connected = false;
        },
      });

      this.client.activate();
    });
  }

  disconnect() {
    if (this.client) {
      this.client.deactivate();
      this.subscriptions = {};
      this.connected = false;
    }
  }

  subscribeToChatroom(chatroomId) {
    if (!this.client || !this.connected) {
      console.error('❌ WebSocket not connected');
      return;
    }

    // Don't subscribe twice to the same chatroom
    if (this.subscriptions[chatroomId]) {
      console.log(`⚠️ Already subscribed to chatroom ${chatroomId}`);
      return;
    }

    const subscription = this.client.subscribe(
      `/topic/chatroom.${chatroomId}`,
      (message) => {
        const receivedMessage = JSON.parse(message.body);
        console.log('📨 [WebSocket] Received message:', receivedMessage);
        console.log('📨 [WebSocket] Current subscriptions:', Object.keys(this.subscriptions));

        // Dispatch to Redux store
        store.dispatch(addMessage({
          chatroomId,
          message: receivedMessage
        }));

        console.log('✅ [WebSocket] Message dispatched to Redux');
      }
    );

    this.subscriptions[chatroomId] = subscription;
    console.log(`✅ Subscribed to /topic/chatroom.${chatroomId}`);
    console.log(`📋 Active subscriptions:`, Object.keys(this.subscriptions));
  }

  unsubscribeFromChatroom(chatroomId) {
    if (this.subscriptions[chatroomId]) {
      this.subscriptions[chatroomId].unsubscribe();
      delete this.subscriptions[chatroomId];
      console.log(`Unsubscribed from chatroom ${chatroomId}`);
    }
  }

  sendMessage(chatroomId, content) {
    if (!this.client || !this.connected) {
      console.error('❌ WebSocket not connected');
      return;
    }

    const state = store.getState();
    const user = state.auth.user;
    const userId = user?.id || user?.userId;

    if (!userId) {
      console.error('❌ User ID not found in auth state:', user);
      return;
    }

    // 백엔드 SendMessageRequest 형식에 맞춤 (timestamp 제외)
    const message = {
      chatroomId,
      senderId: userId,
      content,
    };

    console.log('📤 [WebSocket] Sending message with userId:', userId);
    console.log('📤 [WebSocket] Full message:', message);
    console.log('📤 [WebSocket] Destination: /app/chat.send');

    // 서버로 메시지 전송 (낙관적 업데이트 제거하여 중복 방지)
    this.client.publish({
      destination: '/app/chat.send',
      body: JSON.stringify(message),
    });

    console.log('✅ [WebSocket] Message sent successfully');
  }

  isConnected() {
    return this.connected;
  }
}

// Export singleton instance
const websocketService = new WebSocketService();
export default websocketService;
