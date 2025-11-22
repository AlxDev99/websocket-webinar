# WebSocket Seminar

Полный пример WebSocket с авторизацией (продакшн подход).

## 📚 Документация

**См. [SEMINAR.md](./SEMINAR.md)** - Полное руководство с теорией, инструкциями по запуску и объяснением кода.

## 🚀 Быстрый старт

### Python Backend

```bash
# Активируем виртуальное окружение (если используется venv)
source venv/bin/activate  # Linux/Mac
# или
venv\Scripts\activate  # Windows

cd backend-python
pip install -r requirements.txt

# Терминал 1: HTTP API
python api_auth.py

# Терминал 2: WebSocket
python server_auth.py
```

### Node.js Backend

```bash
cd backend-nodejs
npm install

# Терминал 1: HTTP API
npm run dev:api

# Терминал 2: WebSocket
npm run dev:auth
```

### Frontend

```bash
cd frontend-react
npm install
npm run dev
```

Откройте `http://localhost:3000`

### Использование приложения

1. Выберите режим: **"Чат с авторизацией"**
2. Выберите Backend: **Python** или **Node.js**
3. Войдите с тестовыми данными (см. ниже)
4. **Нажмите кнопку "Подключиться"** для установления WebSocket соединения
5. Отправляйте сообщения в чат

> **Важно:** WebSocket подключение происходит **по кнопке**, а не автоматически при входе.

## 📋 Тестовые пользователи

- `admin` / `admin123`
- `user1` / `password1`
- `test` / `test123`

## 🔌 Порты

- Python HTTP API: `8000`
- Python WebSocket: `8767`
- Node.js HTTP API: `8001`
- Node.js WebSocket: `8768`
- React: `3000`

## 🔍 Проверка через Network (Chrome DevTools)

### Как проверить WebSocket соединение:

1. Откройте DevTools: `F12` или `Ctrl+Shift+I`
2. Перейдите на вкладку **Network**
3. Очистите Network: кнопка "Clear" или `Ctrl+L`
4. В приложении нажмите **"Подключиться"**
5. Найдите запрос типа **WS** (WebSocket):
   - Для Python: `localhost:8767`
   - Для Node.js: `localhost:8768`
6. Откройте запрос и проверьте:
   - **Headers**: `Status Code: 101 Switching Protocols` ✅
   - **Headers → Request URL**: виден токен `?token=eyJhbGc...`
   - **Messages**: обмен сообщениями в реальном времени

### Что проверить:

- ✅ HTTP авторизация: `POST /api/auth/login` → статус 200
- ✅ WebSocket подключение: `ws://localhost:8767/?token=...` → статус 101
- ✅ Сообщения в Messages: видны отправленные и полученные сообщения

### Полезные советы:

- **Фильтры в Network:**
  - `WS` - только WebSocket соединения
  - `XHR` - только HTTP запросы (авторизация)
  - `All` - все запросы

- **Важно:** Не путайте WebSocket соединение к порту 8767/8768 с соединением к порту 3000 (это Vite HMR для hot reload)

- **Сохранить логи:** Правый клик на запросе → "Save all as HAR with content"

