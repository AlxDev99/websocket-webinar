import { useState, useEffect, useRef, useCallback } from 'react';
import type { WebSocketStatus, WebSocketMessage, UseWebSocketReturn } from '../types/websocket';

export function useWebSocket(url: string | null): UseWebSocketReturn {
  const [status, setStatus] = useState<WebSocketStatus>('disconnected');
  const [messages, setMessages] = useState<WebSocketMessage[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);

  const addMessage = useCallback((data: string, type: WebSocketMessage['type'] = 'message') => {
    setMessages(prev => [...prev, {
      type,
      data,
      timestamp: new Date()
    }]);
  }, []);

  const connect = useCallback(() => {
    if (!url) {
      addMessage('URL не указан', 'error');
      return;
    }
    
    // Закрываем предыдущее соединение, если оно есть
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING) {
        wsRef.current.close();
      }
      wsRef.current = null;
    }

    try {
      setStatus('connecting');
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus('connected');
        addMessage('Подключение установлено', 'system');
      };

      ws.onmessage = (event) => {
        addMessage(event.data, 'message');
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setStatus('error');
        addMessage('Ошибка соединения', 'error');
      };

      ws.onclose = (event) => {
        setStatus('disconnected');
        if (event.code !== 1000) { // 1000 - нормальное закрытие
          addMessage(`Соединение закрыто (код: ${event.code})`, 'system');
        } else {
          addMessage('Соединение закрыто', 'system');
        }
        wsRef.current = null;
      };
    } catch (error) {
      setStatus('error');
      addMessage('Не удалось подключиться', 'error');
    }
  }, [url, addMessage]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING) {
        wsRef.current.close(1000, 'Пользователь отключился');
      }
      wsRef.current = null;
    }
    setStatus('disconnected');
  }, []);

  const sendMessage = useCallback((message: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(message);
      addMessage(message, 'message');
    } else {
      addMessage('Не подключено к серверу', 'error');
    }
  }, [addMessage]);

  // Очистка при изменении URL или размонтировании
  useEffect(() => {
    // Не подключаемся автоматически - только по кнопке
    return () => {
      disconnect();
    };
  }, [url, disconnect]);

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    status,
    messages,
    sendMessage,
    connect,
    disconnect
  };
}