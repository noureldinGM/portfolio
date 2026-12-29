/* ============================================================================
 * OFFICIAL 3D PROJECT LOGOS — SMART CHECKPOINTS & ZIJ
 * Extruded directly from exact official SVG coordinates:
 *   - Smart Checkpoints: smart-checkpoints/web/public/logo-mark.svg
 *   - Zij (زيج):        zij-watch/zij/app/landing-src/logo/zij-seal-night.svg
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  // Helper: build an open annular C-ring (outer R, inner r) with angular gap
  function createOpenRingShape(cx, cy, rOuter, rInner, startAngle, endAngle) {
    const shape = new THREE.Shape();
    shape.absarc(cx, cy, rOuter, startAngle, endAngle, false);
    shape.absarc(cx, cy, rInner, endAngle, startAngle, true);
    shape.closePath();
    return shape;
  }

  // Helper: convert 2D polygon point list into a THREE.Shape
  function polygonShape(pts, scale, ox, oy) {
    const s = new THREE.Shape();
    pts.forEach(([x, y], idx) => {
      const px = (x - ox) * scale;
      const py = -(y - oy) * scale;
      if (idx === 0) s.moveTo(px, py);
      else s.lineTo(px, py);
    });
    s.closePath();
    return s;
  }

  // ==========================================================================
  // 1. SMART CHECKPOINTS 3D LOGO
  // Exact 3-node directed graph from public/logo-mark.svg (viewBox 0 0 96 104)
  // Colors: #19c4d8 (bright cyan), #1d7873 (deep teal), #1d9ea5 (mid teal)
  // ==========================================================================
  function buildSmartCheckpoints3DLogo() {
    const root = new THREE.Group();
    const S = 0.0185; // ~1.9 units tall in 3D space
    const OX = 56.5;
    const OY = 52.0;
    const depth = 0.24;

    const to3D = (x, y) => ({ x: (x - OX) * S, y: -(y - OY) * S });

    // Subtle smoked-glass circular stabilizer core behind the open rings
    // so the 3-node icon feels like a machined civic-tech glass-and-cyan sculpture
    const glassBack = new THREE.Mesh(
      new THREE.CylinderGeometry(1.16, 1.18, 0.1, 48),
      new THREE.MeshPhysicalMaterial({
        color: col(0x0b1f2a),
        roughness: 0.14,
        metalness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.84,
      })
    );
    glassBack.rotation.x = Math.PI / 2;
    glassBack.position.z = -0.08;
    glassBack.castShadow = true;
    glassBack.receiveShadow = true;
    root.add(glassBack);

    const outerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.17, 0.028, 12, 64),
      new THREE.MeshStandardMaterial({
        color: col(0x19c4d8),
        emissive: col(0x19c4d8),
        emissiveIntensity: 0.45,
        roughness: 0.22,
        metalness: 0.78,
      })
    );
    outerHalo.position.z = -0.06;
    root.add(outerHalo);

    // Subtle recessed dark-slate architectural plinth rim at the bottom so it stands upright cleanly
    const standFoot = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.14, 0.36),
      new THREE.MeshStandardMaterial({
        color: col(0x0f2530),
        roughness: 0.28,
        metalness: 0.65,
      })
    );
    standFoot.position.set(0, -1.12, -0.02);
    standFoot.castShadow = true;
    standFoot.receiveShadow = true;
    root.add(standFoot);

    const standTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.028, 0.38),
      new THREE.MeshStandardMaterial({
        color: col(0x19c4d8),
        emissive: col(0x19c4d8),
        emissiveIntensity: 0.35,
        roughness: 0.2,
        metalness: 0.8,
      })
    );
    standTrim.position.set(0, -1.045, -0.02);
    root.add(standTrim);

    // Three exact color groups from smart-checkpoints/web/public/logo-mark.svg
    // Node positions in SVG:
    //   Left C:       (22.5, 52)
    //   Top-Right B:  (73.5, 22.56)
    //   Bot-Right A:  (73.5, 81.44)
    const groups = [
      {
        hex: 0x19c4d8, // Bright Cyan
        emissive: 0x0b7b8a,
        ringCenter: to3D(22.5, 52),
        // Gap faces +30 deg in 3D (toward top-right B: svg -30 deg -> 3D +30 deg)
        gapCenterRad: Math.PI / 6,
        barFrom: to3D(37.66, 60.75),
        barTo: to3D(73.5, 81.44),
        dotCenter: to3D(73.5, 81.44),
      },
      {
        hex: 0x1d7873, // Deep Teal
        emissive: 0x0d4744,
        ringCenter: to3D(73.5, 81.44),
        // Gap faces +150 deg in 3D (toward left C)
        gapCenterRad: (5 * Math.PI) / 6,
        barFrom: to3D(73.5, 63.94),
        barTo: to3D(73.5, 22.56),
        dotCenter: to3D(73.5, 22.56),
      },
      {
        hex: 0x1d9ea5, // Mid Teal
        emissive: 0x0f5f63,
        ringCenter: to3D(73.5, 22.56),
        // Gap faces -90 deg in 3D (downward toward A)
        gapCenterRad: -Math.PI / 2,
        barFrom: to3D(58.34, 31.31),
        barTo: to3D(22.5, 52),
        dotCenter: to3D(22.5, 52),
      },
    ];

    const extrudeOpts = {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.022,
      bevelSegments: 3,
      curveSegments: 36,
    };

    const rOuter = 22.5 * S;
    const rInner = 17.5 * S;
    const halfGap = (12 * Math.PI) / 180; // exact ~22-24 deg gap in official mark
    const barThickness = 5.2 * S;
    const dotRadius = 11.3 * S;

    groups.forEach((grp) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: col(grp.hex),
        emissive: col(grp.emissive),
        emissiveIntensity: 0.32,
        roughness: 0.18,
        metalness: 0.25,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
      });

      // 1. Open C-Ring extruded
      const ringShape = createOpenRingShape(
        grp.ringCenter.x,
        grp.ringCenter.y,
        rOuter,
        rInner,
        grp.gapCenterRad + halfGap,
        grp.gapCenterRad + Math.PI * 2 - halfGap
      );
      const ringGeo = new THREE.ExtrudeGeometry(ringShape, extrudeOpts);
      const ringMesh = new THREE.Mesh(ringGeo, mat);
      ringMesh.position.z = -depth * 0.25;
      ringMesh.castShadow = true;
      ringMesh.receiveShadow = true;
      root.add(ringMesh);

      // 2. Straight connecting directed bar
      const dx = grp.barTo.x - grp.barFrom.x;
      const dy = grp.barTo.y - grp.barFrom.y;
      const len = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const barGeo = new THREE.BoxGeometry(len, barThickness, depth + 0.02);
      const barMesh = new THREE.Mesh(barGeo, mat);
      barMesh.position.set(
        (grp.barFrom.x + grp.barTo.x) * 0.5,
        (grp.barFrom.y + grp.barTo.y) * 0.5,
        depth * 0.25
      );
      barMesh.rotation.z = angle;
      barMesh.castShadow = true;
      root.add(barMesh);

      // 3. Solid glowing inner checkpoint disc
      const dotShape = new THREE.Shape();
      dotShape.absarc(grp.dotCenter.x, grp.dotCenter.y, dotRadius, 0, Math.PI * 2, false);
      const dotGeo = new THREE.ExtrudeGeometry(dotShape, {
        depth: depth + 0.04,
        bevelEnabled: true,
        bevelThickness: 0.032,
        bevelSize: 0.025,
        bevelSegments: 3,
        curveSegments: 28,
      });
      const dotMesh = new THREE.Mesh(dotGeo, mat);
      dotMesh.position.z = -depth * 0.25;
      dotMesh.castShadow = true;
      root.add(dotMesh);
    });

    // Slight centering offset so logo sits centered inside its halo ring
    return root;
  }

  // ==========================================================================
  // 2. ZIJ (زيج) 3D LOGO SEAL
  // Exact polygons from zij-watch/zij/app/landing-src/logo/zij-seal-night.svg
  // Mounted in proud brushed-gold 3D relief on a midnight-obsidian astrolabe disc
  // ==========================================================================
  function makeAstrolabeDialTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const bg = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
    bg.addColorStop(0, "#121b30");
    bg.addColorStop(0.7, "#0a1020");
    bg.addColorStop(1, "#060914");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle astrolabe meridian rings & degree ticks (inspired by zij.watch)
    ctx.strokeStyle = "rgba(237, 227, 204, 0.26)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 256, 232, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(237, 227, 204, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(256, 256, 208, 0, Math.PI * 2);
    ctx.stroke();

    // 72 astronomical degree ticks around perimeter
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      const r0 = major ? 214 : 222;
      const r1 = 232;
      ctx.strokeStyle = major ? "rgba(237, 227, 204, 0.58)" : "rgba(237, 227, 204, 0.24)";
      ctx.lineWidth = major ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
      ctx.lineTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Subtle starfield glints
    ctx.fillStyle = "rgba(237, 227, 204, 0.45)";
    for (let i = 0; i < 34; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 45 + ((i * 37) % 155);
      ctx.beginPath();
      ctx.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, i % 4 === 0 ? 2.2 : 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildZij3DLogo() {
    const root = new THREE.Group();
    const S = 0.0052; // Fits cleanly inside ~1.18 radius astrolabe medallion
    const OX = 189.5;
    const OY = 267.0;

    // Midnight-obsidian astrolabe medallion body
    const dialTex = makeAstrolabeDialTexture();
    const bodySideMat = new THREE.MeshStandardMaterial({
      color: col(0x0b1222),
      roughness: 0.32,
      metalness: 0.55,
    });
    const dialFaceMat = new THREE.MeshStandardMaterial({
      map: dialTex,
      roughness: 0.34,
      metalness: 0.35,
    });

    const medallion = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.22, 0.22, 56),
      [bodySideMat, dialFaceMat, dialFaceMat]
    );
    medallion.rotation.x = Math.PI / 2;
    medallion.castShadow = true;
    medallion.receiveShadow = true;
    root.add(medallion);

    // Brushed astronomical brass outer bezel ring
    const brassMat = new THREE.MeshStandardMaterial({
      color: col(0xe5cb8b),
      roughness: 0.24,
      metalness: 0.86,
    });
    const bezelFront = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.055, 16, 64), brassMat);
    bezelFront.position.z = 0.08;
    bezelFront.castShadow = true;
    root.add(bezelFront);

    const bezelBack = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.04, 12, 64), brassMat);
    bezelBack.position.z = -0.09;
    root.add(bezelBack);

    // Subtle weighted brass-and-obsidian easel foot so the seal stands proud after landing
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.38), bodySideMat);
    foot.position.set(0, -1.16, 0);
    foot.castShadow = true;
    foot.receiveShadow = true;
    root.add(foot);
    const footTrim = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.03, 0.4), brassMat);
    footTrim.position.set(0, -1.08, 0);
    root.add(footTrim);

    // Exact warm cream-gold embossed Zij (زيج) glyphs in 3D relief!
    const glyphMat = new THREE.MeshPhysicalMaterial({
      color: col(0xede3cc),
      emissive: col(0x8c7338),
      emissiveIntensity: 0.22,
      roughness: 0.22,
      metalness: 0.65,
      clearcoat: 0.6,
    });

    const glyphExtrude = {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.015,
      bevelSegments: 2,
    };

    const polygons = [
      // Z letter
      [
        [46, 200], [198, 200], [198, 228], [86.35, 362], [198, 362],
        [198, 390], [46, 390], [46, 362], [157.65, 228], [46, 228],
      ],
      // Horizontal Arabic connector bar
      [
        [179.56, 272], [212, 272], [212, 300], [156.23, 300],
      ],
      // i vertical stem
      [
        [226, 200], [260, 200], [260, 300], [226, 300],
      ],
      // j vertical + lower hook
      [
        [299, 200], [333, 200], [333, 349.22], [299.02, 390],
        [258, 390], [258, 362], [282, 362], [299, 341.6],
      ],
      // j top diamond dot
      [
        [316, 144], [333, 161], [316, 178], [299, 161],
      ],
      // z inner lower diamond dot
      [
        [145, 316.5], [159.5, 331], [145, 345.5], [130.5, 331],
      ],
      // y left diamond dot
      [
        [226, 314], [240.5, 328.5], [226, 343], [211.5, 328.5],
      ],
      // y right diamond dot
      [
        [260, 314], [274.5, 328.5], [260, 343], [245.5, 328.5],
      ],
    ];

    const glyphGroup = new THREE.Group();
    glyphGroup.position.z = 0.08;

    polygons.forEach((pts) => {
      const shape = polygonShape(pts, S, OX, OY);
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, glyphExtrude), glyphMat);
      mesh.castShadow = true;
      glyphGroup.add(mesh);
    });

    // Circular ring dot above 'i' (cx=243, cy=161, rOuter=16, rInner=7.5)
    const ringDot = new THREE.Shape();
    const rcx = (243 - OX) * S;
    const rcy = -(161 - OY) * S;
    ringDot.absarc(rcx, rcy, 16 * S, 0, Math.PI * 2, false);
    const ringHole = new THREE.Path();
    ringHole.absarc(rcx, rcy, 7.5 * S, 0, Math.PI * 2, true);
    ringDot.holes.push(ringHole);

    const ringDotMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(ringDot, glyphExtrude), glyphMat);
    ringDotMesh.castShadow = true;
    glyphGroup.add(ringDotMesh);

    root.add(glyphGroup);

    // Subtle slow-precessing miniature brass orbital ring around the seal
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.015, 8, 64),
      new THREE.MeshStandardMaterial({
        color: col(0xf6c21c),
        emissive: col(0xf6c21c),
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.9,
      })
    );
    orbitRing.rotation.set(0.35, 0.2, 0);
    root.add(orbitRing);
    root.userData.orbitRing = orbitRing;

    return root;
  }

  global.Portfolio3D = global.Portfolio3D || {};
  global.Portfolio3D.LogoModels = {
    buildSmartCheckpoints3DLogo,
    buildZij3DLogo,
  };
})(window);
