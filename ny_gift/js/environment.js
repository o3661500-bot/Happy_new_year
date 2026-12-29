import * as THREE from 'three';
import { createStripesTexture, createTextTexture } from './textures.js';

export function buildEnvironment(scene, softTexture) {
    const env = { snowmen: [], smokePuffs: [] };
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xeaf2fc, roughness: 0.9 });

    // 1. БЕСКОНЕЧНАЯ СНЕЖНАЯ ПОЛЯНА (без деревянных стыков)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), snowMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // 2. ДАЛЬНИЕ СУГРОБЫ ПО ПЕРИМЕТРУ (маскируют горизонт)
    const driftGeo = new THREE.SphereGeometry(1, 12, 8);
    for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const r = 15.5 + (i % 3) * 1.8;
        const d = new THREE.Mesh(driftGeo, snowMat);
        d.position.set(Math.cos(a) * r, -0.2, Math.sin(a) * r);
        d.scale.set(4.5 + (i % 2), 1.5 + (i % 3) * 0.4, 4);
        d.receiveShadow = true;
        scene.add(d);
    }

    // Тёмный фоновый лес
    const createPine = (x, z, scale) => {
        const pine = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ color: 0x0c2417, roughness: 0.9, flatShading: true });
        for (let i = 0; i < 3; i++) {
            const c = new THREE.Mesh(new THREE.ConeGeometry(0.95 - i * 0.22, 1.2, 7), mat);
            c.position.y = 0.6 + i * 0.65;
            pine.add(c);
        }
        pine.position.set(x, 0, z);
        pine.scale.setScalar(scale);
        scene.add(pine);
    };
    for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        const r = 17 + (i % 4) * 2;
        createPine(Math.cos(a) * r, Math.sin(a) * r, 1.6 + Math.random() * 0.8);
    }

    // 3. РОЖДЕСТВЕНСКИЕ ПАВИЛЬОНЫ С ИСПРАВЛЕННЫМИ КРЫШАМИ
    const houses = [
        createFestiveChalet(softTexture, -8.8, -7.8, 0.72),
        createFestiveChalet(softTexture, 0, -11.2, 0.0),
        createFestiveChalet(softTexture, 8.8, -7.5, -0.72)
    ];
    houses.forEach(h => {
        scene.add(h);
        h.updateMatrixWorld(true);
        const top = h.localToWorld(h.userData.chimneyTop.clone());
        for (let i = 0; i < 3; i++) {
            const puff = new THREE.Sprite(new THREE.SpriteMaterial({
                map: softTexture, color: 0xdde5f0, transparent: true, opacity: 0.35, depthWrite: false
            }));
            puff.userData = { base: top, phase: i / 3, speed: 0.22 };
            scene.add(puff);
            env.smokePuffs.push(puff);
        }
    });

    // 4. ЯРМАРОЧНЫЕ ЛАРЬКИ
    scene.add(createMarketStall(softTexture, -8.5, 2.0, 1.45, 'КАКАО'));
    scene.add(createMarketStall(softTexture, 8.5, 2.0, -1.45, 'СБИТЕНЬ'));

    // 5. МИЛЫЕ СНЕГОВИКИ В НОВОГОДНИХ ШАПОЧКАХ
    env.snowmen.push(createSnowman(-4.8, -4.5, 0.5, 'santa_red'));
    env.snowmen.push(createSnowman(5.0, -4.2, -0.5, 'santa_blue'));
    env.snowmen.push(createSnowman(-4.4, 5.0, 2.2, 'tophat'));
    env.snowmen.forEach(sm => scene.add(sm));

    // 6. ЗВЁЗДЫ И ЛУНА
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 45 + Math.random() * 20;
        starPos[i * 3] = Math.cos(a) * r;
        starPos[i * 3 + 1] = 8 + Math.random() * 40;
        starPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const skyGeo = new THREE.BufferGeometry();
    skyGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(skyGeo, new THREE.PointsMaterial({
        size: 0.5, map: softTexture, color: 0xd6e5ff, transparent: true, opacity: 0.9, depthWrite: false, fog: false
    })));

    const moon = new THREE.Sprite(new THREE.SpriteMaterial({
        map: softTexture, color: 0xfff3d1, transparent: true, opacity: 0.95, depthWrite: false, fog: false
    }));
    moon.scale.set(7, 7, 1);
    moon.position.set(-28, 26, -42);
    scene.add(moon);

    return env;
}

export function updateEnvironment(env, t) {
    env.snowmen.forEach((sm, i) => { sm.rotation.z = Math.sin(t * 2 + i) * 0.03; });
    env.smokePuffs.forEach(p => {
        const prog = (t * p.userData.speed + p.userData.phase) % 1;
        p.position.copy(p.userData.base);
        p.position.y += prog * 1.6;
        p.position.x += Math.sin(prog * 4 + p.userData.phase * 8) * 0.12;
        const s = 0.22 + prog * 0.85;
        p.scale.set(s, s, 1);
        p.material.opacity = 0.38 * (1 - prog);
    });
}

// ==================== ДОМИК С ПРАВИЛЬНОЙ ДВУСКАТНОЙ КРЫШЕЙ ====================
function createFestiveChalet(softTexture, x, z, rotY) {
    const chalet = new THREE.Group();

    const redWood = new THREE.MeshStandardMaterial({ color: 0x9b1b1b, roughness: 0.75 });
    const whiteSnow = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.85 });
    const warmGlass = new THREE.MeshBasicMaterial({ color: 0xffd56b });

    const W = 2.4;  // ширина дома
    const H = 1.45; // высота прямоугольных стен
    const D = 2.2;  // глубина дома
    const roofH = 0.95; // высота конька крыши

    // 1. Прямоугольный сруб
    const base = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), redWood);
    base.position.y = H / 2;
    base.castShadow = true; base.receiveShadow = true;
    chalet.add(base);

    // 2. Треугольные фронтоны (спереди и сзади), строго подогнанные под крышу
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-W / 2, 0);
    gableShape.lineTo(0, roofH);
    gableShape.lineTo(W / 2, 0);
    gableShape.closePath();

    // Передний и задний фронтоны
    [-D / 2, D / 2 - 0.04].forEach(zPos => {
        const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(gableShape, { depth: 0.04, bevelEnabled: false }), redWood);
        gable.position.set(0, H, zPos);
        chalet.add(gable);
    });

    // 3. Скаты крыши (наклонные пластины с широкими свесами со всех 4 сторон)
    const overhang = 0.22;
    const slopeLen = Math.hypot(W / 2 + overhang, roofH) + 0.05; // Точная длина ската
    const angle = Math.atan2(roofH, W / 2 + overhang); // Угол наклона крыши

    const roofGeo = new THREE.BoxGeometry(slopeLen, 0.12, D + overhang * 2);

    // Левый скат
    const roofL = new THREE.Mesh(roofGeo, whiteSnow);
    roofL.position.set(-(W / 4 + overhang / 2), H + roofH / 2 + 0.02, 0);
    roofL.rotation.z = angle;
    roofL.castShadow = true;

    // Правый скат
    const roofR = new THREE.Mesh(roofGeo, whiteSnow);
    roofR.position.set((W / 4 + overhang / 2), H + roofH / 2 + 0.02, 0);
    roofR.rotation.z = -angle;
    roofR.castShadow = true;
    chalet.add(roofL, roofR);

    // Белый декоративный конёк на стыке скатов
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, D + overhang * 2 + 0.02), whiteSnow);
    ridge.position.set(0, H + roofH + 0.05, 0);
    chalet.add(ridge);

    // Резные белые карнизы (наличники) спереди
    const trimGeo = new THREE.BoxGeometry(slopeLen, 0.08, 0.06);
    const trimL = new THREE.Mesh(trimGeo, whiteSnow);
    trimL.position.set(-(W / 4 + overhang / 2), H + roofH / 2 + 0.02, D / 2 + overhang);
    trimL.rotation.z = angle;

    const trimR = new THREE.Mesh(trimGeo, whiteSnow);
    trimR.position.set((W / 4 + overhang / 2), H + roofH / 2 + 0.02, D / 2 + overhang);
    trimR.rotation.z = -angle;
    chalet.add(trimL, trimR);

    // Декоративные зубцы-сосульки под карнизом
    for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const icicleGeo = new THREE.ConeGeometry(0.04, 0.16, 4);
        
        const icL = new THREE.Mesh(icicleGeo, whiteSnow);
        icL.position.set(-overhang * 0.5 - t * (W / 2), H + roofH * (1 - t) - 0.06, D / 2 + overhang);
        icL.rotation.x = Math.PI;

        const icR = new THREE.Mesh(icicleGeo, whiteSnow);
        icR.position.set(overhang * 0.5 + t * (W / 2), H + roofH * (1 - t) - 0.06, D / 2 + overhang);
        icR.rotation.x = Math.PI;

        chalet.add(icL, icR);
    }

    // 4. Тёплая освещённая витрина
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.06), whiteSnow);
    winFrame.position.set(0, 0.8, D / 2 + 0.01);
    chalet.add(winFrame);

    const winGlass = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.78, 0.07), warmGlass);
    winGlass.position.set(0, 0.8, D / 2 + 0.01);
    chalet.add(winGlass);

    // Переплёт витрины
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.08), whiteSnow);
    barV.position.set(0, 0.8, D / 2 + 0.01);
    const barH1 = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.04, 0.08), whiteSnow);
    barH1.position.set(0, 0.95, D / 2 + 0.01);
    const barH2 = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.04, 0.08), whiteSnow);
    barH2.position.set(0, 0.65, D / 2 + 0.01);
    chalet.add(barV, barH1, barH2);

    // Тёплый свет из витрины
    const windowLight = new THREE.PointLight(0xffb84d, 0.9, 5);
    windowLight.position.set(0, 0.85, D / 2 + 0.6);
    chalet.add(windowLight);

    // 5. Рождественский венок с красным бантиком на фронтоне
    const wreath = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.06, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x144d29, roughness: 0.8 })
    );
    wreath.position.set(0, H + 0.38, D / 2 + 0.04);
    chalet.add(wreath);

    const bow = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xd90429 })
    );
    bow.position.set(0, H + 0.22, D / 2 + 0.07);
    chalet.add(bow);

    // 6. Кирпичная печная труба
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.75, 0.35), darkWood);
    chimney.position.set(0.65, H + roofH * 0.75, -0.4);
    chalet.add(chimney);
    chalet.userData.chimneyTop = new THREE.Vector3(0.65, H + roofH * 0.75 + 0.4, -0.4);

    // 7. Светильники-шарики вдоль ската
    for (let i = 0; i <= 5; i++) {
        const t = i / 5;
        const bL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe6a3 }));
        bL.position.set(-t * (W / 2 + overhang * 0.8), H + roofH * (1 - t) + 0.05, D / 2 + overhang + 0.03);
        const bR = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe6a3 }));
        bR.position.set(t * (W / 2 + overhang * 0.8), H + roofH * (1 - t) + 0.05, D / 2 + overhang + 0.03);
        chalet.add(bL, bR);
    }

    chalet.position.set(x, 0, z);
    chalet.rotation.y = rotY;
    return chalet;
}

// ==================== СНЕГОВИК С КРАСИВОЙ ШАПКОЙ САНТЫ ====================
function createSnowman(x, z, rotY, hatType) {
    const sm = new THREE.Group();
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.65 });
    const coalMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

    // 3 снежных шара
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 14), snowMat);
    b1.position.y = 0.44; b1.castShadow = true;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 14), snowMat);
    b2.position.y = 1.02; b2.castShadow = true;
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 14), snowMat);
    b3.position.y = 1.48; b3.castShadow = true;
    sm.add(b1, b2, b3);

    // Носик-морковка
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 8),
        new THREE.MeshStandardMaterial({ color: 0xff6b00, roughness: 0.6 }));
    nose.position.set(0, 1.48, 0.28);
    nose.rotation.x = Math.PI / 2;
    sm.add(nose);

    // Глазки и улыбка
    [[-0.08, 1.55], [0.08, 1.55]].forEach(([ex, ey]) => {
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), coalMat);
        e.position.set(ex, ey, 0.2);
        sm.add(e);
    });
    [[-0.08, 1.42], [-0.03, 1.39], [0.03, 1.39], [0.08, 1.42]].forEach(([mx, my]) => {
        const c = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), coalMat);
        c.position.set(mx, my, 0.21);
        sm.add(c);
    });

    // Пуговки
    [1.12, 0.98, 0.84].forEach(py => {
        const c = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), coalMat);
        c.position.set(0, py, 0.32);
        sm.add(c);
    });

    // Тёплый шарфик
    const scarf = new THREE.Mesh(
        new THREE.TorusGeometry(0.21, 0.06, 8, 14),
        new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.7 })
    );
    scarf.position.y = 1.28;
    scarf.rotation.x = Math.PI / 2;
    sm.add(scarf);

    // Руки-веточки
    const stickMat = new THREE.MeshStandardMaterial({ color: 0x4a2e18 });
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), stickMat);
    armL.position.set(-0.45, 1.05, 0); armL.rotation.z = 1.05;
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), stickMat);
    armR.position.set(0.45, 1.05, 0); armR.rotation.z = -1.05;
    sm.add(armL, armR);

    // --- ГОЛОВНОЙ УБОР ---
    if (hatType.startsWith('santa')) {
        // УЮТНАЯ НОВОГОДНЯЯ ШАПКА С МЕХОМ И ПОМПОНОМ
        const hatColor = hatType === 'santa_blue' ? 0x118ab2 : 0xd90429;
        const hatGroup = new THREE.Group();

        // 1. Белая пушистая меховая опушка вокруг головы
        const furMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
        const furTrim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 8, 16), furMat);
        furTrim.position.y = 1.66;
        furTrim.rotation.x = Math.PI / 2 - 0.1;
        hatGroup.add(furTrim);

        // 2. Красный загнутый назад и вбок колпак
        const coneGeo = new THREE.ConeGeometry(0.17, 0.38, 12);
        const coneMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.6 });
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.position.set(-0.06, 1.80, -0.05);
        cone.rotation.z = 0.42;  // Наклон набок
        cone.rotation.x = -0.25; // Наклон назад
        hatGroup.add(cone);

        // 3. Белый помпон на кончике шапки
        const pompom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), furMat);
        pompom.position.set(-0.21, 1.88, -0.12);
        hatGroup.add(pompom);

        sm.add(hatGroup);
    } else {
        // Классический праздничный цилиндр
        const hatMat = new THREE.MeshStandardMaterial({ color: 0x1f1f2e, roughness: 0.3 });
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 14), hatMat);
        brim.position.y = 1.68;
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.35, 14), hatMat);
        crown.position.y = 1.86;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.08, 14),
            new THREE.MeshStandardMaterial({ color: 0xd90429 }));
        band.position.y = 1.74;
        sm.add(brim, crown, band);
    }

    sm.position.set(x, 0, z);
    sm.rotation.y = rotY;
    return sm;
}

// ==================== ЯРМАРОЧНЫЙ ЛАРЁК ====================
function createMarketStall(softTexture, x, z, rotY, signText) {
    const stall = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5a3118, roughness: 0.85 });

    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95, 1.2), woodMat);
    counter.position.y = 0.475;
    counter.castShadow = true; counter.receiveShadow = true;
    stall.add(counter);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.08, 1.35),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }));
    desk.position.y = 0.97;
    stall.add(desk);

    const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6);
    [[-1.05, -0.55], [1.05, -0.55], [-1.05, 0.55], [1.05, 0.55]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(postGeo, woodMat);
        post.position.set(px, 1.75, pz);
        stall.add(post);
    });

    const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 0.08, 1.7),
        new THREE.MeshStandardMaterial({ map: createStripesTexture(), roughness: 0.6 })
    );
    canopy.position.set(0, 2.5, 0);
    canopy.rotation.x = 0.16;
    canopy.castShadow = true;
    stall.add(canopy);

    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.06), woodMat);
    sign.position.set(0, 2.05, 0.65);
    stall.add(sign);
    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.34),
        new THREE.MeshBasicMaterial({ map: createTextTexture(signText) }));
    signFace.position.set(0, 2.05, 0.69);
    stall.add(signFace);

    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.16, 8),
        new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.3 }));
    mug.position.set(0.6, 1.09, 0.3);
    stall.add(mug);

    stall.position.set(x, 0, z);
    stall.rotation.y = rotY;
    return stall;
}