/* ============================================================================
 * PERMANENT 3D LITTLE NOUR CHARACTER — SMOOTH BLOCKY DESIGNER AVATAR EDITION
 * Inspired by Nour's clean blocky-avatar turnaround reference + childhood vibe:
 *   - Sleek smooth rounded-block proportions (clean square shoulders, sculpted
 *     hoodie collar, crisp parallel blue pajama legs & red Spider-Man booties)
 *   - Rich warm darker caramel skin tone (matching Nour) + subtle blocky nose
 *   - Sculpted dark curly hair cap with soft rounded curl tufts (no beard!)
 *   - Stylish 3D dark-frame eyeglasses with glinting translucent lenses &
 *     independent physics-driven nose-bounce secondary motion
 *   - Dynamic Canvas2D Facial Expressions System rendered directly on his face:
 *       scared | shy | curious | happy | confident | excited | surprised | chill
 *   - True physics-driven motion: 2nd-order joint springs, acceleration inertia,
 *     head follow-through, distance-coupled walking steps, hair/hood bounce,
 *     glasses hop, volume-preserving squash & stretch, and reusable state machine
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  // ---- Second-order semi-implicit Euler spring damper ----
  class Spring {
    constructor(val = 0, stiffness = 140, damping = 16) {
      this.x = val;
      this.v = 0;
      this.target = val;
      this.k = stiffness;
      this.d = damping;
    }
    set(t) {
      this.target = t;
    }
    snap(val) {
      this.x = val;
      this.target = val;
      this.v = 0;
    }
    impulse(dv) {
      this.v += dv;
    }
    step(dt) {
      const a = this.k * (this.target - this.x) - this.d * this.v;
      this.v += a * dt;
      this.x += this.v * dt;
      return this.x;
    }
  }

  // ---- Smooth Beveled Rounded-Rect Extruded Block ----
  function createRoundedBoxGeo(w, h, d, radius = 0.08, bevel = 0.04) {
    const r = Math.min(radius, w * 0.45, h * 0.45);
    const hw = w / 2 - bevel;
    const hh = h / 2 - bevel;
    const shape = new THREE.Shape();
    shape.moveTo(-hw + r, -hh);
    shape.lineTo(hw - r, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    shape.lineTo(hw, hh - r);
    shape.quadraticCurveTo(hw, hh, hw - r, hh);
    shape.lineTo(-hw + r, hh);
    shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
    shape.lineTo(-hw, -hh + r);
    shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

    const depth = Math.max(0.01, d - bevel * 2);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 10,
    });
    geo.translate(0, 0, -depth / 2);
    geo.computeVertexNormals();
    return geo;
  }

  // ---- Hollow Rounded-Rectangle Eyeglass Rim Geometry ----
  function createGlassRimGeo(outerW, outerH, thickness, depth) {
    function roundedRectPath(w, h, r, clockwise) {
      const p = clockwise ? new THREE.Path() : new THREE.Shape();
      const hw = w / 2;
      const hh = h / 2;
      const cr = Math.min(r, hw * 0.6, hh * 0.6);
      if (!clockwise) {
        p.moveTo(-hw + cr, -hh);
        p.lineTo(hw - cr, -hh);
        p.quadraticCurveTo(hw, -hh, hw, -hh + cr);
        p.lineTo(hw, hh - cr);
        p.quadraticCurveTo(hw, hh, hw - cr, hh);
        p.lineTo(-hw + cr, hh);
        p.quadraticCurveTo(-hw, hh, -hw, hh - cr);
        p.lineTo(-hw, -hh + cr);
        p.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
      } else {
        p.moveTo(-hw + cr, -hh);
        p.quadraticCurveTo(-hw, -hh, -hw, -hh + cr);
        p.lineTo(-hw, hh - cr);
        p.quadraticCurveTo(-hw, hh, -hw + cr, hh);
        p.lineTo(hw - cr, hh);
        p.quadraticCurveTo(hw, hh, hw, hh - cr);
        p.lineTo(hw, -hh + cr);
        p.quadraticCurveTo(hw, -hh, hw - cr, -hh);
        p.lineTo(-hw + cr, -hh);
      }
      return p;
    }

    const outer = roundedRectPath(outerW, outerH, 0.052, false);
    const inner = roundedRectPath(outerW - thickness * 2, outerH - thickness * 2, 0.032, true);
    outer.holes.push(inner);

    const geo = new THREE.ExtrudeGeometry(outer, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 2,
      curveSegments: 10,
    });
    geo.translate(0, 0, -depth / 2);
    geo.computeVertexNormals();
    return geo;
  }

  // ---- Crisp Spider-Man Pajama Hoodie Chest Texture ----
  function makeSpideyChestTexture() {
    const W = 512;
    const H = 512;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#d1262e";
    ctx.fillRect(0, 0, W, H);

    // Clean royal-blue pajama waist band at bottom (clean solid red hoodie torso like ref sheet!)
    ctx.fillStyle = "#1d4a9c";
    ctx.fillRect(0, H - 56, W, 56);

    ctx.strokeStyle = "#121722";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, H - 56); ctx.lineTo(W, H - 56);
    ctx.stroke();

    // Subtle concentric spider web radiating cleanly from chest center
    const cx = W * 0.5;
    const cy = H * 0.45;
    ctx.strokeStyle = "rgba(18, 22, 32, 0.44)";
    ctx.lineWidth = 3.5;

    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2 + 0.16;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * 235, cy + Math.sin(ang) * 235);
      ctx.stroke();
    }

    [58, 114, 174].forEach((r) => {
      ctx.beginPath();
      for (let a = 0; a <= 10; a++) {
        const ang = (a / 10) * Math.PI * 2 + 0.16;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    // Iconic Spider Emblem dead-center
    ctx.fillStyle = "#0e1118";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 12, 16, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, cy + 28, 22, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#0e1118";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    [-1, 1].forEach((s) => {
      [
        [cx + s * 14, cy - 16, cx + s * 50, cy - 52, cx + s * 66, cy - 28],
        [cx + s * 16, cy - 2, cx + s * 58, cy - 16, cx + s * 76, cy + 6],
        [cx + s * 18, cy + 16, cx + s * 58, cy + 26, cx + s * 72, cy + 56],
        [cx + s * 14, cy + 32, cx + s * 46, cy + 60, cx + s * 54, cy + 88],
      ].forEach(([x0, y0, x1, y1, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });
    });

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // ---- Dynamic Canvas2D Facial Expressions System (512x512 Transparent Decal) ----
  function createFaceExpressionController() {
    const W = 512;
    const H = 512;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = 4;

    const EXPRESSIONS = [
      "scared",
      "shy",
      "curious",
      "happy",
      "confident",
      "excited",
      "surprised",
      "chill",
    ];

    let lastKey = "";

    function drawPillEye(cx, cy, rx, ry, gazeX, gazeY, blinkAmt, sparkleMode) {
      const openRy = Math.max(4, ry * (1 - blinkAmt * 0.92));
      ctx.save();
      ctx.translate(cx + gazeX, cy + gazeY);

      if (blinkAmt > 0.78) {
        // Crisp closed-lid blink arc
        ctx.strokeStyle = "#161214";
        ctx.lineWidth = 11;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-rx * 0.95, 2);
        ctx.quadraticCurveTo(0, 12, rx * 0.95, 2);
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Glossy deep obsidian pill eye
      ctx.fillStyle = "#12131a";
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, openRy, 0, 0, Math.PI * 2);
      ctx.fill();

      // Primary upper-left catchlight
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(-rx * 0.30, -openRy * 0.34, rx * 0.34, openRy * 0.28, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Secondary lower-right sparkle dot
      ctx.beginPath();
      ctx.arc(rx * 0.30, openRy * 0.34, rx * 0.16, 0, Math.PI * 2);
      ctx.fill();

      if (sparkleMode === "star") {
        // Joyful star gleam inside eye!
        ctx.fillStyle = "#fff8d6";
        ctx.beginPath();
        const rO = rx * 0.55;
        const rI = rx * 0.22;
        for (let i = 0; i < 8; i++) {
          const ang = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? rO : rI;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function drawBrow(cx, cy, halfW, angle, lift, curve = 0) {
      ctx.save();
      ctx.translate(cx, cy - lift);
      ctx.rotate(angle);
      ctx.strokeStyle = "#1d1411";
      ctx.lineWidth = 15;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-halfW, 0);
      ctx.quadraticCurveTo(0, curve, halfW, 0);
      ctx.stroke();
      ctx.restore();
    }

    function drawBlush(cx, cy, alpha, scale = 1.0) {
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.translate(cx, cy);
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 36 * scale);
      grad.addColorStop(0, `rgba(222, 82, 74, ${alpha})`);
      grad.addColorStop(0.65, `rgba(222, 82, 74, ${alpha * 0.45})`);
      grad.addColorStop(1, "rgba(222, 82, 74, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 38 * scale, 24 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function render(expr, gazeX, gazeY, blinkAmt, phase) {
      // Quantize inputs slightly to avoid redundant GPU uploads when idle
      const qGx = Math.round(gazeX * 26);
      const qGy = Math.round(gazeY * 26);
      const qBl = Math.round(blinkAmt * 14);
      const qPh = expr === "scared" || expr === "excited" ? Math.floor(phase * 18) : 0;
      const key = `${expr}|${qGx}|${qGy}|${qBl}|${qPh}`;
      if (key === lastKey) return;
      lastKey = key;

      ctx.clearRect(0, 0, W, H);

      // Eye centers aligned cleanly behind the 3D glasses lenses!
      const lex = 166;
      const rex = 346;
      const ey = 232;
      const gx = Math.max(-18, Math.min(18, gazeX * 18));
      const gy = Math.max(-14, Math.min(14, gazeY * 14));

      // ---- 1. ROSY CHEEKS / BLUSH ----
      const blushAlpha =
        expr === "shy" ? 0.62 :
        expr === "scared" ? 0.34 :
        expr === "excited" ? 0.56 :
        expr === "happy" ? 0.42 :
        0.26;
      drawBlush(116, 304, blushAlpha, expr === "shy" ? 1.15 : 1.0);
      drawBlush(396, 304, blushAlpha, expr === "shy" ? 1.15 : 1.0);

      // ---- 2. EYES & EYEBROWS PER EXPRESSION ----
      if (expr === "scared") {
        // Wide white sclera + small quivering dilated pupils darting around!
        const jitterX = Math.sin(phase * 36) * 2.5;
        const jitterY = Math.cos(phase * 29) * 2.0;

        [lex, rex].forEach((ex) => {
          ctx.save();
          ctx.translate(ex, ey);
          // Crisp white sclera ring
          ctx.fillStyle = "#fbfaf7";
          ctx.strokeStyle = "#1b1414";
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.ellipse(0, 0, 34, 38 * (1 - blinkAmt * 0.85), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (blinkAmt < 0.72) {
            // Small scared darting dark pupil
            ctx.fillStyle = "#101218";
            ctx.beginPath();
            ctx.arc(gx * 0.78 + jitterX, gy * 0.72 + jitterY, 13.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(gx * 0.78 + jitterX - 4.5, gy * 0.72 + jitterY - 5, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });

        // Steep worried / afraid Pixar brows (/ \)
        drawBrow(lex, 168, 34, -0.34, 10, -8);
        drawBrow(rex, 168, 34, 0.34, 10, -8);

        // Animated glossy cartoon blue sweat drop trickling down right temple!
        const dropOffset = (Math.sin(phase * 4.2) * 0.5 + 0.5) * 14;
        ctx.save();
        ctx.translate(426, 162 + dropOffset);
        ctx.fillStyle = "#62d6ff";
        ctx.strokeStyle = "#1d6c96";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.bezierCurveTo(16, -2, 16, 20, 0, 22);
        ctx.bezierCurveTo(-16, 20, -16, -2, 0, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.ellipse(-4, 4, 3.5, 7, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Quivering scared wavy open mouth!
        const q = Math.sin(phase * 28) * 3.5;
        ctx.save();
        ctx.translate(256, 356);
        ctx.fillStyle = "#3f1419";
        ctx.strokeStyle = "#1a0c0e";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 24 + q * 0.4, 20 - q * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tiny worried wavy upper teeth edge
        ctx.fillStyle = "#fffaf2";
        ctx.beginPath();
        ctx.ellipse(0, -10, 14, 5, 0, 0, Math.PI);
        ctx.fill();
        ctx.restore();
      } else if (expr === "shy") {
        drawPillEye(lex, ey, 22, 28, gx - 5, gy + 3, blinkAmt, null);
        drawPillEye(rex, ey, 22, 28, gx - 5, gy + 3, blinkAmt, null);
        drawBrow(lex, 174, 30, -0.20, 4, -5);
        drawBrow(rex, 174, 30, 0.20, 4, -5);

        // Cute tiny hesitant shy smile
        ctx.strokeStyle = "#261214";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(232, 352);
        ctx.quadraticCurveTo(256, 366, 280, 350);
        ctx.stroke();
      } else if (expr === "curious") {
        drawPillEye(lex, ey, 23, 29, gx, gy, blinkAmt, null);
        drawPillEye(rex, ey, 23, 29, gx, gy, blinkAmt, null);
        // Classic asymmetric inquisitive brows!
        drawBrow(lex, 174, 32, 0.08, 0, -4);
        drawBrow(rex, 168, 32, -0.14, 16, -12);

        // Small intrigued "o" mouth slightly off-center
        ctx.fillStyle = "#3a1418";
        ctx.beginPath();
        ctx.ellipse(264, 356, 15, 13, 0.1, 0, Math.PI * 2);
        ctx.fill();
      } else if (expr === "confident") {
        drawPillEye(lex, ey, 23, 27, gx, gy, blinkAmt, null);
        drawPillEye(rex, ey, 23, 27, gx, gy, blinkAmt, null);
        // Heroic determined Spider-Man kid brows!
        drawBrow(lex, 172, 34, 0.22, 2, -6);
        drawBrow(rex, 172, 34, -0.22, 6, -8);

        // Charming asymmetrical confident smirk-grin!
        ctx.save();
        ctx.translate(256, 348);
        ctx.fillStyle = "#421519";
        ctx.strokeStyle = "#1c0d10";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-42, 4);
        ctx.quadraticCurveTo(4, 10, 48, -10);
        ctx.quadraticCurveTo(38, 36, -6, 32);
        ctx.quadraticCurveTo(-34, 28, -42, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp white smirk teeth
        ctx.fillStyle = "#fffdf8";
        ctx.beginPath();
        ctx.moveTo(-30, 6);
        ctx.quadraticCurveTo(6, 10, 38, -4);
        ctx.quadraticCurveTo(22, 16, -24, 16);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (expr === "excited") {
        // Joyful squinting happy ^ ^ eyes!
        [lex, rex].forEach((ex) => {
          ctx.strokeStyle = "#12131a";
          ctx.lineWidth = 14;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(ex - 26, ey + 10);
          ctx.quadraticCurveTo(ex, ey - 24, ex + 26, ey + 10);
          ctx.stroke();
        });
        drawBrow(lex, 164, 32, -0.14, 14, -10);
        drawBrow(rex, 164, 32, 0.14, 14, -10);

        // Giant joyful laughing grin + tongue!
        ctx.save();
        ctx.translate(256, 340);
        ctx.fillStyle = "#4a141b";
        ctx.strokeStyle = "#1c0c0f";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-54, 0);
        ctx.quadraticCurveTo(0, 6, 54, 0);
        ctx.quadraticCurveTo(48, 56, 0, 56);
        ctx.quadraticCurveTo(-48, 56, -54, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fffdf7";
        ctx.fillRect(-40, 3, 80, 14);
        ctx.fillStyle = "#e86a76";
        ctx.beginPath();
        ctx.ellipse(0, 42, 24, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (expr === "surprised") {
        drawPillEye(lex, ey, 28, 35, gx, gy, blinkAmt, null);
        drawPillEye(rex, ey, 28, 35, gx, gy, blinkAmt, null);
        drawBrow(lex, 162, 32, -0.15, 18, -14);
        drawBrow(rex, 162, 32, 0.15, 18, -14);

        ctx.fillStyle = "#401419";
        ctx.strokeStyle = "#1a0c0e";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(256, 356, 22, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (expr === "chill") {
        drawPillEye(lex, ey, 22, 26, gx, gy, blinkAmt, null);
        drawPillEye(rex, ey, 22, 26, gx, gy, blinkAmt, null);
        drawBrow(lex, 174, 30, -0.05, 4, -6);
        drawBrow(rex, 174, 30, 0.05, 4, -6);

        // Warm cozy signature blocky-avatar smile (like the reference sheet!)
        ctx.strokeStyle = "#1e1112";
        ctx.lineWidth = 11;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(212, 344);
        ctx.quadraticCurveTo(256, 378, 300, 344);
        ctx.stroke();
      } else {
        // Default: "happy" — bright beaming smile + sparkling eyes!
        drawPillEye(lex, ey, 23, 29, gx, gy, blinkAmt, null);
        drawPillEye(rex, ey, 23, 29, gx, gy, blinkAmt, null);
        drawBrow(lex, 170, 32, -0.08, 8, -8);
        drawBrow(rex, 170, 32, 0.08, 8, -8);

        ctx.save();
        ctx.translate(256, 342);
        ctx.fillStyle = "#48151b";
        ctx.strokeStyle = "#1b0c0e";
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(-46, 0);
        ctx.quadraticCurveTo(0, 6, 46, 0);
        ctx.quadraticCurveTo(40, 44, 0, 44);
        ctx.quadraticCurveTo(-40, 44, -46, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Clean white top teeth
        ctx.fillStyle = "#fffdf8";
        ctx.fillRect(-35, 3, 70, 12);

        // Warm pink tongue hint
        ctx.fillStyle = "#e46b78";
        ctx.beginPath();
        ctx.ellipse(0, 33, 20, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      texture.needsUpdate = true;
    }

    render("happy", 0, 0, 0, 0);
    return { texture, render, EXPRESSIONS };
  }

  function createNourCharacter(opts = {}) {
    const scale = opts.scale ?? 1.0;
    const root = new THREE.Group();
    root.name = "LittleNourCharacter";
    root.scale.setScalar(scale);

    // Volume-preserving squash & stretch pivot grounded cleanly at boots (y = 0)
    const squashPivot = new THREE.Group();
    root.add(squashPivot);

    // ---- RICH WARM DARKER CARAMEL SKIN + DESIGNER MATTE VINYL MATERIALS ----
    const skinMat = new THREE.MeshStandardMaterial({ color: col(0xad704a), roughness: 0.56, metalness: 0.03 });
    const noseMat = new THREE.MeshStandardMaterial({ color: col(0x9b5f3c), roughness: 0.54, metalness: 0.03 });
    const hairMat = new THREE.MeshStandardMaterial({ color: col(0x1e1613), roughness: 0.56, metalness: 0.05 });
    const hairHighlightMat = new THREE.MeshStandardMaterial({ color: col(0x2d211c), roughness: 0.52, metalness: 0.06 });

    const pjRedMat = new THREE.MeshStandardMaterial({ color: col(0xd1262e), roughness: 0.44, metalness: 0.04 });
    const pjBlueMat = new THREE.MeshStandardMaterial({ color: col(0x1d4a9c), roughness: 0.46, metalness: 0.04 });
    const pjSoleMat = new THREE.MeshStandardMaterial({ color: col(0x9a1c24), roughness: 0.56 });
    const chestFrontMat = new THREE.MeshStandardMaterial({ map: makeSpideyChestTexture(), roughness: 0.46, metalness: 0.04 });

    const glassFrameMat = new THREE.MeshStandardMaterial({ color: col(0x171a22), roughness: 0.24, metalness: 0.42 });
    const glassLensMat = new THREE.MeshStandardMaterial({
      color: col(0xdff5ff),
      roughness: 0.06,
      metalness: 0.15,
      transparent: true,
      opacity: 0.20,
      depthWrite: false,
    });
    const lensGlintMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    const hips = new THREE.Group();
    hips.position.y = 0.50;
    squashPivot.add(hips);

    // ---- 1. CLEAN BLOCKY-AVATAR SPIDER-MAN PJ HOODIE TORSO ----
    const torsoGroup = new THREE.Group();
    hips.add(torsoGroup);

    // Clean flat vertical side walls (radius 0.06) so arms sit flush with zero gaps or lumps!
    const torsoBox = new THREE.Mesh(createRoundedBoxGeo(0.66, 0.58, 0.42, 0.06, 0.032), pjRedMat);
    torsoBox.position.y = 0.31;
    torsoBox.castShadow = true;
    torsoBox.receiveShadow = true;
    torsoGroup.add(torsoBox);

    const chestPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.50), chestFrontMat);
    chestPlate.position.set(0, 0.31, 0.213);
    torsoGroup.add(chestPlate);

    const pelvisBlock = new THREE.Mesh(createRoundedBoxGeo(0.60, 0.18, 0.39, 0.07, 0.035), pjBlueMat);
    pelvisBlock.position.y = 0.05;
    pelvisBlock.castShadow = true;
    torsoGroup.add(pelvisBlock);

    // Sculpted cozy hoodie neckline collar (echoing reference turnaround!)
    const collarRing = new THREE.Mesh(createRoundedBoxGeo(0.38, 0.11, 0.34, 0.07, 0.035), pjRedMat);
    collarRing.position.set(0, 0.60, -0.01);
    collarRing.castShadow = true;
    torsoGroup.add(collarRing);

    const neckStub = new THREE.Mesh(createRoundedBoxGeo(0.22, 0.12, 0.22, 0.06, 0.025), skinMat);
    neckStub.position.set(0, 0.64, 0.01);
    torsoGroup.add(neckStub);

    // Back Spider-Man PJ hood with secondary bounce pivot
    const hoodPivot = new THREE.Group();
    hoodPivot.position.set(0, 0.58, -0.18);
    torsoGroup.add(hoodPivot);

    const hoodBlock = new THREE.Mesh(createRoundedBoxGeo(0.46, 0.18, 0.22, 0.07, 0.035), pjRedMat);
    hoodBlock.position.set(0, -0.02, -0.06);
    hoodBlock.rotation.x = 0.24;
    hoodBlock.castShadow = true;
    hoodPivot.add(hoodBlock);

    // ---- 2. SLEEK ROUNDED-BLOCK HEAD + DARK CURLY HAIR CAP ----
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.96, 0.01);
    torsoGroup.add(headGroup);

    const headCube = new THREE.Mesh(createRoundedBoxGeo(0.74, 0.66, 0.64, 0.13, 0.062), skinMat);
    headCube.castShadow = true;
    headCube.receiveShadow = true;
    headGroup.add(headCube);

    // Clean rounded side ears matching turnaround sheet
    [-0.395, 0.395].forEach((ex) => {
      const ear = new THREE.Mesh(createRoundedBoxGeo(0.11, 0.17, 0.13, 0.048, 0.025), skinMat);
      ear.position.set(ex, -0.02, -0.02);
      ear.castShadow = true;
      headGroup.add(ear);
    });

    // Subtle skin-toned blocky button nose (sleek & cute, matching 2nd ref!)
    const nose = new THREE.Mesh(createRoundedBoxGeo(0.088, 0.062, 0.075, 0.024, 0.016), noseMat);
    nose.position.set(0, -0.036, 0.342);
    nose.castShadow = true;
    headGroup.add(nose);

    // ---- LIVE DYNAMIC FACIAL EXPRESSION PLANE (TRANSPARENT DECAL ON FACE!) ----
    const faceCtrl = createFaceExpressionController();
    const facePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64, 0.56),
      new THREE.MeshStandardMaterial({
        map: faceCtrl.texture,
        transparent: true,
        roughness: 0.55,
        metalness: 0.02,
        depthWrite: false,
      })
    );
    facePlane.position.set(0, -0.02, 0.326);
    headGroup.add(facePlane);

    // ---- SCULPTED DARK CURLY HAIR CAP (CLEAN SILHOUETTE + CURLY TOP TUFTS) ----
    const hairGroup = new THREE.Group();
    headGroup.add(hairGroup);

    const topCap = new THREE.Mesh(createRoundedBoxGeo(0.79, 0.25, 0.70, 0.12, 0.052), hairMat);
    topCap.position.set(0, 0.27, -0.02);
    topCap.castShadow = true;
    hairGroup.add(topCap);

    const backHair = new THREE.Mesh(createRoundedBoxGeo(0.77, 0.50, 0.20, 0.09, 0.04), hairMat);
    backHair.position.set(0, 0.04, -0.27);
    backHair.castShadow = true;
    hairGroup.add(backHair);

    [-0.365, 0.365].forEach((sx) => {
      const sideHair = new THREE.Mesh(createRoundedBoxGeo(0.095, 0.24, 0.50, 0.04, 0.022), hairMat);
      sideHair.position.set(sx, 0.14, -0.06);
      hairGroup.add(sideHair);
    });

    // Sculpted curly-fringe blocks across forehead & crown (Nour's real curly hair!)
    const curlBlocks = [
      [-0.25, 0.35, 0.25, 0.19, 0.15, 0.17, false],
      [-0.07, 0.37, 0.28, 0.21, 0.17, 0.19, true],
      [0.12, 0.36, 0.26, 0.20, 0.16, 0.18, false],
      [0.27, 0.33, 0.21, 0.17, 0.14, 0.16, true],
      [-0.22, 0.42, 0.02, 0.22, 0.16, 0.23, true],
      [0.01, 0.45, 0.04, 0.25, 0.18, 0.25, false],
      [0.23, 0.41, 0.00, 0.22, 0.16, 0.22, true],
      [-0.16, 0.40, -0.19, 0.22, 0.15, 0.21, false],
      [0.12, 0.41, -0.18, 0.23, 0.16, 0.21, true],
    ];
    curlBlocks.forEach(([x, y, z, w, h, d, alt]) => {
      const b = new THREE.Mesh(createRoundedBoxGeo(w, h, d, 0.068, 0.032), alt ? hairHighlightMat : hairMat);
      b.position.set(x, y, z);
      b.castShadow = true;
      hairGroup.add(b);
    });

    // ---- 3. STYLISH 3D EYEGLASSES WITH SECONDARY PHYSICS BOUNCE ----
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.015, 0.352);
    headGroup.add(glassesGroup);

    const rimGeo = createGlassRimGeo(0.255, 0.185, 0.028, 0.030);
    const lensGeo = new THREE.PlaneGeometry(0.20, 0.13);
    const glintGeo = new THREE.PlaneGeometry(0.032, 0.105);

    [-0.158, 0.158].forEach((gx) => {
      const rim = new THREE.Mesh(rimGeo, glassFrameMat);
      rim.position.set(gx, 0, 0);
      rim.castShadow = true;
      glassesGroup.add(rim);

      const lens = new THREE.Mesh(lensGeo, glassLensMat);
      lens.position.set(gx, 0, 0.004);
      glassesGroup.add(lens);

      // Subtle glossy diagonal lens reflection
      const glint = new THREE.Mesh(glintGeo, lensGlintMat);
      glint.position.set(gx - 0.045, 0.01, 0.008);
      glint.rotation.z = -0.42;
      glassesGroup.add(glint);
    });

    // Nose bridge bar
    const bridge = new THREE.Mesh(createRoundedBoxGeo(0.088, 0.028, 0.028, 0.01, 0.005), glassFrameMat);
    bridge.position.set(0, 0.022, 0.002);
    glassesGroup.add(bridge);

    // Side temple arms tucking cleanly over his rounded ears
    [-0.295, 0.295].forEach((tx, idx) => {
      const side = idx === 0 ? -1 : 1;
      const hingeJoint = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.026, 0.026), glassFrameMat);
      hingeJoint.position.set(tx + side * 0.025, 0.02, -0.006);
      glassesGroup.add(hingeJoint);

      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.42), glassFrameMat);
      temple.position.set(side * 0.372, 0.02, -0.205);
      glassesGroup.add(temple);
    });

    // ---- 4. CLEAN FLUSH BLOCKY-AVATAR ARMS & LEGS (LEGO / ROBLOX SHOULDER HINGE) ----
    // Single continuous rounded-top blocky sleeve sitting flush against the flat
    // vertical torso side wall (inner sleeve edge tucks 0.03 inside torso ±0.33).
    // Rotating arms forward/overhead around X (with subtle Z angle) keeps the
    // shoulder joint 100% crisp, flush, and seamless from 0° to 360° with ZERO lumps!
    function buildToyArm(side) {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.40, 0.49, 0.01);

      // Single clean rounded-capsule blocky sleeve centered strictly at x = 0!
      const sleeve = new THREE.Mesh(createRoundedBoxGeo(0.20, 0.44, 0.22, 0.085, 0.034), pjRedMat);
      sleeve.position.set(0, -0.145, 0);
      sleeve.castShadow = true;
      armPivot.add(sleeve);

      const cuff = new THREE.Mesh(createRoundedBoxGeo(0.196, 0.075, 0.215, 0.055, 0.022), pjBlueMat);
      cuff.position.set(0, -0.36, 0);
      armPivot.add(cuff);

      // Darker caramel rounded-block hand
      const hand = new THREE.Mesh(createRoundedBoxGeo(0.155, 0.142, 0.165, 0.055, 0.024), skinMat);
      hand.position.set(0, -0.438, 0);
      hand.castShadow = true;
      armPivot.add(hand);

      return armPivot;
    }

    const leftArm = buildToyArm(-1);
    const rightArm = buildToyArm(1);
    torsoGroup.add(leftArm, rightArm);

    function buildToyLeg(side) {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.165, -0.01, 0.01);

      const pants = new THREE.Mesh(createRoundedBoxGeo(0.25, 0.35, 0.26, 0.062, 0.03), pjBlueMat);
      pants.position.y = -0.165;
      pants.castShadow = true;
      legPivot.add(pants);

      // Bright red Spider-Man footed-pajama bootie (clean red toe + deep-red sole!)
      const boot = new THREE.Mesh(createRoundedBoxGeo(0.256, 0.16, 0.32, 0.062, 0.03), pjRedMat);
      boot.position.set(0, -0.382, 0.035);
      boot.castShadow = true;
      legPivot.add(boot);

      const sole = new THREE.Mesh(createRoundedBoxGeo(0.242, 0.022, 0.295, 0.03, 0.008), pjSoleMat);
      sole.position.set(0, -0.464, 0.035);
      legPivot.add(sole);

      return legPivot;
    }

    const leftLeg = buildToyLeg(-1);
    const rightLeg = buildToyLeg(1);
    hips.add(leftLeg, rightLeg);

    // ========================================================================
    // REAL PHYSICS-DRIVEN RIG + FACIAL EXPRESSION & PORTFOLIO STATE MACHINE
    // ========================================================================
    const sp = {
      squashY: new Spring(1.0, 220, 15),
      hipY: new Spring(0.50, 175, 16),
      hipZ: new Spring(0.0, 145, 15),
      torsoRx: new Spring(0, 130, 14),
      torsoRy: new Spring(0, 130, 14),
      torsoRz: new Spring(0, 135, 14),
      // Slightly looser head springs create true overlapping Pixar follow-through!
      headY: new Spring(0.96, 135, 14),
      headRx: new Spring(0, 92, 11.5),
      headRy: new Spring(0, 92, 11.5),
      headRz: new Spring(0, 100, 12),
      // Independent physics springs for 3D glasses & hair/hood secondary bounce!
      glassesY: new Spring(0.015, 290, 14),
      glassesRz: new Spring(0, 260, 13),
      hairScaleY: new Spring(1.0, 240, 13),
      hoodRx: new Spring(0, 160, 11),
      // Limbs
      lArmRx: new Spring(0, 135, 14),
      lArmRz: new Spring(-0.18, 135, 14),
      rArmRx: new Spring(0, 135, 14),
      rArmRz: new Spring(0.18, 135, 14),
      lLegRx: new Spring(0, 145, 14),
      rLegRx: new Spring(0, 145, 14),
    };

    const sm = {
      state: "happy",
      stateTime: 0,
      expressionOverride: null,
      activeExpression: "happy",
      lookX: 0,
      lookY: 0,
      blinkTimer: 2.2,
      blinkAmt: 0,
      celebrateReturnTo: null,
      walkPhase: 0,
      prevVx: 0,
      prevVy: 0,
      prevVz: 0,
    };

    function triggerSquash(impulseAmt) {
      sp.squashY.impulse(impulseAmt);
      // Coupled secondary reaction on glasses, hair & hood!
      sp.glassesY.impulse(-impulseAmt * 0.045);
      sp.glassesRz.impulse((Math.random() - 0.5) * Math.abs(impulseAmt) * 0.14);
      sp.hairScaleY.impulse(impulseAmt * 0.14);
      sp.hoodRx.impulse(-impulseAmt * 0.25);
    }

    function setExpression(exprName) {
      if (exprName === null || exprName === "auto") {
        sm.expressionOverride = null;
      } else if (faceCtrl.EXPRESSIONS.includes(exprName)) {
        sm.expressionOverride = exprName;
      }
    }

    function setState(nextState, options = {}) {
      if (sm.state === nextState && !options.force) return;
      sm.state = nextState;
      sm.stateTime = 0;
      sm.celebrateReturnTo = options.returnTo || null;
      if (options.expression !== undefined) {
        setExpression(options.expression);
      }

      if (nextState === "happy" || nextState === "confident") triggerSquash(2.1);
      if (nextState === "anticipation") triggerSquash(-3.4);
      if (nextState === "spin_jump") triggerSquash(4.6);
      if (nextState === "sit_wait") triggerSquash(-5.0);
      if (nextState === "celebrate") triggerSquash(4.5);
      if (nextState === "surprised") triggerSquash(3.8);
    }

    function lookAtNDC(nx, ny) {
      sm.lookX = Math.max(-1, Math.min(1, nx));
      sm.lookY = Math.max(-1, Math.min(1, ny));
    }

    // Optional real-physics motion telemetry: { vx, vy, vz, grounded, impactVy }
    function update(dt, elapsed, motion) {
      const cdt = Math.min(dt, 0.035);
      sm.stateTime += cdt;
      const t = sm.stateTime;

      const vx = motion?.vx || 0;
      const vy = motion?.vy || 0;
      const vz = motion?.vz || 0;
      const hSpeed = Math.hypot(vx, vz);

      // Compute true physical accelerations for realistic inertial follow-through!
      const invDt = 1 / Math.max(0.008, cdt);
      const ax = Math.max(-28, Math.min(28, (vx - sm.prevVx) * invDt));
      const ay = Math.max(-36, Math.min(36, (vy - sm.prevVy) * invDt));
      sm.prevVx = vx;
      sm.prevVy = vy;
      sm.prevVz = vz;

      // Feed real physical vertical acceleration into glasses & hair inertia!
      if (Math.abs(ay) > 2.0) {
        sp.glassesY.impulse(-ay * 0.0018 * cdt * 60);
        sp.hairScaleY.impulse(ay * 0.004 * cdt * 60);
        sp.hoodRx.impulse(-ay * 0.012 * cdt * 60);
      }
      if (motion?.impactVy && motion.impactVy > 1.0) {
        const impact = Math.min(6.0, motion.impactVy * 0.42);
        triggerSquash(-impact);
      }

      // Natural blinking cycle
      sm.blinkTimer -= cdt;
      if (sm.blinkTimer <= 0) {
        sm.blinkAmt = 1.0;
        sm.blinkTimer = sm.state === "peek_scared" ? 1.5 + Math.random() * 1.4 : 2.6 + Math.random() * 2.8;
      }
      if (sm.blinkAmt > 0) {
        sm.blinkAmt = Math.max(0, sm.blinkAmt - cdt * 9.2);
      }

      let expr = "happy";
      let targetSquash = 1.0;
      let gazeX = sm.lookX;
      let gazeY = -sm.lookY;
      let tremorX = 0;
      let tremorZ = 0;

      // Clean neutral defaults (matching crisp blocky turnaround pose!)
      sp.hipY.set(0.50);
      sp.hipZ.set(0);
      sp.torsoRx.set(0);
      sp.torsoRy.set(0);
      sp.torsoRz.set(0);
      sp.headY.set(0.96);
      sp.headRx.set(-sm.lookY * 0.16);
      sp.headRy.set(sm.lookX * 0.30);
      sp.headRz.set(0);
      sp.glassesY.set(0.015);
      sp.glassesRz.set(0);
      sp.hairScaleY.set(1.0);
      sp.hoodRx.set(0);
      sp.lArmRx.set(0.03);
      sp.lArmRz.set(-0.14);
      sp.rArmRx.set(0.03);
      sp.rArmRz.set(0.14);
      sp.lLegRx.set(0);
      sp.rLegRx.set(0);

      switch (sm.state) {
        case "peek_scared": {
          // HEAD-ONLY scared/freaky peek around the open wooden door edge!
          expr = "scared";
          sp.torsoRz.set(-0.08);
          sp.torsoRy.set(0.16);
          sp.torsoRx.set(0.05);
          sp.headY.set(1.06); // Subtle nervous neck-crane around door edge
          sp.headRz.set(-0.14 + Math.sin(elapsed * 2.6) * 0.045);
          sp.headRx.set(0.04);

          // Darting nervous glances (left awards -> right Roo -> straight at visitor!)
          const glance = Math.floor(t * 1.65) % 4;
          if (glance === 0) {
            sp.headRy.set(0.24);
            gazeX = 0.85;
            gazeY = 0.15;
          } else if (glance === 1) {
            sp.headRy.set(-0.20);
            gazeX = -0.85;
            gazeY = -0.20;
          } else if (glance === 2) {
            sp.headRy.set(0.05);
            gazeX = 0.05;
            gazeY = 0.10;
          } else {
            sp.headRy.set(0.20);
            gazeX = 0.65;
            gazeY = -0.10;
          }

          // Subtle frightened shiver + slight glasses rattle!
          tremorX = Math.sin(elapsed * 44) * 0.009;
          tremorZ = Math.cos(elapsed * 37) * 0.012;
          sp.glassesRz.set(Math.sin(elapsed * 32) * 0.025);

          // Arms tucked neatly behind off-screen/door-occluded body
          sp.lArmRx.set(0.22);
          sp.lArmRz.set(-0.04);
          sp.rArmRx.set(0.22);
          sp.rArmRz.set(0.04);
          break;
        }

        case "shy": {
          expr = "shy";
          sp.hipY.set(0.49 + Math.sin(elapsed * 2.8) * 0.014);
          sp.torsoRx.set(0.07);
          sp.torsoRy.set(0.14);
          sp.headRx.set(0.10);
          sp.headRy.set(-0.10 + Math.sin(elapsed * 1.6) * 0.10);
          sp.headRz.set(0.12);
          gazeX = -0.35;
          gazeY = 0.15;
          sp.lArmRx.set(-0.45);
          sp.lArmRz.set(-0.10);
          sp.rArmRx.set(-0.45);
          sp.rArmRz.set(0.10);
          break;
        }

        case "walk": {
          // Real distance-coupled natural stepping gait!
          expr = t < 0.35 ? "shy" : "happy";
          const stepRate = Math.max(2.5, hSpeed * 4.2);
          sm.walkPhase += stepRate * cdt;
          const s = Math.sin(sm.walkPhase);
          const doubleBob = Math.abs(Math.cos(sm.walkPhase));

          sp.hipY.set(0.49 + doubleBob * 0.055);
          sp.torsoRx.set(Math.min(0.18, hSpeed * 0.09));
          sp.torsoRz.set(s * 0.055); // Natural pelvic weight transfer
          sp.headRz.set(-s * 0.04);
          sp.headRy.set(sm.lookX * 0.22);

          // Alternating arm & leg counter-swing
          sp.lLegRx.set(s * 0.58);
          sp.rLegRx.set(-s * 0.58);
          sp.lArmRx.set(-s * 0.48);
          sp.rArmRx.set(s * 0.48);
          sp.lArmRz.set(-0.16);
          sp.rArmRz.set(0.16);
          break;
        }

        case "curious": {
          expr = "curious";
          sp.hipY.set(0.50 + Math.sin(elapsed * 3.0) * 0.016);
          sp.torsoRx.set(0.12);
          sp.headRz.set(0.16 * Math.sin(elapsed * 1.4 + 0.5));
          sp.lArmRx.set(-0.42);
          sp.lArmRz.set(-0.14);
          sp.rArmRx.set(-0.55);
          sp.rArmRz.set(0.14);
          break;
        }

        case "happy": {
          expr = "happy";
          const b = Math.abs(Math.sin(elapsed * 6.5));
          sp.hipY.set(0.50 + b * 0.07);
          sp.torsoRz.set(Math.sin(elapsed * 6.5) * 0.055);
          sp.headRz.set(-Math.sin(elapsed * 6.5) * 0.065);
          // Clean flush X-axis shoulder raise + outward right-hand wave!
          sp.rArmRx.set(-2.45);
          sp.rArmRz.set(0.42 + Math.sin(elapsed * 14) * 0.22);
          sp.lArmRx.set(-0.22);
          sp.lArmRz.set(-0.14);
          break;
        }

        case "confident": {
          // Proud Spider-Man pajama hero stance + confident smirk behind glasses!
          expr = "confident";
          sp.hipY.set(0.52 + Math.sin(elapsed * 4.5) * 0.02);
          sp.torsoRx.set(-0.12);
          sp.headRx.set(-0.07);
          sp.headRy.set(0.10 + Math.sin(elapsed * 2.2) * 0.08);
          sp.headRz.set(-0.05 + Math.sin(elapsed * 2.2) * 0.04);
          sp.lArmRx.set(-0.32);
          sp.lArmRz.set(-0.26);
          sp.rArmRx.set(-0.32);
          sp.rArmRz.set(0.26);
          sp.lLegRx.set(-0.08);
          sp.rLegRx.set(0.08);
          break;
        }

        case "anticipation": {
          // Coiled real-physics Pixar crouch before takeoff!
          expr = "confident";
          targetSquash = 0.78;
          sp.hipY.set(0.36);
          sp.torsoRx.set(0.34);
          sp.headRx.set(-0.26); // Eyes locked up toward launch trajectory!
          sp.glassesY.set(0.002); // Glasses dip slightly from crouch acceleration
          sp.lArmRx.set(0.82);
          sp.lArmRz.set(-0.14);
          sp.rArmRx.set(0.82);
          sp.rArmRz.set(0.14);
          sp.lLegRx.set(-0.34);
          sp.rLegRx.set(0.28);
          break;
        }

        case "spin_jump": {
          // Joyful ballistic airborne 360-degree spin-jump!
          expr = "excited";
          // Velocity-driven aerodynamic stretch while soaring!
          targetSquash = 1.08 + Math.max(-0.08, Math.min(0.12, vy * 0.018));
          sp.hipY.set(0.54);
          sp.torsoRx.set(0.14 - Math.max(-0.15, Math.min(0.15, vy * 0.018)));
          sp.headRx.set(-0.12);
          sp.glassesY.set(0.024);
          sp.hoodRx.set(0.35);
          // Clean open outward V superhero jump arms (Rz applies before Rx in XYZ!)
          sp.lArmRx.set(-2.55);
          sp.lArmRz.set(-0.44);
          sp.rArmRx.set(-2.55);
          sp.rArmRz.set(0.44);
          sp.lLegRx.set(-0.78);
          sp.rLegRx.set(-0.36);
          break;
        }

        case "sit_wait": {
          // Seated cozily atop 3D COMING SOON — shifting naturally between happy & chill!
          const moodCycle = elapsed % 11.0;
          expr = moodCycle > 7.5 && moodCycle < 10.2 ? "chill" : "happy";

          sp.hipY.set(0.16 + Math.sin(elapsed * 2.1) * 0.014);
          sp.hipZ.set(0.14);
          sp.torsoRx.set(-0.04 + Math.sin(elapsed * 1.7) * 0.022);
          sp.headRx.set(0.04 - sm.lookY * 0.22);
          sp.headRy.set(sm.lookX * 0.44 + Math.sin(elapsed * 0.85) * 0.06);
          sp.headRz.set(Math.sin(elapsed * 1.2) * 0.05);

          // Relaxed hands resting cleanly beside his thighs!
          sp.lArmRx.set(-0.36);
          sp.lArmRz.set(-0.14);
          sp.rArmRx.set(-0.36);
          sp.rArmRz.set(0.14);

          // Friendly periodic wave (clean outward right-hand raise!)
          const waveCycle = elapsed % 7.2;
          if (waveCycle > 5.4 && waveCycle < 6.8) {
            expr = "happy";
            sp.rArmRx.set(-2.45);
            sp.rArmRz.set(0.42 + Math.sin(elapsed * 14) * 0.22);
          }

          // Smooth gravity-pendulum alternating Spider-Man bootie kick!
          const swing = Math.sin(elapsed * 3.4);
          sp.lLegRx.set(-1.02 + swing * 0.24);
          sp.rLegRx.set(-1.02 - swing * 0.24);
          break;
        }

        case "celebrate": {
          expr = "excited";
          const isSeated = sm.celebrateReturnTo === "sit_wait";
          const hop = Math.abs(Math.sin(t * 9.5));
          sp.hipY.set((isSeated ? 0.18 : 0.50) + hop * 0.24);
          sp.hipZ.set(isSeated ? 0.14 : 0);
          sp.torsoRz.set(Math.sin(t * 10) * 0.10);
          // Clean open outward V-cheer arms with 100% flush shoulder connection!
          sp.lArmRx.set(-2.58);
          sp.lArmRz.set(-0.46 - Math.sin(t * 14) * 0.14);
          sp.rArmRx.set(-2.58);
          sp.rArmRz.set(0.46 + Math.sin(t * 14) * 0.14);
          if (isSeated) {
            sp.lLegRx.set(-0.96 + Math.sin(t * 15) * 0.34);
            sp.rLegRx.set(-0.96 - Math.sin(t * 15) * 0.34);
          }
          if (t > 1.35 && sm.celebrateReturnTo) {
            setState(sm.celebrateReturnTo);
          }
          break;
        }

        case "surprised": {
          expr = "surprised";
          sp.hipY.set(0.54);
          sp.torsoRx.set(-0.14);
          sp.glassesY.set(0.042);
          sp.lArmRx.set(-2.35);
          sp.lArmRz.set(-0.38);
          sp.rArmRx.set(-2.35);
          sp.rArmRz.set(0.38);
          break;
        }
      }

      // Add subtle real-physics inertial torso lean from horizontal acceleration!
      if (sm.state !== "peek_scared") {
        sp.torsoRz.set(sp.torsoRz.target + Math.max(-0.14, Math.min(0.14, -ax * 0.006)));
      }

      // Apply user override or state-driven expression onto live Canvas2D face!
      sm.activeExpression = sm.expressionOverride || expr;
      faceCtrl.render(sm.activeExpression, gazeX, gazeY, sm.blinkAmt, elapsed);

      // Step all second-order Pixar & physics springs!
      sp.squashY.set(targetSquash);
      const sy = Math.max(0.70, Math.min(1.28, sp.squashY.step(cdt)));
      const sXZ = 1 / Math.sqrt(sy); // True volume-preserving squash & stretch!
      squashPivot.scale.set(sXZ, sy, sXZ);

      hips.position.y = sp.hipY.step(cdt);
      hips.position.z = sp.hipZ.step(cdt);
      torsoGroup.rotation.x = sp.torsoRx.step(cdt);
      torsoGroup.rotation.y = sp.torsoRy.step(cdt);
      torsoGroup.rotation.z = sp.torsoRz.step(cdt) + tremorZ;

      headGroup.position.y = sp.headY.step(cdt);
      headGroup.rotation.x = sp.headRx.step(cdt) + tremorX;
      headGroup.rotation.y = sp.headRy.step(cdt);
      headGroup.rotation.z = sp.headRz.step(cdt);

      // Secondary physics on 3D glasses, curly hair & back hood!
      glassesGroup.position.y = Math.max(-0.02, Math.min(0.075, sp.glassesY.step(cdt)));
      glassesGroup.rotation.z = Math.max(-0.18, Math.min(0.18, sp.glassesRz.step(cdt)));
      hairGroup.scale.y = Math.max(0.88, Math.min(1.16, sp.hairScaleY.step(cdt)));
      hoodPivot.rotation.x = Math.max(-0.35, Math.min(0.6, sp.hoodRx.step(cdt)));

      leftArm.rotation.x = sp.lArmRx.step(cdt);
      leftArm.rotation.z = sp.lArmRz.step(cdt);
      rightArm.rotation.x = sp.rArmRx.step(cdt);
      rightArm.rotation.z = sp.rArmRz.step(cdt);

      leftLeg.rotation.x = sp.lLegRx.step(cdt);
      rightLeg.rotation.x = sp.rLegRx.step(cdt);
    }

    return {
      root,
      setState,
      getState: () => sm.state,
      setExpression,
      getExpression: () => sm.activeExpression,
      triggerSquash,
      lookAtNDC,
      update,
      STATES: [
        "peek_scared",
        "shy",
        "walk",
        "curious",
        "happy",
        "confident",
        "anticipation",
        "spin_jump",
        "sit_wait",
        "celebrate",
        "surprised",
      ],
      EXPRESSIONS: faceCtrl.EXPRESSIONS,
    };
  }

  global.PortfolioComponents = global.PortfolioComponents || {};
  global.PortfolioComponents.createNourCharacter = createNourCharacter;
})(window);
