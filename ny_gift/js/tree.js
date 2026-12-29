import * as THREE from 'three';

export function buildMainTree(scene, softTexture) {
    const group = new THREE.Group();

    const greenDark = new THREE.MeshStandardMaterial({ color: 0x123f2b, roughness: 0.8, flatShading: true });
    const greenLight = new THREE.MeshStandardMaterial({ color: 0x185339, roughness: 0.8, flatShading: true });

    // Ствол уходит прямо в пол
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.4, 1.4, 10),
        new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.95 })
    );
    trunk.position.y = 0.7;
    trunk.castShadow = true;
    group.add(trunk);

    // 7 плотно подогнанных ярусов хвои без зазоров
    const layers = 7;
    for (let i = 0; i < layers; i++) {
        const t = i / (layers - 1);
        const radius = 2.05 * (1 - t * 0.76);
        const height = 1.35 * (1 - t * 0.35);
        const yPos = 1.42 + i * 0.53;

        const cone = new THREE.Mesh(
            new THREE.ConeGeometry(radius, height, 9),
            i % 2 === 0 ? greenDark : greenLight
        );
        cone.position.y = yPos;
        cone.rotation.y = i * 0.45;
        cone.castShadow = true;
        cone.receiveShadow = true;
        group.add(cone);
    }

    // Ёлочные шары (аккуратно на кончиках веток)
    const baubleColors = [0xd90429, 0xffbe0b, 0x00b4d8, 0xf72585];
    const baubleGeo = new THREE.SphereGeometry(0.11, 10, 10);
    for (let i = 0; i < 24; i++) {
        const h = 1.05 + Math.random() * 3.4;
        const maxR = (5.1 - h) * 0.40;
        const a = (i / 24) * Math.PI * 2 + Math.random() * 0.2;
        const b = new THREE.Mesh(baubleGeo, new THREE.MeshStandardMaterial({
            color: baubleColors[i % baubleColors.length], roughness: 0.15, metalness: 0.8
        }));
        b.position.set(Math.cos(a) * maxR, h, Math.sin(a) * maxR);
        group.add(b);
    }

    // Пятиконечная 3D Звезда
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 0.42 : 0.18;
        const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
        i === 0 ? starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r)
                : starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    starShape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.08, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.04, bevelThickness: 0.04
    });
    starGeo.center();
    const star = new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({
        color: 0xffea00, emissive: 0xffaa00, emissiveIntensity: 0.8, metalness: 0.8, roughness: 0.2
    }));
    star.position.y = 5.25;
    group.add(star);

    const starGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: softTexture, color: 0xffdd44, transparent: true, opacity: 0.75,
        blending: THREE.AdditiveBlending, depthWrite: false
    }));
    starGlow.scale.set(1.7, 1.7, 1);
    star.add(starGlow);

    const starLight = new THREE.PointLight(0xffbb44, 1.3, 10);
    starLight.position.y = 5.2;
    group.add(starLight);

    scene.add(group);
    return { group, star, starGlow };
}