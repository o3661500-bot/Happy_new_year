import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function initCore() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04061a);
    scene.fog = new THREE.FogExp2(0x04061a, 0.028); // туман маскирует дальний край

    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(0, 3.8, 9.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // оптимизация под телефоны
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2.1, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 3;
    controls.maxDistance = 18;

    // --- СВЕТ ---
    scene.add(new THREE.AmbientLight(0x556688, 0.65));

    const moonLight = new THREE.DirectionalLight(0xaaccff, 0.6);
    moonLight.position.set(8, 14, 8);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    const d = 15;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    moonLight.shadow.camera.near = 0.5;
    moonLight.shadow.camera.far = 40;
    moonLight.shadow.camera.updateProjectionMatrix();
    scene.add(moonLight);

    const warmLight = new THREE.PointLight(0xffaa33, 1.1, 18);
    warmLight.position.set(0, 4.5, 0);
    scene.add(warmLight);

    return { scene, camera, renderer, controls };
}