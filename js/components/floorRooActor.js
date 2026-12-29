/* ============================================================================
 * LIVING FLOOR CARKAROO ROO ACTOR — REAL SPRING SUSPENSION & TRUE KINEMATICS
 *   - Distance-coupled wheel rolling (ZERO phantom wheel spinning in place!)
 *   - Real spring suspension weight transfer: squats slightly on acceleration,
 *     noses down when braking, leans gently into turns, rebounds cleanly on hop!
 *   - Organic reaction states: 'patrol' | 'drive_to' | 'curious_look' | 'excited_hop'
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  function createFloorRooActor(opts = {}) {
    const scale = opts.scale ?? 0.54;
    const bounds = opts.bounds ?? { minX: 1.85, maxX: 5.05, minZ: 1.05, maxZ: 2.65 };
    const startPos = opts.startPos ?? { x: 3.45, z: 1.65 };

    const root = new THREE.Group();
    root.name = "FloorRooActor";

    const car = global.Portfolio3D.CarkarooModels.buildRealRooCar();
    car.scale.setScalar(scale);

    car.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(car);
    car.position.y -= box.min.y;

    const chassisPivot = new THREE.Group();
    chassisPivot.add(car);
    root.add(chassisPivot);

    const beamMat = new THREE.MeshBasicMaterial({
      color: col(0xffd25a),
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.40 * scale, 1.75 * scale, 14, 1, true),
      beamMat
    );
    beam.rotation.z = Math.PI / 2;
    beam.position.set(1.52 * scale, 0.24 * scale, 0);
    chassisPivot.add(beam);

    const underglowMat = new THREE.MeshBasicMaterial({
      color: col(0x16e07b),
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const underglow = new THREE.Mesh(
      new THREE.RingGeometry(0.35 * scale, 1.08 * scale, 22),
      underglowMat
    );
    underglow.rotation.x = -Math.PI / 2;
    underglow.position.y = 0.008;
    root.add(underglow);

    const wheels = car.userData.wheels || [];
    let frontPivots = [];
    car.traverse((obj) => {
      if (obj.userData && obj.userData.frontPivots) {
        frontPivots = obj.userData.frontPivots;
      }
    });

    const wheelRadius = 0.45 * scale;
    const padX = 0.38;
    const padZ = 0.26;
    const patrolWaypoints = [
      { x: bounds.maxX - padX, z: bounds.minZ + padZ + 0.15 },
      { x: (bounds.minX + bounds.maxX) * 0.5 + 0.2, z: bounds.maxZ - padZ },
      { x: bounds.minX + padX, z: bounds.minZ + padZ + 0.45 },
      { x: (bounds.minX + bounds.maxX) * 0.5 - 0.1, z: bounds.minZ + padZ },
    ];

    // Real 2nd-order suspension spring state for weighty, believable RC car motion!
    const susp = {
      y: 0,
      vy: 0,
      pitch: 0,
      vpitch: 0,
      roll: 0,
      vroll: 0,
    };

    const state = {
      mode: "patrol",
      x: startPos.x,
      z: startPos.z,
      heading: Math.PI * 0.92,
      speed: 0,
      prevSpeed: 0,
      turnRate: 0,
      steerAngle: 0,
      waypointIdx: 0,
      pauseTimer: 0.7,
      reactionTimer: 0,
      hopAge: 0,
      blinkTimer: 0,
      targetX: startPos.x,
      targetZ: startPos.z,
      hovered: false,
    };

    root.position.set(state.x, 0, state.z);
    root.rotation.y = state.heading;

    function normAngle(a) {
      while (a > Math.PI) a -= Math.PI * 2;
      while (a < -Math.PI) a += Math.PI * 2;
      return a;
    }

    function driveTo(tx, tz) {
      state.targetX = Math.max(bounds.minX + 0.15, Math.min(bounds.maxX - 0.15, tx));
      state.targetZ = Math.max(bounds.minZ + 0.15, Math.min(bounds.maxZ - 0.15, tz));
      state.mode = "drive_to";
      state.pauseTimer = 0;
    }

    function triggerExcitedHop() {
      state.mode = "excited_hop";
      state.reactionTimer = 1.2;
      state.hopAge = 0;
      state.blinkTimer = 0.75;
      // Anticipation crouch impulse into suspension!
      susp.vy = -0.65;
      susp.vpitch = 0.85;
    }

    function triggerCuriousLook() {
      if (state.mode === "excited_hop") return;
      state.mode = "curious_look";
      state.reactionTimer = 1.45;
      state.blinkTimer = 0.65;
    }

    function setHovered(flag) {
      const was = state.hovered;
      state.hovered = Boolean(flag);
      if (state.hovered && !was && state.mode === "patrol") {
        triggerCuriousLook();
      }
    }

    function update(dt, elapsed) {
      const cdt = Math.min(dt, 0.035);
      const prevX = state.x;
      const prevZ = state.z;
      state.prevSpeed = state.speed;
      state.turnRate = 0;

      let targetSteer = 0;
      let targetSuspY = 0;
      let targetPitch = 0;
      let targetRoll = 0;

      if (state.blinkTimer > 0) {
        state.blinkTimer = Math.max(0, state.blinkTimer - cdt);
      }

      if (state.mode === "excited_hop") {
        state.speed *= Math.exp(-11 * cdt);
        state.hopAge += cdt;
        state.reactionTimer -= cdt;

        // Smooth anticipation squat -> airborne launch -> damped landing rebound!
        if (state.hopAge > 0.16 && state.hopAge < 0.21 && susp.vy < 1.0) {
          susp.vy = 2.65;
          susp.vpitch = -1.6;
        }
        targetSteer = Math.sin(state.hopAge * 15) * 0.36;

        if (state.reactionTimer <= 0) {
          state.mode = "patrol";
          state.pauseTimer = 0.5;
        }
      } else if (state.mode === "curious_look") {
        state.speed *= Math.exp(-9 * cdt);
        state.reactionTimer -= cdt;
        targetSteer = Math.sin(elapsed * 4.4) * 0.34;
        targetRoll = Math.sin(elapsed * 4.4) * 0.045;
        if (!state.hovered && state.reactionTimer <= 0) {
          state.mode = "patrol";
          state.pauseTimer = 0.4;
        }
      } else {
        const wp = state.mode === "drive_to"
          ? { x: state.targetX, z: state.targetZ }
          : patrolWaypoints[state.waypointIdx];

        if (state.pauseTimer > 0) {
          state.pauseTimer -= cdt;
          state.speed *= Math.exp(-8.5 * cdt);
          targetSteer = Math.sin(elapsed * 2.2) * 0.22;
        } else {
          const dx = wp.x - state.x;
          const dz = wp.z - state.z;
          const dist = Math.hypot(dx, dz);

          if (dist < 0.24) {
            state.speed *= Math.exp(-11 * cdt);
            if (state.mode === "drive_to") {
              triggerCuriousLook();
            } else {
              state.waypointIdx = (state.waypointIdx + 1) % patrolWaypoints.length;
              state.pauseTimer = 1.5 + Math.random() * 1.1;
            }
          } else {
            const desiredH = Math.atan2(-dz, dx);
            const hDiff = normAngle(desiredH - state.heading);
            state.turnRate = Math.max(-2.1, Math.min(2.1, hDiff * 2.8));

            state.heading = normAngle(state.heading + state.turnRate * cdt);
            targetSteer = Math.max(-0.38, Math.min(0.38, hDiff * 0.72));

            const align = Math.max(0, Math.cos(hDiff));
            const maxSpd = state.mode === "drive_to" ? 1.48 : 0.9;
            // Smooth S-curve easing near destination
            const slowFactor = Math.min(1, dist * 1.35);
            const targetSpd = align > 0.3 ? maxSpd * align * slowFactor : 0;
            state.speed += (targetSpd - state.speed) * Math.min(1, cdt * 3.8);

            state.x += Math.cos(state.heading) * state.speed * cdt;
            state.z += -Math.sin(state.heading) * state.speed * cdt;
            state.x = Math.max(bounds.minX, Math.min(bounds.maxX, state.x));
            state.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, state.z));
          }
        }
      }

      // Compute true physical longitudinal acceleration & lateral cornering roll!
      const accel = (state.speed - state.prevSpeed) / Math.max(0.008, cdt);
      targetPitch += Math.max(-0.08, Math.min(0.08, accel * 0.045)); // Squat back on accel, nose-dip on brake!
      targetRoll += Math.max(-0.07, Math.min(0.07, -state.turnRate * state.speed * 0.032));

      // Step spring suspension (with real gravity when airborne during excited_hop!)
      if (susp.y > 0.001 || susp.vy > 0.1) {
        susp.vy -= 14.5 * cdt;
        susp.y += susp.vy * cdt;
        if (susp.y <= 0) {
          susp.y = 0;
          // Soft elastic tire cushion rebound on touchdown!
          if (Math.abs(susp.vy) > 0.6) {
            susp.vy = -susp.vy * 0.28;
            susp.vpitch += 0.6;
          } else {
            susp.vy = 0;
          }
        }
      } else {
        const ay = -140 * (susp.y - targetSuspY) - 14 * susp.vy;
        susp.vy += ay * cdt;
        susp.y += susp.vy * cdt;
      }

      const ap = -110 * (susp.pitch - targetPitch) - 12 * susp.vpitch;
      susp.vpitch += ap * cdt;
      susp.pitch += susp.vpitch * cdt;

      const ar = -100 * (susp.roll - targetRoll) - 11 * susp.vroll;
      susp.vroll += ar * cdt;
      susp.roll += susp.vroll * cdt;

      // Exact distance-coupled wheel rolling (ZERO phantom spin!)
      const movedX = state.x - prevX;
      const movedZ = state.z - prevZ;
      const forwardDist = movedX * Math.cos(state.heading) + movedZ * -Math.sin(state.heading);
      if (Math.abs(forwardDist) > 0.0001) {
        const dTheta = forwardDist / wheelRadius;
        wheels.forEach((w) => {
          w.rotation.z -= dTheta;
        });
      }

      state.steerAngle += (targetSteer - state.steerAngle) * Math.min(1, cdt * 10);
      frontPivots.forEach((p) => {
        p.rotation.y = state.steerAngle;
      });

      chassisPivot.position.y = Math.max(-0.025, susp.y);
      chassisPivot.rotation.z = susp.pitch;
      chassisPivot.rotation.x = susp.roll;
      root.position.set(state.x, 0, state.z);
      root.rotation.y = state.heading;

      const blinkPulse = state.blinkTimer > 0 ? (Math.sin(state.blinkTimer * 26) > 0 ? 0.34 : 0.06) : 0;
      beamMat.opacity = Math.max(0.10 + Math.min(0.10, Math.abs(forwardDist) * 8), blinkPulse);
      underglowMat.opacity = 0.16 + (state.hovered ? 0.16 : 0) + (blinkPulse > 0.2 ? 0.22 : 0);
    }

    return {
      root,
      state,
      update,
      driveTo,
      triggerBoop: triggerExcitedHop,
      triggerCuriousLook,
      setHovered,
    };
  }

  global.PortfolioComponents = global.PortfolioComponents || {};
  global.PortfolioComponents.createFloorRooActor = createFloorRooActor;
})(window);
