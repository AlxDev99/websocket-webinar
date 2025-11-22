import { WebSocketServer, WebSocket } from 'ws';

// Создаём WebSocket сервер на порту 8766 (чтобы не конфликтовать с Python)
const wss = new WebSocketServer({ port: 8766 });

console.log('WebSocket сервер запущен на ws://localhost:8766');

// Обработчик нового подключения
wss.on('connection', (ws: WebSocket, request) => {
    const clientAddress = request.socket.remoteAddress;
    console.log(`Клиент подключился: ${clientAddress}`);

    // Отправляем приветственное сообщение
    ws.send('Добро пожаловать на WebSocket сервер (Node.js)!');

    // Обработчик входящих сообщений
    ws.on('message', (data: Buffer) => {
        const message = data.toString();
        console.log(`Получено сообщение: ${message}`);
        
        // Эхо - отправляем обратно
        ws.send(`Эхо: ${message}`);
    });

    // Обработчик закрытия соединения
    ws.on('close', () => {
        console.log('Клиент отключился');
    });

    // Обработчик ошибок
    ws.on('error', (error) => {
        console.error('Ошибка WebSocket:', error);
    });
});