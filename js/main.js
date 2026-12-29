/* ============================================================================
 * PORTFOLIO 3D STAGE CONTROLLER
 * Sets up the obsidian architectural studio, dual plinths (Projects Left /
 * Awards Right), aerial drop physics, hover/click inspection, and camera views.
 * ============================================================================ */
(function (global) {
  "use strict";

  const P3D = global.Portfolio3D;
  const col = P3D.col;

  function makePlinthCanvasTexture(label, sublabel, accentHex) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 768;
    const ctx = c.getContext("2d");

    // Deep machined slate plinth surface
    const g = ctx.createRadialGradient(512, 360, 40, 512, 384, 520);
    g.addColorStop(0, "rgba(26, 38, 56, 0.92)");
    g.addColorStop(0.7, "rgba(13, 20, 32, 0.95)");
    g.addColorStop(1, "rgba(9, 13, 22, 0.98)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 768);

    // Fine blueprint grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 1024; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 768);
      ctx.stroke();
    }
    for (let y = 0; y <= 768; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    // Outer registration frame + corner ticks
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, 972, 716);
    ctx.globalAlpha = 1;

    // Corner L-brackets
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    const len = 36;
    [
      [26, 26, 1, 1],
      [998, 26, -1, 1],
      [26, 742, 1, -1],
      [998, 742, -1, -1],
    ].forEach(([x, y, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(x + dx * len, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * len);
      ctx.stroke();
    });

    // Subtle concentric landing target ring
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(512, 356, 240, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Front-edge engraved typography
    ctx.fillStyle = accentHex;
    ctx.font = "700 30px monospace";
    ctx.textAlign = "left";
    ctx.fillText(label, 52, 706);

    ctx.fillStyle = "rgba(248, 246, 238, 0.56)";
    ctx.font = "600 22px monospace";
    ctx.textAlign = "right";
    ctx.fillText(sublabel, 972, 706);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function buildArchitecturalPlinth({ x, width, depth, accentHex, label, sublabel }) {
    const group = new THREE.Group();
    group.position.set(x, 0, 0.25);

    const topTex = makePlinthCanvasTexture(label, sublabel, accentHex);
    const sideMat = new THREE.MeshStandardMaterial({
      color: col(0x0d1522),
      roughness: 0.35,
      metalness: 0.65,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: topTex,
      roughness: 0.42,
      metalness: 0.25,
    });

    // Machined beveled slab
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.22, depth),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
    );
    slab.position.y = -0.11;
    slab.receiveShadow = true;
    slab.castShadow = true;
    group.add(slab);

    // Subtle glowing under-edge accent strip
    const edgeGlow = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.04, 0.026, depth + 0.04),
      new THREE.MeshBasicMaterial({
        color: col(accentHex),
        transparent: true,
        opacity: 0.55,
      })
    );
    edgeGlow.position.y = -0.215;
    group.add(edgeGlow);

    return group;
  }

  function buildModelForItem(id) {
    const C = P3D.CarkarooModels;
    const L = P3D.LogoModels;
    const A = P3D.AwardModels;

    switch (id) {
      case "carkaroo-roo":
        return C.buildRealRooCar();
      case "carkaroo-bw20":
        return C.buildBW20Module();
      case "carkaroo-l298n":
        return C.buildL298NModule();
      case "carkaroo-lm2596":
        return C.buildLM2596Module();
      case "carkaroo-drivetrain":
        return C.buildDrivetrainHeroModule();
      case "carkaroo-briefcase":
        return C.buildEngineerBriefcase();
      case "smart-checkpoints-logo":
        return L.buildSmartCheckpoints3DLogo();
      case "zij-logo":
        return L.buildZij3DLogo();
      case "award-ysea":
        return A.buildYaleYseaAward();
      case "award-asren":
        return A.buildAsrenAward();
      case "award-undp-isf":
        return A.buildUndpIsfAward();
      case "award-nasa":
        return A.buildNasaAward();
      default:
        return new THREE.Group();
    }
  }

  function initPortfolioStage() {
    const container = document.getElementById("stage-canvas");
    if (!container || typeof THREE === "undefined") return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(37, 16 / 9, 0.1, 120);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Studio environment map (exact studio reflection rig from Carkaroo!)
    scene.environment = P3D.buildStudioEnvMap(renderer);

    // Studio lighting tailored for emerald acrylic + cyan/gold logos + metallic awards
    scene.add(new THREE.HemisphereLight(col(0xeaf4ff), col(0x09101d), 0.72));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.48);
    keyLight.position.set(4.5, 13.5, 8.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -10.5;
    keyLight.shadow.camera.right = 10.5;
    keyLight.shadow.camera.top = 7.5;
    keyLight.shadow.camera.bottom = -7.5;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    // Emerald / cyan rim over Left Projects plinth
    const projectsRim = new THREE.PointLight(col(0x22d3ee), 1.65, 16);
    projectsRim.position.set(-5.8, 4.2, -3.5);
    scene.add(projectsRim);

    const rooAccent = new THREE.PointLight(col(0x16e07b), 1.0, 12);
    rooAccent.position.set(-4.0, 3.2, 3.8);
    scene.add(rooAccent);

    // Warm gold / sapphire studio key over Right Awards plinth
    const awardsRim = new THREE.PointLight(col(0xf6c21c), 1.75, 16);
    awardsRim.position.set(5.8, 4.6, -3.2);
    scene.add(awardsRim);

    const awardsFill = new THREE.PointLight(col(0x60a5fa), 1.1, 13);
    awardsFill.position.set(3.8, 3.6, 4.2);
    scene.add(awardsFill);

    // Infinite subtle shadow catcher beneath the two plinths
    const floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 24),
      new THREE.ShadowMaterial({ opacity: 0.36 })
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.y = -0.23;
    floorShadow.receiveShadow = true;
    scene.add(floorShadow);

    // Two Cleanly Organized Architectural Plinths:
    //   LEFT  = 01 / PROJECTS (Carkaroo 3D + Smart Checkpoints + Zij)
    //   RIGHT = 02 / HONORS & AWARDS (YSEA · ASREN · UNDP/ISF · NASA)
    const leftPlinth = buildArchitecturalPlinth({
      x: -3.85,
      width: 5.45,
      depth: 4.15,
      accentHex: "#19c4d8",
      label: "01 // PROJECTS",
      sublabel: "CARKAROO · SMART CHECKPOINTS · ZIJ",
    });
    scene.add(leftPlinth);

    const rightPlinth = buildArchitecturalPlinth({
      x: 3.85,
      width: 5.45,
      depth: 4.15,
      accentHex: "#f6c21c",
      label: "02 // HONORS",
      sublabel: "YSEA · ASREN · UNDP/ISF · NASA",
    });
    scene.add(rightPlinth);

    // Expanding glow rings emitted when objects touch down!
    const impactRings = [];
    function spawnImpactRing(x, y, z, hexColor) {
      const mat = new THREE.MeshBasicMaterial({
        color: col(hexColor || "#ffffff"),
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, 32), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, y + 0.015, z);
      scene.add(mesh);
      impactRings.push({ mesh, mat, age: 0 });
    }

    // Physics World + Populate All 12 3D Showcase Objects
    const physics = new P3D.DropPhysicsWorld({
      floorY: 0,
      onImpact: (body, speed, supportY) => {
        spawnImpactRing(body.pos.x, supportY, body.pos.z, body.config.accent);
      },
    });

    const bodies = [];
    const pickables = [];

    P3D.SHOWCASE_ITEMS.forEach((item) => {
      const model = buildModelForItem(item.id);
      const body = physics.addBody(item, model);
      scene.add(body.mesh);
      bodies.push(body);
      pickables.push(body.mesh);
    });

    // Ambient floating dust / starlight particles for atmospheric studio depth
    const dustCount = 110;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 20;
      dustPositions[i * 3 + 1] = Math.random() * 9.5 + 0.3;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: col(0xfde68a),
      size: 0.042,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // ========================================================================
    // CAMERA PRESETS (Overview | Projects | Awards) + Smooth Drag Orbit
    // ========================================================================
    const VIEW_PRESETS = {
      overview: { lookX: 0, lookY: 2.42, yaw: 0, pitch: 0.26, dist: 15.0 },
      projects: { lookX: -3.85, lookY: 1.0, yaw: 0.18, pitch: 0.36, dist: 8.2 },
      awards: { lookX: 3.85, lookY: 1.15, yaw: -0.16, pitch: 0.36, dist: 8.4 },
    };

    let activeView = "overview";
    let userYawOffset = 0;
    let userPitchOffset = 0;
    let pointerNX = 0;
    let pointerNY = 0;

    let curLookX = 0,
      curLookY = 2.42,
      curYaw = 0,
      curPitch = 0.26,
      curDist = 15.0;

    function computeResponsiveDist(baseDist) {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(1, h);
      if (activeView === "overview") {
        if (aspect < 1.56) {
          return baseDist * (1.6 / Math.max(0.64, aspect));
        }
        return baseDist;
      }
      if (aspect < 1.28) {
        return baseDist * (1.3 / Math.max(0.64, aspect));
      }
      return baseDist;
    }

    function setCameraView(viewName) {
      if (!VIEW_PRESETS[viewName]) return;
      activeView = viewName;
      userYawOffset = 0;
      userPitchOffset = 0;
      document.body.classList.toggle("view-focused", viewName !== "overview");
      document.querySelectorAll("[data-view]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-view") === viewName);
      });
    }

    // ========================================================================
    // RAYCASTING, HOVER TOOLTIP & INSPECTOR DRAWER
    // ========================================================================
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();
    const tooltipEl = document.getElementById("hover-tooltip");
    const inspectorEl = document.getElementById("inspector-card");
    const inspBadge = document.getElementById("insp-badge");
    const inspTitle = document.getElementById("insp-title");
    const inspYear = document.getElementById("insp-year");
    const inspDesc = document.getElementById("insp-desc");
    const inspLink = document.getElementById("insp-link");
    const inspClose = document.getElementById("insp-close");

    let hoveredBody = null;
    let selectedBody = null;
    let isDragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;

    function pickBodyAt(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseNDC, camera);
      const hits = raycaster.intersectObjects(pickables, true);
      for (let i = 0; i < hits.length; i++) {
        const id = hits[i].object.userData.showcaseId;
        if (id && physics.byId.has(id)) {
          return physics.byId.get(id);
        }
      }
      return null;
    }

    function openInspector(body) {
      selectedBody = body;
      if (!body || !inspectorEl) return;
      const cfg = body.config;
      inspBadge.textContent = cfg.badge;
      inspBadge.style.color = cfg.accent;
      inspTitle.textContent = cfg.title;
      inspYear.textContent = cfg.year;
      inspDesc.textContent = cfg.summary;
      if (cfg.url) {
        inspLink.href = cfg.url;
        inspLink.querySelector("span").textContent = cfg.urlLabel || "Visit Project";
        inspLink.hidden = false;
      } else {
        inspLink.hidden = true;
      }
      inspectorEl.classList.add("is-open");
    }

    function closeInspector() {
      selectedBody = null;
      if (inspectorEl) inspectorEl.classList.remove("is-open");
    }

    if (inspClose) {
      inspClose.addEventListener("click", closeInspector);
    }

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", (e) => {
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    });

    window.addEventListener("pointermove", (e) => {
      pointerNX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerNY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 4) dragMoved = true;
        if (dragMoved) {
          userYawOffset = Math.max(-0.68, Math.min(0.68, userYawOffset - dx * 0.0045));
          userPitchOffset = Math.max(-0.14, Math.min(0.42, userPitchOffset + dy * 0.0032));
          dragStartX = e.clientX;
          dragStartY = e.clientY;
        }
        return;
      }

      // Hover hit-test
      const hit = pickBodyAt(e.clientX, e.clientY);
      hoveredBody = hit;
      dom.style.cursor = hit ? "pointer" : "grab";

      if (tooltipEl) {
        if (hit) {
          tooltipEl.textContent = `${hit.config.title} · Click to inspect`;
          tooltipEl.style.left = `${e.clientX}px`;
          tooltipEl.style.top = `${e.clientY - 18}px`;
          tooltipEl.classList.add("is-visible");
        } else {
          tooltipEl.classList.remove("is-visible");
        }
      }
    });

    window.addEventListener("pointerup", (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (!dragMoved) {
        const hit = pickBodyAt(e.clientX, e.clientY);
        if (hit) {
          physics.poke(hit);
          openInspector(hit);
        } else if (e.target === dom) {
          closeInspector();
        }
      }
    });

    // Wire UI buttons
    const replayBtn = document.getElementById("btn-replay");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        closeInspector();
        physics.replayAll(true);
      });
    }

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setCameraView(btn.getAttribute("data-view"));
      });
    });

    // ========================================================================
    // RESIZE & MAIN 60 FPS RENDER LOOP
    // ========================================================================
    function resize() {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    window.addEventListener("resize", resize);
    resize();

    let lastTime = performance.now();
    let elapsed = 0;

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Step 3D Drop Physics
      physics.step(dt);

      // Subtle living micro-animations on specific models!
      bodies.forEach((b) => {
        // Spin Carkaroo Roo's 4 chevron-tread wheels gently!
        if (b.raw.userData && b.raw.userData.wheels) {
          const wheelSpd = b.settled ? 0.65 : 5.2;
          b.raw.userData.wheels.forEach((w) => {
            w.rotation.z -= wheelSpd * dt;
          });
        }
        // Spin drivetrain hero wheel
        if (b.raw.userData && b.raw.userData.spinWheel) {
          b.raw.userData.spinWheel.rotation.z -= (b.settled ? 0.9 : 5.5) * dt;
        }
        // Precess Zij's brass orbital ring
        if (b.raw.userData && b.raw.userData.orbitRing) {
          b.raw.userData.orbitRing.rotation.z += 0.45 * dt;
        }
        // Rotate UNDP cerulean globe slowly
        if (b.raw.userData && b.raw.userData.spinGlobe) {
          b.raw.userData.spinGlobe.rotation.y += 0.4 * dt;
        }
        // Precess NASA dual orbital astrolabe rings
        if (b.raw.userData && b.raw.userData.orbitRig) {
          b.raw.userData.orbitRig.rotation.y += 0.55 * dt;
          b.raw.userData.orbitRig.rotation.z = Math.sin(elapsed * 0.9) * 0.14;
        }

        // Subtle hover highlight lift scale
        const isHighlighted = b === hoveredBody || b === selectedBody;
        const targetScale = isHighlighted ? 1.055 : 1.0;
        const s = b.mesh.scale.x + (targetScale - b.mesh.scale.x) * Math.min(1, dt * 10);
        b.mesh.scale.setScalar(s);
      });

      // Animate expanding floor impact rings
      for (let i = impactRings.length - 1; i >= 0; i--) {
        const r = impactRings[i];
        r.age += dt;
        const t = r.age / 0.65;
        if (t >= 1) {
          scene.remove(r.mesh);
          r.mesh.geometry.dispose();
          r.mat.dispose();
          impactRings.splice(i, 1);
        } else {
          r.mesh.scale.setScalar(1 + t * 5.2);
          r.mat.opacity = (1 - t) * 0.65;
        }
      }

      // Gentle ambient dust drift
      dustPoints.rotation.y = elapsed * 0.025;

      // Smooth damped camera transitions + gentle parallax
      const preset = VIEW_PRESETS[activeView] || VIEW_PRESETS.overview;
      const targetDist = computeResponsiveDist(preset.dist);
      const targetYaw = preset.yaw + userYawOffset + pointerNX * 0.055;
      const targetPitch = Math.max(0.12, Math.min(0.85, preset.pitch + userPitchOffset + pointerNY * 0.03));

      const damp = 1 - Math.exp(-5.5 * dt);
      curLookX += (preset.lookX - curLookX) * damp;
      curLookY += (preset.lookY - curLookY) * damp;
      curYaw += (targetYaw - curYaw) * damp;
      curPitch += (targetPitch - curPitch) * damp;
      curDist += (targetDist - curDist) * damp;

      camera.position.set(
        curLookX + Math.cos(curPitch) * Math.sin(curYaw) * curDist,
        curLookY + Math.sin(curPitch) * curDist,
        Math.cos(curPitch) * Math.cos(curYaw) * curDist
      );
      camera.lookAt(curLookX, curLookY, 0.15);

      renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPortfolioStage);
  } else {
    initPortfolioStage();
  }
})(window);
