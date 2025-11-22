import { useState } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';

interface ChatProps {
  serverUrl: string;
}

export function Chat({ serverUrl }: ChatProps) {
  const [input, setInput] = useState('');
  const { status, messages, sendMessage, connect, disconnect } = useWebSocket(serverUrl);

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
      case 'connected': return 'green';
      case 'connecting': return 'orange';
      case 'error': return 'red';
      default: return 'gray';
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px' }}>
      <h1>WebSocket Chat (React + TypeScript)</h1>
      
      <div style={{ marginBottom: '10px' }}>
        <span style={{ 
          padding: '5px 10px', 
          borderRadius: '5px', 
          backgroundColor: getStatusColor(),
          color: 'white',
          fontWeight: 'bold'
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