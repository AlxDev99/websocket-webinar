"""
HTTP API сервер для авторизации
Предоставляет эндпоинт для получения JWT токена
"""
from aiohttp import web
import jwt
from datetime import datetime, timedelta

SECRET_KEY = "your-secret-key-change-in-production"

# Простая база данных пользователей
USERS_DB = {
    "admin": "admin123",
    "user1": "password1",
    "test": "test123"
}

def generate_token(username: str):
    """Генерирует JWT токен для пользователя"""
    # Создаём данные для токена
    payload = {
        'username': username,
        'exp': datetime.utcnow() + timedelta(hours=24),  # Токен живёт 24 часа
        'iat': datetime.utcnow()
    }
    # Кодируем токен
    token = jwt.encode(payload, SECRET_KEY, algorithm='HS256')
    return token

async def login_handler(request):
    """Обработчик POST /api/auth/login"""
    try:
        # Получаем данные из запроса
        data = await request.json()
        username = data.get('username')
        password = data.get('password')
        
        # Проверяем, что username и password переданы
        if not username or not password:
            return web.json_response(
                {'error': 'Username и password обязательны'},
                status=400
            )
        
        # Проверяем учётные данные
        if username not in USERS_DB:
            return web.json_response(
                {'error': 'Неверные учётные данные'},
                status=401
            )
        
        if USERS_DB[username] != password:
            return web.json_response(
                {'error': 'Неверные учётные данные'},
                status=401
            )
        
        # Всё правильно - генерируем токен
        token = generate_token(username)
        
        # Возвращаем токен
        return web.json_response({
            'token': token,
            'username': username,
            'expires_in': 86400  # 24 часа
        })
        
    except Exception as e:
        return web.json_response(
            {'error': f'Ошибка сервера: {str(e)}'},
            status=500
        )

async def verify_handler(request):
    """Обработчик POST /api/auth/verify - проверка токена"""
    try:
        # Получаем токен из запроса
        data = await request.json()
        token = data.get('token')
        
        if not token:
            return web.json_response(
                {'error': 'Токен не предоставлен'},
                status=400
            )
        
        # Проверяем токен
        try:
            # Декодируем токен
            payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            # Токен валиден
            return web.json_response({
                'valid': True,
                'username': payload.get('username'),
                'expires_at': payload.get('exp')
            })
        except jwt.ExpiredSignatureError:
            # Токен истёк
            return web.json_response(
                {'valid': False, 'error': 'Токен истёк'},
                status=401
            )
        except:
            # Токен невалиден
            return web.json_response(
                {'valid': False, 'error': 'Неверный токен'},
                status=401
            )
            
    except Exception as e:
        return web.json_response(
            {'error': f'Ошибка сервера: {str(e)}'},
            status=500
        )

def create_app():
    """Создаёт и настраивает приложение"""
    app = web.Application()
    
    # CORS - разрешаем запросы с любого домена (для разработки)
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
    
    # Регистрируем эндпоинты
    app.router.add_post('/api/auth/login', login_handler)
    app.router.add_post('/api/auth/verify', verify_handler)
    
    return app

if __name__ == "__main__":
    app = create_app()
    print("🔐 HTTP API сервер запущен на http://localhost:8000")
    print("📝 Доступные эндпоинты:")
    print("   POST /api/auth/login - получение токена")
    print("   POST /api/auth/verify - проверка токена")
    web.run_app(app, port=8000)

