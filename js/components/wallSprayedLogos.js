/* ============================================================================
 * RAW WEATHERED SUBWAY SPRAY-PAINT WALL MURALS (MATTE PLASTER + FUTURE LINKS)
 * Authentic aerosol street-stencil / subway wall paint — zero clip-art stars,
 * zero cartoon outlines, zero glossy plastic highlights:
 *   - Soft feathered fat-cap charcoal soot & color overspray mist
 *   - Multi-pass uneven spray-can coverage (heavier core, dusty feathered edges)
 *   - Natural thin un-outlined gravity paint runs & fine aerosol splatter
 *   - Subtle `destination-out` plaster-grain weathering so the dark wall
 *     literally breathes through the dried matte paint!
 * Completely static part of the wall today; set `href` via PortfolioWallLinks
 * later to activate any mural cleanly as a project link.
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  function makeRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Fine authentic aerosol dust mist & random fat-cap mist overspray
  function sprayMist(ctx, points, radius, count, rgba, rng, maxR = 1.9) {
    ctx.fillStyle = rgba;
    for (let i = 0; i < count; i++) {
      const p = points[Math.floor(rng() * points.length)];
      const a = rng() * Math.PI * 2;
      const d = Math.pow(rng(), 0.72) * radius;
      const sx = p[0] + Math.cos(a) * d;
      const sy = p[1] + Math.sin(a) * d;
      const r = 0.45 + rng() * maxR;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Natural raw un-outlined liquid spray-paint drip (thin, slightly irregular, translucent)
  function drawRawDrip(ctx, x, y, len, width, color, rng) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.filter = "blur(0.6px)";
    const wobble = (rng() - 0.5) * 2.4;
    ctx.beginPath();
    ctx.moveTo(x - width * 0.52, y);
    ctx.lineTo(x + width * 0.52, y);
    ctx.bezierCurveTo(
      x + width * 0.34 + wobble, y + len * 0.4,
      x + width * 0.24 - wobble, y + len * 0.78,
      x + width * 0.42, y + len
    );
    ctx.arc(x, y + len, width * 0.42, 0, Math.PI, false);
    ctx.bezierCurveTo(
      x - width * 0.24 - wobble, y + len * 0.78,
      x - width * 0.34 + wobble, y + len * 0.4,
      x - width * 0.52, y
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Weather the dried paint with subtle plaster-wall pores & dry-brush streaks
  // so the dark topographic plaster wall breathes naturally right through the paint!
  function applyPlasterWeathering(ctx, W, H, rng, poreCount = 3400) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";

    // Micro plaster pores & dry-wall grit flecks
    for (let i = 0; i < poreCount; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const r = 0.5 + rng() * 1.9;
      ctx.fillStyle = `rgba(0,0,0,${(0.06 + rng() * 0.22).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle uneven spray-can sweep bands (real cans never lay 100% uniform opacity!)
    for (let i = 0; i < 14; i++) {
      const y = rng() * H;
      const h = 10 + rng() * 26;
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      const a = (0.04 + rng() * 0.08).toFixed(2);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.5, `rgba(0,0,0,${a})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, y, W, h);
    }
    ctx.restore();
  }

  // ==========================================================================
  // 1. ZIJ (زيج) — RAW SUBWAY STENCIL SPRAY (CHALKY BONE + BURNT RUST SHADOW)
  // ==========================================================================
  function makeSprayedZijTexture() {
    const W = 768;
    const H = 768;
    const c = document.createElement("canvas");
    c.width = 1280;
    c.height = 1280;
    const ctx = c.getContext("2d");
    ctx.scale(1280 / W, 1280 / H);
    const rng = makeRng(42026);

    const S = 1.72;
    const OX = 189.5;
    const OY = 267.0;
    const tx = (x) => W * 0.5 + (x - OX) * S;
    const ty = (y) => H * 0.49 + (y - OY) * S;

    const polygons = [
      [[46, 200], [198, 200], [198, 228], [86.35, 362], [198, 362], [198, 390], [46, 390], [46, 362], [157.65, 228], [46, 228]],
      [[179.56, 272], [212, 272], [212, 300], [156.23, 300]],
      [[226, 200], [260, 200], [260, 300], [226, 300]],
      [[299, 200], [333, 200], [333, 349.22], [299.02, 390], [258, 390], [258, 362], [282, 362], [299, 341.6]],
      [[316, 144], [333, 161], [316, 178], [299, 161]],
      [[145, 316.5], [159.5, 331], [145, 345.5], [130.5, 331]],
      [[226, 314], [240.5, 328.5], [226, 343], [211.5, 328.5]],
      [[260, 314], [274.5, 328.5], [260, 343], [245.5, 328.5]],
    ];

    function fillZij(ox = 0, oy = 0) {
      polygons.forEach((poly) => {
        ctx.beginPath();
        poly.forEach(([x, y], idx) =>
          idx === 0 ? ctx.moveTo(tx(x) + ox, ty(y) + oy) : ctx.lineTo(tx(x) + ox, ty(y) + oy)
        );
        ctx.closePath();
        ctx.fill();
      });
      const rcx = tx(243) + ox;
      const rcy = ty(161) + oy;
      ctx.beginPath();
      ctx.arc(rcx, rcy, 16 * S, 0, Math.PI * 2, false);
      ctx.arc(rcx, rcy, 7.5 * S, 0, Math.PI * 2, true);
      ctx.fill();
    }

    const anchors = [];
    polygons.forEach((poly) => {
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        for (let t = 0; t < 1; t += 0.25) {
          anchors.push([tx(a[0] + (b[0] - a[0]) * t), ty(a[1] + (b[1] - a[1]) * t)]);
        }
      }
    });

    // 1. Soft dark soot fat-cap mist behind the stencil
    ctx.save();
    ctx.filter = "blur(16px)";
    ctx.fillStyle = "rgba(8, 10, 12, 0.44)";
    fillZij(10, 12);
    ctx.restore();

    // 2. Feathered aerosol overspray mist around stencil edges
    sprayMist(ctx, anchors, 58, 1600, "rgba(218, 134, 62, 0.16)", rng, 1.8);
    sprayMist(ctx, anchors, 40, 1500, "rgba(238, 224, 192, 0.16)", rng, 1.6);
    sprayMist(ctx, anchors, 68, 700, "rgba(10, 12, 14, 0.24)", rng, 1.7);

    // 3. Raw hand-sprayed dusty-amber broken ring around the piece
    ctx.save();
    ctx.filter = "blur(1.4px)";
    ctx.strokeStyle = "rgba(222, 164, 72, 0.56)";
    ctx.lineWidth = 7;
    ctx.setLineDash([42, 20, 14, 24]);
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.49, 298, 0.15, Math.PI * 2 - 0.15);
    ctx.stroke();
    ctx.restore();

    // 4. Shifted raw dusty-rust/ochre fat-cap shadow spray (feathered edge, NOT sharp sticker!)
    ctx.save();
    ctx.filter = "blur(3.2px)";
    ctx.fillStyle = "rgba(208, 114, 52, 0.72)";
    fillZij(10, 11);
    ctx.restore();

    // 5. Primary chalky warm-bone sprayed stencil pass (feathered aerosol edge!)
    ctx.save();
    ctx.filter = "blur(2.2px)";
    const boneGrad = ctx.createLinearGradient(0, ty(144), 0, ty(390));
    boneGrad.addColorStop(0.0, "rgba(242, 232, 206, 0.90)");
    boneGrad.addColorStop(0.55, "rgba(232, 214, 174, 0.86)");
    boneGrad.addColorStop(1.0, "rgba(218, 186, 132, 0.82)");
    ctx.fillStyle = boneGrad;
    fillZij(0, 0);
    ctx.restore();

    // Inner tighter second spray pass for authentic slightly heavier center coverage
    ctx.save();
    ctx.filter = "blur(0.7px)";
    ctx.fillStyle = "rgba(244, 235, 212, 0.56)";
    fillZij(-1, -1);
    ctx.restore();

    // 6. Natural raw gravity runs (thin, un-outlined, matching real wet spray drips!)
    drawRawDrip(ctx, tx(66), ty(390) - 2, 72, 6.2, "rgba(232, 214, 174, 0.70)", rng);
    drawRawDrip(ctx, tx(184), ty(390) + 4, 46, 4.6, "rgba(208, 114, 52, 0.62)", rng);
    drawRawDrip(ctx, tx(296), ty(390) - 2, 58, 5.4, "rgba(232, 214, 174, 0.66)", rng);

    // 7. Plaster-wall pore weathering so the paint truly lives IN the wall!
    applyPlasterWeathering(ctx, W, H, rng, 3600);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // ==========================================================================
  // 2. SMART CHECKPOINTS — RAW SUBWAY SPRAY STENCIL (CHALKY CYAN + SOOT MIST)
  // ==========================================================================
  function makeSprayedSmartCheckpointsTexture() {
    const W = 768;
    const H = 768;
    const c = document.createElement("canvas");
    c.width = 1280;
    c.height = 1280;
    const ctx = c.getContext("2d");
    ctx.scale(1280 / W, 1280 / H);
    const rng = makeRng(88412);

    const S = 5.95;
    const OX = 56.5;
    const OY = 52.0;
    const tx = (x) => W * 0.5 + (x - OX) * S;
    const ty = (y) => H * 0.49 + (y - OY) * S;

    const nodes = [
      { cx: tx(22.5), cy: ty(52), gap: -Math.PI / 6, toX: tx(73.5), toY: ty(81.44), fromX: tx(37.66), fromY: ty(60.75) },
      { cx: tx(73.5), cy: ty(81.44), gap: -(5 * Math.PI) / 6, toX: tx(73.5), toY: ty(22.56), fromX: tx(73.5), fromY: ty(63.94) },
      { cx: tx(73.5), cy: ty(22.56), gap: Math.PI / 2, toX: tx(22.5), toY: ty(52), fromX: tx(58.34), fromY: ty(31.31) },
    ];

    const rOuter = 22.5 * S;
    const rInner = 17.5 * S;
    const halfGap = (13 * Math.PI) / 180;

    function drawStencil(ox, oy, color) {
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.cx + ox, n.cy + oy, rOuter, n.gap + halfGap, n.gap + Math.PI * 2 - halfGap, false);
        ctx.arc(n.cx + ox, n.cy + oy, rInner, n.gap + Math.PI * 2 - halfGap, n.gap + halfGap, true);
        ctx.closePath();
        ctx.fill();

        ctx.lineWidth = 5.4 * S;
        ctx.beginPath();
        ctx.moveTo(n.fromX + ox, n.fromY + oy);
        ctx.lineTo(n.toX + ox, n.toY + oy);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(n.toX + ox, n.toY + oy, 11.3 * S, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    const anchors = [];
    nodes.forEach((n) => {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        anchors.push([n.cx + Math.cos(a) * 20 * S, n.cy + Math.sin(a) * 20 * S]);
      }
      for (let t = 0; t <= 1; t += 0.2) {
        anchors.push([n.fromX + (n.toX - n.fromX) * t, n.fromY + (n.toY - n.fromY) * t]);
      }
    });

    // 1. Soft charcoal soot spray shadow behind stencil
    ctx.save();
    ctx.filter = "blur(14px)";
    drawStencil(10, 12, "rgba(7, 10, 13, 0.48)");
    ctx.restore();

    // 2. Feathered raw aqua overspray dust
    sprayMist(ctx, anchors, 62, 1800, "rgba(72, 212, 224, 0.16)", rng, 1.8);
    sprayMist(ctx, anchors, 36, 1200, "rgba(216, 248, 248, 0.14)", rng, 1.5);
    sprayMist(ctx, anchors, 68, 700, "rgba(10, 14, 16, 0.22)", rng, 1.7);

    // 3. Offset deep-teal mist under-pass (like a hasty 2-layer street stencil)
    ctx.save();
    ctx.filter = "blur(3.6px)";
    drawStencil(6, 7, "rgba(18, 126, 142, 0.62)");
    ctx.restore();

    // 4. Primary chalky matte aqua-cyan aerosol pass (feathered spray edge!)
    ctx.save();
    ctx.filter = "blur(2.2px)";
    const sprayGrad = ctx.createLinearGradient(0, ty(0), 0, ty(105));
    sprayGrad.addColorStop(0.0, "rgba(168, 242, 244, 0.88)");
    sprayGrad.addColorStop(0.50, "rgba(78, 212, 224, 0.85)");
    sprayGrad.addColorStop(1.0, "rgba(44, 182, 184, 0.80)");
    drawStencil(0, 0, sprayGrad);
    ctx.restore();

    // Tighter inner mist core
    ctx.save();
    ctx.filter = "blur(0.7px)";
    drawStencil(-1, -1, "rgba(196, 246, 248, 0.42)");
    ctx.restore();

    // 5. Raw un-outlined thin cyan drips running down the plaster
    drawRawDrip(ctx, tx(22.5) - 20, ty(52) + rOuter - 4, 68, 5.8, "rgba(78, 212, 224, 0.68)", rng);
    drawRawDrip(ctx, tx(73.5) + 10, ty(81.44) + rOuter - 5, 56, 5.0, "rgba(56, 194, 196, 0.64)", rng);

    // 6. Plaster-wall pore weathering!
    applyPlasterWeathering(ctx, W, H, rng, 3600);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // ==========================================================================
  // 3. CARKAROO (OFFICIAL POSTER WORDMARK WITH EYES) — RAW SUBWAY WALL SPRAY!
  //    Exact `wordmark-eyes.png` silhouette sprayed with raw feathered aerosol
  //    edges, charcoal soot shadow mist, dry plaster weathering & thin runs!
  // ==========================================================================
  function makeSprayedCarkarooTexture() {
    const W = 1024;
    const H = 416;
    const c = document.createElement("canvas");
    c.width = 1536;
    c.height = 624;
    const ctx = c.getContext("2d");
    ctx.scale(1.5, 1.5);
    const rng = makeRng(61904);

    const sx = (x) => x * 0.8;
    const sy = (y) => y * 0.8;

    const wordFont = "italic 900 182px 'Segoe UI Black', 'Segoe UI', 'Arial Black', Impact, sans-serif";
    const eye1X = sx(934);
    const eye2X = sx(1104);
    const eyeY = sy(274);
    const outerR = 60;
    const innerR = 42;

    const barX = sx(92);
    const barY = sy(386);
    const barW = sx(1094);
    const barH = 21;
    const barR = 10.5;

    function drawBarPath(ox, oy) {
      const bx = barX + ox;
      const by = barY + oy;
      ctx.beginPath();
      ctx.moveTo(bx + barR, by);
      ctx.lineTo(bx + barW - barR, by);
      ctx.quadraticCurveTo(bx + barW, by, bx + barW, by + barR);
      ctx.lineTo(bx + barW, by + barH - barR);
      ctx.quadraticCurveTo(bx + barW, by + barH, bx + barW - barR, by + barH);
      ctx.lineTo(bx + barR, by + barH);
      ctx.quadraticCurveTo(bx, by + barH, bx, by + barH - barR);
      ctx.lineTo(bx, by + barR);
      ctx.quadraticCurveTo(bx, by, bx + barR, by);
      ctx.closePath();
    }

    function drawAntennaPath(ox, oy) {
      ctx.beginPath();
      ctx.ellipse((eye1X + eye2X) * 0.5 + ox, eyeY - 38 + oy, 94, 85, 0, Math.PI * 1.18, Math.PI * 1.82, false);
    }

    const anchors = [];
    for (let x = 80; x <= 945; x += 24) {
      anchors.push([x, 210], [x, 272], [x, 316]);
    }
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      anchors.push([eye1X + Math.cos(ang) * 58, eyeY + Math.sin(ang) * 58]);
      anchors.push([eye2X + Math.cos(ang) * 58, eyeY + Math.sin(ang) * 58]);
    }

    // 1. Soft charcoal fat-cap soot mist behind the stencil
    ctx.save();
    ctx.filter = "blur(14px)";
    ctx.font = wordFont;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(8, 10, 12, 0.52)";
    ctx.fillText("Carkar", sx(88) + 9, sy(348) + 10);
    [eye1X, eye2X].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx + 9, eyeY + 10, outerR + 3, 0, Math.PI * 2);
      ctx.fill();
    });
    drawBarPath(7, 8);
    ctx.fill();
    ctx.restore();

    // 2. Feathered aerosol mist & fine overspray dust
    sprayMist(ctx, anchors, 56, 1550, "rgba(232, 236, 228, 0.14)", rng, 1.7);
    sprayMist(ctx, anchors, 60, 1300, "rgba(236, 186, 36, 0.18)", rng, 1.8);
    sprayMist(ctx, anchors, 52, 700, "rgba(10, 12, 14, 0.26)", rng, 1.7);

    // 3. Raw chalky sprayed "Carkar" wordmark (soft aerosol feathered edges, matte white!)
    ctx.save();
    ctx.font = wordFont;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";

    // Slight dark fat-cap shadow pass
    ctx.filter = "blur(3.5px)";
    ctx.fillStyle = "rgba(12, 15, 18, 0.62)";
    ctx.fillText("Carkar", sx(88) + 6, sy(348) + 7);

    // Main chalky off-white aerosol spray pass
    ctx.filter = "blur(1.8px)";
    const chalkGrad = ctx.createLinearGradient(0, sy(150), 0, sy(355));
    chalkGrad.addColorStop(0.0, "rgba(240, 242, 236, 0.91)");
    chalkGrad.addColorStop(0.65, "rgba(224, 228, 220, 0.86)");
    chalkGrad.addColorStop(1.0, "rgba(205, 210, 200, 0.82)");
    ctx.fillStyle = chalkGrad;
    ctx.fillText("Carkar", sx(88), sy(348));

    // Lighter second center pass
    ctx.filter = "blur(0.6px)";
    ctx.fillStyle = "rgba(246, 248, 242, 0.50)";
    ctx.fillText("Carkar", sx(88) - 1, sy(348) - 1);
    ctx.restore();

    // 4. Signal-yellow curved antenna arc (feathered matte spray paint)
    ctx.save();
    ctx.lineCap = "butt";
    ctx.filter = "blur(3px)";
    ctx.strokeStyle = "rgba(12, 14, 16, 0.45)";
    ctx.lineWidth = 18;
    drawAntennaPath(5, 6);
    ctx.stroke();

    ctx.filter = "blur(1.6px)";
    ctx.strokeStyle = "rgba(238, 188, 32, 0.88)";
    ctx.lineWidth = 17;
    drawAntennaPath(0, 0);
    ctx.stroke();
    ctx.restore();

    // 5. Twin playful googly Roo eyes ("oo") sprayed cleanly onto the wall!
    [eye1X, eye2X].forEach((cx) => {
      ctx.save();
      ctx.filter = "blur(1.8px)";
      ctx.fillStyle = "rgba(236, 238, 232, 0.90)";
      ctx.beginPath();
      ctx.arc(cx, eyeY, outerR, 0, Math.PI * 2);
      ctx.fill();

      // Charcoal inner eye-rim stencil
      ctx.filter = "blur(1.0px)";
      ctx.fillStyle = "rgba(18, 22, 26, 0.90)";
      ctx.beginPath();
      ctx.arc(cx, eyeY, innerR + 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Chalky white sclera
      ctx.fillStyle = "rgba(245, 247, 244, 0.94)";
      ctx.beginPath();
      ctx.arc(cx, eyeY, innerR, 0, Math.PI * 2);
      ctx.fill();

      // Sprayed dark right-looking pupil
      const px = cx + 11;
      const py = eyeY + 4;
      ctx.fillStyle = "rgba(14, 17, 20, 0.94)";
      ctx.beginPath();
      ctx.arc(px, py, 21, 0, Math.PI * 2);
      ctx.fill();

      // Crisp eye shine dot
      ctx.filter = "blur(0.5px)";
      ctx.fillStyle = "rgba(248, 250, 248, 0.92)";
      ctx.beginPath();
      ctx.arc(px + 5.5, py - 7, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 6. Signal-yellow racing underline bar (raw feathered matte yellow spray!)
    ctx.save();
    ctx.filter = "blur(3px)";
    ctx.fillStyle = "rgba(12, 14, 16, 0.45)";
    drawBarPath(5, 6);
    ctx.fill();

    ctx.filter = "blur(1.6px)";
    ctx.fillStyle = "rgba(238, 188, 32, 0.88)";
    drawBarPath(0, 0);
    ctx.fill();
    ctx.restore();

    // 7. Raw thin un-outlined wet paint runs
    drawRawDrip(ctx, sx(156), barY + barH - 2, 54, 5.8, "rgba(238, 188, 32, 0.72)", rng);
    drawRawDrip(ctx, sx(715), barY + barH - 2, 38, 4.4, "rgba(238, 188, 32, 0.64)", rng);
    drawRawDrip(ctx, sx(1122), barY + barH - 2, 48, 5.2, "rgba(238, 188, 32, 0.68)", rng);

    // 8. Plaster-wall pore weathering so the wall shows through naturally!
    applyPlasterWeathering(ctx, W, H, rng, 3400);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function createSprayedWallMural(kind, opts = {}) {
    const size = opts.size ?? 2.0;
    const width = opts.width ?? (kind === "carkaroo" ? size * 1.56 : size);
    const height = opts.height ?? (kind === "carkaroo" ? size * 0.625 : size);
    const tex =
      kind === "zij"
        ? makeSprayedZijTexture()
        : kind === "carkaroo"
          ? makeSprayedCarkarooTexture()
          : makeSprayedSmartCheckpointsTexture();

    // Matte dried spray paint absorbed flush into the plaster wall (never scales or pulses!)
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: col(0xfff5e0),
      emissiveIntensity: 0,
      transparent: true,
      roughness: 0.96,
      metalness: 0.01,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    mesh.position.z = 0.008;
    mesh.receiveShadow = true;

    const root = new THREE.Group();
    root.name =
      kind === "zij"
        ? "SprayedZijWall"
        : kind === "carkaroo"
          ? "SprayedCarkarooWall"
          : "SprayedSmartCheckpointsWall";
    root.add(mesh);

    // Link hook: completely inert part of the wall while href is null;
    // when a URL is set, shows a subtle paint illumination hover cue + opens in a new tab.
    let href = typeof opts.href === "string" && opts.href.trim() ? opts.href.trim() : null;
    const target = opts.target || "_blank";
    let hovered = false;

    function setHref(url) {
      href = typeof url === "string" && url.trim() ? url.trim() : null;
      if (!href) hovered = false;
    }

    function getHref() {
      return href;
    }

    function setHovered(flag) {
      hovered = Boolean(flag) && Boolean(href);
    }

    function openLink() {
      if (!href) return false;
      if (target === "_blank") {
        global.open(href, "_blank", "noopener,noreferrer");
      } else {
        global.location.href = href;
      }
      return true;
    }

    function update(dt) {
      const targetGlow = hovered ? 0.34 : 0;
      const cur = mat.emissiveIntensity;
      if (Math.abs(targetGlow - cur) > 0.002) {
        mat.emissiveIntensity = cur + (targetGlow - cur) * Math.min(1, dt * 10);
      } else if (cur !== targetGlow) {
        mat.emissiveIntensity = targetGlow;
      }
    }

    return {
      root,
      setHref,
      getHref,
      setHovered,
      openLink,
      hasLink: () => Boolean(href),
      update,
    };
  }

  function createSprayCanProp(capHex, bodyHex) {
    const g = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: col(0xdce5f0), roughness: 0.22, metalness: 0.9 });
    const bodyMat = new THREE.MeshStandardMaterial({ color: col(bodyHex), roughness: 0.34, metalness: 0.28 });
    const capMat = new THREE.MeshStandardMaterial({ color: col(capHex), roughness: 0.36, metalness: 0.08 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: col(0xf8fafc), roughness: 0.4 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.33, 14), bodyMat);
    body.position.y = 0.165;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.078, 0.055, 14), metal);
    shoulder.position.y = 0.355;
    g.add(shoulder);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 12), capMat);
    collar.position.y = 0.395;
    g.add(collar);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.036, 10), nozzleMat);
    nozzle.position.y = 0.425;
    g.add(nozzle);

    return g;
  }

  global.PortfolioComponents = global.PortfolioComponents || {};
  global.PortfolioComponents.createSprayedZijMural = (opts) => createSprayedWallMural("zij", opts);
  global.PortfolioComponents.createSprayedSmartCheckpointsMural = (opts) => createSprayedWallMural("smartcheckpoints", opts);
  global.PortfolioComponents.createSprayedCarkarooMural = (opts) => createSprayedWallMural("carkaroo", opts);
  global.PortfolioComponents.createSprayCanProp = createSprayCanProp;
})(window);
