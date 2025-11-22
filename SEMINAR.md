# WebSocket Seminar - Полное руководство

## 📋 Содержание

1. [Теория WebSocket](#теория-websocket)
2. [Запуск серверов](#запуск-серверов)
3. [Проверка через Network](#проверка-через-network-chrome-devtools)
4. [Объяснение кода](#объяснение-кода)
5. [Архитектура решения](#архитектура-решения)
6. [Решенные проблемы и особенности](#решенные-проблемы-и-особенности-реализации)

---

## 🎓 Теория WebSocket

### Что такое WebSocket?

**WebSocket** — это протокол для двусторонней связи в реальном времени через одно TCP-соединение.

### Проблема, которую решает WebSocket

**HTTP (обычный):**
- Request → Response
- Клиент всегда инициирует запрос
- Соединение закрывается после ответа
- Для real-time нужны постоянные запросы (polling) → неэффективно

**WebSocket:**
- Одно постоянное соединение
- Обе стороны могут отправлять сообщения в любой момент
- Нет overhead HTTP-заголовков
- Идеально для real-time приложений

### Где используется?

- 💬 Чаты (WhatsApp Web, Telegram Web)
- 📊 Real-time дашборды (Grafana, мониторинг)
- 🎮 Онлайн игры
- 🔔 Уведомления (GitHub, Slack)
- 📈 Торговые платформы (биржи)

### Как работает WebSocket?

1. **Handshake (рукопожатие):**
   ```
   Клиент → Сервер: HTTP запрос с заголовком "Upgrade: websocket"
   Сервер → Клиент: HTTP 101 Switching Protocols
   → Соединение переходит в WebSocket режим
   ```

2. **Обмен сообщениями:**
   - Сообщения передаются в виде фреймов
   - Минимальный overhead
   - Двусторонняя связь

3. **Закрытие:**
   - Любая сторона может закрыть соединение
   - Код закрытия указывает причину

---

## 🚀 Запуск серверов

### Вариант 1: Python Backend

#### Шаг 1: Установка зависимостей

**Важно:** Рекомендуется использовать виртуальное окружение (venv) для изоляции зависимостей.

```bash
# Если venv еще не создан
python3 -m venv venv

# Активируем venv
source venv/bin/activate  # Linux/Mac
# или
venv\Scripts\activate  # Windows

cd backend-python
pip install -r requirements.txt
```

После активации venv в терминале будет видно `(venv)` в начале строки.

#### Шаг 2: Запуск HTTP API сервера

```bash
python api_auth.py
```

**Ожидаемый вывод:**
```
🔐 HTTP API сервер запущен на http://localhost:8000
📝 Доступные эндпоинты:
   POST /api/auth/login - получение токена
   POST /api/auth/verify - проверка токена
```

#### Шаг 3: Запуск WebSocket сервера

В **другом терминале**:
```bash
cd backend-python
python server_auth.py
```

**Ожидаемый вывод:**
```
🔐 WebSocket сервер с авторизацией запущен на ws://localhost:8767
💡 Используйте HTTP API на http://localhost:8000/api/auth/login для получения токена
```

---

### Вариант 2: Node.js Backend

#### Шаг 1: Установка зависимостей

```bash
cd backend-nodejs
npm install
```

#### Шаг 2: Запуск HTTP API сервера

```bash
npm run dev:api
```

**Ожидаемый вывод:**
```
🔐 HTTP API сервер запущен на http://localhost:8001
📝 Доступные эндпоинты:
   POST /api/auth/login - получение токена
   POST /api/auth/verify - проверка токена
```

#### Шаг 3: Запуск WebSocket сервера

В **другом терминале**:
```bash
cd backend-nodejs
npm run dev:auth
```

**Ожидаемый вывод:**
```
🔐 WebSocket сервер с авторизацией запущен на ws://localhost:8768
💡 Используйте HTTP API на http://localhost:8001/api/auth/login для получения токена
```

---

### Запуск Frontend

В **третьем терминале**:
```bash
cd frontend-react
npm install  # если ещё не установлено
npm run dev
```

Откройте `http://localhost:3000`

### Использование приложения

1. **Выберите режим:** "Чат с авторизацией"
2. **Выберите Backend:** Python или Node.js
3. **Войдите** с тестовыми данными (см. ниже)
4. **Нажмите кнопку "Подключиться"** для установления WebSocket соединения
5. **Отправляйте сообщения** в чат

> **Важно:** WebSocket подключение происходит **по кнопке**, а не автоматически. Это сделано для демонстрации процесса подключения и возможности переподключения.

---

### Тестовые пользователи

| Username | Password |
|----------|----------|
| admin    | admin123 |
| user1    | password1 |
| test     | test123  |

---

### Порты

| Сервис | Порт |
|--------|------|
| Python HTTP API | 8000 |
| Python WebSocket | 8767 |
| Node.js HTTP API | 8001 |
| Node.js WebSocket | 8768 |
| React Frontend | 3000 |

---

## 🔍 Проверка через Network (Chrome DevTools)

### Как проверить WebSocket соединение:

1. **Откройте DevTools:**
   - Нажмите `F12` или `Ctrl+Shift+I` (Windows/Linux)
   - Или `Cmd+Option+I` (Mac)

2. **Перейдите на вкладку Network**

3. **Очистите Network:**
   - Нажмите кнопку "Clear" (очистить) или `Ctrl+L`

4. **В приложении:**
   - Войдите с тестовыми данными
   - Нажмите кнопку **"Подключиться"**

5. **Найдите WebSocket соединение:**
   - Нажмите на фильтр **"WS"** (WebSocket) вверху панели Network
   - Или введите `ws` в поле поиска
   - Найдите запрос: `localhost:8767` (Python) или `localhost:8768` (Node.js)
   - **НЕ** путайте с `localhost:3000` - это Vite HMR (Hot Module Replacement)

6. **Откройте WebSocket запрос** и проверьте:

#### Вкладка Headers:

**Request Headers:**
```
Request URL: ws://localhost:8767/?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Request Method: GET
Connection: Upgrade
Upgrade: websocket
Sec-WebSocket-Key: ...
Sec-WebSocket-Version: 13
```

**Response Headers:**
```
Status Code: 101 Switching Protocols ✅
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: ...
Server: Python/3.10 websockets/12.0  (для Python)
```

**Важно:** В Request URL виден токен в query параметрах: `?token=eyJhbGc...`

#### Вкладка Messages:

Здесь виден обмен сообщениями в реальном времени:

- **Зеленые стрелки ↓** (вниз) = сообщения от сервера
- **Красные стрелки ↑** (вверх) = сообщения от клиента

Пример:
```
↓ [21:25:30] Добро пожаловать, admin!
↑ [21:25:35] Привет!
↓ [21:25:35] [admin] Эхо: Привет!
```

#### Вкладка Timing:

Показывает временные характеристики:
- **Connection Start** - начало подключения
- **Request/Response** - время handshake
- **Waiting (TTFB)** - время до первого байта

### Проверка HTTP авторизации:

1. Фильтр: **XHR** или **Fetch/XHR**
2. Найдите запрос: `POST /api/auth/login`
3. Откройте его:

**Request Payload:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "eyJhbGc...",
  "username": "admin",
  "expires_in": 86400
}
```

### Что должно быть видно при успешном подключении:

1. ✅ HTTP запрос: `POST /api/auth/login` → статус 200
2. ✅ WebSocket: `ws://localhost:8767/?token=...` → статус 101
3. ✅ Сообщения в Messages: видны отправленные и полученные сообщения

---

## 💻 Объяснение кода

### Архитектура

```
┌─────────────┐
│   React     │  ← Frontend (http://localhost:3000)
│   Client    │
└──────┬──────┘
       │
       ├─── HTTP ────▶ ┌─────────────┐
       │               │  HTTP API   │  ← Авторизация
       │               │   Server    │     (Python: 8000, Node.js: 8001)
       └─── WS ───────▶ ┌─────────────┐
                        │  WebSocket  │  ← Реальное время
                        │   Server    │     (Python: 8767, Node.js: 8768)
                        └─────────────┘
```

---

### Шаг 1: HTTP авторизация (api_auth.py / api-auth.ts)

#### Что делает этот сервер?

Предоставляет HTTP API для получения JWT токенов.

#### Код (Python):

```python
async def login_handler(request):
    # 1. Получаем данные из запроса
    data = await request.json()
    username = data.get('username')
    password = data.get('password')
    
    # 2. Проверяем учётные данные
    if username not in USERS_DB:
        return web.json_response({'error': 'Неверные учётные данные'}, status=401)
    
    if USERS_DB[username] != password:
        return web.json_response({'error': 'Неверные учётные данные'}, status=401)
    
    # 3. Генерируем JWT токен
    payload = {
        'username': username,
        'exp': datetime.utcnow() + timedelta(hours=24),  # Живёт 24 часа
        'iat': datetime.utcnow()
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm='HS256')
    
    # 4. Возвращаем токен
    return web.json_response({
        'token': token,
        'username': username,
        'expires_in': 86400
    })
```

#### CORS (Cross-Origin Resource Sharing):

Для работы с frontend на другом порту (3000) необходимо настроить CORS:

```python
async def cors_middleware(app, handler):
    async def middleware_handler(request):
        if request.method == 'OPTIONS':
            # Для preflight запросов возвращаем ответ с CORS заголовками
            return web.Response(
                headers={
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type'
                }
            )
        response = await handler(request)
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
        return response
    return middleware_handler

app.middlewares.append(cors_middleware)
```

#### Что происходит:

1. **Клиент отправляет запрос:**
   ```javascript
   POST http://localhost:8000/api/auth/login
   {
     "username": "admin",
     "password": "admin123"
   }
   ```

2. **Сервер проверяет учётные данные** (есть ли пользователь, правильный ли пароль)

3. **Сервер генерирует JWT токен:**
   - Содержит username
   - Имеет срок действия (24 часа)
   - Подписан секретным ключом

4. **Сервер возвращает токен:**
   ```json
   {
     "token": "eyJhbGc...",
     "username": "admin",
     "expires_in": 86400
   }
   ```

#### Ключевые моменты:

- ✅ Проверка username/password
- ✅ Генерация JWT токена
- ✅ Токен содержит username и срок действия
- ✅ Токен подписан секретным ключом (безопасность)

---

### Шаг 2: WebSocket сервер (server_auth.py / server-auth.ts)

#### Что делает этот сервер?

Принимает WebSocket подключения и проверяет токен ДО установления соединения.

#### Код (Python):

```python
def get_token_from_url(path: str):
    """Извлекает токен из query параметров URL"""
    if '?' not in path:
        return None
    
    # Извлекаем query строку (часть после "?")
    query_string = path.split('?', 1)[1]
    
    # Парсим query параметры
    # parse_qs возвращает словарь, где значения - списки
    query_params = parse_qs(query_string)
    
    # Получаем токен (если есть несколько - берём первый)
    tokens = query_params.get('token', [])
    return tokens[0] if tokens else None

async def handle_client(websocket, path):
    # 1. Извлекаем токен из URL
    print(f"🔍 Подключение: path={path}")
    token = get_token_from_url(path)
    
    username = None
    
    try:
        # 2. Проверяем наличие токена
        if not token:
            print(f"❌ Клиент отключён: нет токена")
            try:
                # Отправляем сообщение об ошибке перед закрытием
                await websocket.send("Ошибка: Токен не предоставлен")
                await websocket.close(code=4001, reason="Token not provided")
            except Exception as e:
                print(f"Ошибка при закрытии соединения: {e}")
            return
        
        # 3. Проверяем токен
        user_data = verify_token(token)
        if not user_data:
            print(f"❌ Клиент отключён: неверный токен")
            try:
                await websocket.send("Ошибка: Неверный или истёкший токен")
                await websocket.close(code=4003, reason="Invalid token")
            except Exception as e:
                print(f"Ошибка при закрытии соединения: {e}")
            return
        
        # 4. Токен валиден - получаем username
        username = user_data.get('username', 'Unknown')
        print(f"✅ Клиент подключился: {username}")
        
        # 5. Отправляем приветствие
        await websocket.send(f"Добро пожаловать, {username}!")
        
        # 6. Слушаем сообщения
        async for message in websocket:
            print(f"[{username}] Получено: {message}")
            await websocket.send(f"[{username}] Эхо: {message}")
            
    except websockets.exceptions.ConnectionClosed:
        if username:
            print(f"👋 Клиент отключился: {username}")
        else:
            print(f"👋 Клиент отключился до авторизации")
    except Exception as e:
        print(f"❌ Ошибка при обработке клиента: {e}")
```

#### Что происходит:

1. **Клиент подключается с токеном:**
   ```javascript
   ws://localhost:8767?token=eyJhbGc...
   ```

2. **Сервер извлекает токен из URL:**
   - Использует `parse_qs` (Python) или `URL.searchParams` (Node.js)
   - Это стандартные библиотеки (как делают в продакшене)

3. **Сервер проверяет токен:**
   - Декодирует JWT токен
   - Проверяет подпись
   - Проверяет срок действия

4. **Если токен валиден:**
   - Соединение устанавливается
   - Отправляется приветствие
   - Начинается обмен сообщениями

5. **Если токен невалиден:**
   - Соединение закрывается с кодом ошибки (4001 или 4003)

#### Ключевые моменты:

- ✅ Токен передаётся в query параметрах
- ✅ Сервер проверяет токен **ДО** установления соединения
- ✅ Используются стандартные библиотеки (`parse_qs`, `URL`)
- ✅ Понятные коды ошибок (4001, 4003)

---

### Шаг 3: Frontend - подключение по кнопке

#### Что делает frontend?

**Важно:** Подключение происходит **по кнопке**, а не автоматически. Это позволяет:
- Контролировать момент подключения
- Переподключаться при необходимости
- Видеть процесс подключения

#### Код (React Hook):

```typescript
export function useWebSocket(url: string | null) {
  const [status, setStatus] = useState<WebSocketStatus>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    if (!url) return;
    
    // Закрываем предыдущее соединение, если оно есть
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN || 
          wsRef.current.readyState === WebSocket.CONNECTING) {
        wsRef.current.close();
      }
      wsRef.current = null;
    }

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
      setStatus('error');
      addMessage('Ошибка соединения', 'error');
    };

    ws.onclose = (event) => {
      setStatus('disconnected');
      if (event.code !== 1000) {
        addMessage(`Соединение закрыто (код: ${event.code})`, 'system');
      }
    };
  }, [url]);

  // НЕ подключаемся автоматически - только по кнопке
  // useEffect(() => { ... }) - убран автоматический вызов connect()
  
  return { status, messages, sendMessage, connect, disconnect };
}
```

#### Использование в компоненте:

```typescript
const { status, messages, sendMessage, connect, disconnect } = useWebSocket(wsUrl);

// Кнопка подключения
{status === 'disconnected' && (
  <button onClick={connect}>Подключиться</button>
)}
```

### Шаг 4: Обмен сообщениями

#### Что происходит:

1. **Клиент отправляет сообщение:**
   ```typescript
   ws.send("Привет, сервер!");
   ```

2. **Сервер получает сообщение:**
   ```python
   async for message in websocket:
       print(f"[{username}] Получено: {message}")
   ```

3. **Сервер отправляет ответ:**
   ```python
   await websocket.send(f"[{username}] Эхо: {message}")
   ```

4. **Клиент получает ответ:**
   ```typescript
   ws.onmessage = (event) => {
       addMessage(event.data); // "[admin] Эхо: Привет, сервер!"
   }
   ```

#### Ключевые моменты:

- ✅ Двусторонняя связь
- ✅ Сообщения в реальном времени
- ✅ Сервер знает, кто отправил сообщение (из токена)

---

## 🏗️ Архитектура решения

### Почему два сервера?

1. **HTTP API сервер** (`api_auth.py` / `api-auth.ts`):
   - Выдаёт токены
   - Проверяет учётные данные
   - Работает по протоколу HTTP

2. **WebSocket сервер** (`server_auth.py` / `server-auth.ts`):
   - Проверяет токены
   - Обеспечивает real-time связь
   - Работает по протоколу WebSocket

### Почему именно так?

#### 1. Разделение ответственности

- **HTTP API** → авторизация (выдача токенов)
- **WebSocket** → реальное время (обмен сообщениями)

#### 2. Безопасность

- Токен проверяется ДО установления соединения
- Невалидные токены отклоняются сразу
- Токен имеет срок действия (24 часа)

#### 3. Масштабируемость

- HTTP API и WebSocket могут быть на разных серверах
- Можно масштабировать независимо
- Один токен можно использовать для нескольких WebSocket соединений

### Коды ошибок WebSocket

- `4001` - Токен не предоставлен
- `4003` - Неверный или истёкший токен

Эти коды помогают клиенту понять, что пошло не так.

---

## 📝 Полный цикл работы

1. **Клиент отправляет HTTP запрос:**
   ```
   POST /api/auth/login
   {username: "admin", password: "admin123"}
   ```

2. **Сервер возвращает токен:**
   ```json
   {token: "eyJhbGc...", username: "admin"}
   ```

3. **Клиент нажимает кнопку "Подключиться":**
   - Frontend создаёт WebSocket соединение с токеном в URL
   ```
   ws://localhost:8767?token=eyJhbGc...
   ```

4. **Сервер проверяет токен:**
   - Извлекает из URL
   - Декодирует JWT
   - Проверяет валидность

5. **Если токен валиден:**
   - Соединение устанавливается
   - Отправляется приветствие
   - Начинается обмен сообщениями

6. **Если токен невалиден:**
   - Соединение закрывается с кодом ошибки

---

## 🎯 Ключевые концепции для семинара

### 1. WebSocket vs HTTP

| HTTP | WebSocket |
|------|-----------|
| Request → Response | Постоянное соединение |
| Клиент всегда инициирует | Обе стороны могут отправлять |
| Закрывается после ответа | Остаётся открытым |
| Только текст/JSON | Любые данные (бинарные тоже) |

### 2. Авторизация в WebSocket

- **Проблема:** WebSocket не поддерживает заголовки Authorization как HTTP
- **Решение:** Передаём токен в query параметрах при подключении
- **Проверка:** Сервер проверяет токен ДО установления соединения

### 3. JWT токены

- Содержат данные пользователя (username)
- Имеют срок действия (exp)
- Подписаны секретным ключом (безопасность)
- Можно проверить без обращения к базе данных

### 4. Продакшн подход

- Используем стандартные библиотеки (`parse_qs`, `URL`)
- Разделяем HTTP API и WebSocket серверы
- Проверяем токен ДО установления соединения
- Используем понятные коды ошибок
- Настраиваем CORS для работы с frontend
- Подключение по требованию (по кнопке), а не автоматически
- Обработка ошибок с отправкой сообщений перед закрытием соединения

---

## ✅ Итоги

Теперь вы понимаете:

1. ✅ Что такое WebSocket и зачем он нужен
2. ✅ Как работает авторизация в WebSocket
3. ✅ Как передаётся токен при подключении
4. ✅ Как сервер проверяет токен
5. ✅ Как происходит обмен сообщениями
6. ✅ Почему используется такой подход в продакшене
7. ✅ Как проверить работу через Network в Chrome DevTools
8. ✅ Как настроить CORS для работы с frontend
9. ✅ Как реализовать подключение по требованию (по кнопке)

**Готово для демонстрации на семинаре!** 🎉

---

## 🐛 Решенные проблемы и особенности реализации

### CORS (Cross-Origin Resource Sharing)

**Проблема:** Frontend на порту 3000 не может делать запросы к API на порту 8000/8001 из-за политики браузера.

**Решение:** Настроен CORS middleware в Python API сервере, который:
- Обрабатывает preflight запросы (OPTIONS)
- Добавляет необходимые заголовки в ответы
- Разрешает запросы с любого origin (для разработки)

### Подключение по кнопке

**Почему не автоматически?**
- Позволяет контролировать момент подключения
- Даёт возможность переподключения
- Упрощает демонстрацию процесса подключения
- Избегает конфликтов при переключении между бэкендами

### Обработка ошибок WebSocket

**Особенности:**
- Сервер отправляет сообщение об ошибке перед закрытием соединения
- Используются понятные коды ошибок (4001, 4003)
- Логирование всех этапов подключения для отладки

### Различия Python и Node.js реализаций

**Python (websockets):**
- Использует `async/await` синтаксис
- `parse_qs` для парсинга query параметров
- Слушает на `0.0.0.0` для принятия подключений

**Node.js (ws):**
- Использует callbacks и события
- `URL` API для парсинга query параметров
- Соединение уже установлено при событии `connection`

