const socket = io();
const canvas = document.getElementById('whiteboard');
const context = canvas.getContext('2d');

// Налаштування розмірів
const headerHeight = 60; // Висота панелі .controls зі style.css
canvas.width = window.innerWidth;
canvas.height = window.innerHeight - headerHeight;

let drawing = false;
let current = { x: 0, y: 0 };
let color = '#2c3e50'; // Колір за замовчуванням

// Функція для малювання ліній
function drawLine(x0, y0, x1, y1, lineColor, emit) {
    context.beginPath();
    context.moveTo(x0, y0);
    context.lineTo(x1, y1);
    context.strokeStyle = lineColor;
    context.lineWidth = 3;
    context.lineCap = 'round';
    context.stroke();
    context.closePath();

    if (!emit) return;

    // Надсилаємо дані іншим користувачам, тобто нормалізовані координати
    socket.emit('drawing', {
        x0: x0 / canvas.width,
        y0: y0 / canvas.height,
        x1: x1 / canvas.width,
        y1: y1 / canvas.height,
        color: lineColor
    });
}

// Обробка подій миші
canvas.addEventListener('mousedown', (e) => {
    drawing = true;
    current.x = e.clientX;
    current.y = e.clientY - headerHeight;
});

canvas.addEventListener('mousemove', (e) => {
    if (!drawing) return;
    
    const newX = e.clientX;
    const newY = e.clientY - headerHeight;
    
    drawLine(current.x, current.y, newX, newY, color, true);
    
    current.x = newX;
    current.y = newY;
});

canvas.addEventListener('mouseup', () => { drawing = false; });
canvas.addEventListener('mouseout', () => { drawing = false; });

// Отримання малюнків від інших клієнтів
socket.on('drawing', (data) => {
    const w = canvas.width;
    const h = canvas.height;
    drawLine(data.x0 * w, data.y0 * h, data.x1 * w, data.y1 * h, data.color, false);
});

// Адаптація під зміну розміру вікна
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - headerHeight;
});