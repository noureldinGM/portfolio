/* ============================================================================
 * PURE SPRAY-PAINTED WALL MURALS (DARKENED COZY WALL EDITION — ZERO TEXT)
 * Luminous warm gold/cream Zij (زيج) and bright electric cyan/mint Smart
 * Checkpoints stencils sprayed directly onto the deep teal topographic plaster.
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

  function spraySpeckles(ctx, points, radius, count, rgba, rng) {
    ctx.fillStyle = rgba;
    for (let i = 0; i < count; i++) {
      const p = points[Math.floor(rng() * points.length)];
      const a = rng() * Math.PI * 2;
      const d = Math.pow(rng(), 0.56) * radius;
      const sx = p[0] + Math.cos(a) * d;
      const sy = p[1] + Math.sin(a) * d;
      const r = 0.7 + rng() * 2.5;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPaintDrip(ctx, x, y, len, width, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - width * 0.5, y);
    ctx.lineTo(x + width * 0.5, y);
    ctx.lineTo(x + width * 0.34, y + len);
    ctx.arc(x, y + len, width * 0.48, 0, Math.PI, false);
    ctx.lineTo(x - width * 0.34, y + len);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Luminous cream-parchment & amber-gold Zij (زيج) street-art spray stencil
  function makeSprayedZijTexture() {
    const W = 1024;
    const H = 1024;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    const rng = makeRng(42026);

    const S = 2.28;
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

    const splash = ctx.createRadialGradient(W * 0.49, H * 0.49, 40, W * 0.49, H * 0.49, 420);
    splash.addColorStop(0, "rgba(246, 188, 72, 0.28)");
    splash.addColorStop(0.55, "rgba(240, 113, 103, 0.14)");
    splash.addColorStop(1, "rgba(246, 188, 72, 0)");
    ctx.fillStyle = splash;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = "rgba(245, 190, 82, 0.72)";
    ctx.lineWidth = 9;
    ctx.setLineDash([48, 22, 14, 24]);
    ctx.shadowColor = "rgba(245, 190, 82, 0.5)";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.49, 412, 0.12, Math.PI * 2 - 0.18);
    ctx.stroke();
    ctx.restore();

    const anchors = [];
    polygons.forEach((poly) => {
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        for (let t = 0; t < 1; t += 0.2) {
          anchors.push([tx(a[0] + (b[0] - a[0]) * t), ty(a[1] + (b[1] - a[1]) * t)]);
        }
      }
    });

    spraySpeckles(ctx, anchors, 74, 3000, "rgba(244, 228, 188, 0.22)", rng);
    spraySpeckles(ctx, anchors, 105, 1500, "rgba(242, 146, 74, 0.26)", rng);

    // Offset warm terracotta-gold shadow pass
    ctx.save();
    ctx.translate(15, 15);
    ctx.fillStyle = "rgba(232, 146, 62, 0.85)";
    ctx.shadowColor = "rgba(232, 146, 62, 0.52)";
    ctx.shadowBlur = 16;
    polygons.forEach((poly) => {
      ctx.beginPath();
      poly.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(tx(x), ty(y)) : ctx.lineTo(tx(x), ty(y))));
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // Primary crisp warm parchment-gold stencil pass (pops beautifully against dark teal wall!)
    ctx.save();
    ctx.fillStyle = "rgba(246, 234, 204, 0.94)";
    ctx.shadowColor = "rgba(246, 220, 156, 0.45)";
    ctx.shadowBlur = 14;
    polygons.forEach((poly) => {
      ctx.beginPath();
      poly.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(tx(x), ty(y)) : ctx.lineTo(tx(x), ty(y))));
      ctx.closePath();
      ctx.fill();
    });

    const rcx = tx(243);
    const rcy = ty(161);
    ctx.beginPath();
    ctx.arc(rcx, rcy, 16 * S, 0, Math.PI * 2, false);
    ctx.arc(rcx, rcy, 7.5 * S, 0, Math.PI * 2, true);
    ctx.fill();
    ctx.restore();

    drawPaintDrip(ctx, tx(68), ty(390) - 4, 82, 11, "rgba(246, 234, 204, 0.82)");
    drawPaintDrip(ctx, tx(184), ty(390) - 4, 48, 8, "rgba(232, 146, 62, 0.78)");
    drawPaintDrip(ctx, tx(298), ty(390) - 4, 66, 9, "rgba(246, 234, 204, 0.76)");

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // Bright electric cyan & aqua Smart Checkpoints street-art stencil
  function makeSprayedSmartCheckpointsTexture() {
    const W = 1024;
    const H = 1024;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    const rng = makeRng(88412);

    const S = 7.9;
    const OX = 56.5;
    const OY = 52.0;
    const tx = (x) => W * 0.5 + (x - OX) * S;
    const ty = (y) => H * 0.49 + (y - OY) * S;

    const mist = ctx.createRadialGradient(W * 0.5, H * 0.49, 30, W * 0.5, H * 0.49, 430);
    mist.addColorStop(0, "rgba(34, 211, 238, 0.30)");
    mist.addColorStop(0.58, "rgba(45, 212, 191, 0.14)");
    mist.addColorStop(1, "rgba(34, 211, 238, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, W, H);

    const nodes = [
      { cx: tx(22.5), cy: ty(52), color: "#38e1f5", gap: -Math.PI / 6, toX: tx(73.5), toY: ty(81.44), fromX: tx(37.66), fromY: ty(60.75) },
      { cx: tx(73.5), cy: ty(81.44), color: "#2dd4bf", gap: -(5 * Math.PI) / 6, toX: tx(73.5), toY: ty(22.56), fromX: tx(73.5), fromY: ty(63.94) },
      { cx: tx(73.5), cy: ty(22.56), color: "#22b8cf", gap: Math.PI / 2, toX: tx(22.5), toY: ty(52), fromX: tx(58.34), fromY: ty(31.31) },
    ];

    const anchors = [];
    nodes.forEach((n) => {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        anchors.push([n.cx + Math.cos(a) * 20 * S, n.cy + Math.sin(a) * 20 * S]);
      }
      for (let t = 0; t <= 1; t += 0.15) {
        anchors.push([n.fromX + (n.toX - n.fromX) * t, n.fromY + (n.toY - n.fromY) * t]);
      }
    });

    spraySpeckles(ctx, anchors, 72, 3200, "rgba(56, 225, 245, 0.25)", rng);
    spraySpeckles(ctx, anchors, 102, 1200, "rgba(244, 130, 108, 0.22)", rng);

    const rOuter = 22.5 * S;
    const rInner = 17.5 * S;
    const halfGap = (13 * Math.PI) / 180;

    nodes.forEach((n) => {
      ctx.save();
      ctx.fillStyle = n.color;
      ctx.strokeStyle = n.color;
      ctx.shadowColor = n.color;
      ctx.shadowBlur = 16;

      ctx.beginPath();
      ctx.arc(n.cx, n.cy, rOuter, n.gap + halfGap, n.gap + Math.PI * 2 - halfGap, false);
      ctx.arc(n.cx, n.cy, rInner, n.gap + Math.PI * 2 - halfGap, n.gap + halfGap, true);
      ctx.closePath();
      ctx.fill();

      ctx.lineWidth = 5.4 * S;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(n.fromX, n.fromY);
      ctx.lineTo(n.toX, n.toY);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(n.toX, n.toY, 11.3 * S, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    drawPaintDrip(ctx, tx(22.5) - 22, ty(52) + rOuter - 8, 74, 10, "rgba(56, 225, 245, 0.80)");
    drawPaintDrip(ctx, tx(73.5) + 12, ty(81.44) + rOuter - 10, 62, 9, "rgba(45, 212, 191, 0.80)");

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // Official Carkaroo Main Poster Wordmark with Eyes ("Carkar" + twin googly Roo eyes as "oo",
  // signal-yellow antenna arc above eyes, signal-yellow racing underline bar below) sprayed on wall!
  function makeSprayedCarkarooTexture() {
    const W = 1280;
    const H = 512;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    const rng = makeRng(61904);

    // Soft warm golden-yellow & subtle mint aerosol mist halo behind the wordmark
    const mist = ctx.createRadialGradient(W * 0.52, H * 0.54, 40, W * 0.52, H * 0.54, 540);
    mist.addColorStop(0, "rgba(246, 194, 28, 0.24)");
    mist.addColorStop(0.55, "rgba(238, 240, 240, 0.10)");
    mist.addColorStop(1, "rgba(246, 194, 28, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, W, H);

    // Spray-paint speckle anchors spanning the wordmark, twin eyes, antenna & bottom bar
    const anchors = [];
    for (let x = 90; x <= 1190; x += 28) {
      anchors.push([x, 260], [x, 340], [x, 398]);
    }
    for (let a = 0; a < 20; a++) {
      const ang = (a / 20) * Math.PI * 2;
      anchors.push([936 + Math.cos(ang) * 76, 276 + Math.sin(ang) * 76]);
      anchors.push([1104 + Math.cos(ang) * 76, 276 + Math.sin(ang) * 76]);
    }

    spraySpeckles(ctx, anchors, 64, 2400, "rgba(242, 244, 240, 0.18)", rng);
    spraySpeckles(ctx, anchors, 88, 1700, "rgba(246, 194, 28, 0.24)", rng);

    // 1. Bold Italic "Carkar" wordmark (dark-background light ink #eef0f0 matching carkaroo-logo-dark.svg!)
    const wordFont = "italic 900 228px 'Segoe UI Black', 'Segoe UI', 'Arial Black', Impact, sans-serif";
    ctx.save();
    ctx.font = wordFont;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";

    // Subtle dark overspray stencil shadow pass for depth against topographic wall
    ctx.fillStyle = "rgba(12, 18, 20, 0.45)";
    ctx.fillText("Carkar", 96, 356);

    // Main luminous off-white/cream sprayed stencil ink
    ctx.fillStyle = "rgba(242, 244, 238, 0.96)";
    ctx.shadowColor = "rgba(242, 244, 238, 0.35)";
    ctx.shadowBlur = 12;
    ctx.fillText("Carkar", 88, 348);
    ctx.restore();

    // 2. Signature signal-yellow curved antenna arc above the twin "oo" eyes (#f6c21c)
    const eye1X = 934;
    const eye2X = 1104;
    const eyeY = 274;
    const outerR = 76;
    const innerR = 54;

    ctx.save();
    ctx.strokeStyle = "rgba(246, 194, 28, 0.96)";
    ctx.shadowColor = "rgba(246, 194, 28, 0.48)";
    ctx.shadowBlur = 14;
    ctx.lineWidth = 22;
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.ellipse((eye1X + eye2X) * 0.5, eyeY - 46, 118, 108, 0, Math.PI * 1.18, Math.PI * 1.82, false);
    ctx.stroke();
    ctx.restore();

    // 3. Twin playful googly Roo eyes forming the "oo"!
    [eye1X, eye2X].forEach((cx) => {
      // Crisp outer dark-wall contrast ring (off-white outer O ring matching wordmark ink!)
      ctx.save();
      ctx.fillStyle = "rgba(242, 244, 238, 0.97)";
      ctx.shadowColor = "rgba(242, 244, 238, 0.32)";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(cx, eyeY, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle dark inner rim so the white eyeball reads unmistakably like Roo's eyes!
      ctx.fillStyle = "#181d22";
      ctx.beginPath();
      ctx.arc(cx, eyeY, innerR + 7, 0, Math.PI * 2);
      ctx.fill();

      // Pure bright eyeball sclera
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, eyeY, innerR, 0, Math.PI * 2);
      ctx.fill();

      // Playful slightly right-gazing pupil (exact pose from wordmark-eyes.png!)
      const px = cx + 14;
      const py = eyeY + 5;
      ctx.fillStyle = "#111316";
      ctx.beginPath();
      ctx.arc(px, py, 27, 0, Math.PI * 2);
      ctx.fill();

      // Crisp white specular eye shine
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px + 7, py - 9, 9.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Signal-yellow rounded racing underline bar spanning full wordmark width (#f6c21c)
    ctx.save();
    ctx.fillStyle = "rgba(246, 194, 28, 0.96)";
    ctx.shadowColor = "rgba(246, 194, 28, 0.45)";
    ctx.shadowBlur = 14;
    const barX = 92;
    const barY = 386;
    const barW = 1094;
    const barH = 26;
    const barR = 13;
    ctx.beginPath();
    ctx.moveTo(barX + barR, barY);
    ctx.lineTo(barX + barW - barR, barY);
    ctx.quadraticCurveTo(barX + barW, barY, barX + barW, barY + barR);
    ctx.lineTo(barX + barW, barY + barH - barR);
    ctx.quadraticCurveTo(barX + barW, barY + barH, barX + barW - barR, barY + barH);
    ctx.lineTo(barX + barR, barY + barH);
    ctx.quadraticCurveTo(barX, barY + barH, barX, barY + barH - barR);
    ctx.lineTo(barX, barY + barR);
    ctx.quadraticCurveTo(barX, barY, barX + barR, barY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle street-art spray drips from the yellow bar & letter C
    drawPaintDrip(ctx, 162, barY + barH - 4, 62, 11, "rgba(246, 194, 28, 0.82)");
    drawPaintDrip(ctx, 742, barY + barH - 4, 44, 9, "rgba(246, 194, 28, 0.76)");
    drawPaintDrip(ctx, 1110, barY + barH - 4, 54, 10, "rgba(246, 194, 28, 0.80)");

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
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
      transparent: true,
      roughness: 0.94,
      metalness: 0.02,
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

    // Future-ready link hook: completely inert part of the wall while href is null;
    // setting a URL activates it cleanly as a navigable link in the full portfolio.
    let href = typeof opts.href === "string" && opts.href.trim() ? opts.href.trim() : null;
    const target = opts.target || "_blank";

    function setHref(url) {
      href = typeof url === "string" && url.trim() ? url.trim() : null;
    }

    function getHref() {
      return href;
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

    return {
      root,
      setHref,
      getHref,
      openLink,
      hasLink: () => Boolean(href),
      update: () => {},
    };
  }

  function createSprayCanProp(capHex, bodyHex) {
    const g = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: col(0xdce5f0), roughness: 0.22, metalness: 0.9 });
    const bodyMat = new THREE.MeshStandardMaterial({ color: col(bodyHex), roughness: 0.34, metalness: 0.28 });
    const capMat = new THREE.MeshStandardMaterial({ color: col(capHex), roughness: 0.36, metalness: 0.08 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: col(0xf8fafc), roughness: 0.4 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.33, 20), bodyMat);
    body.position.y = 0.165;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.078, 0.055, 20), metal);
    shoulder.position.y = 0.355;
    g.add(shoulder);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 18), capMat);
    collar.position.y = 0.395;
    g.add(collar);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.036, 14), nozzleMat);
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
