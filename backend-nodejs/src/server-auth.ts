/**
 * WebSocket сервер с авторизацией (продакшн вариант)
 */
import { WebSocketServer, WebSocket } from 'ws';
import jwt from 'jsonwebtoken';

const SECRET_KEY = 'your-secret-key-change-in-production';

interface TokenPayload {
  username: string;
  exp: number;
  iat: number;
}

function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, SECRET_KEY) as TokenPayload;
    console.log(`✅ Токен проверен успешно для пользователя: ${decoded.username}`);
    return decoded;
  } catch (error: any) {
    console.log(`❌ Ошибка проверки токена: ${error.message}`);
    return null;
  }
}

const wss = new WebSocketServer({ port: 8768 });

console.log('🔐 WebSocket сервер с авторизацией запущен на ws://localhost:8768');
console.log('💡 Используйте HTTP API на http://localhost:8001/api/auth/login для получения токена');

wss.on('connection', (ws: WebSocket, request) => {
  // Извлекаем токен из query параметров
  console.log(`🔍 Подключение получено! url="${request.url}", host="${request.headers.host}", readyState=${ws.readyState}`);
  
  let token: string | null = null;
  if (request.url) {
    try {
      const url = new URL(request.url, 'http://localhost');
      token = url.searchParams.get('token');
      console.log(`✅ Токен извлечён через URL API`);
    } catch (e: any) {
      console.log(`⚠️ Ошибка парсинга URL: ${e.message}, пробуем regex`);
      const match = request.url.match(/[?&]token=([^&]+)/);
      if (match) {
        token = decodeURIComponent(match[1]);
        console.log(`✅ Токен извлечён через regex`);
      }
    }
  }
  console.log(`🔍 Извлечённый токен: ${token ? token.substring(0, 20) + '...' : 'null'}`);
  
  // Обрабатываем соединение сразу, так как в библиотеке ws соединение уже установлено
  const handleConnection = () => {
    // Проверяем наличие токена
    if (!token) {
      console.log(`❌ Клиент отключён: нет токена`);
      try {
        ws.send('Ошибка: Токен не предоставлен');
        ws.close(4001, 'Токен не предоставлен');
      } catch (e: any) {
        console.log(`Ошибка при закрытии соединения: ${e.message}`);
        ws.close(4001, 'Токен не предоставлен');
      }
      return;
    }

    // Проверяем токен
    const userData = verifyToken(token);
    if (!userData) {
      console.log(`❌ Клиент отключён: неверный токен`);
      try {
        ws.send('Ошибка: Неверный или истёкший токен');
        ws.close(4003, 'Неверный или истёкший токен');
      } catch (e: any) {
        console.log(`Ошибка при закрытии соединения: ${e.message}`);
        ws.close(4003, 'Неверный или истёкший токен');
      }
      return;
    }

    // Токен валиден - получаем имя пользователя
    const username = userData.username;
    console.log(`✅ Клиент подключился: ${username}`);

    // Отправляем приветствие
    ws.send(`Добро пожаловать, ${username}!`);

    // Обработчик сообщений
    ws.on('message', (data: Buffer) => {
      const message = data.toString();
      console.log(`[${username}] Получено: ${message}`);
      ws.send(`[${username}] Эхо: ${message}`);
    });

    ws.on('close', () => {
      console.log(`👋 Клиент отключился: ${username}`);
    });

    ws.on('error', (error) => {
      console.error(`❌ Ошибка WebSocket [${username}]:`, error);
    });
  };
  
  // В библиотеке ws соединение уже установлено при событии 'connection'
  handleConnection();
});
