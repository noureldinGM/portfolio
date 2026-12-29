/* ============================================================================
 * REAL PHYSICAL 3D AWARDS (PHASE 1C)
 * Modeled directly from Nour's real award photos (NO UNDP):
 *   1. Yale Science & Engineering Association (YSEA) Official Certificate
 *      — Framed in beveled walnut & gold wood with glass reflection (Photo 2)
 *   2. NASA Space Apps Cairo Global Nominee Oversized Prize Check Board
 *      — Thick beveled foam-core board with handwritten "Global Nominee / Zij / 15,000" (Photo 1)
 *   3. ASREN e-AGE26 Hackathon 2nd Place Trophy & Ribbon Medal on Floating Oak Shelf
 *      — Beveled optical-crystal pyramid shield (e-AGE26 "Pyramids" theme at Bibliotheca Alexandrina)
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  // ==========================================================================
  // 1. REAL 3D YALE YSEA BASEF / ISEF OFFICIAL FRAMED CERTIFICATE (PHOTO 2)
  // ==========================================================================
  function makeYaleCertificateTexture() {
    const W = 820;
    const H = 1060;
    const c = document.createElement("canvas");
    c.width = W * 2;
    c.height = H * 2;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);

    // Warm ivory official certificate stock
    ctx.fillStyle = "#faf7f0";
    ctx.fillRect(0, 0, W, H);

    // Subtle double border margin
    ctx.strokeStyle = "#d9d1be";
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, W - 64, H - 64);

    // Top formal heading
    ctx.fillStyle = "#1b2434";
    ctx.font = "700 24px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.fillText("YALE SCIENCE & ENGINEERING ASSOCIATION, INC.", W / 2, 118);

    // Official circular YSEA Crest Seal (black & ivory emblem)
    const sx = W / 2;
    const sy = 236;
    ctx.strokeStyle = "#1b2434";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(sx, sy, 66, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 52, 0, Math.PI * 2);
    ctx.stroke();

    // Inner heraldic Yale shield + stripes
    ctx.fillStyle = "#1b2434";
    ctx.beginPath();
    ctx.moveTo(sx - 24, sy - 26);
    ctx.lineTo(sx + 24, sy - 26);
    ctx.lineTo(sx + 24, sy + 6);
    ctx.quadraticCurveTo(sx + 24, sy + 28, sx, sy + 36);
    ctx.quadraticCurveTo(sx - 24, sy + 28, sx - 24, sy + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#faf7f0";
    ctx.font = "700 18px Georgia, serif";
    ctx.fillText("YSEA", sx, sy + 6);
    ctx.fillStyle = "#1b2434";
    ctx.font = "700 11px Georgia, serif";
    ctx.fillText("EST. 1914", sx, sy + 60);

    // Formal body typography matching the exact real certificate
    ctx.fillStyle = "#2b3340";
    ctx.font = "600 16px Georgia, serif";
    ctx.fillText("THE YALE SCIENCE & ENGINEERING ASSOCIATION, INC.", W / 2, 344);

    ctx.font = "italic 18px Georgia, serif";
    ctx.fillText("is proud to present to", W / 2, 392);

    // Recipient name on horizontal rule
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 28px Georgia, serif";
    ctx.fillText("Nour El-Din Mohamed Mohamed Ibrahim", W / 2, 452);
    ctx.strokeStyle = "#8a8579";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(118, 466);
    ctx.lineTo(W - 118, 466);
    ctx.stroke();

    ctx.fillStyle = "#2b3340";
    ctx.font = "18px Georgia, serif";
    ctx.fillText("the 2026 YSEA Recognition Award for", W / 2, 514);

    ctx.fillStyle = "#0f2c59";
    ctx.font = "700 30px Georgia, serif";
    ctx.fillText("Most Outstanding Exhibit", W / 2, 558);

    ctx.fillStyle = "#2b3340";
    ctx.font = "18px Georgia, serif";
    ctx.fillText("in Science, Technology, Engineering and Mathematics", W / 2, 600);

    ctx.font = "italic 17px Georgia, serif";
    ctx.fillText("at the", W / 2, 646);

    ctx.fillStyle = "#0f172a";
    ctx.font = "600 22px Georgia, serif";
    ctx.fillText("Bibliotheca Alexandria Science & Engineering Fair", W / 2, 692);
    ctx.beginPath();
    ctx.moveTo(135, 704);
    ctx.lineTo(W - 135, 704);
    ctx.stroke();

    ctx.fillStyle = "#2b3340";
    ctx.font = "italic 17px Georgia, serif";
    ctx.fillText("for your project entitled", W / 2, 748);

    ctx.fillStyle = "#0f172a";
    ctx.font = "700 30px Georgia, serif";
    ctx.fillText("Smart Checkpoints", W / 2, 796);
    ctx.beginPath();
    ctx.moveTo(185, 810);
    ctx.lineTo(W - 185, 810);
    ctx.stroke();

    ctx.fillStyle = "#4b5563";
    ctx.font = "italic 15px Georgia, serif";
    ctx.fillText("Congratulations and Best Wishes", W / 2, 868);

    // Formal bottom signatures
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2.4;
    // Left signature flourish
    ctx.beginPath();
    ctx.moveTo(145, 938);
    ctx.bezierCurveTo(175, 905, 200, 955, 238, 922);
    ctx.bezierCurveTo(255, 912, 272, 936, 300, 924);
    ctx.stroke();
    // Right signature flourish
    ctx.beginPath();
    ctx.moveTo(525, 936);
    ctx.bezierCurveTo(558, 902, 595, 948, 635, 918);
    ctx.bezierCurveTo(652, 910, 668, 935, 692, 926);
    ctx.stroke();

    ctx.strokeStyle = "#8a8579";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(128, 950);
    ctx.lineTo(324, 950);
    ctx.moveTo(506, 950);
    ctx.lineTo(702, 950);
    ctx.stroke();

    ctx.fillStyle = "#334155";
    ctx.font = "600 14px Georgia, serif";
    ctx.fillText("President · YSEA", 226, 974);
    ctx.fillText("Science Fair Awards Coordinator", 604, 974);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function createYaleYseaCertificate(opts = {}) {
    const scale = opts.scale ?? 1.0;
    const root = new THREE.Group();
    root.name = "RealYaleCertificate";

    const w = 1.18 * scale;
    const h = 1.52 * scale;
    const frameThick = 0.075 * scale;
    const depth = 0.08 * scale;

    const walnutMat = new THREE.MeshStandardMaterial({ color: col(0x3b2416), roughness: 0.36, metalness: 0.12 });
    const goldInlayMat = new THREE.MeshStandardMaterial({ color: col(0xdcb45a), roughness: 0.24, metalness: 0.88 });
    const backingMat = new THREE.MeshStandardMaterial({ color: col(0x1f140d), roughness: 0.6 });

    // Backing board
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth * 0.45), backingMat);
    back.position.z = depth * 0.22;
    back.castShadow = true;
    back.receiveShadow = true;
    root.add(back);

    // 4 Beveled Walnut Frame Rails
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(w + frameThick * 2, frameThick, depth), walnutMat);
    topRail.position.set(0, h / 2 + frameThick / 2, depth / 2);
    topRail.castShadow = true;
    root.add(topRail);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(w + frameThick * 2, frameThick, depth), walnutMat);
    botRail.position.set(0, -h / 2 - frameThick / 2, depth / 2);
    botRail.castShadow = true;
    root.add(botRail);

    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, depth), walnutMat);
    leftRail.position.set(-w / 2 - frameThick / 2, 0, depth / 2);
    leftRail.castShadow = true;
    root.add(leftRail);

    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, depth), walnutMat);
    rightRail.position.set(w / 2 + frameThick / 2, 0, depth / 2);
    rightRail.castShadow = true;
    root.add(rightRail);

    // Thin inner brushed-gold museum filet trim
    const trimW = 0.018 * scale;
    const tTop = new THREE.Mesh(new THREE.BoxGeometry(w + trimW * 2, trimW, 0.025 * scale), goldInlayMat);
    tTop.position.set(0, h / 2, depth * 0.85);
    root.add(tTop);
    const tBot = tTop.clone();
    tBot.position.y = -h / 2;
    root.add(tBot);
    const tLeft = new THREE.Mesh(new THREE.BoxGeometry(trimW, h, 0.025 * scale), goldInlayMat);
    tLeft.position.set(-w / 2, 0, depth * 0.85);
    root.add(tLeft);
    const tRight = tLeft.clone();
    tRight.position.x = w / 2;
    root.add(tRight);

    // Crisp Yale YSEA Certificate artwork inside frame
    const certTex = makeYaleCertificateTexture();
    const certPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: certTex, roughness: 0.55, metalness: 0.02 })
    );
    certPlane.position.z = depth * 0.56;
    root.add(certPlane);

    // Reflective Clear Museum Glass Glazing!
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.14,
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
    glass.position.z = depth * 0.92;
    root.add(glass);

    // Tiny brass hanging wire + picture nail above frame!
    const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.026 * scale, 0.026 * scale, 0.03 * scale, 14), goldInlayMat);
    nail.rotation.x = Math.PI / 2;
    nail.position.set(0, h / 2 + frameThick + 0.14 * scale, 0.015 * scale);
    root.add(nail);

    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-w * 0.34, h / 2 + frameThick * 0.5, 0.02 * scale),
      new THREE.Vector3(0, h / 2 + frameThick + 0.14 * scale, 0.02 * scale),
      new THREE.Vector3(w * 0.34, h / 2 + frameThick * 0.5, 0.02 * scale),
    ]);
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(wireCurve, 12, 0.006 * scale, 6, false),
      new THREE.MeshStandardMaterial({ color: col(0xb59c62), metalness: 0.8, roughness: 0.3 })
    );
    root.add(wire);

    let hovered = false;
    let swing = 0;

    function setHovered(f) {
      hovered = Boolean(f);
    }
    function triggerReact() {
      swing = 1.0;
    }
    function update(dt) {
      swing = Math.max(0, swing - dt * 1.6);
      const targetZ = hovered ? 0.035 : 0;
      root.position.z += (targetZ - root.position.z) * Math.min(1, dt * 8);
      root.rotation.z = Math.sin(swing * Math.PI * 3) * 0.045 * swing;
    }

    return { root, update, setHovered, triggerReact };
  }

  // ==========================================================================
  // 2. REAL 3D NASA SPACE APPS CAIRO GLOBAL NOMINEE CHECK BOARD (PHOTO 1)
  // Wide cosmic-indigo foam-core check board with handwritten Sharpie entries!
  // ==========================================================================
  function makeNasaCheckBoardTexture() {
    const W = 1280;
    const H = 610;
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 976;
    const ctx = c.getContext("2d");
    ctx.scale(2048 / W, 976 / H);

    // Deep cosmic royal-indigo starfield background matching Photo 1
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#171a62");
    bg.addColorStop(0.5, "#23227a");
    bg.addColorStop(1, "#18195e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle cosmic nebula & stars
    const neb = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, 580);
    neb.addColorStop(0, "rgba(86, 118, 255, 0.25)");
    neb.addColorStop(1, "rgba(18, 20, 74, 0)");
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(255,255,255,0.42)";
    for (let i = 0; i < 85; i++) {
      const sx = ((i * 197) % W);
      const sy = ((i * 113) % (H - 95));
      ctx.beginPath();
      ctx.arc(sx, sy, i % 5 === 0 ? 2 : 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // ---- TOP HEADER BAR (3 official marks from Photo 1) ----
    // Left: NASA SPACE APPS CAIRO circular orbit mark
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(165, 62, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(185, 42, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "700 13px 'Space Grotesk', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("NASA", 204, 48);
    ctx.font = "800 22px 'Space Grotesk', sans-serif";
    ctx.fillText("SPACE APPS", 204, 71);
    ctx.font = "600 11px monospace";
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.fillText("• CAIRO", 216, 86);

    // Center: Swirl + ONE SPARK INFINITE IMPACT
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(562, 62, 34, 17, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(562, 62, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.font = "700 16px 'Space Grotesk', sans-serif";
    ctx.fillText("ONE SPARK", 608, 57);
    ctx.fillText("INFINITE IMPACT", 608, 77);

    // Right: IEEE youngprofessionals Egypt
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 18px 'Space Grotesk', sans-serif";
    ctx.fillText("IEEE", 936, 52);
    ctx.font = "500 24px 'Space Grotesk', sans-serif";
    ctx.fillText("youngprofessionals", 936, 75);
    ctx.font = "600 15px sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText("Egypt مصر", 1072, 94);

    // ---- CENTER FROSTED CHECK PANEL WITH GOLDEN 5-POINT STARBURST ----
    const px = 148;
    const py = 122;
    const pw = W - 296;
    const ph = 374;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 20);
    ctx.fillStyle = "rgba(138, 148, 212, 0.34)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.clip();

    // Glowing golden-amber 5-pointed star sunburst behind check text (exact iconic look of Photo 1!)
    const starCx = W * 0.51;
    const starCy = py + ph * 0.52;
    const starGlow = ctx.createRadialGradient(starCx, starCy, 10, starCx, starCy, 270);
    starGlow.addColorStop(0, "rgba(255, 212, 118, 0.92)");
    starGlow.addColorStop(0.45, "rgba(242, 168, 72, 0.55)");
    starGlow.addColorStop(1, "rgba(242, 168, 72, 0)");
    ctx.fillStyle = starGlow;
    ctx.fillRect(px, py, pw, ph);

    ctx.save();
    ctx.fillStyle = "rgba(247, 190, 96, 0.55)";
    ctx.shadowColor = "rgba(255, 200, 90, 0.8)";
    ctx.shadowBlur = 32;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 310 : 78;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + 0.14;
      const x = starCx + Math.cos(a) * r;
      const y = starCy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3 Bold Condensed White Row Labels + Horizontal Rules
    const rows = [
      { label: "AWARD", value: "Global Nominee", y: py + 96 },
      { label: "TEAM", value: "Zij", y: py + 210 },
      { label: "PRIZE", value: "15,000", y: py + 320 },
    ];

    rows.forEach((row) => {
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 50px 'Space Grotesk', Impact, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(row.label, px + 68, row.y);

      // White check underline
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px + 258, row.y + 8);
      ctx.lineTo(px + pw - 68, row.y + 8);
      ctx.stroke();

      // Authentic handwritten dark Sharpie marker style matching Photo 1!
      ctx.save();
      ctx.fillStyle = "rgba(18, 22, 34, 0.90)";
      ctx.font = "italic 600 66px 'Segoe Script', 'Brush Script MT', 'Comic Sans MS', cursive";
      ctx.translate(px + 278, row.y - 4);
      ctx.rotate(-0.025);
      ctx.fillText(row.value, 0, 0);
      ctx.restore();
    });
    ctx.restore();

    // ---- CRISP WHITE BOTTOM SPONSOR STRIP (NTRA · NTEC · SIEMENS · bs) ----
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, H - 76, W, 76);

    ctx.textAlign = "center";
    ctx.fillStyle = "#1e3a5f";
    ctx.font = "800 28px 'Space Grotesk', sans-serif";
    ctx.fillText("NTRA", 195, H - 30);

    ctx.fillStyle = "#334155";
    ctx.font = "700 24px 'Space Grotesk', sans-serif";
    ctx.fillText("NTEC", 455, H - 30);

    ctx.fillStyle = "#009999";
    ctx.font = "800 32px 'Space Grotesk', sans-serif";
    ctx.fillText("SIEMENS", 865, H - 28);

    ctx.fillStyle = "#1e293b";
    ctx.font = "800 34px 'Space Grotesk', sans-serif";
    ctx.fillText("abs", 1110, H - 28);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function createNasaCheckBoard(opts = {}) {
    const scale = opts.scale ?? 1.0;
    const root = new THREE.Group();
    root.name = "RealNasaCheckBoard";

    const w = 2.24 * scale;
    const h = 1.07 * scale;
    const thick = 0.048 * scale;

    const frontTex = makeNasaCheckBoardTexture();
    const foamEdgeMat = new THREE.MeshStandardMaterial({ color: col(0xeef2f7), roughness: 0.65 });
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.36, metalness: 0.05 });

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, thick),
      [foamEdgeMat, foamEdgeMat, foamEdgeMat, foamEdgeMat, frontMat, foamEdgeMat]
    );
    board.position.z = thick * 0.5 + 0.015;
    board.castShadow = true;
    board.receiveShadow = true;
    root.add(board);

    // 4 Shiny Brass Push-Pins / Standoff Bolts pinning the check board playfully onto the wall!
    const brassMat = new THREE.MeshStandardMaterial({ color: col(0xeab308), roughness: 0.2, metalness: 0.92 });
    [
      [-w * 0.45, h * 0.41],
      [w * 0.45, h * 0.41],
      [-w * 0.45, -h * 0.41],
      [w * 0.45, -h * 0.41],
    ].forEach(([px, py]) => {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * scale, 0.032 * scale, 0.025 * scale, 16), brassMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(px, py, thick + 0.022);
      pin.castShadow = true;
      root.add(pin);
    });

    // Subtle jaunty museum-wall tilt (-2.4 deg) so it feels hand-pinned & joyful!
    const baseTilt = -0.042;
    root.rotation.z = baseTilt;

    let hovered = false;
    let bounce = 0;

    function setHovered(f) {
      hovered = Boolean(f);
    }
    function triggerReact() {
      bounce = 1.0;
    }
    function update(dt) {
      bounce = Math.max(0, bounce - dt * 1.8);
      const targetZ = hovered ? 0.045 : 0;
      root.position.z += (targetZ - root.position.z) * Math.min(1, dt * 8);
      root.rotation.z = baseTilt + Math.sin(bounce * Math.PI * 3) * 0.04 * bounce;
    }

    return { root, update, setHovered, triggerReact };
  }

  // ==========================================================================
  // 3. REAL 3D ASREN e-AGE26 2ND PLACE TROPHY ON FLOATING WOODEN WALL SHELF
  // Clear etched optical-crystal pyramid/shield (e-AGE26 "Pyramids" conference
  // theme at Bibliotheca Alexandrina) + brushed-silver 2nd Place ribbon medal!
  // ==========================================================================
  function makeAsrenEtchTexture() {
    const W = 512;
    const H = 640;
    const c = document.createElement("canvas");
    c.width = W * 2;
    c.height = H * 2;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);

    ctx.clearRect(0, 0, W, H);

    // Subtle frosted crystal bevel border
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 5;
    ctx.strokeRect(28, 36, W - 56, H - 72);

    // ASREN emblem + e-AGE26
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 44px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ASREN", W / 2, 118);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "700 32px monospace";
    ctx.fillText("e-AGE26", W / 2, 166);

    ctx.fillStyle = "rgba(255,255,255,0.86)";
    ctx.font = "600 19px 'Space Grotesk', sans-serif";
    ctx.fillText("BIBLIOTHECA ALEXANDRINA", W / 2, 208);

    // Subtle etched pyramid icon (e-AGE26 theme: "The Pyramids: An Enduring Structure")
    ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W / 2, 240);
    ctx.lineTo(W / 2 + 78, 344);
    ctx.lineTo(W / 2 - 78, 344);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2, 240);
    ctx.lineTo(W / 2 + 18, 344);
    ctx.stroke();

    // Big 2ND PLACE laser etch
    ctx.fillStyle = "#fde68a";
    ctx.font = "800 58px 'Space Grotesk', sans-serif";
    ctx.fillText("2ND PLACE", W / 2, 428);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 22px 'Space Grotesk', sans-serif";
    ctx.fillText("AI FOR SUSTAINABLE IMPACT", W / 2, 474);
    ctx.fillText("HACKATHON · NEXT-GEN", W / 2, 504);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "700 24px monospace";
    ctx.fillText("TEAM TRAVERSE", W / 2, 560);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function makeAsrenBasePlaque() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);
    const g = ctx.createLinearGradient(0, 0, 512, 128);
    g.addColorStop(0, "#cbd5e1");
    g.addColorStop(0.5, "#f8fafc");
    g.addColorStop(1, "#94a3b8");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 32px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ASREN e-AGE26 · 2ND", 256, 56);
    ctx.font = "700 22px monospace";
    ctx.fillStyle = "#1d4ed8";
    ctx.fillText("SMART CHECKPOINTS · 2026", 256, 96);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function createAsrenEageTrophyOnShelf(opts = {}) {
    const scale = opts.scale ?? 1.0;
    const root = new THREE.Group();
    root.name = "RealAsrenEageAward";

    // Floating warm honey-oak wooden wall shelf + brass brackets
    const oakMat = new THREE.MeshStandardMaterial({ color: col(0xc88d55), roughness: 0.44, metalness: 0.08 });
    const brassMat = new THREE.MeshStandardMaterial({ color: col(0xdcb45a), roughness: 0.24, metalness: 0.88 });

    const shelfW = 1.68 * scale;
    const shelfD = 0.56 * scale;
    const shelfH = 0.08 * scale;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(shelfW, shelfH, shelfD), oakMat);
    shelf.position.set(0, 0, shelfD / 2);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    root.add(shelf);

    // 2 Brass L-brackets underneath the oak shelf
    [-shelfW * 0.34, shelfW * 0.34].forEach((bx) => {
      const vert = new THREE.Mesh(new THREE.BoxGeometry(0.045 * scale, 0.24 * scale, 0.03 * scale), brassMat);
      vert.position.set(bx, -0.15 * scale, 0.02 * scale);
      root.add(vert);
      const horiz = new THREE.Mesh(new THREE.BoxGeometry(0.045 * scale, 0.03 * scale, shelfD * 0.72), brassMat);
      horiz.position.set(bx, -0.055 * scale, shelfD * 0.36);
      root.add(horiz);
    });

    // ---- THE 3D OPTICAL CRYSTAL SHIELD/PYRAMID TROPHY ----
    const trophyGroup = new THREE.Group();
    trophyGroup.position.set(-0.12 * scale, shelfH / 2, shelfD * 0.54);
    root.add(trophyGroup);

    const mahoganyMat = new THREE.MeshStandardMaterial({ color: col(0x1e2538), roughness: 0.26, metalness: 0.45 });
    const silverMat = new THREE.MeshStandardMaterial({ color: col(0xe2e8f0), roughness: 0.16, metalness: 0.94 });

    // Heavy stepped crystal-trophy plinth
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(0.84 * scale, 0.11 * scale, 0.36 * scale), mahoganyMat);
    base1.position.y = 0.055 * scale;
    base1.castShadow = true;
    trophyGroup.add(base1);

    const base2 = new THREE.Mesh(new THREE.BoxGeometry(0.72 * scale, 0.16 * scale, 0.28 * scale), mahoganyMat);
    base2.position.y = 0.19 * scale;
    base2.castShadow = true;
    trophyGroup.add(base2);

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64 * scale, 0.14 * scale),
      new THREE.MeshBasicMaterial({ map: makeAsrenBasePlaque() })
    );
    plaque.position.set(0, 0.19 * scale, 0.144 * scale);
    trophyGroup.add(plaque);

    // Sculpted beveled optical crystal glass obelisk/shield with ASREN royal blue tint!
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(-0.34 * scale, 0);
    shieldShape.lineTo(0.34 * scale, 0);
    shieldShape.lineTo(0.38 * scale, 0.72 * scale);
    shieldShape.lineTo(0, 1.06 * scale);
    shieldShape.lineTo(-0.38 * scale, 0.72 * scale);
    shieldShape.closePath();

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: col(0x1d4ed8),
      emissive: col(0x0c2461),
      emissiveIntensity: 0.32,
      roughness: 0.06,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.84,
    });

    const crystalGeo = new THREE.ExtrudeGeometry(shieldShape, {
      depth: 0.11 * scale,
      bevelEnabled: true,
      bevelThickness: 0.028 * scale,
      bevelSize: 0.022 * scale,
      bevelSegments: 2,
    });
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
    crystalMesh.position.set(0, 0.27 * scale, -0.055 * scale);
    crystalMesh.castShadow = true;
    trophyGroup.add(crystalMesh);

    // Laser-etched ASREN e-AGE26 graphic inside the front face of the crystal
    const etchPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64 * scale, 0.82 * scale),
      new THREE.MeshBasicMaterial({ map: makeAsrenEtchTexture(), transparent: true })
    );
    etchPlane.position.set(0, 0.71 * scale, 0.088 * scale);
    trophyGroup.add(etchPlane);

    // Companion Brushed-Silver 2ND Place Medallion resting on the right side of the oak shelf!
    const medalGroup = new THREE.Group();
    medalGroup.position.set(0.52 * scale, shelfH / 2 + 0.17 * scale, shelfD * 0.56);
    medalGroup.rotation.set(-0.22, -0.28, 0);
    root.add(medalGroup);

    const medalDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * scale, 0.17 * scale, 0.036 * scale, 32), silverMat);
    medalDisc.rotation.x = Math.PI / 2;
    medalDisc.castShadow = true;
    medalGroup.add(medalDisc);

    // Crisp embossed "2ND" silver medallion face (512x512)
    const mc = document.createElement("canvas");
    mc.width = 512;
    mc.height = 512;
    const mctx = mc.getContext("2d");
    mctx.scale(2, 2);
    const mg = mctx.createRadialGradient(128, 108, 12, 128, 128, 128);
    mg.addColorStop(0, "#f8fafc");
    mg.addColorStop(1, "#94a3b8");
    mctx.fillStyle = mg;
    mctx.fillRect(0, 0, 256, 256);
    mctx.strokeStyle = "#1e3a8a";
    mctx.lineWidth = 10;
    mctx.beginPath();
    mctx.arc(128, 128, 108, 0, Math.PI * 2);
    mctx.stroke();
    mctx.fillStyle = "#0f172a";
    mctx.font = "800 72px 'Space Grotesk', sans-serif";
    mctx.textAlign = "center";
    mctx.textBaseline = "middle";
    mctx.fillText("2ND", 128, 122);
    mctx.fillStyle = "#1d4ed8";
    mctx.font = "700 22px monospace";
    mctx.fillText("e-AGE26", 128, 178);
    const medalTex = new THREE.CanvasTexture(mc);
    medalTex.encoding = THREE.sRGBEncoding;
    medalTex.anisotropy = 8;

    const medalFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.155 * scale, 32),
      new THREE.MeshBasicMaterial({ map: medalTex })
    );
    medalFace.position.z = 0.021 * scale;
    medalGroup.add(medalFace);

    const medalRim = new THREE.Mesh(new THREE.TorusGeometry(0.17 * scale, 0.018 * scale, 10, 32), brassMat);
    medalGroup.add(medalRim);

    // Blue lanyard ribbon neatly folded BEHIND the medal (zero z-clipping!)
    const ribbonMat = new THREE.MeshStandardMaterial({ color: col(0x0284c7), roughness: 0.65 });
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.11 * scale, 0.18 * scale, 0.014 * scale), ribbonMat);
    ribbon.position.set(0, -0.11 * scale, -0.055 * scale);
    ribbon.rotation.x = 0.25;
    medalGroup.add(ribbon);

    let hovered = false;
    let react = 0;

    function setHovered(f) {
      hovered = Boolean(f);
    }
    function triggerReact() {
      react = 1.0;
    }
    function update(dt) {
      react = Math.max(0, react - dt * 1.5);
      const liftY = (hovered ? 0.05 : 0) + Math.abs(Math.sin(react * Math.PI * 2)) * 0.12 * react;
      trophyGroup.position.y = shelfH / 2 + liftY;
      trophyGroup.rotation.y = Math.sin(react * Math.PI * 2) * 0.35 * react;
    }

    return { root, update, setHovered, triggerReact };
  }

  global.PortfolioComponents = global.PortfolioComponents || {};
  global.PortfolioComponents.createYaleYseaCertificate = createYaleYseaCertificate;
  global.PortfolioComponents.createNasaCheckBoard = createNasaCheckBoard;
  global.PortfolioComponents.createAsrenEageTrophyOnShelf = createAsrenEageTrophyOnShelf;
})(window);
