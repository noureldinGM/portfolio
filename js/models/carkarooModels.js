/* ============================================================================
 * CARKAROO AUTHENTIC 3D MODELS
 * Ported directly from noureldinGM/Carkaroo:
 *   - agv_brain/dashboard/static/roo-3d.js (Roo Wireless Studio & Slide 5/12)
 *   - presentation/factory-3d.js (Engineer Briefcase & Roo Twin)
 * Preserves the exact 2-layer emerald-green 4WD acrylic chassis, chevron-tread
 * yellow-hub wheels, TT motors, and detailed PCB hardware modules.
 * ============================================================================ */
(function (global) {
  "use strict";

  function col(hex) {
    return new THREE.Color(hex).convertSRGBToLinear();
  }

  // Procedural Studio Softbox Environment Map for crisp acrylic & metallic reflections
  function buildStudioEnvMap(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = col(0x0b0f19);

    const topBox = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    topBox.position.set(0, 7.6, 1.4);
    topBox.rotation.x = Math.PI / 2;
    envScene.add(topBox);

    const yellowStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 4.4),
      new THREE.MeshBasicMaterial({ color: col(0xf6c21c), side: THREE.DoubleSide })
    );
    yellowStrip.position.set(-7.5, 3.2, -3);
    yellowStrip.lookAt(0, 1, 0);
    envScene.add(yellowStrip);

    const coolStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 4.4),
      new THREE.MeshBasicMaterial({ color: col(0x7dd3fc), side: THREE.DoubleSide })
    );
    coolStrip.position.set(7.8, 3.0, 3.5);
    coolStrip.lookAt(0, 1, 0);
    envScene.add(coolStrip);

    const warmFill = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 3.5),
      new THREE.MeshBasicMaterial({ color: col(0xfde68a), side: THREE.DoubleSide })
    );
    warmFill.position.set(0, 2.2, 8);
    warmFill.lookAt(0, 1, 0);
    envScene.add(warmFill);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  function makePcbTexture(bgHex, traceHex, labelText, subText, padsCount = 8) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = traceHex;
    ctx.lineWidth = 4;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(20, 28 + i * 32);
      ctx.lineTo(94 + i * 12, 28 + i * 32);
      ctx.lineTo(124 + i * 12, 52 + i * 28);
      ctx.lineTo(236, 52 + i * 28);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255,255,255,0.72)";
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 236, 236);

    [
      [24, 24],
      [232, 24],
      [24, 232],
      [232, 232],
    ].forEach(([x, y]) => {
      ctx.fillStyle = "#f5b800";
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#090b10";
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "#eab308";
    for (let i = 0; i < padsCount; i++) {
      const px = 46 + (i / Math.max(1, padsCount - 1)) * 164;
      ctx.beginPath();
      ctx.arc(px, 24, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, 232, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.font = "bold 24px monospace";
    ctx.textAlign = "center";
    ctx.fillText(labelText, 128, 204);
    if (subText) {
      ctx.font = "bold 14px monospace";
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.fillText(subText, 128, 224);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function makeRfShieldTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, "#d7e0ea");
    g.addColorStop(0.5, "#f1f6fb");
    g.addColorStop(1, "#aebbc9");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(30,41,59,0.32)";
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 232, 232);
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 28px monospace";
    ctx.textAlign = "center";
    ctx.fillText("Ai-Thinker", 128, 102);
    ctx.font = "bold 36px monospace";
    ctx.fillText("BW20-12F", 128, 148);
    ctx.font = "bold 18px monospace";
    ctx.fillStyle = "#475569";
    ctx.fillText("2.4G / 5G Wi-Fi", 128, 186);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function makeInductorTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);
    ctx.fillStyle = "#161922";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 64, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 40px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("330", 64, 66);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function makeBreadboardTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(10, 10, 236, 5);
    ctx.fillRect(10, 145, 236, 5);
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(10, 27, 236, 5);
    ctx.fillRect(10, 128, 236, 5);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, 74, 256, 12);
    ctx.fillStyle = "#1e293b";
    for (let x = 16; x <= 240; x += 10) {
      [19, 136].forEach((y) => ctx.fillRect(x, y, 4, 4));
      for (let r = 0; r < 4; r++) {
        ctx.fillRect(x, 38 + r * 9, 4, 4);
        ctx.fillRect(x, 90 + r * 9, 4, 4);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // High-Detail 65mm Real Smart-Car Wheel (Black Chevron Tread + Yellow Hub)
  function makeWheelMesh(radius = 0.45, width = 0.3) {
    const g = new THREE.Group();
    const tireMat = new THREE.MeshStandardMaterial({ color: col(0x14171e), roughness: 0.8, metalness: 0.06 });
    const rimMat = new THREE.MeshStandardMaterial({ color: col(0xf5c000), roughness: 0.26, metalness: 0.14 });
    const rimDark = new THREE.MeshStandardMaterial({ color: col(0x1b202b), roughness: 0.42, metalness: 0.45 });
    const whiteShaft = new THREE.MeshStandardMaterial({ color: col(0xf8fafc), roughness: 0.35 });

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 32), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    g.add(tire);

    for (const sz of [-width * 0.46, width * 0.46]) {
      const shoulder = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.86, 0.052, 8, 28), tireMat);
      shoulder.position.z = sz;
      g.add(shoulder);
    }

    const lugGeo = new THREE.BoxGeometry(0.072, 0.036, width * 0.42);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const cx = Math.cos(a) * (radius + 0.002);
      const cy = Math.sin(a) * (radius + 0.002);
      const lugL = new THREE.Mesh(lugGeo, tireMat);
      lugL.position.set(cx, cy, width * 0.22);
      lugL.rotation.z = a + Math.PI / 2;
      lugL.rotation.y = 0.28;
      g.add(lugL);
      const lugR = new THREE.Mesh(lugGeo, tireMat);
      lugR.position.set(cx, cy, -width * 0.22);
      lugR.rotation.z = a + Math.PI / 2;
      lugR.rotation.y = -0.28;
      g.add(lugR);
    }

    const outerRim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.016, 24), rimMat);
    outerRim.rotation.x = Math.PI / 2;
    g.add(outerRim);

    const recess = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, width + 0.024, 20), rimDark);
    recess.rotation.x = Math.PI / 2;
    g.add(recess);

    const spokeGeo = new THREE.BoxGeometry(radius * 1.12, 0.074, width + 0.034);
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Mesh(spokeGeo, rimMat);
      sp.rotation.z = (i / 3) * Math.PI;
      g.add(sp);
    }

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.25, radius * 0.25, width + 0.044, 16), rimMat);
    hub.rotation.x = Math.PI / 2;
    g.add(hub);

    const shaftHole = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.085, radius * 0.085, width + 0.052, 12), whiteShaft);
    shaftHole.rotation.x = Math.PI / 2;
    g.add(shaftHole);

    return g;
  }

  function makeTTMotorMesh(metalUpgrade = false) {
    const g = new THREE.Group();
    const bodyMat = metalUpgrade
      ? new THREE.MeshStandardMaterial({ color: col(0xcfd8e3), roughness: 0.22, metalness: 0.92 })
      : new THREE.MeshStandardMaterial({ color: col(0xf5b800), roughness: 0.28, metalness: 0.08 });
    const metalMat = new THREE.MeshStandardMaterial({ color: col(0xdce5f0), roughness: 0.2, metalness: 0.92 });
    const strapMat = new THREE.MeshStandardMaterial({ color: col(0x334155), roughness: 0.4, metalness: 0.6 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: col(0xf8fafc), roughness: 0.35 });
    const copperMat = new THREE.MeshStandardMaterial({ color: col(0xe87b1e), roughness: 0.25, metalness: 0.9 });

    const gearbox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.23, 0.24), bodyMat);
    gearbox.castShadow = true;
    g.add(gearbox);

    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.28, 16), metalMat);
    can.rotation.z = Math.PI / 2;
    can.position.set(-0.32, 0, 0);
    g.add(can);

    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.055, 16), strapMat);
    strap.rotation.z = Math.PI / 2;
    strap.position.set(-0.28, 0, 0);
    g.add(strap);

    for (const ty of [-0.04, 0.04]) {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.028), copperMat);
      tab.position.set(-0.47, ty, 0);
      g.add(tab);
    }

    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.48, 12), whiteMat);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(0.1, 0, 0);
    g.add(axle);

    g.userData.gearbox = gearbox;
    return g;
  }

  // 0: Ai-Thinker BW20-12F Dev Board
  function buildBW20Module() {
    const g = new THREE.Group();
    const pcbTop = new THREE.MeshStandardMaterial({
      map: makePcbTexture("#111722", "#1e293b", "BW20-12F", "AI-THINKER", 10),
      roughness: 0.3,
      metalness: 0.18,
    });
    const pcbSide = new THREE.MeshStandardMaterial({ color: col(0x0d131d), roughness: 0.4, metalness: 0.2 });
    const shieldTop = new THREE.MeshStandardMaterial({ map: makeRfShieldTexture(), roughness: 0.2, metalness: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: col(0xdce5f0), roughness: 0.18, metalness: 0.94 });
    const goldMat = new THREE.MeshStandardMaterial({ color: col(0xf59e0b), roughness: 0.2, metalness: 0.92 });
    const blackMat = new THREE.MeshStandardMaterial({ color: col(0x0d1017), roughness: 0.55 });
    const btnCap = new THREE.MeshStandardMaterial({ color: col(0xe2e8f0), roughness: 0.35 });
    const cyanLed = new THREE.MeshStandardMaterial({ color: col(0x00e5ff), emissive: col(0x00e5ff), emissiveIntensity: 2.2 });
    const greenLed = new THREE.MeshStandardMaterial({ color: col(0x22c55e), emissive: col(0x22c55e), emissiveIntensity: 1.9 });

    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.056, 0.5),
      [pcbSide, pcbSide, pcbTop, pcbSide, pcbSide, pcbSide]
    );
    pcb.castShadow = true;
    g.add(pcb);

    const shield = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.092, 0.33),
      [chromeMat, chromeMat, shieldTop, chromeMat, chromeMat, chromeMat]
    );
    shield.position.set(0.02, 0.072, 0);
    shield.castShadow = true;
    g.add(shield);

    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.012, 0.28), goldMat);
      bar.position.set(0.24 + i * 0.044, 0.034, 0);
      g.add(bar);
      if (i < 3) {
        const join = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, 0.024), goldMat);
        join.position.set(0.262 + i * 0.044, 0.034, (i % 2 === 0 ? 1 : -1) * 0.128);
        g.add(join);
      }
    }

    const usb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.068, 0.16), chromeMat);
    usb.position.set(-0.37, 0.06, 0);
    g.add(usb);
    const usbHole = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.035, 0.11), blackMat);
    usbHole.position.set(-0.435, 0.06, 0);
    g.add(usbHole);

    [-0.14, 0.14].forEach((bz) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.032, 0.055), chromeMat);
      base.position.set(-0.27, 0.044, bz);
      g.add(base);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 12), btnCap);
      cap.position.set(-0.27, 0.068, bz);
      g.add(cap);
    });

    const reg = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.038, 0.075), blackMat);
    reg.position.set(-0.21, 0.045, 0);
    g.add(reg);

    const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.026, 0.032), cyanLed);
    l1.position.set(-0.19, 0.042, 0.12);
    g.add(l1);
    const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.026, 0.032), greenLed);
    l2.position.set(-0.19, 0.042, -0.12);
    g.add(l2);

    for (const side of [-1, 1]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.095, 0.054), blackMat);
      strip.position.set(-0.02, 0.072, side * 0.21);
      g.add(strip);
      for (let i = -6; i <= 6; i++) {
        const pin = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.14, 0.014), goldMat);
        pin.position.set(-0.02 + i * 0.052, 0.045, side * 0.21);
        g.add(pin);
      }
    }

    return g;
  }

  // 1: 4WD Drivetrain Hero Assembly
  function buildDrivetrainHeroModule() {
    const g = new THREE.Group();
    const acrylicMat = new THREE.MeshPhysicalMaterial({
      color: col(0x00a642),
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.92,
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: col(0xe2e8f0), roughness: 0.18, metalness: 0.94 });

    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.055, 0.46), acrylicMat);
    plate.position.set(0, 0.19, 0);
    plate.castShadow = true;
    g.add(plate);

    [-0.32, 0.32].forEach((sx) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 10), chromeMat);
      rod.position.set(sx, 0.12, -0.15);
      g.add(rod);
    });

    const motor = makeTTMotorMesh(false);
    motor.position.set(-0.06, 0, -0.08);
    g.add(motor);

    const wheel = makeWheelMesh(0.38, 0.24);
    wheel.position.set(0.04, 0, 0.22);
    g.add(wheel);
    g.userData.spinWheel = wheel;

    return g;
  }

  // 2: 3x IR Line-Tracking Sensors
  function buildIRArrayModule() {
    const g = new THREE.Group();
    const pcbTop = new THREE.MeshStandardMaterial({
      map: makePcbTexture("#0b4db8", "#1d6ce0", "IR-TRACK", "LM393", 4),
      roughness: 0.28,
      metalness: 0.15,
    });
    const pcbSide = new THREE.MeshStandardMaterial({ color: col(0x093c91), roughness: 0.34, metalness: 0.2 });
    const potMat = new THREE.MeshStandardMaterial({ color: col(0x0ea5e9), roughness: 0.26 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: col(0xe2e8f0), roughness: 0.18, metalness: 0.94 });
    const icMat = new THREE.MeshStandardMaterial({ color: col(0x11151d), roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: col(0xf59e0b), roughness: 0.22, metalness: 0.9 });
    const darkDiode = new THREE.MeshPhysicalMaterial({ color: col(0x0a0d14), roughness: 0.1, metalness: 0.15, clearcoat: 1.0 });
    const clearDiode = new THREE.MeshPhysicalMaterial({ color: col(0xc7e6ff), roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.88 });
    const redGlow = new THREE.MeshStandardMaterial({ color: col(0xff2a2a), emissive: col(0xff2a2a), emissiveIntensity: 2.2 });
    const greenGlow = new THREE.MeshStandardMaterial({ color: col(0x22c55e), emissive: col(0x22c55e), emissiveIntensity: 1.9 });
    const bracketMat = new THREE.MeshStandardMaterial({ color: col(0x1e2533), roughness: 0.4, metalness: 0.55 });

    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 1.08), bracketMat);
    bar.position.set(-0.08, 0.045, 0);
    g.add(bar);

    [-0.42, 0, 0.42].forEach((zOff) => {
      const unit = new THREE.Group();
      unit.position.set(0, 0, zOff);

      const pcb = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.042, 0.2),
        [pcbSide, pcbSide, pcbTop, pcbSide, pcbSide, pcbSide]
      );
      pcb.castShadow = true;
      unit.add(pcb);

      const ic = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.032, 0.075), icMat);
      ic.position.set(0.04, 0.036, 0);
      unit.add(ic);

      const pot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.078, 0.095), potMat);
      pot.position.set(-0.07, 0.058, 0);
      unit.add(pot);
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.016, 14), chromeMat);
      scr.position.set(-0.07, 0.102, 0);
      unit.add(scr);

      const lRed = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.024, 0.028), redGlow);
      lRed.position.set(-0.14, 0.034, 0.05);
      unit.add(lRed);
      const lGrn = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.024, 0.028), greenGlow);
      lGrn.position.set(-0.14, 0.034, -0.05);
      unit.add(lGrn);

      [-0.04, 0, 0.04].forEach((pz) => {
        const pin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.014), goldMat);
        pin.position.set(-0.24, 0.024, pz);
        unit.add(pin);
      });

      [
        { z: -0.046, mat: darkDiode },
        { z: 0.046, mat: clearDiode },
      ].forEach(({ z, mat }) => {
        const lead = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.026), chromeMat);
        lead.position.set(0.2, 0.0, z);
        unit.add(lead);

        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 14), mat);
        body.position.set(0.23, -0.05, z);
        unit.add(body);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mat);
        dome.position.set(0.23, -0.09, z);
        unit.add(dome);
      });

      g.add(unit);
    });
    return g;
  }

  // 3: L298N Dual H-Bridge Motor Driver
  function buildL298NModule() {
    const g = new THREE.Group();
    const pcbTop = new THREE.MeshStandardMaterial({
      map: makePcbTexture("#c81010", "#960a0a", "L298N", "DUAL H-BRIDGE", 6),
      roughness: 0.26,
      metalness: 0.14,
    });
    const redSide = new THREE.MeshStandardMaterial({ color: col(0xb40d0d), roughness: 0.3, metalness: 0.16 });
    const sinkMat = new THREE.MeshStandardMaterial({ color: col(0x161a22), roughness: 0.26, metalness: 0.88 });
    const icMat = new THREE.MeshStandardMaterial({ color: col(0x0d1016), roughness: 0.42, metalness: 0.2 });
    const blueTerm = new THREE.MeshStandardMaterial({ color: col(0x0057e7), roughness: 0.28, metalness: 0.1 });
    const capMat = new THREE.MeshStandardMaterial({ color: col(0x11151d), roughness: 0.22, metalness: 0.35 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: col(0xeef3f8), roughness: 0.14, metalness: 0.96 });
    const goldMat = new THREE.MeshStandardMaterial({ color: col(0xf5b800), roughness: 0.2, metalness: 0.9 });
    const ledMat = new THREE.MeshStandardMaterial({ color: col(0xff2424), emissive: col(0xff2424), emissiveIntensity: 2.3 });

    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.054, 0.62),
      [redSide, redSide, pcbTop, redSide, redSide, redSide]
    );
    pcb.castShadow = true;
    g.add(pcb);

    const baseSink = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.34, 0.36), sinkMat);
    baseSink.position.set(-0.12, 0.195, 0);
    baseSink.castShadow = true;
    g.add(baseSink);
    for (let i = -3; i <= 3; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.022), sinkMat);
      fin.position.set(-0.14, 0.195, i * 0.05);
      g.add(fin);
    }

    const icBody = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.2, 0.28), icMat);
    icBody.position.set(-0.02, 0.18, 0);
    g.add(icBody);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.04, 12), chromeMat);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0.022, 0.24, 0);
    g.add(bolt);
    for (let i = -4; i <= 4; i++) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.09, 0.012), chromeMat);
      leg.position.set(-0.01, 0.065, i * 0.028);
      g.add(leg);
    }

    for (const side of [-1, 1]) {
      const term = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.19), blueTerm);
      term.position.set(0.04, 0.095, side * 0.23);
      g.add(term);
      for (const sx of [-0.036, 0.036]) {
        const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.026, 12), chromeMat);
        scr.position.set(0.04 + sx, 0.17, side * 0.23);
        g.add(scr);
      }
    }
    const pwrTerm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.28), blueTerm);
    pwrTerm.position.set(0.24, 0.095, 0.04);
    g.add(pwrTerm);
    for (const sz of [-0.08, 0, 0.08]) {
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.026, 12), chromeMat);
      scr.position.set(0.24, 0.17, 0.04 + sz);
      g.add(scr);
    }

    for (const cz of [-0.085, 0.085]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.185, 16), capMat);
      cap.position.set(0.11, 0.118, cz);
      g.add(cap);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.016, 16), chromeMat);
      top.position.set(0.11, 0.212, cz);
      g.add(top);
    }

    for (let i = 0; i < 4; i++) {
      const dio = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.026, 0.036), icMat);
      dio.position.set(0.15, 0.04, -0.22 + i * 0.048);
      g.add(dio);
    }
    for (let i = 0; i < 6; i++) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.09, 0.018), goldMat);
      pin.position.set(0.25, 0.072, -0.25 + i * 0.032);
      g.add(pin);
    }
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.028, 0.042), ledMat);
    led.position.set(0.21, 0.042, 0.23);
    g.add(led);

    return g;
  }

  // 4: LM2596S 5V Buck Converter
  function buildLM2596Module() {
    const g = new THREE.Group();
    const pcbTop = new THREE.MeshStandardMaterial({
      map: makePcbTexture("#0b46b8", "#1859d6", "LM2596S", "DC-DC 5V", 4),
      roughness: 0.26,
      metalness: 0.16,
    });
    const blueSide = new THREE.MeshStandardMaterial({ color: col(0x093aa0), roughness: 0.34, metalness: 0.18 });
    const indTop = new THREE.MeshStandardMaterial({ map: makeInductorTexture(), roughness: 0.34, metalness: 0.35 });
    const coilSide = new THREE.MeshStandardMaterial({ color: col(0x161a24), roughness: 0.38, metalness: 0.42 });
    const copperMat = new THREE.MeshStandardMaterial({ color: col(0xe87b1e), roughness: 0.22, metalness: 0.92 });
    const aluMat = new THREE.MeshStandardMaterial({ color: col(0xe6edf5), roughness: 0.16, metalness: 0.95 });
    const potMat = new THREE.MeshStandardMaterial({ color: col(0x0088ff), roughness: 0.26 });
    const brassMat = new THREE.MeshStandardMaterial({ color: col(0xffc700), roughness: 0.18, metalness: 0.94 });
    const icMat = new THREE.MeshStandardMaterial({ color: col(0x11151d), roughness: 0.38, metalness: 0.45 });
    const blackBase = new THREE.MeshStandardMaterial({ color: col(0x0d1016), roughness: 0.6 });

    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.048, 0.32),
      [blueSide, blueSide, pcbTop, blueSide, blueSide, blueSide]
    );
    pcb.castShadow = true;
    g.add(pcb);

    const coil = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.135, 0.18),
      [coilSide, coilSide, indTop, coilSide, coilSide, coilSide]
    );
    coil.position.set(0.07, 0.09, 0.03);
    g.add(coil);
    const copperRing = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.045, 18), copperMat);
    copperRing.position.set(0.07, 0.068, 0.03);
    g.add(copperRing);

    for (const cx of [-0.22, 0.22]) {
      const sq = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.13), blackBase);
      sq.position.set(cx, 0.036, 0);
      g.add(sq);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.145, 18), aluMat);
      cap.position.set(cx, 0.11, 0);
      g.add(cap);
    }

    const pot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.145, 0.072), potMat);
    pot.position.set(-0.08, 0.095, -0.08);
    g.add(pot);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.032, 14), brassMat);
    screw.position.set(-0.12, 0.175, -0.08);
    g.add(screw);

    const ic = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.062, 0.11), icMat);
    ic.position.set(-0.08, 0.055, 0.065);
    g.add(ic);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.04), aluMat);
    tab.position.set(-0.08, 0.038, 0.13);
    g.add(tab);

    return g;
  }

  // 5: Solderless Mini Breadboard + Tall Sweeping Rainbow Dupont Harness
  function buildBreadboardModule() {
    const g = new THREE.Group();
    const tex = makeBreadboardTexture();
    const topMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.02 });
    const sideMat = new THREE.MeshStandardMaterial({ color: col(0xf8fafc), roughness: 0.38, metalness: 0.02 });
    const pinMat = new THREE.MeshStandardMaterial({ color: col(0x11151d), roughness: 0.48 });

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.12, 0.94),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
    );
    board.castShadow = true;
    g.add(board);

    const wires = [
      { hex: 0x00d957, p0: [-0.14, 0.06, -0.28], pm: [0.02, 0.72, -0.08], p1: [0.16, 0.06, 0.12] },
      { hex: 0xffd000, p0: [-0.1, 0.06, -0.2], pm: [0.08, 0.78, 0.04], p1: [0.16, 0.06, 0.24] },
      { hex: 0x0080ff, p0: [-0.16, 0.06, -0.06], pm: [-0.04, 0.62, 0.1], p1: [0.12, 0.06, 0.32] },
      { hex: 0x9b26ff, p0: [-0.12, 0.06, 0.1], pm: [0.06, 0.74, -0.02], p1: [0.18, 0.06, -0.18] },
      { hex: 0xff6b00, p0: [-0.08, 0.06, 0.24], pm: [0.14, 0.56, 0.06], p1: [0.14, 0.06, -0.3] },
      { hex: 0xff1e27, p0: [-0.18, 0.06, -0.34], pm: [0.0, 0.52, -0.28], p1: [0.18, 0.06, -0.1] },
      { hex: 0x00e5ff, p0: [-0.04, 0.06, -0.24], pm: [-0.14, 0.66, 0.08], p1: [0.06, 0.06, 0.36] },
      { hex: 0xf8fafc, p0: [-0.16, 0.06, 0.3], pm: [-0.06, 0.68, -0.12], p1: [0.1, 0.06, -0.36] },
    ];
    wires.forEach((w) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(...w.p0),
        new THREE.Vector3(...w.pm),
        new THREE.Vector3(...w.p1),
      ]);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.017, 8, false),
        new THREE.MeshStandardMaterial({ color: col(w.hex), roughness: 0.32, metalness: 0.05 })
      );
      g.add(tube);

      [w.p0, w.p1].forEach((pt) => {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.095, 0.038), pinMat);
        cap.position.set(pt[0], pt[1] + 0.036, pt[2]);
        g.add(cap);
      });
    });

    return g;
  }

  // Exact Real-Car 2-Layer Emerald-Green Acrylic 4WD Chassis
  function buildRealGreenChassis() {
    const chassis = new THREE.Group();

    const greenAcrylic = new THREE.MeshPhysicalMaterial({
      color: col(0x00a642),
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.92,
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: col(0xdce5f0), roughness: 0.18, metalness: 0.95 });

    const plateShape = new THREE.Shape();
    plateShape.moveTo(-1.38, -0.62);
    plateShape.lineTo(-1.12, -0.62);
    plateShape.lineTo(-1.12, -0.52);
    plateShape.lineTo(-0.46, -0.52);
    plateShape.lineTo(-0.46, -0.7);
    plateShape.lineTo(0.32, -0.7);
    plateShape.lineTo(0.32, -0.52);
    plateShape.lineTo(1.06, -0.52);
    plateShape.lineTo(1.06, -0.66);
    plateShape.quadraticCurveTo(1.56, -0.56, 1.56, 0);
    plateShape.quadraticCurveTo(1.56, 0.56, 1.06, 0.66);
    plateShape.lineTo(1.06, 0.52);
    plateShape.lineTo(0.32, 0.52);
    plateShape.lineTo(0.32, 0.7);
    plateShape.lineTo(-0.46, 0.7);
    plateShape.lineTo(-0.46, 0.52);
    plateShape.lineTo(-1.12, 0.52);
    plateShape.lineTo(-1.12, 0.62);
    plateShape.lineTo(-1.38, 0.62);
    plateShape.quadraticCurveTo(-1.54, 0.45, -1.54, 0);
    plateShape.quadraticCurveTo(-1.54, -0.45, -1.38, -0.62);

    const frontHole = new THREE.Path();
    frontHole.absarc(1.22, 0, 0.22, 0, Math.PI * 2, true);
    plateShape.holes.push(frontHole);

    const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    plateGeo.rotateX(Math.PI / 2);

    const bottomPlate = new THREE.Mesh(plateGeo, greenAcrylic);
    bottomPlate.position.y = 0.4;
    bottomPlate.castShadow = true;
    bottomPlate.receiveShadow = true;
    chassis.add(bottomPlate);

    const topDeckGroup = new THREE.Group();
    topDeckGroup.position.y = 0.76;
    const topPlate = new THREE.Mesh(plateGeo, greenAcrylic);
    topPlate.castShadow = true;
    topPlate.receiveShadow = true;
    topDeckGroup.add(topPlate);
    chassis.add(topDeckGroup);

    [
      [1.24, -0.52],
      [1.24, 0.52],
      [-1.3, -0.5],
      [-1.3, 0.5],
    ].forEach(([rx, rz]) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.52, 12), steelMat);
      rod.position.set(rx, 0.58, rz);
      chassis.add(rod);
      [0.43, 0.8].forEach((ny) => {
        const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.036, 6), steelMat);
        nut.position.set(rx, ny, rz);
        chassis.add(nut);
      });
    });

    [
      { hex: 0xef4444, z0: 0.14, zm: 0.36, z1: 0.22 },
      { hex: 0x11151d, z0: -0.1, zm: 0.2, z1: 0.38 },
    ].forEach((w) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.55, 0.82, w.z0),
        new THREE.Vector3(1.12, 0.94, w.zm),
        new THREE.Vector3(1.38, 0.62, w.z1),
      ]);
      chassis.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 16, 0.014, 8, false),
          new THREE.MeshStandardMaterial({ color: col(w.hex), roughness: 0.4 })
        )
      );
    });

    const wheels = [];
    const frontPivots = [];
    [
      { x: 0.72, z: 0.86, side: 1, front: true },
      { x: 0.72, z: -0.86, side: -1, front: true },
      { x: -0.78, z: 0.86, side: 1, front: false },
      { x: -0.78, z: -0.86, side: -1, front: false },
    ].forEach((wc) => {
      const motor = makeTTMotorMesh(false);
      motor.position.set(wc.x - 0.08, 0.45, wc.side * 0.54);
      chassis.add(motor);

      const pivot = new THREE.Group();
      pivot.position.set(wc.x, 0.45, wc.z);
      const w = makeWheelMesh(0.45, 0.3);
      pivot.add(w);
      chassis.add(pivot);
      wheels.push(w);
      if (wc.front) frontPivots.push(pivot);
    });

    chassis.userData = { wheels, frontPivots, topDeckGroup };
    return chassis;
  }

  // Full Assembled Roo 4WD AGV (exact RooPosterStage / buildRealRooCar assembly!)
  function buildRealRooCar() {
    const carRoot = new THREE.Group();
    const chassis = buildRealGreenChassis();
    carRoot.add(chassis);

    const bw20 = buildBW20Module();
    bw20.position.set(-0.18, 0.81, 0);
    carRoot.add(bw20);

    const l298 = buildL298NModule();
    l298.position.set(0.56, 0.81, 0);
    carRoot.add(l298);

    const lm25 = buildLM2596Module();
    lm25.position.set(-0.04, 0.45, 0.28);
    carRoot.add(lm25);

    const bread = buildBreadboardModule();
    bread.position.set(-0.96, 0.84, 0);
    carRoot.add(bread);

    const ir = buildIRArrayModule();
    ir.position.set(1.36, 0.46, 0);
    carRoot.add(ir);

    carRoot.userData.wheels = chassis.userData.wheels;
    return carRoot;
  }

  // Engineer Briefcase from Carkaroo presentation/factory-3d.js
  function buildEngineerBriefcase() {
    const bag = new THREE.Group();
    const leather = new THREE.MeshStandardMaterial({ color: col(0x3a2417), roughness: 0.48, metalness: 0.1 });
    const leatherDark = new THREE.MeshStandardMaterial({ color: col(0x23150d), roughness: 0.6 });
    const brass = new THREE.MeshStandardMaterial({ color: col(0xeab308), roughness: 0.24, metalness: 0.88 });
    const paperMat = new THREE.MeshStandardMaterial({ color: col(0xe8e2d5), roughness: 0.85 });
    const pcbMat = new THREE.MeshStandardMaterial({ color: col(0x00a642), roughness: 0.35, metalness: 0.2 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.22), leather);
    body.position.y = 0.18;
    body.castShadow = true;
    body.receiveShadow = true;
    bag.add(body);

    [-0.18, 0.18].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.37, 0.235), leatherDark);
      strap.position.set(sx, 0.18, 0);
      bag.add(strap);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.03), brass);
      clasp.position.set(sx, 0.28, 0.115);
      bag.add(clasp);
    });

    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.035, 0.24), leatherDark);
    flap.position.set(0, 0.39, -0.06);
    flap.rotation.x = -0.58;
    bag.add(flap);

    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.44, 12), paperMat);
    roll.rotation.z = Math.PI / 2 - 0.18;
    roll.position.set(-0.04, 0.38, 0.02);
    bag.add(roll);

    const folder = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.14, 0.02),
      new THREE.MeshStandardMaterial({ color: col(0xf6c21c), roughness: 0.5 })
    );
    folder.position.set(0.1, 0.37, -0.04);
    folder.rotation.z = -0.14;
    bag.add(folder);

    const miniPcb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.015), pcbMat);
    miniPcb.position.set(0.16, 0.37, 0.04);
    miniPcb.rotation.set(0.2, 0.3, -0.1);
    bag.add(miniPcb);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 8, 14, Math.PI), leatherDark);
    handle.position.set(0, 0.36, 0.1);
    handle.rotation.x = 0.4;
    bag.add(handle);

    return bag;
  }

  global.Portfolio3D = global.Portfolio3D || {};
  global.Portfolio3D.col = col;
  global.Portfolio3D.buildStudioEnvMap = buildStudioEnvMap;
  global.Portfolio3D.CarkarooModels = {
    buildRealRooCar,
    buildBW20Module,
    buildL298NModule,
    buildLM2596Module,
    buildIRArrayModule,
    buildDrivetrainHeroModule,
    buildBreadboardModule,
    buildEngineerBriefcase,
  };
})(window);
