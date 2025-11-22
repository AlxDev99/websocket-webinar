import asyncio
import websockets

async def handle_client(websocket, path):
    """Обработчик каждого подключившегося клиента"""
    print(f"Клиент подключился: {websocket.remote_address}")
    
    try:
        # Отправляем приветственное сообщение
        await websocket.send("Добро пожаловать на WebSocket сервер!")
        
        # Слушаем сообщения от клиента
        async for message in websocket:
            print(f"Получено сообщение: {message}")
            # Эхо - отправляем обратно
            await websocket.send(f"Эхо: {message}")
            
    except websockets.exceptions.ConnectionClosed:
        print("Клиент отключился")

async def main():
    # Запускаем сервер на localhost:8765
    async with websockets.serve(handle_client, "localhost", 8765):
        print("WebSocket сервер запущен на ws://localhost:8765")
        await asyncio.Future()  # Работаем бесконечно

if __name__ == "__main__":
    asyncio.run(main())