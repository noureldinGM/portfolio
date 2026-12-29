/* ============================================================================
 * 3D AERIAL DROP, BOUNCE, STACK & IMPULSE PHYSICS ENGINE
 * Deterministic 60fps rigid-body drop physics tailored for showcase clarity:
 *   - Staggered drop from above with natural mid-air rotation
 *   - Real gravity, floor/stack collision bounce & damping
 *   - Rotational impact wobble that settles crisply onto resting pose
 *   - Interactive click bounce/spin + full choreographed Replay Drop
 * ============================================================================ */
(function (global) {
  "use strict";

  const GRAVITY = -26.5;

  function normalizeModelToBottom(rawGroup, scale) {
    const wrapper = new THREE.Group();
    const inner = new THREE.Group();
    rawGroup.scale.setScalar(scale);
    inner.add(rawGroup);

    // Measure exact world bounds at origin
    inner.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(inner);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    // Center X/Z at 0, place geometric center at Y=0 so rotations pivot naturally
    rawGroup.position.x -= center.x;
    rawGroup.position.y -= center.y;
    rawGroup.position.z -= center.z;

    wrapper.add(inner);
    return {
      mesh: wrapper,
      raw: rawGroup,
      size,
      halfY: size.y * 0.5,
      radiusXZ: Math.max(size.x, size.z) * 0.5,
    };
  }

  class DropPhysicsWorld {
    constructor({ floorY = 0, onImpact = null } = {}) {
      this.floorY = floorY;
      this.onImpact = onImpact;
      this.bodies = [];
      this.byId = new Map();
      this.elapsed = 0;
    }

    addBody(itemConfig, rawGroup) {
      const norm = normalizeModelToBottom(rawGroup, itemConfig.scale || 1);
      const body = {
        id: itemConfig.id,
        config: itemConfig,
        mesh: norm.mesh,
        raw: norm.raw,
        size: norm.size,
        halfY: norm.halfY,
        radiusXZ: norm.radiusXZ,
        pos: new THREE.Vector3(itemConfig.targetPos.x, itemConfig.dropHeight, itemConfig.targetPos.z),
        vel: new THREE.Vector3(0, 0, 0),
        rot: new THREE.Euler(0, 0, 0),
        angVel: new THREE.Vector3(0, 0, 0),
        restRot: new THREE.Euler(
          itemConfig.restRot.x || 0,
          itemConfig.restRot.y || 0,
          itemConfig.restRot.z || 0
        ),
        bounciness: itemConfig.bounciness ?? 0.36,
        dropDelay: itemConfig.dropDelay ?? 0,
        active: false,
        hasImpacted: false,
        settled: false,
        bounceCount: 0,
        wobblePhase: 0,
        wobbleAmp: 0,
        baseX: itemConfig.targetPos.x,
        baseZ: itemConfig.targetPos.z,
      };

      // Tag every child mesh with body id for fast raycasting
      body.mesh.traverse((child) => {
        if (child.isMesh) {
          child.userData.showcaseId = itemConfig.id;
        }
      });

      this.bodies.push(body);
      this.byId.set(itemConfig.id, body);
      this._resetBodyForDrop(body, false);
      return body;
    }

    _resetBodyForDrop(body, jitter = false) {
      const jx = jitter ? (Math.random() - 0.5) * 0.22 : 0;
      const jz = jitter ? (Math.random() - 0.5) * 0.22 : 0;
      body.pos.set(body.baseX + jx, body.config.dropHeight + (jitter ? Math.random() * 1.6 : 0), body.baseZ + jz);
      body.vel.set(jitter ? (Math.random() - 0.5) * 0.6 : 0, -1.5, jitter ? (Math.random() - 0.5) * 0.4 : 0);

      const sp = body.config.spinOnFall || { x: 0.5, y: 1.0, z: 0.3 };
      body.rot.set(
        body.restRot.x + sp.x * 0.65,
        body.restRot.y + sp.y * 0.8,
        body.restRot.z + sp.z * 0.65
      );
      body.angVel.set(sp.x, sp.y, sp.z);
      body.active = false;
      body.hasImpacted = false;
      body.settled = false;
      body.bounceCount = 0;
      body.wobbleAmp = 0;
      body.wobblePhase = 0;

      body.mesh.visible = false;
      body.mesh.position.copy(body.pos);
      body.mesh.rotation.copy(body.rot);
    }

    replayAll(withJitter = true) {
      this.elapsed = 0;
      this.bodies.forEach((b) => this._resetBodyForDrop(b, withJitter));
    }

    poke(body) {
      if (!body) return;
      body.active = true;
      body.settled = false;
      body.mesh.visible = true;
      body.vel.y = Math.max(body.vel.y, 6.2);
      body.vel.x += (Math.random() - 0.5) * 0.8;
      body.vel.z += (Math.random() - 0.5) * 0.8;
      body.angVel.set(
        (Math.random() - 0.5) * 2.2,
        (Math.random() > 0.5 ? 1 : -1) * 3.8,
        (Math.random() - 0.5) * 2.0
      );
      body.wobbleAmp = 0.22;
      body.bounceCount = 0;
    }

    _getSupportY(body) {
      let supportY = this.floorY;
      if (body.config.stackOn) {
        const below = this.byId.get(body.config.stackOn);
        if (below && below.active) {
          const dx = Math.abs(body.pos.x - below.pos.x);
          const dz = Math.abs(body.pos.z - below.pos.z);
          if (dx < (body.size.x + below.size.x) * 0.45 && dz < (body.size.z + below.size.z) * 0.45) {
            const topOfBelow = below.pos.y + below.halfY - 0.04;
            if (topOfBelow > supportY) supportY = topOfBelow;
          }
        }
      }
      return supportY;
    }

    step(dt) {
      const clampedDt = Math.min(dt, 0.04);
      this.elapsed += clampedDt;

      for (let i = 0; i < this.bodies.length; i++) {
        const b = this.bodies[i];

        if (!b.active) {
          if (this.elapsed >= b.dropDelay) {
            b.active = true;
            b.mesh.visible = true;
          } else {
            continue;
          }
        }

        const supportY = this._getSupportY(b);
        const targetFloorCenterY = supportY + b.halfY;

        if (!b.settled) {
          // Gravity integration
          b.vel.y += GRAVITY * clampedDt;
          b.pos.x += b.vel.x * clampedDt;
          b.pos.y += b.vel.y * clampedDt;
          b.pos.z += b.vel.z * clampedDt;

          // Gentle restoring pull toward plinth spot so poked items stay tidy inside their zone
          const pullX = (b.baseX - b.pos.x) * 2.2;
          const pullZ = (b.baseZ - b.pos.z) * 2.2;
          b.vel.x += pullX * clampedDt;
          b.vel.z += pullZ * clampedDt;
          b.vel.x *= Math.exp(-3.4 * clampedDt);
          b.vel.z *= Math.exp(-3.4 * clampedDt);

          // Rotation integration + aerodynamic righting torque as it descends
          b.rot.x += b.angVel.x * clampedDt;
          b.rot.y += b.angVel.y * clampedDt;
          b.rot.z += b.angVel.z * clampedDt;

          const alignStrength = b.bounceCount > 0 ? 9.5 : 1.8;
          b.angVel.x += (b.restRot.x - b.rot.x) * alignStrength * clampedDt;
          b.angVel.y += (b.restRot.y - b.rot.y) * (b.bounceCount > 0 ? 7.5 : 0.7) * clampedDt;
          b.angVel.z += (b.restRot.z - b.rot.z) * alignStrength * clampedDt;

          const angDamp = Math.exp(-(b.bounceCount > 0 ? 5.6 : 1.1) * clampedDt);
          b.angVel.multiplyScalar(angDamp);

          // Ground / stack impact check
          if (b.pos.y <= targetFloorCenterY) {
            b.pos.y = targetFloorCenterY;
            const impactSpeed = Math.abs(b.vel.y);

            if (impactSpeed > 1.05) {
              b.vel.y = impactSpeed * b.bounciness;
              b.bounceCount += 1;

              // Impact rock & ripple ring
              b.wobbleAmp = Math.min(0.18, impactSpeed * 0.015);
              b.wobblePhase = 0;
              b.angVel.x += (Math.random() - 0.5) * Math.min(2.0, impactSpeed * 0.16);
              b.angVel.z += (Math.random() - 0.5) * Math.min(2.0, impactSpeed * 0.16);

              if (this.onImpact && impactSpeed > 2.4) {
                this.onImpact(b, impactSpeed, supportY);
              }
              b.hasImpacted = true;
            } else {
              b.vel.y = 0;
              b.vel.x *= 0.6;
              b.vel.z *= 0.6;
              if (
                Math.abs(b.pos.x - b.baseX) < 0.35 &&
                Math.abs(b.pos.z - b.baseZ) < 0.35 &&
                b.angVel.lengthSq() < 0.04
              ) {
                b.settled = true;
              }
            }
          }
        } else {
          // Smooth final lock into clean showcase orientation + residual micro-rocking
          const damp = 1 - Math.exp(-8.0 * clampedDt);
          b.pos.y += (targetFloorCenterY - b.pos.y) * damp;
          b.rot.x += (b.restRot.x - b.rot.x) * damp;
          b.rot.y += (b.restRot.y - b.rot.y) * damp;
          b.rot.z += (b.restRot.z - b.rot.z) * damp;
        }

        // Apply decaying landing wobble
        let wobZ = 0;
        let wobX = 0;
        if (b.wobbleAmp > 0.001) {
          b.wobblePhase += clampedDt * 18;
          b.wobbleAmp *= Math.exp(-5.2 * clampedDt);
          wobZ = Math.sin(b.wobblePhase) * b.wobbleAmp;
          wobX = Math.cos(b.wobblePhase * 0.85) * b.wobbleAmp * 0.5;
        }

        b.mesh.position.copy(b.pos);
        b.mesh.rotation.set(b.rot.x + wobX, b.rot.y, b.rot.z + wobZ);
      }

      // Soft horizontal separation between bodies in the same zone so none overlap harshly
      for (let i = 0; i < this.bodies.length; i++) {
        const a = this.bodies[i];
        if (!a.active || a.settled) continue;
        for (let j = i + 1; j < this.bodies.length; j++) {
          const b = this.bodies[j];
          if (!b.active || a.config.zone !== b.config.zone) continue;
          if (a.config.stackOn === b.id || b.config.stackOn === a.id) continue;
          const dy = Math.abs(a.pos.y - b.pos.y);
          if (dy > (a.halfY + b.halfY) * 0.85) continue;

          const dx = a.pos.x - b.pos.x;
          const dz = a.pos.z - b.pos.z;
          const dist = Math.hypot(dx, dz) || 0.001;
          const minDist = (a.radiusXZ + b.radiusXZ) * 0.68;
          if (dist < minDist) {
            const push = (minDist - dist) * 0.18;
            const nx = dx / dist;
            const nz = dz / dist;
            a.pos.x += nx * push;
            a.pos.z += nz * push;
            if (!b.settled) {
              b.pos.x -= nx * push;
              b.pos.z -= nz * push;
            }
          }
        }
      }
    }
  }

  global.Portfolio3D = global.Portfolio3D || {};
  global.Portfolio3D.DropPhysicsWorld = DropPhysicsWorld;
})(window);
