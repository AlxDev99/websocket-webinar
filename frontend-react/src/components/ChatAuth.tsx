import { useState, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import type { LoginResponse } from '../utils/auth';

interface ChatAuthProps {
  loginData: LoginResponse;
  backend: 'python' | 'nodejs';
  onLogout: () => void;
}

export function ChatAuth({ loginData, backend, onLogout }: ChatAuthProps) {
  const [input, setInput] = useState('');
  
  // Формируем URL WebSocket с токеном
  const wsUrl = backend === 'python' 
    ? `ws://localhost:8767?token=${loginData.token}`
    : `ws://localhost:8768?token=${loginData.token}`;

  const { status, messages, sendMessage, connect, disconnect } = useWebSocket(wsUrl);

  const handleSend = () => {
    if (input.trim()) {
      sendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'connected': return '#28a745';
      case 'connecting': return '#ffc107';
      case 'error': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>WebSocket Chat (с авторизацией)</h1>
        <div>
          <span style={{ marginRight: '10px' }}>Пользователь: <strong>{loginData.username}</strong></span>
          <button onClick={onLogout} style={{ padding: '5px 15px' }}>
            Выйти
          </button>
        </div>
      </div>
      
      <div style={{ marginBottom: '10px' }}>
        <span style={{ 
          padding: '5px 10px', 
          borderRadius: '5px', 
          backgroundColor: getStatusColor(),
          color: 'white',
          fontWeight: 'bold',
          marginRight: '10px'
        }}>
          {status.toUpperCase()}
        </span>
        {status === 'disconnected' && (
          <button onClick={connect} style={{ marginLeft: '10px' }}>
            Подключиться
          </button>
        )}
        {status === 'connected' && (
          <button onClick={disconnect} style={{ marginLeft: '10px' }}>
            Отключиться
          </button>
        )}
      </div>

      <div style={{
        border: '1px solid #ccc',
        height: '400px',
        overflowY: 'auto',
        padding: '10px',
        marginBottom: '10px',
        backgroundColor: '#f9f9f9'
      }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: '#666', marginTop: '50px' }}>
            Сообщений пока нет
          </div>
        )}
        {messages.map((msg, idx) => (
          <div key={idx} style={{
            margin: '5px 0',
            padding: '5px',
            color: msg.type === 'error' ? 'red' : msg.type === 'system' ? 'gray' : 'black'
          }}>
            <span style={{ fontSize: '12px', color: '#666' }}>
              [{msg.timestamp.toLocaleTimeString()}]
            </span>
            {' '}
            {msg.type === 'system' && '[Система] '}
            {msg.type === 'error' && '[Ошибка] '}
            {msg.data}
          </div>
        ))}
      </div>

      <div>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Введите сообщение..."
          disabled={status !== 'connected'}
          style={{
            width: '70%',
            padding: '8px',
            marginRight: '5px'
          }}
        />
        <button
          onClick={handleSend}
          disabled={status !== 'connected'}
          style={{ padding: '8px 15px' }}
        >
          Отправить
        </button>
      </div>
    </div>
  );
}

