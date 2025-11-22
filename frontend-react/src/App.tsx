import { useState } from 'react';
import { Chat } from './components/Chat';
import { Login } from './components/Login';
import { ChatAuth } from './components/ChatAuth';
import type { LoginResponse } from './utils/auth';

function App() {
  const [mode, setMode] = useState<'simple' | 'auth'>('simple');
  const [serverUrl, setServerUrl] = useState<string>('ws://localhost:8765');
  const [loginData, setLoginData] = useState<LoginResponse | null>(null);
  const [backend, setBackend] = useState<'python' | 'nodejs'>('python');

  const handleLogin = (data: LoginResponse) => {
    setLoginData(data);
  };

  const handleLogout = () => {
    setLoginData(null);
  };

  return (
    <div>
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '20px',
        padding: '20px',
        backgroundColor: '#f0f0f0',
        borderBottom: '2px solid #ccc'
      }}>
        <h1>WebSocket Seminar Demo</h1>
        <div style={{ marginTop: '15px' }}>
          <label style={{ marginRight: '20px' }}>
            Режим:{' '}
            <select 
              value={mode} 
              onChange={(e) => {
                setMode(e.target.value as 'simple' | 'auth');
                setLoginData(null);
              }}
              style={{ padding: '5px' }}
            >
              <option value="simple">Простой чат (без авторизации)</option>
              <option value="auth">Чат с авторизацией</option>
            </select>
          </label>
          
          {mode === 'simple' && (
            <label>
              Сервер:{' '}
              <select 
                value={serverUrl} 
                onChange={(e) => setServerUrl(e.target.value)}
                style={{ padding: '5px' }}
              >
                <option value="ws://localhost:8765">Python Server (8765)</option>
                <option value="ws://localhost:8766">Node.js Server (8766)</option>
              </select>
            </label>
          )}
          
          {mode === 'auth' && (
            <label>
              Backend:{' '}
              <select 
                value={backend} 
                onChange={(e) => {
                  setBackend(e.target.value as 'python' | 'nodejs');
                  setLoginData(null);
                }}
                style={{ padding: '5px' }}
              >
                <option value="python">Python (API: 8000, WS: 8767)</option>
                <option value="nodejs">Node.js (API: 8001, WS: 8768)</option>
              </select>
            </label>
          )}
        </div>
      </div>

      {mode === 'simple' && <Chat serverUrl={serverUrl} />}
      
      {mode === 'auth' && (
        <>
          {!loginData ? (
            <Login onLogin={handleLogin} backend={backend} />
          ) : (
            <ChatAuth loginData={loginData} backend={backend} onLogout={handleLogout} />
          )}
        </>
      )}
    </div>
  );
}

export default App;
