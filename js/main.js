/* ============================================================================
 * NOUR MOHAMED — 3D HOUSE FOYER + DOORWAY PEEK -> SOFT-BODY 3D COMING SOON
 * Production-hardened for desktop, tablet & phone:
 *   - WebGL context probe + graceful fallback card if WebGL fails
 *   - 3D KNOCK KNOCK sign & doormat + 4s subtle idle nudge (stops on first click)
 *   - Linked Zij & Smart Checkpoints wall murals with hover illumination
 *   - Clamped horizontal swipe-to-pan on phone/tablet with swipe-vs-tap guard
 *   - Crisp adaptive DPR (up to 2.0 phones / 1.5 desktop) with auto FPS scaling
 *   - Pre-blurred static foyer snapshot with verified Safari/iOS blur fallback
 *   - prefers-reduced-motion instant reveal + keyboard-focusable front door
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  function showWebGLFallback() {
    const fb = document.getElementById("webgl-fallback");
    if (fb) fb.hidden = false;
  }

  function hasWebGLSupport() {
    try {
      const test = document.createElement("canvas");
      return Boolean(
        global.WebGLRenderingContext &&
          (test.getContext("webgl2") || test.getContext("webgl") || test.getContext("experimental-webgl"))
      );
    } catch (_) {
      return false;
    }
  }

  // Airtight runtime probe for 2D canvas `ctx.filter = "blur(...)"` (iOS Safari fallback check!)
  function detectCanvasFilterSupport() {
    try {
      const probe = document.createElement("canvas");
      probe.width = 9;
      probe.height = 9;
      const pctx = probe.getContext("2d");
      if (!pctx || typeof pctx.filter !== "string") return false;
      pctx.clearRect(0, 0, 9, 9);
      pctx.filter = "blur(2px)";
      pctx.fillStyle = "#ffffff";
      pctx.fillRect(4, 4, 1, 1);
      const sample = pctx.getImageData(2, 4, 1, 1).data;
      return sample[3] > 0;
    } catch (_) {
      return false;
    }
  }

  function initPortfolioHouse() {
    const houseEl = document.getElementById("house-stage");
    const blurCanvas = document.getElementById("blur-backdrop");
    const blurCtx = blurCanvas ? blurCanvas.getContext("2d") : null;
    const revealEl = document.getElementById("reveal-stage");
    const doorTriggerBtn = document.getElementById("door-trigger");

    if (!houseEl || !revealEl || typeof THREE === "undefined" || !hasWebGLSupport()) {
      showWebGLFallback();
      return;
    }

    const PC = global.PortfolioComponents;
    const Audio = global.PortfolioAudio;
    const supportsCanvasFilter = detectCanvasFilterSupport();

    // Respect prefers-reduced-motion (live reactive!)
    const motionMQ = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let prefersReducedMotion = Boolean(motionMQ && motionMQ.matches);
    if (motionMQ) {
      const onMotionChange = (e) => {
        prefersReducedMotion = Boolean(e.matches);
      };
      if (motionMQ.addEventListener) motionMQ.addEventListener("change", onMotionChange);
      else if (motionMQ.addListener) motionMQ.addListener(onMotionChange);
    }

    // Adaptive DPR: supersampled 1.5x minimum on 1x desktop screens, up to 2.0x on HiDPI/phones;
    // auto-lowers smoothly if FPS stays below 34!
    function computeIdealDpr() {
      const raw = global.devicePixelRatio || 1;
      return global.innerWidth < 768 ? Math.min(raw, 2.0) : Math.min(Math.max(raw, 1.5), 2.0);
    }
    let currentDpr = computeIdealDpr();
    let dprCeiling = currentDpr;

    let houseRenderer;
    let revealRenderer;
    try {
      houseRenderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      });
      revealRenderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch (_) {
      showWebGLFallback();
      return;
    }

    // ========================================================================
    // SCENE 1: COZY DARKENED 3D HOUSE FOYER
    // ========================================================================
    const houseScene = new THREE.Scene();
    houseScene.background = col(0x231b18);

    const houseCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 60);
    houseRenderer.setPixelRatio(currentDpr);
    houseRenderer.shadowMap.enabled = true;
    houseRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    houseRenderer.shadowMap.autoUpdate = false;
    houseRenderer.shadowMap.needsUpdate = true;
    houseRenderer.outputEncoding = THREE.sRGBEncoding;
    houseRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    houseRenderer.toneMappingExposure = 0.96;
    houseEl.innerHTML = "";
    houseEl.appendChild(houseRenderer.domElement);

    houseScene.environment = global.Portfolio3D.buildStudioEnvMap(houseRenderer);
    houseScene.add(new THREE.HemisphereLight(col(0xf5e5cc), col(0x2c1f18), 0.48));

    const sunKey = new THREE.DirectionalLight(col(0xffe7c2), 1.15);
    sunKey.position.set(-5.2, 8.0, 8.4);
    sunKey.castShadow = true;
    sunKey.shadow.mapSize.width = 2048;
    sunKey.shadow.mapSize.height = 2048;
    sunKey.shadow.camera.near = 1;
    sunKey.shadow.camera.far = 24;
    sunKey.shadow.camera.left = -6.8;
    sunKey.shadow.camera.right = 6.8;
    sunKey.shadow.camera.top = 5.4;
    sunKey.shadow.camera.bottom = -0.8;
    sunKey.shadow.bias = -0.0005;
    houseScene.add(sunKey);

    const coolFill = new THREE.DirectionalLight(col(0x8fd6e8), 0.36);
    coolFill.position.set(7.0, 4.4, 5.8);
    houseScene.add(coolFill);

    // 1. Oversized Seamless Topographic Wall + Smoked Walnut Floor
    const shell = PC.createHouseFoyerShell({
      wallWidth: 28.0,
      wallHeight: 14.0,
      doorWidth: 1.86,
      doorHeight: 3.28,
    });
    houseScene.add(shell.group);

    // 2. Center Handcrafted Wooden Front Door (with KNOCK KNOCK hanging sign & doormat)
    const door = PC.createHouseDoor({ width: 1.86, height: 3.28 });
    houseScene.add(door.root);

    // Little Nour inside the House Doorway (hidden when door is closed -> 0 draw cost)
    const doorNour = PC.createNourCharacter({ scale: 0.72 });
    doorNour.root.visible = false;
    houseScene.add(doorNour.root);

    // 3. Left Wall — 3 Real Physical 3D Awards (Yale Certificate, ASREN Crystal, NASA Check Board)
    const yaleAward = PC.createYaleYseaCertificate({ scale: 1.04 });
    yaleAward.root.position.set(-4.52, 3.62, 0);
    houseScene.add(yaleAward.root);

    const asrenAward = PC.createAsrenEageTrophyOnShelf({ scale: 1.0 });
    asrenAward.root.position.set(-2.48, 2.84, 0);
    houseScene.add(asrenAward.root);

    const nasaAward = PC.createNasaCheckBoard({ scale: 1.08 });
    nasaAward.root.position.set(-3.45, 1.66, 0);
    houseScene.add(nasaAward.root);

    // 4. Right Wall — Raw Weathered Spray-Painted Murals (Zij & Smart Checkpoints linked; Carkaroo unlinked)
    const sprayedZij = PC.createSprayedZijMural({ size: 1.98, href: "https://zij.watch/" });
    sprayedZij.root.position.set(2.52, 3.62, 0);
    houseScene.add(sprayedZij.root);

    const sprayedSc = PC.createSprayedSmartCheckpointsMural({ size: 1.92, href: "https://smartcheckpoints.xyz/" });
    sprayedSc.root.position.set(4.68, 3.58, 0);
    houseScene.add(sprayedSc.root);

    const sprayedCarkaroo = PC.createSprayedCarkarooMural({ width: 3.10, height: 1.24, href: null });
    sprayedCarkaroo.root.position.set(3.62, 1.88, 0);
    houseScene.add(sprayedCarkaroo.root);

    global.PortfolioWallLinks = {
      zij: sprayedZij,
      smartCheckpoints: sprayedSc,
      carkaroo: sprayedCarkaroo,
    };

    const canCyan = PC.createSprayCanProp(0x38e1f5, 0x0e6e7a);
    canCyan.position.set(5.68, 0, 0.24);
    houseScene.add(canCyan);

    const canIndigo = PC.createSprayCanProp(0xf5be52, 0x1a2654);
    canIndigo.position.set(5.45, 0, 0.35);
    canIndigo.rotation.y = 0.65;
    houseScene.add(canIndigo);

    // 5. Right Floor — Living Real 3D Carkaroo Roo
    const rooActor = PC.createFloorRooActor({
      scale: 0.54,
      bounds: { minX: 1.85, maxX: 5.05, minZ: 1.05, maxZ: 2.65 },
      startPos: { x: 3.45, z: 1.65 },
    });
    rooActor.root.traverse((obj) => {
      if (obj.isMesh && obj.castShadow) {
        obj.geometry.computeBoundingSphere();
        if (obj.geometry.boundingSphere && obj.geometry.boundingSphere.radius < 0.085) {
          obj.castShadow = false;
        }
      }
    });
    houseScene.add(rooActor.root);

    // Lightweight Invisible Hit-Proxy Boxes for INSTANT O(1) Raycasting
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    function makeHitBox(w, h, d, x, y, z, comp) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMat);
      m.position.set(x, y, z);
      m.userData.comp = comp;
      houseScene.add(m);
      return m;
    }

    const rooHitProxy = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.85, 1.15), hitMat);
    rooHitProxy.position.y = 0.42;
    rooHitProxy.userData.comp = "roo";
    rooActor.root.add(rooHitProxy);

    const hitProxies = [
      // Door + hanging KNOCK KNOCK plaque
      makeHitBox(2.15, 3.48, 0.46, 0, 1.74, 0.16, "door"),
      // KNOCK KNOCK coir doormat (clicking/tapping the mat also opens the door!)
      makeHitBox(1.86, 0.22, 1.05, 0, 0.11, 0.78, "door"),
      makeHitBox(1.42, 1.78, 0.22, -4.52, 3.62, 0.08, "yale"),
      makeHitBox(1.72, 1.38, 0.65, -2.48, 3.35, 0.28, "asren"),
      makeHitBox(2.48, 1.24, 0.22, -3.45, 1.66, 0.08, "nasa"),
      makeHitBox(1.9, 1.9, 0.12, 2.52, 3.62, 0.05, "zij"),
      makeHitBox(1.9, 1.9, 0.12, 4.68, 3.58, 0.05, "sc"),
      makeHitBox(2.9, 1.15, 0.12, 3.62, 1.88, 0.05, "carkaroo"),
      rooHitProxy,
    ];

    // ========================================================================
    // SCENE 2: TRANSPARENT FOREGROUND 3D STAGE (3D COMING SOON + LITTLE NOUR)
    // ========================================================================
    const revealScene = new THREE.Scene();
    const revealCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 60);
    revealCam.position.set(0, 0.78, 10.6);
    revealCam.lookAt(0, 0.42, 0);

    revealRenderer.setPixelRatio(currentDpr);
    revealRenderer.shadowMap.enabled = true;
    revealRenderer.shadowMap.type = THREE.PCFShadowMap;
    revealRenderer.outputEncoding = THREE.sRGBEncoding;
    revealRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    revealRenderer.toneMappingExposure = 1.04;
    revealEl.innerHTML = "";
    revealEl.appendChild(revealRenderer.domElement);

    revealScene.environment = global.Portfolio3D.buildStudioEnvMap(revealRenderer);
    revealScene.add(new THREE.HemisphereLight(col(0xfff7e8), col(0x1f283d), 0.76));

    const toyKey = new THREE.DirectionalLight(col(0xfff5e4), 1.40);
    toyKey.position.set(4.2, 7.6, 6.8);
    toyKey.castShadow = true;
    toyKey.shadow.mapSize.width = 1024;
    toyKey.shadow.mapSize.height = 1024;
    toyKey.shadow.camera.left = -5.5;
    toyKey.shadow.camera.right = 5.5;
    toyKey.shadow.camera.top = 4.5;
    toyKey.shadow.camera.bottom = -2.5;
    toyKey.shadow.bias = -0.0006;
    revealScene.add(toyKey);

    const toyRim = new THREE.DirectionalLight(col(0x56d8e8), 0.78);
    toyRim.position.set(-5.5, 4.0, -3.2);
    revealScene.add(toyRim);

    const toyBounce = new THREE.DirectionalLight(col(0xffb86c), 0.46);
    toyBounce.position.set(-3.0, -2.2, 4.5);
    revealScene.add(toyBounce);

    const comingSoon = PC.createComingSoon3D({ scale: 1.04 });
    comingSoon.root.position.set(0, -0.35, 0);
    revealScene.add(comingSoon.root);

    const stageNour = PC.createNourCharacter({ scale: 0.96 });
    stageNour.root.visible = false;
    revealScene.add(stageNour.root);

    const nourHitProxy = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.95, 0.9), hitMat);
    nourHitProxy.position.y = 0.95;
    stageNour.root.add(nourHitProxy);

    // Boost anisotropic filtering to GPU max (up to 16x) across every textured surface in both scenes!
    function upgradeSceneAnisotropy(scene, renderer) {
      const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 8);
      scene.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          ["map", "bumpMap", "emissiveMap", "roughnessMap"].forEach((slot) => {
            if (m[slot] && m[slot].isTexture) {
              m[slot].anisotropy = Math.max(m[slot].anisotropy || 1, maxAniso);
              m[slot].needsUpdate = true;
            }
          });
        });
      });
    }
    upgradeSceneAnisotropy(houseScene, houseRenderer);
    upgradeSceneAnisotropy(revealScene, revealRenderer);

    let sequenceMode = "idle"; // "idle" | "door_peek" | "reveal"
    function activeChar() {
      return sequenceMode === "door_peek" ? doorNour : stageNour;
    }

    global.NourCharacter = {
      setState: (s, opts) => {
        doorNour.setState(s, opts);
        stageNour.setState(s, opts);
      },
      getState: () => activeChar().getState(),
      setExpression: (e) => {
        doorNour.setExpression(e);
        stageNour.setExpression(e);
      },
      getExpression: () => activeChar().getExpression(),
      triggerSquash: (imp) => activeChar().triggerSquash(imp),
      lookAtNDC: (nx, ny) => {
        doorNour.lookAtNDC(nx, ny);
        stageNour.lookAtNDC(nx, ny);
      },
      STATES: stageNour.STATES,
      EXPRESSIONS: stageNour.EXPRESSIONS,
    };

    // ========================================================================
    // IDLE 4-SECOND SUBTLE NUDGE (STOPS PERMANENTLY AFTER FIRST DOOR CLICK)
    // ========================================================================
    let hasClickedDoor = false;
    let openedViaKeyboard = false;
    let idleTime = 0;
    let nextNudgeAt = 4.0;

    function resetIdleTimer() {
      if (hasClickedDoor) return;
      idleTime = 0;
      nextNudgeAt = 4.0;
    }

    // ========================================================================
    // CHOREOGRAPHY & PRE-BLURRED BACKDROP (WITH SAFARI / iOS FALLBACK!)
    // ========================================================================
    let seqAge = 0;
    let revealAge = 0;
    let housePausedForBlur = false;
    let doorStage = "idle";
    let revealStage = "hidden";

    const doorPos = new THREE.Vector3(-0.32, 0.52, 0.34);
    const prevDoorPos = new THREE.Vector3(-0.32, 0.52, 0.34);
    let doorRotY = 0.08;
    let doorRotZ = -0.78;

    const seatX = -0.05;
    const seatY = comingSoon.root.position.y + comingSoon.topLedgeY - 0.02;
    const seatZ = 0.05;
    const launchPos = new THREE.Vector3(0.0, -1.45, 0.55);
    const stagePos = new THREE.Vector3(0.0, -1.45, 0.55);
    let stageScale = 0.78;
    let stageRotY = 0;
    let stageRotZ = 0;
    const JUMP_DURATION = 1.02;
    const JUMP_GRAVITY = -10.8;
    let jumpVx = 0;
    let jumpVy0 = 8.0;
    let jumpVz = 0;

    let seatedHopY = 0;
    let seatedHopVy = 0;

    function projectHouseToReveal(worldPt, targetRevealZ) {
      const ndc = worldPt.clone().project(houseCam);
      const dist = revealCam.position.z - targetRevealZ;
      const halfH = Math.tan(THREE.MathUtils.degToRad(revealCam.fov * 0.5)) * dist;
      const halfW = halfH * revealCam.aspect;
      const tCam = dist / Math.max(0.1, revealCam.position.z);
      const centerY = revealCam.position.y + (0.42 - revealCam.position.y) * tCam;
      return new THREE.Vector3(ndc.x * halfW, centerY + ndc.y * halfH, targetRevealZ);
    }

    // Reusable tiny scratch canvas for Safari/iOS pyramid box-blur fallback
    const safariScratch = document.createElement("canvas");
    const safariScratchCtx = safariScratch.getContext("2d");

    function captureBlurredBackdrop() {
      if (!blurCanvas || !blurCtx) return;
      const w = houseEl.clientWidth || global.innerWidth;
      const h = houseEl.clientHeight || global.innerHeight;
      const aspect = w / Math.max(1, h);
      const bw = Math.min(720, Math.max(420, Math.round(w * 0.5)));
      const bh = Math.max(240, Math.round(bw / Math.max(0.38, aspect)));
      blurCanvas.width = bw;
      blurCanvas.height = bh;

      // Render one crisp House frame synchronously before reading the WebGL buffer
      houseRenderer.shadowMap.needsUpdate = true;
      houseRenderer.render(houseScene, houseCam);

      if (supportsCanvasFilter) {
        blurCanvas.classList.remove("css-blur-fallback");
        blurCtx.save();
        blurCtx.fillStyle = "#1d1613";
        blurCtx.fillRect(0, 0, bw, bh);
        blurCtx.filter = "blur(8px) brightness(0.64) saturate(1.06)";
        blurCtx.drawImage(houseRenderer.domElement, -16, -16, bw + 32, bh + 32);
        blurCtx.restore();
      } else {
        // Safari / iOS guaranteed fallback: 2-pass downscale pyramid box-blur + dark scrim + CSS filter
        blurCanvas.classList.add("css-blur-fallback");
        const sw = Math.max(48, Math.round(bw * 0.16));
        const sh = Math.max(48, Math.round(bh * 0.16));
        safariScratch.width = sw;
        safariScratch.height = sh;

        if (safariScratchCtx) {
          safariScratchCtx.imageSmoothingEnabled = true;
          safariScratchCtx.imageSmoothingQuality = "high";
          safariScratchCtx.drawImage(houseRenderer.domElement, 0, 0, sw, sh);

          blurCtx.save();
          blurCtx.imageSmoothingEnabled = true;
          blurCtx.imageSmoothingQuality = "high";
          blurCtx.drawImage(safariScratch, -10, -10, bw + 20, bh + 20);
          // Second softening pass for creamy Gaussian-like blur on iOS
          safariScratchCtx.drawImage(blurCanvas, 0, 0, sw, sh);
          blurCtx.drawImage(safariScratch, -10, -10, bw + 20, bh + 20);
          // Warm dark scrim matching desktop brightness(0.64)
          blurCtx.fillStyle = "rgba(16, 12, 10, 0.36)";
          blurCtx.fillRect(0, 0, bw, bh);
          blurCtx.restore();
        } else {
          blurCtx.drawImage(houseRenderer.domElement, 0, 0, bw, bh);
          blurCtx.fillStyle = "rgba(16, 12, 10, 0.42)";
          blurCtx.fillRect(0, 0, bw, bh);
        }
      }
    }

    function openReducedMotionReveal() {
      hasClickedDoor = true;
      activeFocus = "room";
      panTargetX = 0;
      panVelX = 0;
      sequenceMode = "reveal";
      revealAge = JUMP_DURATION + 0.5;
      revealStage = "seated";

      doorNour.root.visible = false;
      captureBlurredBackdrop();
      housePausedForBlur = true;

      comingSoon.snapToSettled();
      const seatSurf = comingSoon.getSeatSurface();
      stageScale = 0.96;
      stagePos.set(seatSurf.x, seatSurf.y - 0.05, seatZ);
      stageRotY = Math.PI * 2;
      stageRotZ = 0;
      seatedHopY = 0;
      seatedHopVy = 0;

      stageNour.root.scale.setScalar(stageScale);
      stageNour.root.position.copy(stagePos);
      stageNour.root.rotation.set(0, stageRotY, stageRotZ);
      stageNour.root.visible = true;
      stageNour.setExpression("auto");
      stageNour.setState("sit_wait", { force: true });

      document.body.classList.add("is-locked-reveal");
      revealEl.setAttribute("aria-hidden", "false");
    }

    function openDoor(fromKeyboard = false) {
      if (sequenceMode !== "idle") return;
      hasClickedDoor = true;
      openedViaKeyboard = Boolean(fromKeyboard);
      if (prefersReducedMotion) {
        openReducedMotionReveal();
        return;
      }
      startDoorPeekSequence();
    }

    function startDoorPeekSequence() {
      if (sequenceMode !== "idle") return;
      activeFocus = "room";
      panTargetX = 0;
      panVelX = 0;
      sequenceMode = "door_peek";
      seqAge = 0;
      revealAge = 0;
      housePausedForBlur = false;
      doorStage = "creak_peek";
      revealStage = "hidden";

      door.triggerHandleTurn();
      door.setOpenAngle(-0.84);
      cameraShake = prefersReducedMotion ? 0 : 0.35;
      Audio?.playDoorCreak();
      rooActor.triggerCuriousLook();

      doorPos.set(-0.52, 0.56, 0.22);
      prevDoorPos.copy(doorPos);
      doorRotY = 0.12;
      doorRotZ = -0.78;
      doorNour.root.position.copy(doorPos);
      doorNour.root.rotation.set(0, doorRotY, doorRotZ);
      doorNour.root.visible = false;
      doorNour.setExpression("auto");
      doorNour.setState("peek_scared", { force: true });
    }

    function launchSimultaneousJumpAndBlur() {
      sequenceMode = "reveal";
      revealAge = 0;
      revealStage = "spin_jump";

      const mapped = projectHouseToReveal(doorPos, 0.55);
      launchPos.copy(mapped);
      stagePos.copy(mapped);
      stageScale = 0.74;
      stageRotY = doorRotY;
      stageRotZ = 0;
      seatedHopY = 0;
      seatedHopVy = 0;

      const T = JUMP_DURATION;
      jumpVx = (seatX - launchPos.x) / T;
      jumpVz = (seatZ - launchPos.z) / T;
      jumpVy0 = (seatY - launchPos.y - 0.5 * JUMP_GRAVITY * T * T) / T;

      doorNour.root.visible = false;
      captureBlurredBackdrop();
      housePausedForBlur = true;

      stageNour.root.scale.setScalar(stageScale);
      stageNour.root.position.copy(stagePos);
      stageNour.root.rotation.set(0, stageRotY, stageRotZ);
      stageNour.root.visible = true;
      stageNour.setExpression("auto");
      stageNour.setState("spin_jump", { force: true });

      document.body.classList.add("is-locked-reveal");
      revealEl.setAttribute("aria-hidden", "false");
      Audio?.playJumpWhoosh();
      comingSoon.triggerDrop(() => {
        Audio?.playComingSoonDrop();
      });
    }

    function dismissAll() {
      if (sequenceMode === "idle") return;
      sequenceMode = "idle";
      housePausedForBlur = false;
      doorStage = "idle";
      revealStage = "hidden";
      document.body.classList.remove("is-locked-reveal");
      revealEl.setAttribute("aria-hidden", "true");
      comingSoon.hide();
      doorNour.root.visible = false;
      stageNour.root.visible = false;
      door.setOpenAngle(0);
      houseRenderer.shadowMap.needsUpdate = true;

      if (openedViaKeyboard && doorTriggerBtn) {
        openedViaKeyboard = false;
        setTimeout(() => doorTriggerBtn.focus(), 40);
      }
    }

    function updateDoorPeekChoreography(dt, elapsed) {
      const cdt = Math.min(dt, 0.035);
      seqAge += cdt;
      prevDoorPos.copy(doorPos);

      if (seqAge < 2.30) {
        const flinch = seqAge > 1.25 && seqAge < 1.66;
        door.setOpenAngle(flinch ? -0.72 : -0.84);

        const doorClear = Math.abs(door.getOpenAngle()) > 0.46;
        doorNour.root.visible = doorClear;

        const targetX = !doorClear ? -0.52 : (flinch ? -0.44 : -0.14);
        const targetY = 0.56;
        const targetZ = 0.24;
        const targetRotZ = flinch ? -0.68 : -0.78;

        const damp = 1 - Math.exp(-(flinch ? 10 : 5.6) * cdt);
        doorPos.x += (targetX - doorPos.x) * damp;
        doorPos.y += (targetY - doorPos.y) * damp;
        doorPos.z += (targetZ - doorPos.z) * damp;
        doorRotY += (0.12 - doorRotY) * damp;
        doorRotZ += (targetRotZ - doorRotZ) * damp;
      } else if (seqAge < 2.98) {
        doorNour.root.visible = true;
        if (doorStage !== "step_out") {
          doorStage = "step_out";
          door.setOpenAngle(-1.14);
          doorNour.setState("walk", { force: true });
          Audio?.playRooBoop();
        }
        const damp = 1 - Math.exp(-5.4 * cdt);
        doorPos.x += (0.04 - doorPos.x) * damp;
        doorPos.y += (0.04 - doorPos.y) * damp;
        doorPos.z += (0.94 - doorPos.z) * damp;
        doorRotY += (0.05 - doorRotY) * damp;
        doorRotZ += (0 - doorRotZ) * damp;
      } else if (seqAge < 3.30) {
        if (doorStage !== "confident") {
          doorStage = "confident";
          doorNour.setState("confident", { force: true });
        }
        const damp = 1 - Math.exp(-7.5 * cdt);
        doorPos.x += (0.02 - doorPos.x) * damp;
        doorPos.y += (0.04 - doorPos.y) * damp;
        doorPos.z += (0.96 - doorPos.z) * damp;
        doorRotY += (0.02 - doorRotY) * damp;
        doorRotZ += (0 - doorRotZ) * damp;
      } else if (seqAge < 3.65) {
        if (doorStage !== "anticipation") {
          doorStage = "anticipation";
          doorNour.setState("anticipation", { force: true });
        }
        const damp = 1 - Math.exp(-10 * cdt);
        doorPos.x += (0.02 - doorPos.x) * damp;
        doorPos.y += (0.04 - doorPos.y) * damp;
        doorPos.z += (0.96 - doorPos.z) * damp;
      } else {
        launchSimultaneousJumpAndBlur();
        return;
      }

      const invDt = 1 / Math.max(0.008, cdt);
      const vx = (doorPos.x - prevDoorPos.x) * invDt;
      const vy = (doorPos.y - prevDoorPos.y) * invDt;
      const vz = (doorPos.z - prevDoorPos.z) * invDt;

      doorNour.root.position.copy(doorPos);
      doorNour.root.rotation.set(0, doorRotY, doorRotZ);
      doorNour.update(cdt, elapsed, { vx, vy, vz });
    }

    function updateRevealChoreography(dt, elapsed) {
      const cdt = Math.min(dt, 0.035);
      revealAge += cdt;

      let motion = { vx: 0, vy: 0, vz: 0, impactVy: 0 };

      if (revealAge < JUMP_DURATION) {
        const t = revealAge;
        const u = Math.min(1, t / JUMP_DURATION);

        stagePos.x = launchPos.x + jumpVx * t;
        stagePos.y = launchPos.y + jumpVy0 * t + 0.5 * JUMP_GRAVITY * t * t;
        stagePos.z = launchPos.z + jumpVz * t;

        const sEase = 1 - Math.pow(1 - u, 2.2);
        stageScale = 0.74 + (0.96 - 0.74) * sEase;

        const spinEase = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        stageRotY = spinEase * Math.PI * 2;
        stageRotZ = -Math.sin(u * Math.PI) * 0.18;

        motion.vx = jumpVx;
        motion.vy = jumpVy0 + JUMP_GRAVITY * t;
        motion.vz = jumpVz;
      } else {
        if (revealStage !== "seated") {
          revealStage = "seated";
          const landingSpeed = Math.abs(jumpVy0 + JUMP_GRAVITY * JUMP_DURATION);
          motion.impactVy = Math.max(4.5, landingSpeed);
          stageNour.setState("sit_wait", { force: true });
          comingSoon.setSeatedWeight(1.0);
          comingSoon.nudgeTopRow(1.25);
          Audio?.playComingSoonDrop();
        }

        if (seatedHopY > 0.0005 || seatedHopVy > 0.01) {
          comingSoon.setSeatedWeight(0.0);
          seatedHopVy -= 18.5 * cdt;
          seatedHopY += seatedHopVy * cdt;
          motion.vy = seatedHopVy;
          if (seatedHopY <= 0) {
            const hitSpd = Math.abs(seatedHopVy);
            seatedHopY = 0;
            seatedHopVy = 0;
            motion.impactVy = hitSpd;
            comingSoon.setSeatedWeight(1.0);
            comingSoon.nudgeTopRow(0.95);
          }
        } else {
          comingSoon.setSeatedWeight(1.0);
        }

        const seatSurf = comingSoon.getSeatSurface();
        const targetSeatX = seatSurf.x;
        const targetSeatY = seatSurf.y - 0.05 + seatedHopY;
        const targetSeatTilt = seatedHopY > 0.05 ? 0 : seatSurf.tiltZ * 0.72;

        const damp = 1 - Math.exp(-16 * cdt);
        stagePos.x += (targetSeatX - stagePos.x) * damp;
        stagePos.y += (targetSeatY - stagePos.y) * damp;
        stagePos.z += (seatZ - stagePos.z) * damp;
        stageScale += (0.96 - stageScale) * damp;
        stageRotY += (Math.PI * 2 - stageRotY) * damp;
        stageRotZ += (targetSeatTilt - stageRotZ) * damp;
      }

      stageNour.root.scale.setScalar(stageScale);
      stageNour.root.position.copy(stagePos);
      stageNour.root.rotation.set(0, stageRotY, stageRotZ);
      stageNour.update(cdt, elapsed, motion);
    }

    // ========================================================================
    // RESPONSIVE HOUSE CAMERA + CLAMPED HORIZONTAL SWIPE-TO-PAN ON MOBILE!
    // ========================================================================
    const FOCUS_TARGETS = {
      room: { lookX: 0, lookY: 2.15, dist: 10.6, minWidth: 11.4 },
      yale: { lookX: -4.52, lookY: 3.58, dist: 3.1, minWidth: 2.05 },
      asren: { lookX: -2.48, lookY: 3.35, dist: 2.95, minWidth: 2.25 },
      nasa: { lookX: -3.45, lookY: 1.66, dist: 3.2, minWidth: 2.95 },
    };

    let activeFocus = "room";
    let pointerNX = 0;
    let pointerNY = 0;
    let curLookX = 0, curLookY = 2.15, curDist = 10.6;
    let cameraShake = 0;

    // Mobile horizontal swipe pan state (starts centered on the wooden door at 0!)
    let panTargetX = 0;
    let curPanX = 0;
    let panVelX = 0;

    function getViewportAspect() {
      const w = houseEl.clientWidth || global.innerWidth;
      const h = houseEl.clientHeight || global.innerHeight;
      return w / Math.max(1, h);
    }

    function getRoomDist() {
      const aspect = getViewportAspect();
      // Desktop widescreen: show full foyer wall at once; Portrait/phone: cozy close door framing + swipe pan!
      if (aspect >= 1.35) {
        return aspect < 1.66 ? 10.6 * (1.72 / Math.max(1.35, aspect)) : 10.6;
      }
      // Portrait tablet & phone: keep door + KNOCK KNOCK sign huge & crisp!
      return aspect < 0.62 ? 12.6 : 12.0;
    }

    function getResponsiveDist(focusKey, target) {
      if (focusKey === "room") return getRoomDist();
      const aspect = getViewportAspect();
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(houseCam.fov * 0.5));
      const neededForWidth = (target.minWidth * 0.5) / Math.max(0.05, tanHalfFov * aspect);
      return Math.max(target.dist, neededForWidth);
    }

    // Strict wall-edge-safe horizontal pan limit so room walls NEVER reveal void!
    function getMaxPanX() {
      const aspect = getViewportAspect();
      const dist = getRoomDist();
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(houseCam.fov * 0.5));
      const visHalfW = tanHalfFov * dist * aspect;
      const contentHalfReach = 6.25; // Comfortably reaches Yale (-5.35) and Smart Checkpoints (+5.75)
      const wallSafeHalf = Math.max(0, 13.4 - visHalfW); // Wall spans [-14, +14]
      const rawMax = Math.min(Math.max(0, contentHalfReach - visHalfW), wallSafeHalf);
      return rawMax < 0.45 ? 0 : rawMax;
    }

    // ========================================================================
    // POINTER INTERACTIONS: STRICT SWIPE-VS-TAP SEPARATION + LETTER STRETCHING
    // ========================================================================
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const letterDragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const dragIntersectPt = new THREE.Vector3();
    const houseDom = houseRenderer.domElement;
    const revealDom = revealRenderer.domElement;
    let lastHoverCheck = 0;
    let suppressNextRevealClick = false;
    let suppressNextHouseClick = false;

    const SWIPE_THRESHOLD_PX = 10;
    const swipe = {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastTime: 0,
      isSwipe: false,
    };

    function pointerToRevealPlane(clientX, clientY) {
      const rect = revealDom.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, revealCam);
      return raycaster.ray.intersectPlane(letterDragPlane, dragIntersectPt) ? dragIntersectPt : null;
    }

    // Swipe-to-pan pointerdown on House canvas
    houseDom.addEventListener("pointerdown", (e) => {
      resetIdleTimer();
      if (sequenceMode !== "idle") return;
      swipe.active = true;
      swipe.pointerId = e.pointerId;
      swipe.startX = e.clientX;
      swipe.startY = e.clientY;
      swipe.lastX = e.clientX;
      swipe.lastTime = performance.now();
      swipe.isSwipe = false;
      panVelX = 0;
    });

    revealDom.addEventListener("pointerdown", (e) => {
      if (sequenceMode !== "reveal") return;
      const rect = revealDom.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, revealCam);

      if (raycaster.intersectObject(nourHitProxy, false).length) {
        return;
      }

      const letterHits = raycaster.intersectObjects(comingSoon.hitMeshes, false);
      if (letterHits.length) {
        const idx = letterHits[0].object.userData.letterIdx;
        const pt = pointerToRevealPlane(e.clientX, e.clientY);
        if (pt && comingSoon.startDrag(idx, pt.x, pt.y)) {
          suppressNextRevealClick = true;
          revealDom.style.cursor = "grabbing";
          try {
            revealDom.setPointerCapture(e.pointerId);
          } catch (_) {}
          stageNour.setExpression(idx === comingSoon.SEAT_IDX ? "surprised" : "curious");
        }
      }
    });

    function finishLetterDrag() {
      if (!comingSoon.isDragging()) return;
      const res = comingSoon.endDrag();
      revealDom.style.cursor = "grab";
      stageNour.setExpression("auto");

      if (res) {
        const power = Math.max(0.45, Math.min(1.6, res.stretchMag));
        Audio?.playElasticBoing(power);
        if (res.wasSeatLetter && res.stretchMag > 0.30 && revealStage === "seated") {
          seatedHopVy = Math.min(6.0, 2.8 + res.stretchMag * 2.1);
          stageNour.setState("celebrate", { force: true, returnTo: "sit_wait" });
        }
      }
      setTimeout(() => {
        suppressNextRevealClick = false;
      }, 60);
    }

    function finishHouseSwipe(e) {
      if (!swipe.active) return;
      if (e && swipe.pointerId !== null && e.pointerId !== swipe.pointerId) return;
      const wasSwipe = swipe.isSwipe;
      swipe.active = false;
      swipe.pointerId = null;
      swipe.isSwipe = false;

      if (wasSwipe) {
        // Strictly block any synthetic click after a swipe so swiping NEVER opens door/awards/car!
        suppressNextHouseClick = true;
        houseDom.style.cursor = "default";
        setTimeout(() => {
          suppressNextHouseClick = false;
        }, 160);
      }
    }

    global.addEventListener("pointerup", (e) => {
      finishLetterDrag();
      finishHouseSwipe(e);
    });
    global.addEventListener("pointercancel", (e) => {
      finishLetterDrag();
      finishHouseSwipe(e);
    });

    global.addEventListener("pointermove", (e) => {
      pointerNX = (e.clientX / Math.max(1, global.innerWidth)) * 2 - 1;
      pointerNY = (e.clientY / Math.max(1, global.innerHeight)) * 2 - 1;

      if (sequenceMode !== "idle") {
        global.NourCharacter.lookAtNDC(pointerNX, pointerNY);
      }

      // 1. Live horizontal swipe panning on narrow viewports (clamped to wall!)
      if (swipe.active && e.pointerId === swipe.pointerId && sequenceMode === "idle") {
        const totalDist = Math.hypot(e.clientX - swipe.startX, e.clientY - swipe.startY);
        if (!swipe.isSwipe && totalDist >= SWIPE_THRESHOLD_PX) {
          swipe.isSwipe = true;
        }
        if (swipe.isSwipe) {
          const maxPan = getMaxPanX();
          if (maxPan > 0 && activeFocus === "room") {
            const nowT = performance.now();
            const dtMs = Math.max(8, nowT - swipe.lastTime);
            const dxPx = e.clientX - swipe.lastX;
            const w = houseEl.clientWidth || global.innerWidth;
            const aspect = getViewportAspect();
            const visW = 2 * Math.tan(THREE.MathUtils.degToRad(houseCam.fov * 0.5)) * getRoomDist() * aspect;
            const worldDx = -(dxPx / Math.max(1, w)) * visW * 1.15;

            panTargetX = Math.max(-maxPan, Math.min(maxPan, panTargetX + worldDx));
            const instVel = (worldDx / dtMs) * 1000;
            panVelX = panVelX * 0.55 + Math.max(-14, Math.min(14, instVel)) * 0.45;
            houseDom.style.cursor = "grabbing";
          }
          swipe.lastX = e.clientX;
          swipe.lastTime = performance.now();
          return;
        }
      }

      // 2. Live 60fps elastic letter stretch tracking while dragging!
      if (sequenceMode === "reveal" && comingSoon.isDragging()) {
        const pt = pointerToRevealPlane(e.clientX, e.clientY);
        if (pt) comingSoon.dragTo(pt.x, pt.y);
        return;
      }

      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;

      if (sequenceMode === "reveal") {
        const rect = revealDom.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, revealCam);

        if (raycaster.intersectObject(nourHitProxy, false).length) {
          comingSoon.setHoveredLetter(-1);
          revealDom.style.cursor = "pointer";
          return;
        }
        const letterHits = raycaster.intersectObjects(comingSoon.hitMeshes, false);
        if (letterHits.length) {
          comingSoon.setHoveredLetter(letterHits[0].object.userData.letterIdx);
          revealDom.style.cursor = "grab";
        } else {
          comingSoon.setHoveredLetter(-1);
          revealDom.style.cursor = "default";
        }
        return;
      }

      const rect = houseDom.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, houseCam);

      const hits = raycaster.intersectObjects(hitProxies, false);
      const comp = hits.length ? hits[0].object.userData.comp : null;

      const isClickableWallPaint =
        (comp === "zij" && sprayedZij.hasLink()) ||
        (comp === "sc" && sprayedSc.hasLink()) ||
        (comp === "carkaroo" && sprayedCarkaroo.hasLink());
      const interactiveComp =
        comp === "zij" || comp === "sc" || comp === "carkaroo"
          ? (isClickableWallPaint ? comp : null)
          : comp;

      door.setHovered(interactiveComp === "door" && sequenceMode === "idle");
      yaleAward.setHovered(interactiveComp === "yale");
      asrenAward.setHovered(interactiveComp === "asren");
      nasaAward.setHovered(interactiveComp === "nasa");
      sprayedZij.setHovered(interactiveComp === "zij");
      sprayedSc.setHovered(interactiveComp === "sc");
      rooActor.setHovered(interactiveComp === "roo");
      houseDom.style.cursor = interactiveComp ? "pointer" : "default";
    });

    houseDom.addEventListener("click", (e) => {
      if (suppressNextHouseClick) {
        suppressNextHouseClick = false;
        return;
      }
      if (sequenceMode === "reveal") return;
      resetIdleTimer();

      const rect = houseDom.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, houseCam);

      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length) {
        const comp = hits[0].object.userData.comp;

        if (comp === "door") {
          if (sequenceMode === "idle") openDoor(false);
          return;
        }
        if (sequenceMode === "door_peek") {
          dismissAll();
          return;
        }
        if (comp === "yale" || comp === "asren" || comp === "nasa") {
          if (comp === "yale") yaleAward.triggerReact();
          if (comp === "asren") asrenAward.triggerReact();
          if (comp === "nasa") nasaAward.triggerReact();
          activeFocus = activeFocus === comp ? "room" : comp;
          return;
        }
        if (comp === "zij") {
          if (sprayedZij.hasLink()) {
            sprayedZij.openLink();
            return;
          }
        } else if (comp === "sc") {
          if (sprayedSc.hasLink()) {
            sprayedSc.openLink();
            return;
          }
        } else if (comp === "carkaroo") {
          if (sprayedCarkaroo.hasLink()) {
            sprayedCarkaroo.openLink();
            return;
          }
        } else if (comp === "roo") {
          activeFocus = "room";
          Audio?.playRooBoop();
          rooActor.triggerBoop();
          return;
        }
      }

      if (sequenceMode === "door_peek") {
        dismissAll();
        return;
      }

      if (activeFocus !== "room") {
        activeFocus = "room";
        return;
      }

      const floorHits = raycaster.intersectObject(shell.floor, false);
      if (floorHits.length) {
        const pt = floorHits[0].point;
        if (pt.x > 1.35 && pt.z > 0.65 && pt.z < 3.2) {
          rooActor.driveTo(pt.x, pt.z);
        }
      }
    });

    revealDom.addEventListener("click", (e) => {
      if (sequenceMode !== "reveal") return;
      if (suppressNextRevealClick) {
        suppressNextRevealClick = false;
        return;
      }

      const rect = revealDom.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, revealCam);

      const hits = raycaster.intersectObject(nourHitProxy, false);
      if (hits.length) {
        Audio?.playRooBoop();
        stageNour.setState("celebrate", { force: true, returnTo: revealStage === "seated" ? "sit_wait" : "happy" });
        if (revealStage === "seated") {
          seatedHopVy = 4.55;
          comingSoon.setSeatedWeight(0.0);
        }
        return;
      }

      const letterHits = raycaster.intersectObjects(comingSoon.hitMeshes, false);
      if (letterHits.length) {
        Audio?.playElasticBoing(0.65);
        comingSoon.nudgeTopRow(0.55);
        return;
      }

      dismissAll();
    });

    // Keyboard-accessible door activation (Tab to #door-trigger, Enter or Space to open!)
    if (doorTriggerBtn) {
      doorTriggerBtn.addEventListener("click", () => {
        if (sequenceMode === "idle") {
          openDoor(true);
        }
      });
    }

    global.addEventListener("keydown", (e) => {
      resetIdleTimer();
      if (e.key === "Escape") {
        if (sequenceMode !== "idle") dismissAll();
        else activeFocus = "room";
      }
    });

    // ========================================================================
    // RESIZE, ADAPTIVE DPR & RENDER LOOP
    // ========================================================================
    function applyDpr(nextDpr) {
      currentDpr = nextDpr;
      houseRenderer.setPixelRatio(currentDpr);
      revealRenderer.setPixelRatio(currentDpr);
      const w = houseEl.clientWidth || global.innerWidth;
      const h = houseEl.clientHeight || global.innerHeight;
      houseRenderer.setSize(w, h, false);
      revealRenderer.setSize(w, h, false);
    }

    function resize() {
      const w = houseEl.clientWidth || global.innerWidth;
      const h = houseEl.clientHeight || global.innerHeight;
      const aspect = w / Math.max(1, h);

      dprCeiling = computeIdealDpr();
      if (currentDpr > dprCeiling) currentDpr = dprCeiling;
      houseRenderer.setPixelRatio(currentDpr);
      revealRenderer.setPixelRatio(currentDpr);

      houseCam.aspect = aspect;
      houseCam.updateProjectionMatrix();
      houseRenderer.setSize(w, h, false);

      revealCam.aspect = aspect;
      revealCam.updateProjectionMatrix();
      revealRenderer.setSize(w, h, false);

      // Fit full 3D "COMING SOON" cleanly at 1440x900, 768x1024 AND 375x812!
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(revealCam.fov * 0.5));
      const revDistForWidth = 3.85 / Math.max(0.05, tanHalfFov * Math.max(0.40, aspect));
      const revDist = Math.max(10.6, revDistForWidth);
      revealCam.position.set(0, 0.78, revDist);
      revealCam.lookAt(0, 0.42, 0);

      // Re-clamp horizontal pan on viewport resize
      const maxPan = getMaxPanX();
      panTargetX = Math.max(-maxPan, Math.min(maxPan, panTargetX));
      curPanX = Math.max(-maxPan, Math.min(maxPan, curPanX));

      houseRenderer.shadowMap.needsUpdate = true;
      if (sequenceMode === "reveal") {
        captureBlurredBackdrop();
      }
    }

    global.addEventListener("resize", resize);
    resize();

    let last = performance.now();
    let elapsed = 0;
    let shadowTick = 0;

    // Automatic FPS monitor: lowers DPR smoothly only if sustained FPS < 34
    let fpsFrames = 0;
    let fpsWindow = 0;
    let lowFpsStrikes = 0;

    function animate(now) {
      requestAnimationFrame(animate);
      if (document.hidden) {
        last = now;
        return;
      }
      const rawDt = Math.max(0.001, (now - last) / 1000);
      const dt = Math.min(0.04, rawDt);
      last = now;
      elapsed += dt;

      // Rolling adaptive DPR downscaler
      if (rawDt < 0.25) {
        fpsFrames++;
        fpsWindow += rawDt;
        if (fpsWindow >= 1.5) {
          const avgFps = fpsFrames / fpsWindow;
          if (avgFps < 34 && currentDpr > 1.0) {
            lowFpsStrikes++;
            if (lowFpsStrikes >= 2) {
              applyDpr(Math.max(1.0, +(currentDpr - 0.25).toFixed(2)));
              lowFpsStrikes = 0;
            }
          } else if (avgFps >= 45) {
            lowFpsStrikes = 0;
          }
          fpsFrames = 0;
          fpsWindow = 0;
        }
      }

      // 4-second subtle idle nudge on door handle/knocker/sign + sconce lamp flicker
      if (!hasClickedDoor && !prefersReducedMotion && sequenceMode === "idle" && activeFocus === "room") {
        idleTime += dt;
        if (idleTime >= nextNudgeAt) {
          door.triggerIdleNudge();
          shell.triggerLampFlicker();
          nextNudgeAt = idleTime + 5.8;
        }
      }

      // Render House Scene ONLY when visible (0% GPU cost while reveal is open!)
      if (!housePausedForBlur) {
        shell.update(dt);
        door.update(dt, elapsed);
        yaleAward.update(dt, elapsed);
        asrenAward.update(dt, elapsed);
        nasaAward.update(dt, elapsed);
        sprayedZij.update(dt);
        sprayedSc.update(dt);
        rooActor.update(dt, elapsed);

        if (sequenceMode === "door_peek") {
          updateDoorPeekChoreography(dt, elapsed);
        }

        // Smooth light flick inertia + clamped horizontal pan easing on narrow screens
        const maxPan = getMaxPanX();
        if (maxPan > 0 && activeFocus === "room" && sequenceMode === "idle") {
          if (!swipe.active && Math.abs(panVelX) > 0.02) {
            panTargetX += panVelX * dt;
            panVelX *= Math.exp(-5.5 * dt);
            if (panTargetX < -maxPan) {
              panTargetX = -maxPan;
              panVelX = 0;
            } else if (panTargetX > maxPan) {
              panTargetX = maxPan;
              panVelX = 0;
            }
          }
          curPanX += (panTargetX - curPanX) * (1 - Math.exp(-9.5 * dt));
        } else {
          panVelX = 0;
          curPanX += (0 - curPanX) * (1 - Math.exp(-7.5 * dt));
        }

        shadowTick++;
        const doorMoving = Math.abs(door.getOpenAngle()) > 0.01;
        const rooMoving =
          Math.abs(rooActor.state.speed) > 0.015 ||
          rooActor.state.mode === "excited_hop";
        if (sequenceMode === "door_peek" || doorMoving) {
          if (shadowTick % 2 === 0) houseRenderer.shadowMap.needsUpdate = true;
        } else if (rooMoving) {
          if (shadowTick % 3 === 0) houseRenderer.shadowMap.needsUpdate = true;
        }

        const target = FOCUS_TARGETS[activeFocus] || FOCUS_TARGETS.room;
        const tDist = getResponsiveDist(activeFocus, target);
        const tLookX = activeFocus === "room" ? curPanX : target.lookX;
        const damp = 1 - Math.exp(-5.8 * dt);

        curLookX += (tLookX - curLookX) * damp;
        curLookY += (target.lookY - curLookY) * damp;
        curDist += (tDist - curDist) * damp;

        let shakeX = 0, shakeY = 0;
        if (cameraShake > 0.005 && !prefersReducedMotion) {
          cameraShake *= Math.exp(-7 * dt);
          shakeX = Math.sin(elapsed * 58) * 0.04 * cameraShake;
          shakeY = Math.cos(elapsed * 52) * 0.02 * cameraShake;
        }

        houseCam.position.set(curLookX + shakeX, curLookY + 0.35 + shakeY, curDist);
        houseCam.lookAt(curLookX, curLookY, 0.15);
        houseRenderer.render(houseScene, houseCam);
      }

      // Render Foreground 3D COMING SOON + Little Nour ONLY during reveal!
      if (sequenceMode === "reveal") {
        comingSoon.update(dt);
        updateRevealChoreography(dt, elapsed);
        revealRenderer.render(revealScene, revealCam);
      }
    }

    requestAnimationFrame(animate);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPortfolioHouse);
  } else {
    initPortfolioHouse();
  }
})(window);
