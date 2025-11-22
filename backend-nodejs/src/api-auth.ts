/**
 * HTTP API сервер для авторизации
 * Предоставляет эндпоинт для получения JWT токена
 */
import express from 'express';
import jwt from 'jsonwebtoken';
import cors from 'cors';

const app = express();
const SECRET_KEY = 'your-secret-key-change-in-production';

// Простая база данных пользователей (в проде - реальная БД)
const USERS_DB: Record<string, string> = {
  admin: 'admin123',
  user1: 'password1',
  test: 'test123'
};

app.use(cors());
app.use(express.json());

interface LoginRequest {
  username: string;
  password: string;
}

interface VerifyRequest {
  token: string;
}

// POST /api/auth/login - получение токена
app.post('/api/auth/login', (req, res) => {
  try {
    const { username, password }: LoginRequest = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username и password обязательны' });
    }

    // Проверяем учётные данные
    if (!USERS_DB[username] || USERS_DB[username] !== password) {
      return res.status(401).json({ error: 'Неверные учётные данные' });
    }

    // Генерируем токен
    const token = jwt.sign(
      {
        username,
        exp: Math.floor(Date.now() / 1000) + 86400, // 24 часа
        iat: Math.floor(Date.now() / 1000)
      },
      SECRET_KEY,
      { algorithm: 'HS256' }
    );

    res.json({
      token,
      username,
      expires_in: 86400 // 24 часа в секундах
    });
  } catch (error) {
    res.status(500).json({ error: `Ошибка сервера: ${error}` });
  }
});

// POST /api/auth/verify - проверка токена
app.post('/api/auth/verify', (req, res) => {
  try {
    const { token }: VerifyRequest = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Токен не предоставлен' });
    }

    // Проверяем токен
    try {
      const payload = jwt.verify(token, SECRET_KEY) as jwt.JwtPayload;
      res.json({
        valid: true,
        username: payload.username,
        expires_at: payload.exp
      });
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        return res.status(401).json({ valid: false, error: 'Токен истёк' });
      }
      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({ valid: false, error: 'Неверный токен' });
      }
      throw error;
    }
  } catch (error) {
    res.status(500).json({ error: `Ошибка сервера: ${error}` });
  }
});

const PORT = 8001;

app.listen(PORT, () => {
  console.log(`🔐 HTTP API сервер запущен на http://localhost:${PORT}`);
  console.log('📝 Доступные эндпоинты:');
  console.log('   POST /api/auth/login - получение токена');
  console.log('   POST /api/auth/verify - проверка токена');
});

