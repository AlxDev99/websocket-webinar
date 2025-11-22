export type WebSocketStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export interface WebSocketMessage {
  type: 'message' | 'system' | 'error';
  data: string;
  timestamp: Date;
}

export interface UseWebSocketReturn {
  status: WebSocketStatus;
  messages: WebSocketMessage[];
  sendMessage: (message: string) => void;
  connect: () => void;
  disconnect: () => void;
}