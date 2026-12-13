// ============================================================
// CHRONOS — МОДЕЛЬ ЧАСОВ (Speedmaster стиль)
// ============================================================

function createWatch() {
    watchGroup = new THREE.Group();

    const steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 0.9, roughness: 0.2 });
    const black = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.6, roughness: 0.4 });
    const gold  = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.95, roughness: 0.15 });
    const red   = new THREE.MeshStandardMaterial({ color: 0xff2020, metalness: 0.3, roughness: 0.4 });

    // 1. CRYSTAL
    const crystal = new THREE.Mesh(
        new THREE.CylinderGeometry(1.45, 1.45, 0.08, 48),
        new THREE.MeshStandardMaterial({
            color: 0xaaddff, metalness: 0.1, roughness: 0.05,
            transparent: true, opacity: 0.25
        })
    );
    crystal.position.y = 0.5;
    parts.crystal = crystal;
    watchGroup.add(crystal);

    // 2. CASE
    const caseMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.5, 48), steel.clone());
    caseMesh.position.y = 0;
    parts.case = caseMesh;
    watchGroup.add(caseMesh);

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.09, 16, 48), black.clone());
    bezel.rotation.x = Math.PI / 2;
    bezel.position.y = 0.25;
    caseMesh.add(bezel);

    // 3. CALIBER
    const caliber = new THREE.Group();
    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.3, 1.3, 0.15, 32),
        new THREE.MeshStandardMaterial({ color: 0x777777, metalness: 0.8, roughness: 0.3 })
    );
    caliber.add(base);

    for (let i = 0; i < 5; i++) {
        const gear = new THREE.Mesh(new THREE.TorusGeometry(0.2 + i * 0.06, 0.035, 8, 24), gold.clone());
        gear.position.set(Math.cos(i * 1.25) * 0.55, 0.09, Math.sin(i * 1.25) * 0.55);
        gear.rotation.x = Math.PI / 2;
        caliber.add(gear);
    }

    const balance = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 8, 32), gold.clone());
    balance.rotation.x = Math.PI / 2;
    balance.position.y = 0.12;
    caliber.add(balance);

    for (let i = 0; i < 6; i++) {
        const ruby = new THREE.Mesh(
            new THREE.SphereGeometry(0.045, 8, 8),
            new THREE.MeshStandardMaterial({ color: 0xff0040, metalness: 0.3, roughness: 0.2 })
        );
        const ang = (i / 6) * Math.PI * 2;
        ruby.position.set(Math.cos(ang) * 0.75, 0.08, Math.sin(ang) * 0.75);
        caliber.add(ruby);
    }

    caliber.position.y = -0.1;
    parts.caliber = caliber;
    watchGroup.add(caliber);

    // 4. DIAL
    const dial = new THREE.Group();
    const dialBase = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.4, 0.04, 48),
        new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.5 })
    );
    dialBase.position.y = 0.26;
    dial.add(dialBase);

    for (let i = 0; i < 12; i++) {
        const marker = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.22), black.clone());
        const ang = (i / 12) * Math.PI * 2;
        marker.position.set(Math.cos(ang) * 1.15, 0.29, Math.sin(ang) * 1.15);
        marker.rotation.y = -ang;
        dial.add(marker);
    }

    [{ x: 0.6, z: 0 }, { x: 0, z: 0.6 }, { x: -0.6, z: 0 }].forEach(pos => {
        const sub = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.3, 0.02, 24),
            new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.6 })
        );
        sub.position.set(pos.x, 0.29, pos.z);
        dial.add(sub);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 8, 24), black.clone());
        ring.rotation.x = Math.PI / 2;
        ring.position.set(pos.x, 0.30, pos.z);
        dial.add(ring);
    });

    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.55), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.7 }));
    hourHand.position.set(0, 0.32, 0.25);
    dial.add(hourHand);

    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.85), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.7 }));
    minHand.position.set(0.2, 0.34, 0.4);
    minHand.rotation.y = Math.PI / 3;
    dial.add(minHand);

    const secHand = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 1.0), red.clone());
    secHand.position.set(-0.15, 0.36, 0.45);
    secHand.rotation.y = -Math.PI / 5;
    dial.add(secHand);

    parts.dial = dial;
    watchGroup.add(dial);

    // 5. STRAP
    const strap = new THREE.Group();
    const linkGeo = new THREE.BoxGeometry(1.1, 0.55, 0.12);
    for (let i = 0; i < 5; i++) {
        const top = new THREE.Mesh(linkGeo, steel.clone());
        top.position.set(0, 0, 2.1 + i * 0.6);
        top.rotation.x = -i * 0.09;
        strap.add(top);
        const bot = new THREE.Mesh(linkGeo, steel.clone());
        bot.position.set(0, 0, -2.1 - i * 0.6);
        bot.rotation.x = i * 0.09;
        strap.add(bot);
    }
    parts.strap = strap;
    watchGroup.add(strap);

    // 6. CROWN
    const crown = new THREE.Group();
    const crownMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.35, 16), steel.clone());
    crownMesh.rotation.z = Math.PI / 2;
    crownMesh.position.x = 1.75;
    crown.add(crownMesh);

    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.25, 12), steel.clone());
    p1.rotation.z = Math.PI / 2;
    p1.position.set(1.7, 0, 0.6);
    crown.add(p1);

    const p2 = p1.clone();
    p2.position.set(1.7, 0, -0.6);
    crown.add(p2);

    parts.crown = crown;
    watchGroup.add(crown);

    watchGroup.rotation.x = Math.PI / 8;
    scene.add(watchGroup);
}