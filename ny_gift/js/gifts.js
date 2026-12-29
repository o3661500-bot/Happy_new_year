import * as THREE from 'three';

// 1. Крафтовая бумага со снежинками
function createKraftTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#c5a074';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#8c5e32';
    ctx.fillStyle = '#8c5e32';
    ctx.lineWidth = 2.5;

    for (let x = 32; x < 256; x += 64) {
        for (let y = 32; y < 256; y += 64) {
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI) / 4;
                ctx.moveTo(x, y);
                ctx.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11);
            }
            ctx.stroke();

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

// 2. Красно-белый шеврон/зигзаг
function createChevronTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#c91818';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'miter';

    for (let y = -32; y <= 288; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(64, y + 22);
        ctx.lineTo(128, y);
        ctx.lineTo(192, y + 22);
        ctx.lineTo(256, y);
        ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
}

export function buildGifts(scene) {
    const gifts = [];

    const texKraft = createKraftTexture();
    const texChevron = createChevronTexture();

    const matKraft = new THREE.MeshStandardMaterial({ map: texKraft, roughness: 0.85 });
    const matChevron = new THREE.MeshStandardMaterial({ map: texChevron, roughness: 0.6 });
    const matWhite = new THREE.MeshStandardMaterial({ color: 0xfbfbfb, roughness: 0.35 });
    const matRed = new THREE.MeshStandardMaterial({ color: 0xc91818, roughness: 0.4 });
    const matRibbonRed = new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.25 });
    const matRibbonWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });

    // Раскладка ярусов подарков
    const giftsConfig = [
        // 1. ЛЕВАЯ СТОПКА (НИЗ): широкая белая коробка на полу
        {
            w: 0.60, h: 0.28, d: 0.56,
            x: -0.72, y: 0.14, z: 2.42, rotY: 0.08,
            mat: matWhite, ribMat: matRibbonRed,
            text: "Самый главный подарок этого года — это ты рядом со мной! ❤️",
            img: "photos/photo1.jpg"
        },
        // 2. ЛЕВАЯ СТОПКА (ВЕРХ): крафтовая коробочка лежит на белой
        {
            w: 0.44, h: 0.22, d: 0.40,
            x: -0.70, y: 0.28 + 0.11, z: 2.43, rotY: -0.06,
            mat: matKraft, ribMat: matRibbonRed,
            text: "Один из самых классных и тёплых моментов этого года! 📸✨",
            img: "photos/photo2.jpg"
        },
        // 3. ЦЕНТР (НИЗ): длинный крафтовый кирпичик
        {
            w: 0.82, h: 0.26, d: 0.46,
            x: -0.02, y: 0.13, z: 2.62, rotY: 0.02,
            mat: matKraft, ribMat: matRibbonRed,
            text: "Я всегда рядом, верю в тебя и поддержу в любых начинаниях! 🤍",
            img: "photos/photo3.jpg"
        },
        // 4. ЦЕНТР (СЕРЕДИНА): красный подарок на крафтовом
        {
            w: 0.52, h: 0.24, d: 0.40,
            x: -0.12, y: 0.26 + 0.12, z: 2.60, rotY: -0.04,
            mat: matRed, ribMat: matRibbonWhite,
            text: "Пусть в Новом Году исполнятся абсолютно все твои мечты! ✨",
            img: "photos/photo4.jpg"
        },
        // 5. ЦЕНТР (ВЕРХ): маленькая крафтовая коробочка на красной
        {
            w: 0.36, h: 0.20, d: 0.32,
            x: -0.08, y: 0.26 + 0.24 + 0.10, z: 2.58, rotY: 0.12,
            mat: matKraft, ribMat: matRibbonRed,
            text: "Обещаю радовать тебя вкусняшками и обнимашками еще чаще! 🍫",
            img: "photos/photo5.jpg"
        },
        // 6. СПРАВА: высокая белая коробка с акцентным бантом
        {
            w: 0.46, h: 0.72, d: 0.38,
            x: 0.58, y: 0.36, z: 2.42, rotY: -0.15,
            mat: matWhite, ribMat: matRibbonRed, bigBow: true,
            text: "С Новым Годом, мое солнышко! Безумно люблю тебя! 🎄❄️",
            img: "photos/photo6.jpg"
        },
        // 7. СПРАВА СЗАДИ: подарок в красно-белый шеврон
        {
            w: 0.42, h: 0.65, d: 0.42,
            x: 0.88, y: 0.325, z: 2.12, rotY: 0.20,
            mat: matChevron, ribMat: matRibbonRed,
            text: "Ты делаешь каждый мой день по-настоящему особенным! ❤️",
            img: "photos/photo7.jpg"
        }
    ];

    giftsConfig.forEach(data => {
        const g = new THREE.Group();
        const { w, h, d, mat, ribMat } = data;

        // 1. Идеальная коробка
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        box.castShadow = true;
        box.receiveShadow = true;
        g.add(box);

        // 2. Гладкие ленты, плотно прилегающие к коробке
        const ribW = Math.min(w, d) * 0.16;
        const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.008, h * 1.008, ribW), ribMat);
        const rib2 = new THREE.Mesh(new THREE.BoxGeometry(ribW, h * 1.008, d * 1.008), ribMat);
        g.add(rib1, rib2);

        // 3. Аккуратный бант строго на верхней крышке коробки
        const bowScale = data.bigBow ? Math.min(w, d) * 1.2 : Math.min(w, d);
        const bowGeo = new THREE.TorusGeometry(bowScale * 0.16, bowScale * 0.045, 8, 14);
        const bow1 = new THREE.Mesh(bowGeo, ribMat);
        const bow2 = new THREE.Mesh(bowGeo, ribMat);
        bow1.position.y = h / 2 + bowScale * 0.08; bow1.rotation.y = Math.PI / 4;
        bow2.position.y = h / 2 + bowScale * 0.08; bow2.rotation.y = -Math.PI / 4;

        const knot = new THREE.Mesh(new THREE.SphereGeometry(bowScale * 0.065, 8, 8), ribMat);
        knot.position.y = h / 2 + bowScale * 0.08;
        g.add(bow1, bow2, knot);

        // 4. Сенсорная зона для безошибочного тапа с экрана телефона
        const hitBox = new THREE.Mesh(
            new THREE.BoxGeometry(w * 1.08, h * 1.08, d * 1.08),
            new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        );
        g.add(hitBox);

        // Позиционирование на сцене
        g.position.set(data.x, data.y, data.z);
        g.rotation.y = data.rotY;

        g.userData.giftData = data;
        g.userData.baseY = data.y;

        scene.add(g);
        gifts.push(g);
    });

    return gifts;
}