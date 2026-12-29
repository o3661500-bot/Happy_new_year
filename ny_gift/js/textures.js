import * as THREE from 'three';

// Мягкий круглый градиент (снег, свечение, ореолы)
export function createCircleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.6)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
}

// Полоски для навесов
export function createStripesTexture(colorA = '#b81414', colorB = '#ffffff', stripes = 8) {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const w = canvas.width / stripes;
    for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
        ctx.fillRect(i * w, 0, w, canvas.height);
    }
    return new THREE.CanvasTexture(canvas);
}

// Текстура вывесок
export function createTextTexture(text, { bg = '#3d1c10', fg = '#ffe4a0' } = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 160;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = fg; ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.fillStyle = fg;
    ctx.font = 'bold 60px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    return new THREE.CanvasTexture(canvas);
}

// Белые резные рождественские завитки на красном фронтоне (как на фото 5)
export function createChaletFacadeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    // Красный фон
    ctx.fillStyle = '#9e1515';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Белые праздничные завитки
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';

    function drawSpiral(cx, cy, r, angleStart) {
        ctx.beginPath();
        for (let a = 0; a < 3.5 * Math.PI; a += 0.1) {
            const rad = r * (1 - a / (3.5 * Math.PI));
            const x = cx + Math.cos(angleStart + a) * rad;
            const y = cy + Math.sin(angleStart + a) * rad;
            if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    // Центральная розетка
    ctx.beginPath();
    ctx.arc(256, 120, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(256, 120, 36, 0, Math.PI * 2);
    ctx.stroke();

    // Завитки по бокам
    drawSpiral(150, 130, 48, 0);
    drawSpiral(362, 130, 48, Math.PI);
    drawSpiral(90, 180, 35, 0.5);
    drawSpiral(422, 180, 35, Math.PI - 0.5);

    // Точки-горошины
    ctx.fillStyle = '#ffffff';
    for (let x = 60; x <= 450; x += 35) {
        ctx.beginPath();
        ctx.arc(x, 40, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
}

// Дощатый деревянный настил (площадь ярмарки)
export function createWoodPlanksTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(0, 0, 512, 512);

    const plankCount = 16;
    const h = 512 / plankCount;
    for (let i = 0; i < plankCount; i++) {
        // Случайный оттенок доски
        const shade = Math.floor(Math.random() * 25 - 12);
        ctx.fillStyle = `rgb(${75 + shade}, ${48 + shade}, ${32 + shade})`;
        ctx.fillRect(0, i * h + 2, 512, h - 4);
        
        // Линии стыков
        ctx.fillStyle = '#22140c';
        ctx.fillRect(0, i * h, 512, 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}
// Крафтовая бумага с новогодними снежинками и точечками
export function createKraftPatternTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Тёплый крафтовый фон
    ctx.fillStyle = '#c5a074';
    ctx.fillRect(0, 0, 256, 256);

    // Золотисто-коричневые снежинки и звездочки
    ctx.fillStyle = '#8c5e32';
    ctx.strokeStyle = '#8c5e32';
    ctx.lineWidth = 2.5;

    function drawStar(cx, cy, r) {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
        ctx.stroke();
    }

    // Рассыпаем паттерн
    for (let x = 32; x < 256; x += 64) {
        for (let y = 32; y < 256; y += 64) {
            drawStar(x, y, 12);
            ctx.beginPath();
            ctx.arc(x + 32, y + 32, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
}

// Рождественский красно-белый зигзаг (шеврон)
export function createChevronPatternTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#c91818';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'miter';

    const step = 32;
    for (let y = -32; y <= 288; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(64, y + 24);
        ctx.lineTo(128, y);
        ctx.lineTo(192, y + 24);
        ctx.lineTo(256, y);
        ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
}