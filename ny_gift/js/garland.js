import * as THREE from 'three';
import { CONFIG } from './config.js';

export function buildGarland(scene, softTexture) {
    const { bulbCount, palette } = CONFIG.garland;

    // 1. Спираль на самой ёлке (точно повторяет форму конуса)
    const pts = [];
    for (let i = 0; i <= bulbCount; i++) {
        const t = i / bulbCount;
        const angle = t * Math.PI * 13;
        const height = 0.95 + t * 3.8;
        const radius = (5.2 - height) * 0.405;
        pts.push(new THREE.Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(pts);

    const wire = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 140, 0.014, 5, false),
        new THREE.MeshStandardMaterial({ color: 0x071e11, roughness: 0.9 })
    );
    scene.add(wire);

    const bulbs = [];
    const bulbGeo = new THREE.SphereGeometry(0.055, 8, 8);
    for (let i = 0; i < bulbCount; i++) {
        const pos = curve.getPoint(i / bulbCount);
        const colorIndex = i % palette.length;
        const hex = palette[colorIndex];

        const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: hex }));
        bulb.position.copy(pos);

        const glow = new THREE.Sprite(new THREE.SpriteMaterial({
            map: softTexture, color: hex, transparent: true, opacity: 0.85,
            blending: THREE.AdditiveBlending, depthWrite: false
        }));
        glow.scale.set(0.38, 0.38, 1);
        bulb.add(glow);

        bulb.userData = {
            baseColor: new THREE.Color(hex),
            colorIndex,
            randomSeed: Math.random() * 100,
            glowSprite: glow
        };
        scene.add(bulb);
        bulbs.push(bulb);
    }

    // 2. СВЕТЯЩИЙСЯ ШАТЁР (нити теплых лампочек от верхушки ёлки к домикам, как на фото 5)
    buildCanopyFairyLights(scene, softTexture);

    return bulbs;
}

function buildCanopyFairyLights(scene, softTexture) {
        const targets = [
        new THREE.Vector3(-8.8, 2.5, -7.8), // К коньку домика 1
        new THREE.Vector3(0, 2.5, -11.2),   // К коньку домика 2
        new THREE.Vector3(8.8, 2.5, -7.5),  // К коньку домика 3
        new THREE.Vector3(-8.2, 2.5, 2.0),  // К ларьку 1
        new THREE.Vector3(8.2, 2.5, 2.0),   // К ларьку 2
        new THREE.Vector3(-4.5, 2.2, 7.5),  // К передней части
        new THREE.Vector3(4.5, 2.2, 7.5)
    ];

    const apex = new THREE.Vector3(0, 4.9, 0);
    const warmBulbGeo = new THREE.SphereGeometry(0.04, 6, 6);
    const warmMat = new THREE.MeshBasicMaterial({ color: 0xffe6a3 });

    targets.forEach(target => {
        // Провисающая нить
        const mid = apex.clone().lerp(target, 0.5);
        mid.y -= 0.65; // Провисание
        const stringCurve = new THREE.QuadraticBezierCurve3(apex, mid, target);

        const strand = new THREE.Mesh(
            new THREE.TubeGeometry(stringCurve, 30, 0.008, 4, false),
            new THREE.MeshBasicMaterial({ color: 0x222222 })
        );
        scene.add(strand);

        // Тёплые лампочки вдоль нити
        const count = 10;
        for (let i = 1; i <= count; i++) {
            const p = stringCurve.getPoint(i / (count + 1));
            const b = new THREE.Mesh(warmBulbGeo, warmMat);
            b.position.copy(p);
            
            const g = new THREE.Sprite(new THREE.SpriteMaterial({
                map: softTexture, color: 0xffc44d, transparent: true, opacity: 0.7,
                blending: THREE.AdditiveBlending, depthWrite: false
            }));
            g.scale.set(0.32, 0.32, 1);
            b.add(g);
            scene.add(b);
        }
    });
}

export function updateGarland(bulbs, t) {
    const mode = Math.floor(t / CONFIG.garland.modeDuration) % 4;
    for (const bulb of bulbs) {
        let brightness = 1.0;
        if (mode === 1) {
            brightness = 0.1 + ((Math.sin(t * 3) + 1) / 2) * 0.9;
        } else if (mode === 2) {
            const step = Math.floor(t * 2.5) % 2;
            const c = bulb.userData.colorIndex;
            brightness = (step === 0 ? (c === 0 || c === 1) : (c === 2 || c === 3)) ? 1.0 : 0.1;
        } else if (mode === 3) {
            brightness = Math.sin(t * 10 + bulb.userData.randomSeed) > 0.15 ? 1.0 : 0.1;
        }
        bulb.material.color.copy(bulb.userData.baseColor).multiplyScalar(brightness);
        bulb.userData.glowSprite.material.opacity = (brightness - 0.1) * 0.95;
    }
}