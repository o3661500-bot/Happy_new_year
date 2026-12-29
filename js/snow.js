import * as THREE from 'three';
import { CONFIG } from './config.js';

export function buildSnow(scene, softTexture) {
    const { count, area, height } = CONFIG.snow;

    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
        pos[i] = (Math.random() - 0.5) * area;
        pos[i + 1] = Math.random() * height;
        pos[i + 2] = (Math.random() - 0.5) * area;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const points = new THREE.Points(geo, new THREE.PointsMaterial({
        size: 0.2, map: softTexture, transparent: true, opacity: 0.85,
        depthWrite: false, blending: THREE.AdditiveBlending
    }));
    scene.add(points);

    return {
        update(t) {
            const a = geo.attributes.position.array;
            for (let i = 0; i < count * 3; i += 3) {
                a[i + 1] -= 0.025;
                a[i] += Math.sin(t + i) * 0.008;
                if (a[i + 1] < 0) a[i + 1] = height;
            }
            geo.attributes.position.needsUpdate = true;
        }
    };
}