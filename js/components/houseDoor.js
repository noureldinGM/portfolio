/* ============================================================================
 * HIGH-CRAFT 3D SOLID CHESTNUT-WALNUT WOODEN HOUSE DOOR
 * Rebuilt cleanly with zero z-fighting, rich deep wood grain & bump relief,
 * true beveled recessed panels, warm candlelit amber frosted glass panes,
 * forged antique-brass hardware (lever handle, deadbolt, knocker, hinges),
 * and tactile locked-door rattle physics.
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  function makeTimberTextures(tintA, tintB, grainAlpha) {
    const W = 2048;
    const H = 2048;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    const b = document.createElement("canvas");
    b.width = W;
    b.height = H;
    const bctx = b.getContext("2d");

    // Rich warm base walnut tone with subtle vertical board variation
    const g = ctx.createLinearGradient(0, 0, W, H * 0.6);
    g.addColorStop(0, tintA);
    g.addColorStop(0.45, tintB);
    g.addColorStop(0.75, tintA);
    g.addColorStop(1, tintB);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    bctx.fillStyle = "#888888";
    bctx.fillRect(0, 0, W, H);

    // Subtle wide organic heartwood bands (zero ribbed-cardboard stripes!)
    for (let k = 0; k < 20; k++) {
      const bx = (k / 20) * W;
      const bw = W / 16;
      const bg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      const tone = k % 2 === 0 ? "rgba(22, 10, 4, 0.06)" : "rgba(235, 185, 130, 0.04)";
      bg.addColorStop(0, "rgba(0,0,0,0)");
      bg.addColorStop(0.5, tone);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.fillRect(bx, 0, bw, H);
    }

    // 720 ultra-fine natural walnut grain fibers & cathedral wave curves
    let seed = 13371;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < 720; i++) {
      const x = rng() * W;
      const dark = i % 3 !== 1;
      const wave1 = (rng() - 0.5) * 44;
      const wave2 = (rng() - 0.5) * 44;
      const a = grainAlpha * (0.24 + rng() * 0.50);
      ctx.strokeStyle = dark
        ? `rgba(26, 12, 5, ${a.toFixed(3)})`
        : `rgba(236, 188, 138, ${(a * 0.34).toFixed(3)})`;
      ctx.lineWidth = 0.8 + rng() * 1.8;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + wave1, H * 0.33, x + wave2, H * 0.66, x + (wave1 + wave2) * 0.25, H);
      ctx.stroke();

      if (i % 2 === 0) {
        bctx.strokeStyle = dark ? "rgba(56,56,56,0.32)" : "rgba(182,182,182,0.20)";
        bctx.lineWidth = 1.4;
        bctx.beginPath();
        bctx.moveTo(x, 0);
        bctx.bezierCurveTo(x + wave1, H * 0.33, x + wave2, H * 0.66, x + (wave1 + wave2) * 0.25, H);
        bctx.stroke();
      }
    }

    // Delicate fine walnut pores (micro short dashes) for realistic close-up timber craft
    ctx.fillStyle = "rgba(22, 10, 4, 0.13)";
    for (let p = 0; p < 3600; p++) {
      const px = rng() * W;
      const py = rng() * H;
      ctx.fillRect(px, py, 1.4, 6 + rng() * 16);
    }

    const colorTex = new THREE.CanvasTexture(c);
    colorTex.encoding = THREE.sRGBEncoding;
    colorTex.anisotropy = 16;
    const bumpTex = new THREE.CanvasTexture(b);
    bumpTex.anisotropy = 16;
    return { colorTex, bumpTex };
  }

  // Warm interior-lit frosted amber glass texture (depth + soft reflection, never flat white!)
  function makeWarmWindowGlassTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);

    // Rich cozy candlelit amber-honey interior glow behind leaded frosted glass
    const g = ctx.createRadialGradient(128, 150, 16, 128, 128, 158);
    g.addColorStop(0, "#ffd993");
    g.addColorStop(0.52, "#c98b44");
    g.addColorStop(0.88, "#6e4724");
    g.addColorStop(1, "#452c16");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle frosted glass diagonal specular sheen
    const sheen = ctx.createLinearGradient(0, 0, 256, 256);
    sheen.addColorStop(0.18, "rgba(255,255,255,0)");
    sheen.addColorStop(0.32, "rgba(255,248,232,0.22)");
    sheen.addColorStop(0.42, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 256, 256);

    // Soft darkened edge vignette inside glass frame
    ctx.strokeStyle = "rgba(28, 16, 8, 0.55)";
    ctx.lineWidth = 18;
    ctx.strokeRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // Warm, softly lit golden interior glow revealed when the wooden door opens!
  function makeWarmDoorwayInteriorTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 1024;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);

    // Soft warm sunlit amber-cream interior glow with cozy hallway edge falloff
    const g = ctx.createRadialGradient(128, 210, 22, 128, 248, 300);
    g.addColorStop(0.0, "#fff8e4");
    g.addColorStop(0.32, "#fde2ad");
    g.addColorStop(0.64, "#d99d56");
    g.addColorStop(0.88, "#7e4d26");
    g.addColorStop(1.0, "#3b2211");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 512);

    // Subtle soft sunlit floor warmth gradient at doorway bottom
    const floorLight = ctx.createLinearGradient(0, 390, 0, 512);
    floorLight.addColorStop(0, "rgba(255, 226, 168, 0.0)");
    floorLight.addColorStop(0.55, "rgba(182, 114, 54, 0.24)");
    floorLight.addColorStop(1, "rgba(52, 28, 13, 0.62)");
    ctx.fillStyle = floorLight;
    ctx.fillRect(0, 390, 256, 122);

    // Soft light-beam shimmer angling gently through the warm interior
    const beam = ctx.createLinearGradient(20, 40, 220, 420);
    beam.addColorStop(0, "rgba(255, 252, 236, 0.22)");
    beam.addColorStop(0.45, "rgba(255, 236, 192, 0.08)");
    beam.addColorStop(1, "rgba(255, 220, 160, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, 256, 512);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // Handcrafted hanging wooden door sign reading "KNOCK KNOCK" (1536x512 razor-sharp!)
  function makeHangingSignTexture() {
    const W = 1024;
    const H = 384;
    const c = document.createElement("canvas");
    c.width = 1536;
    c.height = 576;
    const ctx = c.getContext("2d");
    ctx.scale(1.5, 1.5);

    // Deep warm espresso-walnut board with fine horizontal timber grain
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#382011");
    g.addColorStop(0.5, "#4a2b17");
    g.addColorStop(1, "#301a0d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    let s = 9241;
    const rng = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 120; i++) {
      const y = (i / 120) * H + (rng() - 0.5) * 4;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(18, 9, 3, 0.24)" : "rgba(235, 185, 125, 0.07)";
      ctx.lineWidth = 1.2 + rng() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(W * 0.33, y + (rng() - 0.5) * 10, W * 0.66, y + (rng() - 0.5) * 10, W, y);
      ctx.stroke();
    }

    // Subtle inset edge vignette
    ctx.strokeStyle = "rgba(14, 7, 3, 0.45)";
    ctx.lineWidth = 16;
    ctx.strokeRect(0, 0, W, H);

    // Crisp double antique-brass painted border inlay with corner dots
    ctx.strokeStyle = "#deb35f";
    ctx.lineWidth = 11;
    ctx.strokeRect(26, 26, W - 52, H - 52);

    ctx.strokeStyle = "rgba(222, 179, 95, 0.42)";
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, W - 84, H - 84);

    [[54, 54], [W - 54, 54], [54, H - 54], [W - 54, H - 54]].forEach(([rx, ry]) => {
      ctx.fillStyle = "#e6be6c";
      ctx.beginPath();
      ctx.arc(rx, ry, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    // Razor-sharp high-contrast warm ivory lettering readable even on a 375px phone screen!
    ctx.fillStyle = "#fff6e3";
    ctx.font = "900 108px 'Segoe UI', system-ui, -apple-system, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(10, 5, 2, 0.72)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 4;
    ctx.fillText("KNOCK KNOCK", W / 2, H / 2 + 4);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function makeNaturalJuteMatTexture() {
    const W = 1024;
    const H = 512;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#916b42";
    ctx.fillRect(0, 0, W, H);

    // Fine woven fibrous coir bristle weave
    let s = 55109;
    const rng = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let y = 0; y < H; y += 6) {
      for (let x = 0; x < W; x += 10) {
        const alt = ((x / 10 + y / 6) % 2 === 0);
        ctx.fillStyle = alt ? "rgba(42,24,10,0.20)" : "rgba(232,196,148,0.16)";
        ctx.fillRect(x, y, 8, 4);
      }
    }
    for (let i = 0; i < 4200; i++) {
      const fx = rng() * W;
      const fy = rng() * H;
      ctx.fillStyle = i % 2 === 0 ? "rgba(40, 22, 9, 0.24)" : "rgba(238, 204, 156, 0.22)";
      ctx.fillRect(fx, fy, 1.5 + rng() * 5, 1.5);
    }

    ctx.strokeStyle = "#3a2312";
    ctx.lineWidth = 26;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    // Bold dark-espresso stenciled "KNOCK KNOCK" on the coir welcome mat!
    ctx.save();
    ctx.fillStyle = "#221208";
    ctx.font = "900 122px 'Segoe UI', system-ui, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.translate(W / 2, H / 2 + 6);
    ctx.scale(0.92, 1.32);
    ctx.fillText("KNOCK KNOCK", 0, 0);
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function createHouseDoor(opts = {}) {
    const doorW = opts.width ?? 1.86;
    const doorH = opts.height ?? 3.28;
    const doorT = 0.12;

    const root = new THREE.Group();
    root.name = "WoodenHouseDoor";

    // Rich chestnut-walnut timber (harmonizes deeply with darkened foyer!)
    const mainWoodTex = makeTimberTextures("#7c4926", "#915830", 0.25);
    const frameWoodTex = makeTimberTextures("#522e16", "#663a1d", 0.26);
    const recessWoodTex = makeTimberTextures("#63371a", "#744222", 0.28);

    const woodMat = new THREE.MeshStandardMaterial({
      map: mainWoodTex.colorTex,
      bumpMap: mainWoodTex.bumpTex,
      bumpScale: 0.025,
      roughness: 0.48,
      metalness: 0.06,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      map: frameWoodTex.colorTex,
      bumpMap: frameWoodTex.bumpTex,
      bumpScale: 0.028,
      roughness: 0.46,
      metalness: 0.08,
    });
    const recessWoodMat = new THREE.MeshStandardMaterial({
      map: recessWoodTex.colorTex,
      bumpMap: recessWoodTex.bumpTex,
      bumpScale: 0.024,
      roughness: 0.56,
      metalness: 0.05,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: col(0xc89942),
      roughness: 0.24,
      metalness: 0.92,
    });
    const darkBrassMat = new THREE.MeshStandardMaterial({
      color: col(0x523b16),
      roughness: 0.42,
      metalness: 0.82,
    });

    // ---- 1. SOLID CARVED DOORFRAME CASING & THRESHOLD ----
    const casingW = 0.16;
    const casingD = 0.2;

    const leftCasing = new THREE.Mesh(new THREE.BoxGeometry(casingW, doorH + casingW, casingD), darkWoodMat);
    leftCasing.position.set(-doorW / 2 - casingW / 2, (doorH + casingW) / 2, casingD / 2);
    leftCasing.castShadow = true;
    leftCasing.receiveShadow = true;
    root.add(leftCasing);

    const rightCasing = leftCasing.clone();
    rightCasing.position.x = doorW / 2 + casingW / 2;
    root.add(rightCasing);

    const topCasing = new THREE.Mesh(new THREE.BoxGeometry(doorW + casingW * 2 + 0.06, casingW + 0.04, casingD + 0.02), darkWoodMat);
    topCasing.position.set(0, doorH + casingW / 2 + 0.01, casingD / 2 + 0.01);
    topCasing.castShadow = true;
    root.add(topCasing);

    const topCornice = new THREE.Mesh(new THREE.BoxGeometry(doorW + casingW * 2 + 0.24, 0.075, casingD + 0.1), darkWoodMat);
    topCornice.position.set(0, doorH + casingW + 0.06, casingD / 2 + 0.04);
    topCornice.castShadow = true;
    root.add(topCornice);

    // Threshold step
    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(doorW + casingW * 2 + 0.1, 0.06, 0.34),
      new THREE.MeshStandardMaterial({ color: col(0x3a2415), roughness: 0.56 })
    );
    sill.position.set(0, 0.03, 0.14);
    sill.receiveShadow = true;
    root.add(sill);

    // Grounded natural coir doormat reading "KNOCK KNOCK"
    const matSide = new THREE.MeshStandardMaterial({ color: col(0x5c3e24), roughness: 0.95 });
    const matTop = new THREE.MeshStandardMaterial({ map: makeNaturalJuteMatTexture(), roughness: 0.94 });
    const matMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 0.026, 0.90),
      [matSide, matSide, matTop, matSide, matSide, matSide]
    );
    matMesh.position.set(0, 0.013, 0.78);
    matMesh.receiveShadow = true;
    root.add(matMesh);

    // Warm softly-lit golden doorway interior revealed behind the opening door slab (z = 0.026)
    const interiorMat = new THREE.MeshBasicMaterial({ map: makeWarmDoorwayInteriorTexture() });
    const interiorBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.01, doorH - 0.01), interiorMat);
    interiorBackdrop.position.set(0, doorH / 2 + 0.01, 0.026);
    root.add(interiorBackdrop);

    // Warm amber-cream light spilling softly out onto the floor & Little Nour when open!
    const doorwayGlow = new THREE.PointLight(col(0xffe0ad), 0, 5.4, 1.8);
    doorwayGlow.position.set(0.35, 1.85, 0.52);
    root.add(doorwayGlow);

    // ---- 2. CLEAN SINGLE-SLAB SOLID TIMBER DOOR WITH ZERO Z-FIGHTING ----
    const hingePivot = new THREE.Group();
    hingePivot.position.set(-doorW / 2, 0, 0.04);
    root.add(hingePivot);

    const leafCenter = doorW / 2;

    // 3 Brass Barrel Hinges
    [0.48, 1.64, 2.76].forEach((hy) => {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.15, 12), brassMat);
      hinge.position.set(0.01, hy, doorT + 0.015);
      hingePivot.add(hinge);
    });

    // Main monolithic door body (sits from z = 0 to z = doorT = 0.12)
    const mainSlab = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.01, doorH - 0.02, doorT), woodMat);
    mainSlab.position.set(leafCenter, doorH / 2 + 0.01, doorT / 2);
    mainSlab.castShadow = true;
    mainSlab.receiveShadow = true;
    hingePivot.add(mainSlab);

    // Clean raised beveled molding frames + inset shadow panels on front face (strictly layered in +Z!)
    // True carpentry stiles & rails: left & right outer stiles are 0.25 wide so the brass lock plate
    // sits 100% centered on the flat right lock stile with ZERO overlap with the right panel frame!
    [
      { x: leafCenter - 0.37, y: 0.94, w: 0.52, h: 1.18 },
      { x: leafCenter + 0.37, y: 0.94, w: 0.52, h: 1.18 },
    ].forEach((p) => {
      const mThick = 0.046;
      const mDepth = 0.030;
      const mZ = doorT + mDepth / 2;

      // 4 crisp mitered frame trim bars around the recessed panel
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(p.w + mThick * 2, mThick, mDepth), darkWoodMat);
      topBar.position.set(p.x, p.y + p.h / 2 + mThick / 2, mZ);
      hingePivot.add(topBar);

      const botBar = topBar.clone();
      botBar.position.y = p.y - p.h / 2 - mThick / 2;
      hingePivot.add(botBar);

      const lBar = new THREE.Mesh(new THREE.BoxGeometry(mThick, p.h, mDepth), darkWoodMat);
      lBar.position.set(p.x - p.w / 2 - mThick / 2, p.y, mZ);
      hingePivot.add(lBar);

      const rBar = lBar.clone();
      rBar.position.x = p.x + p.w / 2 + mThick / 2;
      hingePivot.add(rBar);

      // Clean recessed darker timber panel face
      const panelFace = new THREE.Mesh(new THREE.BoxGeometry(p.w - 0.01, p.h - 0.01, 0.012), recessWoodMat);
      panelFace.position.set(p.x, p.y, doorT + 0.006);
      panelFace.receiveShadow = true;
      hingePivot.add(panelFace);
    });

    // ---- 3. UPPER CRAFTSMAN WARM-LIT AMBER FROSTED GLASS WINDOW ----
    // Outer surround spans exact same x = 0.25..1.61 as the two lower recessed panels!
    const winW = 1.24;
    const winH = 0.68;
    const winY = 2.58;
    const winFrameDepth = 0.042;
    const winFrameZ = doorT + winFrameDepth / 2;

    // Outer dark walnut window surround
    const wfTop = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.12, 0.06, winFrameDepth), darkWoodMat);
    wfTop.position.set(leafCenter, winY + winH / 2 + 0.03, winFrameZ);
    hingePivot.add(wfTop);

    const wfBot = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.18, 0.075, winFrameDepth + 0.06), darkWoodMat);
    wfBot.position.set(leafCenter, winY - winH / 2 - 0.035, winFrameZ + 0.03);
    wfBot.castShadow = true;
    hingePivot.add(wfBot);

    [-winW / 2 - 0.03, winW / 2 + 0.03].forEach((wx) => {
      const wfSide = new THREE.Mesh(new THREE.BoxGeometry(0.06, winH, winFrameDepth), darkWoodMat);
      wfSide.position.set(leafCenter + wx, winY, winFrameZ);
      hingePivot.add(wfSide);
    });

    // 3 individual warm backlit amber frosted glass panes (zero flat-white blow-out!)
    const glassTex = makeWarmWindowGlassTexture();
    const glassMat = new THREE.MeshStandardMaterial({
      map: glassTex,
      emissiveMap: glassTex,
      emissive: col(0xffc978),
      emissiveIntensity: 0.48,
      roughness: 0.18,
      metalness: 0.1,
    });
    const paneW = (winW - 0.10) / 3;
    [-1, 0, 1].forEach((idx) => {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(paneW, winH), glassMat);
      pane.position.set(leafCenter + idx * (paneW + 0.05), winY, doorT + 0.014);
      hingePivot.add(pane);
    });

    // 2 solid crisp vertical mullions separating the 3 glass panes
    [-winW / 6, winW / 6].forEach((mx) => {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.052, winH + 0.02, winFrameDepth), darkWoodMat);
      mul.position.set(leafCenter + mx, winY, winFrameZ);
      mul.castShadow = true;
      hingePivot.add(mul);
    });

    // ---- 4. FORGED ANTIQUE-BRASS KNOCKER, DEADBOLT & LEVER HANDLE ----
    const knockerPivot = new THREE.Group();
    knockerPivot.position.set(leafCenter, 2.02, doorT + 0.018);
    hingePivot.add(knockerPivot);

    const knockerBack = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.028, 24), brassMat);
    knockerBack.rotation.x = Math.PI / 2;
    knockerPivot.add(knockerBack);

    const knockerRing = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.015, 18, 40), brassMat);
    knockerRing.position.set(0, -0.074, 0.016);
    knockerRing.castShadow = true;
    knockerPivot.add(knockerRing);

    // ---- 4B. HANGING WOODEN "KNOCK KNOCK" SIGN (PHYSICALLY LOOPED TO KNOCKER!) ----
    // Pivots cleanly right from the bottom-center of the brass knocker ring (y = 2.02 - 0.074 - 0.082 = 1.864)
    const signPivot = new THREE.Group();
    signPivot.position.set(leafCenter, 1.864, doorT + 0.034);
    hingePivot.add(signPivot);

    const twineMat = new THREE.MeshStandardMaterial({ color: col(0x3a2415), roughness: 0.88 });

    // Clean brass hanging loop wrapped neatly around the bottom of the knocker ring + twine knot
    const bailLoop = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.0055, 10, 22), brassMat);
    bailLoop.rotation.y = Math.PI / 2;
    bailLoop.position.set(0, -0.002, 0);
    signPivot.add(bailLoop);

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), twineMat);
    knot.position.set(0, -0.022, 0.004);
    signPivot.add(knot);

    // Exact endpoint-to-endpoint taut twine V-cords from the single central knot to both brass eyelets
    const cordApex = new THREE.Vector3(0, -0.022, 0.004);
    const upAxis = new THREE.Vector3(0, 1, 0);
    const boardY = -0.31;
    const boardH = 0.285;
    const boardW = 0.84;
    const boardZ = 0.022; // Sits cleanly proud of the panel molding with zero overlap!
    const eyeletY = boardY + boardH / 2 + 0.004;

    [-0.26, 0.26].forEach((ex) => {
      const eyeletPos = new THREE.Vector3(ex, eyeletY, boardZ);

      // Small forged brass screw-eye ring on the top edge of the wooden plaque
      const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0042, 8, 18), brassMat);
      eyeRing.position.copy(eyeletPos);
      signPivot.add(eyeRing);

      // Exact mathematically fitted twine segment connecting knot -> brass eyelet
      const seg = new THREE.Vector3().subVectors(eyeletPos, cordApex);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0068, seg.length(), 10), twineMat);
      cord.position.copy(cordApex).add(eyeletPos).multiplyScalar(0.5);
      cord.quaternion.setFromUnitVectors(upAxis, seg.clone().normalize());
      signPivot.add(cord);
    });

    // Subtle slim antique-brass backing rim behind the beveled walnut plaque
    const signRim = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.022, boardH + 0.022, 0.016), darkBrassMat);
    signRim.position.set(0, boardY, boardZ - 0.007);
    signPivot.add(signRim);

    const signSideMat = new THREE.MeshStandardMaterial({ color: col(0x361e10), roughness: 0.62 });
    const signFrontMat = new THREE.MeshStandardMaterial({
      map: makeHangingSignTexture(),
      emissive: col(0x4a2e16),
      emissiveIntensity: 0.12,
      roughness: 0.48,
      metalness: 0.06,
    });
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(boardW, boardH, 0.026),
      [signSideMat, signSideMat, signSideMat, signSideMat, signFrontMat, signSideMat]
    );
    signBoard.position.set(0, boardY, boardZ + 0.003);
    signBoard.castShadow = true;
    signBoard.receiveShadow = true;
    signPivot.add(signBoard);

    // Escutcheon lock plate + deadbolt cylinder + keyhole + brass lever handle
    // Centered cleanly on the solid 0.25-wide right lock stile (x = 1.606..1.855 -> center 1.732)
    // with generous flat wood margin on BOTH sides and ZERO overlap with panel molding!
    const handleX = doorW - 0.128;
    const handleY = 1.44;
    const plateZ = doorT + 0.011;

    const escutcheon = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.36, 0.020), brassMat);
    escutcheon.position.set(handleX, handleY + 0.03, plateZ);
    escutcheon.castShadow = true;
    hingePivot.add(escutcheon);

    const deadbolt = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.031, 0.026, 24), brassMat);
    deadbolt.rotation.x = Math.PI / 2;
    deadbolt.position.set(handleX, handleY + 0.145, plateZ + 0.013);
    hingePivot.add(deadbolt);

    const keyhole = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.026, 0.010), darkBrassMat);
    keyhole.position.set(handleX, handleY + 0.145, plateZ + 0.027);
    hingePivot.add(keyhole);

    const handlePivot = new THREE.Group();
    handlePivot.position.set(handleX, handleY - 0.025, plateZ + 0.011);
    hingePivot.add(handlePivot);

    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.039, 0.024, 24), brassMat);
    rosette.rotation.x = Math.PI / 2;
    handlePivot.add(rosette);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.021, 0.082, 18), brassMat);
    neck.rotation.x = Math.PI / 2;
    neck.position.z = 0.041;
    handlePivot.add(neck);

    const leverBar = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.028, 0.022), brassMat);
    leverBar.position.set(-0.075, 0, 0.082);
    leverBar.castShadow = true;
    handlePivot.add(leverBar);

    const leverTip = new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 14), brassMat);
    leverTip.position.set(-0.165, 0, 0.082);
    handlePivot.add(leverTip);

    // ---- 5. TACTILE LOCKED RATTLE, IDLE NUDGE & SPRING-DRIVEN DOOR SWING ----
    let hovered = false;
    let lockedShake = 0;
    let handleTwistPulse = 0;
    let nudgePulse = 0;
    let signSwing = 0;
    let signSwingVel = 0;
    let targetOpenAngle = 0;
    let openAngle = 0;
    let openVel = 0;

    function setHovered(flag) {
      const next = Boolean(flag);
      if (next && !hovered && Math.abs(openAngle) < 0.05) {
        signSwingVel += 0.9;
      }
      hovered = next;
    }

    function triggerLocked() {
      lockedShake = 1.0;
      signSwingVel += 2.2;
    }

    function triggerHandleTurn() {
      handleTwistPulse = 1.0;
      signSwingVel += 1.8;
    }

    // Gentle idle nudge: subtle brass handle jiggle + soft double-knock + sign sway!
    function triggerIdleNudge() {
      nudgePulse = 1.0;
      signSwingVel += 1.65;
    }

    // Negative angle swings right (handle) edge smoothly OUTWARD toward the room (+Z)!
    function setOpenAngle(rad) {
      targetOpenAngle = rad;
    }

    function update(dt) {
      const cdt = Math.min(dt, 0.04);

      // Smooth 2nd-order wooden door hinge spring (feels like heavy solid timber!)
      const kDoor = targetOpenAngle === 0 ? 44 : 26;
      const dDoor = targetOpenAngle === 0 ? 11 : 8.5;
      const doorAcc = kDoor * (targetOpenAngle - openAngle) - dDoor * openVel;
      openVel += doorAcc * cdt;
      openAngle += openVel * cdt;

      let rattleAngle = 0;
      let handleTwist = 0;
      let knockLift = 0;
      if (lockedShake > 0.005) {
        lockedShake *= Math.exp(-3.6 * cdt);
        rattleAngle = Math.sin(lockedShake * Math.PI * 9) * 0.028 * lockedShake;
        handleTwist = Math.abs(Math.sin(lockedShake * Math.PI * 4.5)) * 0.48 * lockedShake;
        knockLift = -Math.abs(Math.sin(lockedShake * Math.PI * 9)) * 0.26 * lockedShake;
      }
      if (handleTwistPulse > 0.005) {
        handleTwistPulse *= Math.exp(-5.2 * cdt);
        handleTwist = Math.max(handleTwist, Math.sin(handleTwistPulse * Math.PI) * 0.52);
      }
      if (nudgePulse > 0.005) {
        nudgePulse *= Math.exp(-2.8 * cdt);
        // Playful friendly handle jiggle + double brass knocker tap!
        handleTwist = Math.max(handleTwist, Math.abs(Math.sin(nudgePulse * Math.PI * 3.0)) * 0.34 * nudgePulse);
        knockLift = Math.min(knockLift, -Math.abs(Math.sin(nudgePulse * Math.PI * 4.0)) * 0.32 * nudgePulse);
        rattleAngle += Math.sin(nudgePulse * Math.PI * 6.0) * 0.009 * nudgePulse;
      }

      // Gentle damped pendulum physics on the hanging "KNOCK KNOCK" wooden plaque
      const signAcc = -38 * signSwing - 4.2 * signSwingVel + openVel * 0.4;
      signSwingVel += signAcc * cdt;
      signSwing += signSwingVel * cdt;
      signPivot.rotation.z = Math.max(-0.22, Math.min(0.22, signSwing));
      signFrontMat.emissiveIntensity = 0.12 + (hovered ? 0.26 : 0) + nudgePulse * 0.34;

      hingePivot.rotation.y = openAngle + rattleAngle;
      handlePivot.rotation.z = handleTwist;

      const openFactor = Math.min(1, Math.abs(openAngle) / 0.85);
      doorwayGlow.intensity = openFactor * 2.15;
      glassMat.emissiveIntensity = 0.46 + (hovered ? 0.28 : 0) + lockedShake * 0.32 + nudgePulse * 0.24 + openFactor * 0.16;

      if (knockLift < -0.005) {
        knockerPivot.rotation.x = knockLift;
      } else {
        knockerPivot.rotation.x *= 0.85;
      }
    }

    return {
      root,
      setHovered,
      triggerLocked,
      triggerHandleTurn,
      triggerIdleNudge,
      setOpenAngle,
      getOpenAngle: () => openAngle,
      update,
    };
  }

  global.PortfolioComponents = global.PortfolioComponents || {};
  global.PortfolioComponents.createHouseDoor = createHouseDoor;
})(window);
