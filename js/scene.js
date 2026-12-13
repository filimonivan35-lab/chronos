// ============================================================
// CHRONOS — THREE.JS СЦЕНА
// ============================================================

let scene, camera, renderer, controls;
let watchGroup;

const parts = { crystal: null, case: null, caliber: null, dial: null, strap: null, crown: null };

const partPositions = {
    crystal: { a: { x: 0, y: 0.5, z: 0 },  e: { x: 0, y: 4.2, z: 0 } },
    case:    { a: { x: 0, y: 0, z: 0 },    e: { x: 0, y: 2.1, z: 0 } },
    caliber: { a: { x: 0, y: -0.1, z: 0 }, e: { x: 0, y: 0, z: 0 } },
    dial:    { a: { x: 0, y: 0.26, z: 0 }, e: { x: 0, y: -2.1, z: 0 } },
    strap:   { a: { x: 0, y: 0, z: 0 },    e: { x: 0, y: -4.2, z: 0 } },
    crown:   { a: { x: 0, y: 0, z: 0 },    e: { x: 4.2, y: 0, z: 0 } }
};

const materialColors = {
    silver: { case: 0xc9ccd1, strap: 0xc9ccd1 },
    black:  { case: 0x1a1a1a, strap: 0x2a2a2a },
    gold:   { case: 0xd4af37, strap: 0x996515 }
};

function initScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    scene.fog = new THREE.FogExp2(0x0a0a0a, 0.018);

    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 1.5, 8);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3;
    controls.maxDistance = 15;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.6;

    // Свет
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));

    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(5, 8, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd4af37, 0.7);
    rim.position.set(-5, 3, -5);
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0x4466ff, 0.25);
    fill.position.set(0, -3, 5);
    scene.add(fill);

    const bottom = new THREE.PointLight(0xd4af37, 0.6, 12);
    bottom.position.set(0, -3, 0);
    scene.add(bottom);

    createWatch();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    animate();
    setupScrollAnimations();
}

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

function setupScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero: лёгкий наклон камеры при скролле
    gsap.to(watchGroup.rotation, {
        y: Math.PI * 1.5,
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });

    // Components: часы уходят вправо и разбираются
    ScrollTrigger.create({
        trigger: '#components',
        start: 'top bottom',
        end: 'top top+=200',
        scrub: 1,
        onUpdate: (self) => { explodeWatch(self.progress); }
    });

    // Masters: часы собираются
    ScrollTrigger.create({
        trigger: '#masters',
        start: 'top bottom',
        end: 'center center',
        scrub: 1,
        onUpdate: (self) => { explodeWatch(1 - self.progress); }
    });
}

function explodeWatch(progress) {
    Object.keys(parts).forEach(key => {
        if (!parts[key]) return;
        const a = partPositions[key].a;
        const e = partPositions[key].e;
        parts[key].position.x = a.x + (e.x - a.x) * progress;
        parts[key].position.y = a.y + (e.y - a.y) * progress;
        parts[key].position.z = a.z + (e.z - a.z) * progress;
    });
}

// === PUBLIC API ===
window.explodeToPart = function(partName) {
    Object.keys(parts).forEach(key => {
        if (!parts[key]) return;
        const a = partPositions[key].a;
        const e = partPositions[key].e;
        const mult = key === partName ? 1.35 : 1;
        gsap.to(parts[key].position, {
            x: a.x + (e.x - a.x) * mult,
            y: a.y + (e.y - a.y) * mult,
            z: a.z + (e.z - a.z) * mult,
            duration: 1, ease: 'power2.out'
        });
    });
    // Камера слегка отъезжает
    gsap.to(camera.position, { z: 10, duration: 1, ease: 'power2.out' });
};

window.assembleWatch = function() {
    Object.keys(parts).forEach(key => {
        if (!parts[key]) return;
        gsap.to(parts[key].position, {
            x: partPositions[key].a.x,
            y: partPositions[key].a.y,
            z: partPositions[key].a.z,
            duration: 1, ease: 'power2.out'
        });
    });
    gsap.to(camera.position, { z: 8, duration: 1, ease: 'power2.out' });
};

window.changeWatchColor = function(colorName) {
    const m = materialColors[colorName];
    if (!m) return;
    if (parts.case) {
        parts.case.material.color.setHex(m.case);
        parts.case.children.forEach(c => {
            if (c.material && c.material.color && c.geometry.type === 'TorusGeometry') return;
        });
    }
    if (parts.crown) parts.crown.traverse(o => { if (o.isMesh) o.material.color.setHex(m.case); });
    if (parts.strap) parts.strap.traverse(o => { if (o.isMesh) o.material.color.setHex(m.strap); });
};