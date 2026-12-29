/* ============================================================================
 * TRUE 3D EXTRUDED "COMING SOON" SCULPTURAL SIGN (ZERO EXTERNAL FONTS)
 * Builds chunky, beveled Pixar-grade 3D block letters ("COMING" over "SOON")
 * with real gravity sky-drop, bouncy settle, and an exact top ledge Y where
 * 3D Little Nour leaps up and sits!
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  // Clean bold rounded-block vector shapes (normalized: width W, height 1.0, origin bottom-left)
  function buildLetterShape(ch) {
    const s = new THREE.Shape();
    const T = 0.255; // Chunky bold Pixar stroke thickness

    switch (ch) {
      case "C": {
        const cx = 0.48, cy = 0.5, rx = 0.48, ry = 0.5;
        const irx = rx - T, iry = ry - T;
        const a0 = 0.62;
        const a1 = Math.PI * 2 - 0.62;
        s.absellipse(cx, cy, rx, ry, a0, a1, false, 0);
        s.absellipse(cx, cy, irx, iry, a1, a0, true, 0);
        s.closePath();
        return { shape: s, width: 0.90 };
      }

      case "O": {
        const cx = 0.49, cy = 0.5, rx = 0.49, ry = 0.5;
        s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, 0);
        const hole = new THREE.Path();
        hole.absellipse(cx, cy, rx - T, ry - T, 0, Math.PI * 2, true, 0);
        s.holes.push(hole);
        return { shape: s, width: 0.98 };
      }

      case "M": {
        const W = 1.12;
        s.moveTo(0, 0);
        s.lineTo(0, 1);
        s.lineTo(0.28, 1);
        s.lineTo(W / 2, 0.42);
        s.lineTo(W - 0.28, 1);
        s.lineTo(W, 1);
        s.lineTo(W, 0);
        s.lineTo(W - 0.25, 0);
        s.lineTo(W - 0.25, 0.56);
        s.lineTo(W / 2 + 0.08, 0.12);
        s.lineTo(W / 2 - 0.08, 0.12);
        s.lineTo(0.25, 0.56);
        s.lineTo(0.25, 0);
        s.closePath();
        return { shape: s, width: W };
      }

      case "I": {
        const W = 0.30;
        s.moveTo(0, 0);
        s.lineTo(W, 0);
        s.lineTo(W, 1);
        s.lineTo(0, 1);
        s.closePath();
        return { shape: s, width: W };
      }

      case "N": {
        const W = 0.92;
        s.moveTo(0, 0);
        s.lineTo(0, 1);
        s.lineTo(0.27, 1);
        s.lineTo(W - 0.25, 0.42);
        s.lineTo(W - 0.25, 1);
        s.lineTo(W, 1);
        s.lineTo(W, 0);
        s.lineTo(W - 0.27, 0);
        s.lineTo(0.25, 0.58);
        s.lineTo(0.25, 0);
        s.closePath();
        return { shape: s, width: W };
      }

      case "G": {
        const cx = 0.5, cy = 0.5, rx = 0.5, ry = 0.5;
        const irx = rx - T, iry = ry - T;
        // Trace C-arc + crossbar shelf cleanly with polyline samples so geometry is 100% manifold!
        const pts = [];
        const steps = 28;
        const aStart = 0.58;
        const aEnd = Math.PI * 2 - 0.05;
        for (let i = 0; i <= steps; i++) {
          const a = aStart + (i / steps) * (aEnd - aStart);
          pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
        }
        // Step up to horizontal G bar
        pts.push([cx + rx, 0.56]);
        pts.push([cx + 0.04, 0.56]);
        pts.push([cx + 0.04, 0.34]);
        pts.push([cx + irx, 0.34]);
        // Inner counter arc back to aStart
        const innerStart = -0.34;
        for (let i = steps; i >= 0; i--) {
          const a = aStart + (i / steps) * (Math.PI * 2 + innerStart - aStart);
          pts.push([cx + Math.cos(a) * irx, cy + Math.sin(a) * iry]);
        }
        pts.forEach(([x, y], idx) => (idx === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
        s.closePath();
        return { shape: s, width: 1.0 };
      }

      case "S": {
        // Bold sculpted geometric S
        const W = 0.88;
        const pts = [
          [0.06, 0.24], [0.27, 0.27], [0.33, 0.19], [0.54, 0.19],
          [0.64, 0.25], [0.64, 0.35], [0.54, 0.41], [0.26, 0.46],
          [0.08, 0.56], [0.05, 0.74], [0.16, 0.91], [0.38, 1.0],
          [0.62, 1.0], [0.80, 0.91], [0.86, 0.74], [0.64, 0.71],
          [0.58, 0.80], [0.38, 0.80], [0.29, 0.74], [0.30, 0.66],
          [0.42, 0.61], [0.68, 0.55], [0.85, 0.44], [0.88, 0.26],
          [0.77, 0.08], [0.54, 0.0], [0.28, 0.0], [0.10, 0.10],
        ];
        pts.forEach(([x, y], idx) => (idx === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
        s.closePath();
        return { shape: s, width: W };
      }

      default:
        return { shape: s, width: 0.5 };
    }
  }

  function createComingSoon3D(opts = {}) {
    const scale = opts.scale ?? 1.0;
    const root = new THREE.Group();
    root.name = "ComingSoon3DSign";

    // Crisp satin-cream front (fast MeshStandardMaterial avoids heavy clearcoat pass!)
    const frontMat = new THREE.MeshStandardMaterial({
      color: col(0xfff4df),
      emissive: col(0x4a341c),
      emissiveIntensity: 0.18,
      roughness: 0.24,
      metalness: 0.10,
    });

    const sideMat = new THREE.MeshStandardMaterial({
      color: col(0xd47c44),
      emissive: col(0x4d200c),
      emissiveIntensity: 0.22,
      roughness: 0.34,
      metalness: 0.24,
    });

    const sideMatAlt = new THREE.MeshStandardMaterial({
      color: col(0x1f9ca6),
      emissive: col(0x0a3940),
      emissiveIntensity: 0.22,
      roughness: 0.34,
      metalness: 0.24,
    });

    const extrudeOpts = {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.075,
      bevelSize: 0.048,
      bevelSegments: 2,
      curveSegments: 14,
    };

    const letterBodies = [];
    const hitMeshes = [];
    const gap = 0.15;

    function buildWordRow(word, rowY, useTealSide, baseDelay, rowIndex) {
      const specs = word.split("").map((ch) => ({ ch, ...buildLetterShape(ch) }));
      const totalW = specs.reduce((acc, it) => acc + it.width, 0) + gap * (specs.length - 1);
      let cursorX = -totalW / 2;

      specs.forEach((sp, idx) => {
        const bodyIdx = letterBodies.length;
        const geo = new THREE.ExtrudeGeometry(sp.shape, extrudeOpts);
        // Anchor geometry at BOTTOM-CENTER (y = 0..1) so weight compression squishes
        // cleanly down toward the letter baseline while sides bulge plumply outward!
        geo.translate(-sp.width / 2, 0.0, -0.23);

        const mesh = new THREE.Mesh(geo, [frontMat, useTealSide ? sideMatAlt : sideMat]);
        // Letters float in mid-air -> no floor behind them, so skip shadow-casting them
        // while keeping receiveShadow = true so Little Nour casts his soft shadow onto 'M'!
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        mesh.userData.letterIdx = bodyIdx;
        hitMeshes.push(mesh);

        const targetX = (cursorX + sp.width / 2) * scale;
        const targetY = (rowY - 0.5) * scale;

        const holder = new THREE.Group();
        holder.position.set(targetX, targetY + 12, 0);
        holder.visible = false;
        root.add(holder);

        // Soft-body elastic deform group (handles volume-preserving squash & stretch!)
        const deformGroup = new THREE.Group();
        deformGroup.scale.setScalar(scale);
        deformGroup.add(mesh);
        holder.add(deformGroup);

        letterBodies.push({
          idx: bodyIdx,
          rowIndex,
          colIndex: idx,
          holder,
          deformGroup,
          mesh,
          ch: sp.ch,
          targetX,
          targetY,
          y: targetY + 12,
          vy: 0,
          // 2nd-order soft-body elastic spring states!
          sx: 1.0, vsx: 0,
          sy: 1.0, vsy: 0,
          offX: 0, vox: 0,
          offY: 0, voy: 0,
          tiltZ: 0, vtz: 0,
          delay: baseDelay + idx * 0.045,
          rotZ: (idx % 2 === 0 ? 1 : -1) * 0.24,
          rotX: -0.28,
          active: false,
          bounced: false,
          settled: false,
        });

        cursorX += sp.width + gap;
      });
    }

    // Bottom row ("SOON", idx 0..3) lands first, top row ("COMING", idx 4..9; M is idx 6!)
    buildWordRow("SOON", -0.68, true, 0.0, 0);
    buildWordRow("COMING", 0.64, false, 0.03, 1);

    const SEAT_IDX = 6; // The 'M' in "COMING"!
    const topLedgeY = (0.64 + 0.54) * scale;

    let elapsed = 0;
    let running = false;
    let onFirstLand = null;
    let firstLandFired = false;

    // Continuous physical resting weight from Little Nour sitting on 'M' (0 = airborne, 1 = seated)
    let seatedWeight = 0;
    let hoveredIdx = -1;

    // Interactive user grab-and-stretch drag state!
    const drag = {
      active: false,
      idx: -1,
      startX: 0,
      startY: 0,
      dx: 0,
      dy: 0,
    };

    function triggerDrop(cb) {
      running = true;
      elapsed = 0;
      firstLandFired = false;
      seatedWeight = 0;
      drag.active = false;
      drag.idx = -1;
      onFirstLand = cb || null;
      letterBodies.forEach((b, idx) => {
        b.y = b.targetY + 7.6 + (idx % 3) * 0.5;
        b.vy = -4.6;
        b.sx = 1; b.vsx = 0;
        b.sy = 1; b.vsy = 0;
        b.offX = 0; b.vox = 0;
        b.offY = 0; b.voy = 0;
        b.tiltZ = 0; b.vtz = 0;
        b.rotZ = (idx % 2 === 0 ? 1 : -1) * 0.20;
        b.rotX = -0.30;
        b.active = false;
        b.bounced = false;
        b.settled = false;
        b.holder.visible = false;
        b.holder.position.set(b.targetX, b.y, 0);
        b.holder.rotation.set(b.rotX, 0, b.rotZ);
        b.deformGroup.scale.set(scale, scale, scale);
      });
    }

    // Instant settled reveal for prefers-reduced-motion users!
    function snapToSettled() {
      running = true;
      elapsed = 5.0;
      firstLandFired = true;
      seatedWeight = 1.0;
      drag.active = false;
      drag.idx = -1;
      letterBodies.forEach((b, i) => {
        b.y = b.targetY;
        b.vy = 0;
        b.sx = i === SEAT_IDX ? 1.14 : (i === SEAT_IDX - 1 || i === SEAT_IDX + 1 ? 1.03 : 1.0);
        b.sy = i === SEAT_IDX ? 0.76 : (i === SEAT_IDX - 1 || i === SEAT_IDX + 1 ? 0.94 : 1.0);
        b.vsx = 0; b.vsy = 0;
        b.offX = 0; b.vox = 0;
        b.offY = i === SEAT_IDX ? -0.035 : 0; b.voy = 0;
        b.tiltZ = i === SEAT_IDX - 1 ? -0.045 : (i === SEAT_IDX + 1 ? 0.05 : 0);
        b.vtz = 0;
        b.rotZ = 0;
        b.rotX = 0;
        b.active = true;
        b.bounced = true;
        b.settled = true;
        b.holder.visible = true;
        const sz = 1.0 + (1.0 - b.sy) * 0.18;
        b.holder.position.set(b.targetX + b.offX, b.y + b.offY, 0);
        b.holder.rotation.set(0, 0, b.tiltZ);
        b.deformGroup.scale.set(b.sx * scale, b.sy * scale, sz * scale);
      });
    }

    function hide() {
      running = false;
      seatedWeight = 0;
      drag.active = false;
      drag.idx = -1;
      letterBodies.forEach((b) => {
        b.holder.visible = false;
      });
    }

    // Set continuous resting seated load (1.0 when Little Nour sits on 'M', 0 when he jumps off!)
    function setSeatedWeight(w) {
      const prev = seatedWeight;
      seatedWeight = Math.max(0, Math.min(1.4, w));
      // When Little Nour hops OFF 'M', give 'M' a snappy upward spring pop!
      if (prev > 0.5 && seatedWeight < 0.2) {
        const m = letterBodies[SEAT_IDX];
        if (m) {
          m.vsy += 3.8;
          m.vsx -= 1.4;
          m.voy += 0.9;
        }
      }
    }

    // Impact squash impulse when Little Nour lands or bounces on 'M'!
    function nudgeTopRow(strength = 1.0) {
      // Indices 4..9 are C, O, M, I, N, G (M = 6)
      const weights = { 5: 0.35, 6: 1.0, 7: 0.45, 8: 0.18 };
      letterBodies.forEach((b, idx) => {
        const w = weights[idx];
        if (w) {
          b.vsy -= 4.8 * strength * w;
          b.vsx += 2.2 * strength * w;
          b.voy -= 1.2 * strength * w;
          if (idx === 5) b.vtz -= 0.9 * strength;
          if (idx === 7) b.vtz += 0.9 * strength;
        }
      });
    }

    function setHoveredLetter(idx) {
      hoveredIdx = idx;
    }

    function startDrag(idx, worldX, worldY) {
      if (idx < 0 || idx >= letterBodies.length) return false;
      drag.active = true;
      drag.idx = idx;
      drag.startX = worldX;
      drag.startY = worldY;
      drag.dx = 0;
      drag.dy = 0;
      return true;
    }

    function dragTo(worldX, worldY) {
      if (!drag.active) return;
      drag.dx = worldX - drag.startX;
      drag.dy = worldY - drag.startY;
    }

    function endDrag() {
      if (!drag.active) return null;
      const idx = drag.idx;
      const b = letterBodies[idx];
      const mag = Math.hypot(drag.dx, drag.dy);
      const wasSeat = idx === SEAT_IDX;

      // Add extra elastic release twang velocity proportional to stretch!
      if (b && mag > 0.08) {
        b.vsy += (1.0 - b.sy) * 4.2;
        b.vsx += (1.0 - b.sx) * 4.2;
        b.voy += -b.offY * 3.5;
        b.vox += -b.offX * 3.5;
      }

      drag.active = false;
      drag.idx = -1;
      drag.dx = 0;
      drag.dy = 0;
      return {
        letterIdx: idx,
        ch: b ? b.ch : "",
        stretchMag: mag,
        wasSeatLetter: wasSeat,
      };
    }

    // Live exact physical top surface of 'M' (in root-parent world space!) so Little Nour
    // rides the compression, elastic rebound, and user stretch seamlessly!
    function getSeatSurface() {
      const m = letterBodies[SEAT_IDX];
      if (!m) return { x: -0.05, y: root.position.y + topLedgeY, tiltZ: 0 };
      const liveHeight = 1.04 * m.sy * scale;
      return {
        x: root.position.x + m.targetX + m.offX,
        y: root.position.y + m.y + m.offY + liveHeight,
        tiltZ: m.tiltZ,
      };
    }

    function update(dt) {
      if (!running) return;
      const cdt = Math.min(dt, 0.035);
      elapsed += cdt;

      // Smooth rubber-resistance curve for interactive stretching
      const pullX = drag.active ? Math.tanh(drag.dx / 2.0) * 2.0 : 0;
      const pullY = drag.active ? Math.tanh(drag.dy / 2.0) * 2.0 : 0;

      for (let i = 0; i < letterBodies.length; i++) {
        const b = letterBodies[i];
        if (!b.active) {
          if (elapsed >= b.delay) {
            b.active = true;
            b.holder.visible = true;
          } else {
            continue;
          }
        }

        // 1. Initial drop-from-sky bounce gravity
        if (!b.settled) {
          b.vy -= 52 * cdt;
          b.y += b.vy * cdt;

          if (b.y <= b.targetY) {
            b.y = b.targetY;
            if (!firstLandFired) {
              firstLandFired = true;
              if (onFirstLand) onFirstLand();
            }
            // Impact rubber squash on landing!
            b.vsy -= Math.min(4.2, Math.abs(b.vy) * 0.34);
            b.vsx += Math.min(2.2, Math.abs(b.vy) * 0.16);
            if (Math.abs(b.vy) > 1.8) {
              b.vy = -b.vy * 0.32;
              b.bounced = true;
            } else {
              b.vy = 0;
              b.settled = true;
            }
          }
        }

        // 2. Compute soft-body equilibrium targets (resting Nour weight + hover + grab stretch!)
        let targetSx = 1.0;
        let targetSy = 1.0;
        let targetOffX = 0.0;
        let targetOffY = 0.0;
        let targetTiltZ = 0.0;

        // Continuous physical compression from Little Nour sitting on 'M' (and gentle neighbor sag!)
        if (seatedWeight > 0.001) {
          if (i === SEAT_IDX) {
            // 'M' visibly squishes shorter & bulges plumper under Little Nour!
            targetSy -= 0.24 * seatedWeight;
            targetSx += 0.14 * seatedWeight;
            targetOffY -= 0.035 * seatedWeight;
          } else if (i === SEAT_IDX - 1) {
            // 'O' sags slightly and leans gently inward toward 'M'
            targetSy -= 0.06 * seatedWeight;
            targetSx += 0.03 * seatedWeight;
            targetTiltZ -= 0.045 * seatedWeight;
          } else if (i === SEAT_IDX + 1) {
            // 'I' sags slightly and leans gently inward toward 'M'
            targetSy -= 0.07 * seatedWeight;
            targetSx += 0.03 * seatedWeight;
            targetTiltZ += 0.05 * seatedWeight;
          }
        }

        // Subtle inviting squishy hover pop when pointing at a letter
        if (hoveredIdx === i && !drag.active) {
          targetSy += 0.045;
          targetSx += 0.03;
          targetOffY += 0.03;
        }

        // Interactive user grab-and-stretch deformation!
        const isDragged = drag.active && drag.idx === i;
        if (isDragged) {
          // Vertical stretch (tall & skinny) or squish (short & wide)
          const stretchY = pullY >= 0
            ? 1.0 + pullY * 0.62
            : Math.max(0.46, 1.0 + pullY * 0.44);
          // Volume-preserving inverse width + horizontal pull stretch!
          const stretchX = (1 / Math.sqrt(Math.max(0.45, stretchY))) * (1.0 + Math.abs(pullX) * 0.46);

          targetSy = Math.max(0.44, Math.min(2.05, targetSy * stretchY));
          targetSx = Math.max(0.58, Math.min(1.95, targetSx * stretchX));
          targetOffX += pullX * 0.36;
          targetOffY += pullY * 0.30;
          targetTiltZ += -pullX * 0.22 + (pullX * pullY) * 0.05;
        } else if (drag.active && drag.idx >= 0) {
          // Sympathetic gentle elastic tug on adjacent letters in the same word!
          const grabbed = letterBodies[drag.idx];
          if (grabbed && grabbed.rowIndex === b.rowIndex && Math.abs(grabbed.colIndex - b.colIndex) === 1) {
            const dir = b.colIndex < grabbed.colIndex ? -1 : 1;
            targetOffX += pullX * 0.075;
            targetOffY += pullY * 0.06;
            targetTiltZ += -pullX * 0.06 + (pullY * dir) * 0.04;
            targetSy *= 1.0 + pullY * 0.07;
          }
        }

        // 3. Step 2nd-order soft-body elastic springs!
        // Tighter tracking while actively dragging, juicier underdamped BOING on release!
        const kS = isDragged ? 320 : 215;
        const dS = isDragged ? 24 : 8.8;
        const kP = isDragged ? 280 : 190;
        const dP = isDragged ? 22 : 9.2;

        b.vsx += (kS * (targetSx - b.sx) - dS * b.vsx) * cdt;
        b.sx = Math.max(0.42, Math.min(2.25, b.sx + b.vsx * cdt));

        b.vsy += (kS * (targetSy - b.sy) - dS * b.vsy) * cdt;
        b.sy = Math.max(0.40, Math.min(2.25, b.sy + b.vsy * cdt));

        b.vox += (kP * (targetOffX - b.offX) - dP * b.vox) * cdt;
        b.offX += b.vox * cdt;

        b.voy += (kP * (targetOffY - b.offY) - dP * b.voy) * cdt;
        b.offY += b.voy * cdt;

        b.vtz += (180 * (targetTiltZ - b.tiltZ) - 10 * b.vtz) * cdt;
        b.tiltZ += b.vtz * cdt;

        const rDamp = 1 - Math.exp(-(b.bounced ? 10 : 3.5) * cdt);
        b.rotZ += (0 - b.rotZ) * rDamp;
        b.rotX += (0 - b.rotX) * rDamp;

        // Subtle Z bulge preserves 3D chunky volume slightly too!
        const sz = 1.0 + (1.0 - b.sy) * 0.18;

        b.holder.position.set(b.targetX + b.offX, b.y + b.offY, 0);
        b.holder.rotation.set(b.rotX, 0, b.rotZ + b.tiltZ);
        b.deformGroup.scale.set(b.sx * scale, b.sy * scale, sz * scale);
      }
    }

    return {
      root,
      topLedgeY,
      hitMeshes,
      SEAT_IDX,
      triggerDrop,
      snapToSettled,
      setSeatedWeight,
      nudgeTopRow,
      setHoveredLetter,
      startDrag,
      dragTo,
      endDrag,
      getSeatSurface,
      isDragging: () => drag.active,
      getDraggedIndex: () => drag.idx,
      hide,
      update,
    };
  }

  global.PortfolioComponents = global.PortfolioComponents || {};
  global.PortfolioComponents.createComingSoon3D = createComingSoon3D;
})(window);
