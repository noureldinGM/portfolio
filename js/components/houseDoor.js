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
    const W = 512;
    const H = 512;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    const b = document.createElement("canvas");
    b.width = W;
    b.height = H;
    const bctx = b.getContext("2d");

    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, tintA);
    g.addColorStop(0.5, tintB);
    g.addColorStop(1, tintA);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    bctx.fillStyle = "#888888";
    bctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 110; i++) {
      const x = (i / 110) * W + Math.sin(i * 1.9) * 3;
      const dark = i % 3 === 0;
      ctx.strokeStyle = dark
        ? `rgba(26, 12, 5, ${grainAlpha})`
        : `rgba(230, 180, 130, ${grainAlpha * 0.45})`;
      ctx.lineWidth = dark ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 8, 170, x - 9, 340, x + 3, H);
      ctx.stroke();

      bctx.strokeStyle = dark ? "rgba(50,50,50,0.55)" : "rgba(185,185,185,0.3)";
      bctx.lineWidth = 1.8;
      bctx.beginPath();
      bctx.moveTo(x, 0);
      bctx.bezierCurveTo(x + 8, 170, x - 9, 340, x + 3, H);
      bctx.stroke();
    }

    const colorTex = new THREE.CanvasTexture(c);
    colorTex.encoding = THREE.sRGBEncoding;
    const bumpTex = new THREE.CanvasTexture(b);
    return { colorTex, bumpTex };
  }

  // Warm interior-lit frosted amber glass texture (depth + soft reflection, never flat white!)
  function makeWarmWindowGlassTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");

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
    return tex;
  }

  // Warm, softly lit golden interior glow revealed when the wooden door opens!
  function makeWarmDoorwayInteriorTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d");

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
    return tex;
  }

  // Handcrafted hanging wooden door sign reading "KNOCK KNOCK" (crisp even at 375px wide!)
  function makeHangingSignTexture() {
    const W = 512;
    const H = 192;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    // Deep warm espresso-walnut board with warm wood grain
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#3b2212");
    g.addColorStop(0.5, "#4a2b17");
    g.addColorStop(1, "#331c0e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 28; i++) {
      const y = (i / 28) * H;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(20, 10, 4, 0.25)" : "rgba(235, 185, 125, 0.08)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(W * 0.35, y + 4, W * 0.65, y - 4, W, y);
      ctx.stroke();
    }

    // Warm antique-brass painted border inlay
    ctx.strokeStyle = "#d9ad5b";
    ctx.lineWidth = 7;
    ctx.strokeRect(14, 14, W - 28, H - 28);

    // Bold high-contrast warm ivory lettering readable even on a 375px phone screen!
    ctx.fillStyle = "#fff4dc";
    ctx.font = "900 56px 'Segoe UI', system-ui, -apple-system, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(12, 6, 2, 0.65)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.fillText("KNOCK KNOCK", W / 2, H / 2 + 2);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeNaturalJuteMatTexture() {
    const W = 512;
    const H = 256;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#916b42";
    ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 5) {
      for (let x = 0; x < W; x += 8) {
        ctx.fillStyle = ((x / 8 + y / 5) % 2 === 0) ? "rgba(42,24,10,0.22)" : "rgba(232,196,148,0.18)";
        ctx.fillRect(x, y, 6, 4);
      }
    }
    ctx.strokeStyle = "#3a2312";
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, W - 28, H - 28);

    // Bold dark-espresso stenciled "KNOCK KNOCK" on the coir welcome mat!
    ctx.save();
    ctx.fillStyle = "#24140a";
    ctx.font = "900 62px 'Segoe UI', system-ui, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Slightly taller scale compensates for floor perspective foreshortening
    ctx.translate(W / 2, H / 2 + 4);
    ctx.scale(0.92, 1.32);
    ctx.fillText("KNOCK KNOCK", 0, 0);
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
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
    //   Layer A: mainSlab front = 0.120
    //   Layer B: recessed panel backing = 0.128 (distinct z, zero coplanar z-fighting!)
    //   Layer C: crisp beveled trim border = 0.145
    [
      { x: leafCenter - 0.40, y: 1.02, w: 0.60, h: 1.24 },
      { x: leafCenter + 0.40, y: 1.02, w: 0.60, h: 1.24 },
    ].forEach((p) => {
      const mThick = 0.055;
      const mDepth = 0.032;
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
    const winW = 1.26;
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
    knockerPivot.position.set(leafCenter, 1.95, doorT + 0.018);
    hingePivot.add(knockerPivot);

    const knockerBack = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.03, 16), brassMat);
    knockerBack.rotation.x = Math.PI / 2;
    knockerPivot.add(knockerBack);

    const knockerRing = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.016, 12, 24), brassMat);
    knockerRing.position.set(0, -0.078, 0.016);
    knockerRing.castShadow = true;
    knockerPivot.add(knockerRing);

    // ---- 4B. HANGING WOODEN "KNOCK KNOCK" SIGN (RAZOR-SHARP AT 375px WIDE!) ----
    // Hangs physically on dark twine right from the brass knocker ring, sways on hover/nudge!
    const signPivot = new THREE.Group();
    signPivot.position.set(leafCenter, 1.78, doorT + 0.036);
    hingePivot.add(signPivot);

    const twineMat = new THREE.MeshStandardMaterial({ color: col(0x3a2617), roughness: 0.9 });
    [-0.18, 0.18].forEach((sx, i) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), twineMat);
      cord.position.set(sx * 0.55, -0.06, 0);
      cord.rotation.z = i === 0 ? -0.45 : 0.45;
      signPivot.add(cord);
    });

    const signSideMat = new THREE.MeshStandardMaterial({ color: col(0x3a2112), roughness: 0.65 });
    const signFrontMat = new THREE.MeshStandardMaterial({
      map: makeHangingSignTexture(),
      emissive: col(0x4a2e16),
      emissiveIntensity: 0.12,
      roughness: 0.52,
      metalness: 0.06,
    });
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.34, 0.026),
      [signSideMat, signSideMat, signSideMat, signSideMat, signFrontMat, signSideMat]
    );
    signBoard.position.set(0, -0.26, 0.008);
    signBoard.receiveShadow = true;
    signPivot.add(signBoard);

    // Escutcheon lock plate + deadbolt cylinder + keyhole + brass lever handle
    const handleX = doorW - 0.17;
    const handleY = 1.48;
    const plateZ = doorT + 0.014;

    const escutcheon = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.022), brassMat);
    escutcheon.position.set(handleX, handleY + 0.04, plateZ);
    hingePivot.add(escutcheon);

    const deadbolt = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.03, 14), brassMat);
    deadbolt.rotation.x = Math.PI / 2;
    deadbolt.position.set(handleX, handleY + 0.17, plateZ + 0.015);
    hingePivot.add(deadbolt);

    const keyhole = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.03, 0.01), darkBrassMat);
    keyhole.position.set(handleX, handleY + 0.17, plateZ + 0.031);
    hingePivot.add(keyhole);

    const handlePivot = new THREE.Group();
    handlePivot.position.set(handleX, handleY - 0.02, plateZ + 0.012);
    hingePivot.add(handlePivot);

    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.026, 16), brassMat);
    rosette.rotation.x = Math.PI / 2;
    handlePivot.add(rosette);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.023, 0.088, 12), brassMat);
    neck.rotation.x = Math.PI / 2;
    neck.position.z = 0.044;
    handlePivot.add(neck);

    const leverBar = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.032, 0.026), brassMat);
    leverBar.position.set(-0.085, 0, 0.088);
    leverBar.castShadow = true;
    handlePivot.add(leverBar);

    const leverTip = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), brassMat);
    leverTip.position.set(-0.185, 0, 0.088);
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
