"""
WebSocket сервер с авторизацией (продакшн вариант)
"""
import asyncio
import websockets
import jwt
from urllib.parse import parse_qs

# Секретный ключ для JWT (в проде - в переменных окружения)
SECRET_KEY = "your-secret-key-change-in-production"

def verify_token(token: str):
    """Проверяет JWT токен и возвращает данные пользователя или None"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None

def get_token_from_url(path: str):
    """Извлекает токен из query параметров URL
    
    Использует parse_qs из стандартной библиотеки Python
    (как делают в продакшене)
    """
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
    """Обработчик каждого подключившегося клиента"""
    # Извлекаем токен из URL
    print(f"🔍 Подключение: path={path}")
    token = get_token_from_url(path)
    print(f"🔍 Извлечённый токен: {token[:20] + '...' if token else None}")
    
    username = None
    
    try:
        # Проверяем наличие токена
        if not token:
            print(f"❌ Клиент отключён: нет токена")
            try:
                # Отправляем сообщение об ошибке перед закрытием
                await websocket.send("Ошибка: Токен не предоставлен")
                await websocket.close(code=4001, reason="Token not provided")
            except Exception as e:
                print(f"Ошибка при закрытии соединения (нет токена): {e}")
            return
        
        # Проверяем токен
        user_data = verify_token(token)
        if not user_data:
            print(f"❌ Клиент отключён: неверный токен")
            try:
                # Отправляем сообщение об ошибке перед закрытием
                await websocket.send("Ошибка: Неверный или истёкший токен")
                await websocket.close(code=4003, reason="Invalid token")
            except Exception as e:
                print(f"Ошибка при закрытии соединения (неверный токен): {e}")
            return
        
        # Токен валиден - получаем имя пользователя
        username = user_data.get('username', 'Unknown')
        print(f"✅ Клиент подключился: {username}")
        
        # Отправляем приветствие
        await websocket.send(f"Добро пожаловать, {username}!")
        
        # Слушаем сообщения от клиента
        async for message in websocket:
            print(f"[{username}] Получено: {message}")
            # Отправляем эхо обратно
            await websocket.send(f"[{username}] Эхо: {message}")
            
    except websockets.exceptions.ConnectionClosed:
        if username:
            print(f"👋 Клиент отключился: {username}")
        else:
            print(f"👋 Клиент отключился до авторизации")
    except Exception as e:
        print(f"❌ Ошибка при обработке клиента: {e}")
        import traceback
        traceback.print_exc()
        try:
            await websocket.close(code=1011, reason=f"Server error: {str(e)}")
        except:
            pass

async def main():
    # Слушаем на всех интерфейсах (0.0.0.0), чтобы принимать подключения
    async with websockets.serve(handle_client, "0.0.0.0", 8767):
        print("🔐 WebSocket сервер с авторизацией запущен на ws://localhost:8767")
        print("💡 Используйте HTTP API на http://localhost:8000/api/auth/login для получения токена")
        await asyncio.Future()

if __name__ == "__main__":
    asyncio.run(main())
