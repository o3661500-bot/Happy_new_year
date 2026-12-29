import * as THREE from 'three';
import { initCore } from './core.js';
import { createCircleTexture } from './textures.js';
import { buildMainTree } from './tree.js';
import { buildGarland, updateGarland } from './garland.js';
import { buildEnvironment, updateEnvironment } from './environment.js';
import { buildGifts } from './gifts.js';
import { buildSnow } from './snow.js';
import { initUI } from './ui.js';

// --- СБОРКА СЦЕНЫ ---
const { scene, camera, renderer, controls } = initCore();
const softTexture = createCircleTexture();

const tree = buildMainTree(scene, softTexture);
const bulbs = buildGarland(scene, softTexture);
const env = buildEnvironment(scene, softTexture);
const gifts = buildGifts(scene);
const snow = buildSnow(scene, softTexture);
const ui = initUI();

// --- ОБРАБОТКА КЛИКОВ ПО ПОДАРКАМ ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

window.addEventListener('pointerdown', e => { downPos = { x: e.clientX, y: e.clientY }; });

window.addEventListener('pointerup', e => {
    if (ui.isOpen()) return;
    // Если палец/мышь сдвинулись — это было вращение камеры, а не клик
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 10) return;

    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(gifts, true);
    if (hits.length > 0) {
        // Поднимаемся вверх по иерархии до группы подарка
        let obj = hits[0].object;
        while (obj && !obj.userData.giftData) obj = obj.parent;
        if (obj) ui.open(obj.userData.giftData.text, obj.userData.giftData.img);
    }
});

// --- ГЛАВНЫЙ ЦИКЛ АНИМАЦИИ ---
function animate() {
    requestAnimationFrame(animate);
    const t = performance.now() * 0.001;

    updateGarland(bulbs, t);
    updateEnvironment(env, t);
    snow.update(t);

    // Вращение и пульсация звезды
    tree.star.rotation.y = t * 0.8;
    const pulse = 1.55 + Math.sin(t * 2.2) * 0.2;
    tree.starGlow.scale.set(pulse, pulse, 1);

    // Левитация подарков
        // Мягкое мерцание / привлечение внимания ко всей горке подарков вместе
    const pileBreath = 1 + Math.sin(t * 2.5) * 0.015;
    gifts.forEach(g => {
        // Стопка прочно стоит на месте, сохраняя идеальную форму с фото!
        g.position.y = g.userData.baseY;
    });

    controls.update();

    // ЗАЩИТА КАМЕРЫ: нельзя провалиться под снег и улететь за городок
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -5, 5);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.5, 5);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -5, 5);
    if (camera.position.y < 0.4) camera.position.y = 0.4;

    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});