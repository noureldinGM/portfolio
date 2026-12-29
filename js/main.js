/* ============================================================================
 * NOUR MOHAMED — OPTIMIZED 3D HOUSE + DOORWAY PEEK -> SIMULTANEOUS JUMP, BLUR
 * & 3D COMING SOON CATCH WITH PHYSICS-DRIVEN LITTLE NOUR
 * Performance-engineered for locked 60 FPS:
 *   - Smart DPR cap (<= 1.25) & 1024/512 PCFShadowMap
 *   - Single-renderer execution: pauses House WebGL loop once CSS blur settles
 *   - Throttled O(1) invisible hit-proxy raycasting
 *   - Static front-facing architectural room camera (zero dizzy void edges!)
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  function initPortfolioHouse() {
    const houseEl = document.getElementById("house-stage");
    const blurCanvas = document.getElementById("blur-backdrop");
    const blurCtx = blurCanvas ? blurCanvas.getContext("2d") : null;
    const revealEl = document.getElementById("reveal-stage");
    if (!houseEl || !revealEl || typeof THREE === "undefined") return;

    const PC = global.PortfolioComponents;
    const Audio = global.PortfolioAudio;

    // Smart adaptive DPR keeps crisp MSAA edges while slashing GPU pixel fill cost!
    const rawDpr = window.devicePixelRatio || 1;
    const SMART_DPR = window.innerWidth >= 1280 ? Math.min(rawDpr, 1.0) : Math.min(rawDpr, 1.15);

    // ========================================================================
    // SCENE 1: COZY DARKENED 3D HOUSE FOYER (STATIC FRAMING — ZERO VOID!)
    // ========================================================================
    const houseScene = new THREE.Scene();
    houseScene.background = col(0x231b18);

    const houseCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 60);
    const houseRenderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    houseRenderer.setPixelRatio(SMART_DPR);
    houseRenderer.shadowMap.enabled = true;
    houseRenderer.shadowMap.type = THREE.PCFShadowMap;
    houseRenderer.shadowMap.autoUpdate = false; // Manual throttled shadow updates -> huge FPS boost!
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
    sunKey.shadow.mapSize.width = 512;
    sunKey.shadow.mapSize.height = 512;
    sunKey.shadow.camera.near = 1;
    sunKey.shadow.camera.far = 24;
    sunKey.shadow.camera.left = -7.8;
    sunKey.shadow.camera.right = 7.8;
    sunKey.shadow.camera.top = 6.0;
    sunKey.shadow.camera.bottom = -1.2;
    sunKey.shadow.bias = -0.0008;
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

    // 2. Center Handcrafted Chestnut-Walnut Wooden Front Door (Hinged & Openable!)
    const door = PC.createHouseDoor({ width: 1.86, height: 3.28 });
    houseScene.add(door.root);

    // Little Nour inside the House Doorway (hidden when door is closed -> 0 draw cost!)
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

    // 4. Right Wall — Pure Spray-Painted Zij, Smart Checkpoints & Carkaroo Murals
    //    (inert matte paint on the wall; set `href` later to activate any of them as a link!)
    const sprayedZij = PC.createSprayedZijMural({ size: 1.98, href: null });
    sprayedZij.root.position.set(2.52, 3.62, 0);
    houseScene.add(sprayedZij.root);

    const sprayedSc = PC.createSprayedSmartCheckpointsMural({ size: 1.92, href: null });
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
    // Trim tiny internal PCB/wire shadow casters on Roo (keep shadows on major plates/wheels!)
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
      makeHitBox(2.15, 3.48, 0.42, 0, 1.74, 0.14, "door"),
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

    const revealRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    revealRenderer.setPixelRatio(SMART_DPR);
    revealRenderer.shadowMap.enabled = true;
    revealRenderer.shadowMap.type = THREE.PCFShadowMap;
    revealRenderer.outputEncoding = THREE.sRGBEncoding;
    revealRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    revealRenderer.toneMappingExposure = 1.04;
    revealEl.innerHTML = "";
    revealEl.appendChild(revealRenderer.domElement);

    revealScene.environment = global.Portfolio3D.buildStudioEnvMap(revealRenderer);

    // Crisp designer-toy studio lighting for Little Nour & 3D COMING SOON
    revealScene.add(new THREE.HemisphereLight(col(0xfff7e8), col(0x1f283d), 0.76));

    const toyKey = new THREE.DirectionalLight(col(0xfff5e4), 1.40);
    toyKey.position.set(4.2, 7.6, 6.8);
    toyKey.castShadow = true;
    toyKey.shadow.mapSize.width = 512;
    toyKey.shadow.mapSize.height = 512;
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

    // Foreground Little Nour (seamlessly catches the doorway launch mid-air!)
    const stageNour = PC.createNourCharacter({ scale: 0.96 });
    stageNour.root.visible = false;
    revealScene.add(stageNour.root);

    const nourHitProxy = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.95, 0.9), hitMat);
    nourHitProxy.position.y = 0.95;
    stageNour.root.add(nourHitProxy);

    // Unified Reusable Portfolio Character Controller API (controls whichever rig is active!)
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
    // CINEMATIC DOOR-PEEK -> SIMULTANEOUS JUMP + BLUR + 3D COMING SOON CATCH!
    //   Phase A (0.00s - 3.65s inside crisp House):
    //     0.00s - 2.25s: Wooden door creaks slightly ajar; STRICTLY ONLY Little
    //                    Nour's head (glasses, curly hair, scared expression +
    //                    sweat drop!) peeks nervously around the door edge with
    //                    a cute startled flinch back behind the door!
    //     2.25s - 3.25s: Courage builds (shy -> walk -> confident)! Door opens
    //                    wider as he walks out onto the welcome mat with real
    //                    step physics and strikes his confident Spider-Man pose!
    //     3.25s - 3.65s: Coiled real-physics Pixar anticipation squat!
    //   Phase B (3.65s+ simultaneous handoff to foreground 3D stage):
    //     3.65s:         Exact screen-projected handoff from welcome mat into
    //                    mid-air launch AT THE EXACT MOMENT the House smoothly
    //                    blurs & 3D COMING SOON drops from the sky!
    //     3.65s - 4.67s: Real Newtonian ballistic arc + silky 360° mid-air spin
    //                    (staying 100% inside the top viewport border)!
    //     4.67s+:        Weighted physics touchdown atop 3D 'M' -> glasses hop,
    //                    3D letter spring cushion bounce -> seated sit_wait!
    // ========================================================================
    let seqAge = 0;
    let revealAge = 0;
    let housePausedForBlur = false;
    let doorStage = "idle";
    let revealStage = "hidden";

    // Doorway character physics state
    const doorPos = new THREE.Vector3(-0.32, 0.52, 0.34);
    const prevDoorPos = new THREE.Vector3(-0.32, 0.52, 0.34);
    let doorRotY = 0.08;
    let doorRotZ = -0.78;

    // Foreground ballistic jump & seated hop physics state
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

    // Interactive seated mini-hop physics (when clicking Little Nour!)
    let seatedHopY = 0;
    let seatedHopVy = 0;

    // Project a world point from houseCam to exact screen-matched world point in revealCam!
    function projectHouseToReveal(worldPt, targetRevealZ) {
      const ndc = worldPt.clone().project(houseCam);
      const dist = revealCam.position.z - targetRevealZ;
      const halfH = Math.tan(THREE.MathUtils.degToRad(revealCam.fov * 0.5)) * dist;
      const halfW = halfH * revealCam.aspect;
      // Reveal cam looks slightly down from y=0.78 to y=0.42; interpolate center Y at targetRevealZ
      const tCam = dist / Math.max(0.1, revealCam.position.z);
      const centerY = revealCam.position.y + (0.42 - revealCam.position.y) * tCam;
      return new THREE.Vector3(
        ndc.x * halfW,
        centerY + ndc.y * halfH,
        targetRevealZ
      );
    }

    function startDoorPeekSequence() {
      if (sequenceMode !== "idle") return;
      activeFocus = "room";
      sequenceMode = "door_peek";
      seqAge = 0;
      revealAge = 0;
      housePausedForBlur = false;
      doorStage = "creak_peek";
      revealStage = "hidden";

      door.triggerHandleTurn();
      door.setOpenAngle(-0.84); // Gently cracks wooden door ajar (~48 deg outward)!
      cameraShake = 0.35;
      Audio?.playDoorCreak();
      rooActor.triggerCuriousLook();

      // Keep Little Nour hidden inside the doorway until the wooden door has swung
      // clear of z = 0.24 so he NEVER clips through the front face of the closed door!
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

    // Capture a single zero-cost pre-blurred foyer snapshot onto #blur-backdrop
    // so the Coming Soon reveal runs with 0% House GPU cost and 0 live CSS blur!
    function captureBlurredBackdrop() {
      if (!blurCanvas || !blurCtx) return;
      const w = houseEl.clientWidth || window.innerWidth;
      const h = houseEl.clientHeight || window.innerHeight;
      const aspect = w / Math.max(1, h);
      const bw = Math.min(720, Math.max(480, Math.round(w * 0.5)));
      const bh = Math.max(270, Math.round(bw / Math.max(0.4, aspect)));
      blurCanvas.width = bw;
      blurCanvas.height = bh;

      // Render one crisp House frame synchronously right before reading the WebGL buffer
      houseRenderer.shadowMap.needsUpdate = true;
      houseRenderer.render(houseScene, houseCam);

      blurCtx.save();
      blurCtx.fillStyle = "#1d1613";
      blurCtx.fillRect(0, 0, bw, bh);
      blurCtx.filter = "blur(8px) brightness(0.64) saturate(1.06)";
      // Draw with slight overscan so blur edges never vignette dark
      blurCtx.drawImage(houseRenderer.domElement, -16, -16, bw + 32, bh + 32);
      blurCtx.restore();
    }

    function launchSimultaneousJumpAndBlur() {
      sequenceMode = "reveal";
      revealAge = 0;
      revealStage = "spin_jump";

      // Screen-matched handoff from doorNour on the welcome mat -> stageNour mid-launch!
      const mapped = projectHouseToReveal(doorPos, 0.55);
      launchPos.copy(mapped);
      stagePos.copy(mapped);
      stageScale = 0.74;
      stageRotY = doorRotY;
      stageRotZ = 0;
      seatedHopY = 0;
      seatedHopVy = 0;

      // Exact Newtonian ballistic launch velocity so he lands dead-on top of 3D 'M'!
      const T = JUMP_DURATION;
      jumpVx = (seatX - launchPos.x) / T;
      jumpVz = (seatZ - launchPos.z) / T;
      jumpVy0 = (seatY - launchPos.y - 0.5 * JUMP_GRAVITY * T * T) / T;

      doorNour.root.visible = false;
      // Snapshot & pre-blur the foyer ONCE, then freeze House GPU rendering immediately!
      captureBlurredBackdrop();
      housePausedForBlur = true;

      stageNour.root.scale.setScalar(stageScale);
      stageNour.root.position.copy(stagePos);
      stageNour.root.rotation.set(0, stageRotY, stageRotZ);
      stageNour.root.visible = true;
      stageNour.setExpression("auto");
      stageNour.setState("spin_jump", { force: true });

      // AT THE EXACT SAME TIME: fade in blurred snapshot + drop 3D COMING SOON!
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
      door.setOpenAngle(0); // Gently close the wooden front door!
      houseRenderer.shadowMap.needsUpdate = true;
    }

    function updateDoorPeekChoreography(dt, elapsed) {
      const cdt = Math.min(dt, 0.035);
      seqAge += cdt;
      prevDoorPos.copy(doorPos);

      if (seqAge < 2.30) {
        // STAGE 1: DOOR SLIGHTLY AJAR -> STRICTLY HEAD-ONLY SCARED PEEK + STARTLED FLINCH!
        const flinch = seqAge > 1.25 && seqAge < 1.66;
        door.setOpenAngle(flinch ? -0.72 : -0.84);

        // Only reveal Little Nour inside the doorway once the door leaf has physically
        // swung clear past z = 0.45 (~26 deg open) -> ZERO front-of-door clipping!
        const doorClear = Math.abs(door.getOpenAngle()) > 0.46;
        doorNour.root.visible = doorClear;

        // Body stays physically occluded behind the solid wooden door (z = 0.24),
        // while ONLY his tilted head + glasses + scared face + sweat drop peek out!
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
        // STAGE 2: COURAGE BUILDS! DOOR OPENS WIDER & HE WALKS OUT ONTO THE WELCOME MAT!
        if (doorStage !== "step_out") {
          doorStage = "step_out";
          door.setOpenAngle(-1.14); // Swings wider smoothly so he walks right out!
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
        // STAGE 3: CONFIDENT SPIDER-MAN PJ HERO POSE ON THE WELCOME MAT!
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
        // STAGE 4: REAL-PHYSICS PIXAR ANTICIPATION SQUAT BEFORE LAUNCH!
        if (doorStage !== "anticipation") {
          doorStage = "anticipation";
          doorNour.setState("anticipation", { force: true });
        }
        const damp = 1 - Math.exp(-10 * cdt);
        doorPos.x += (0.02 - doorPos.x) * damp;
        doorPos.y += (0.04 - doorPos.y) * damp;
        doorPos.z += (0.96 - doorPos.z) * damp;
      } else {
        // STAGE 5: SIMULTANEOUS BALLISTIC LAUNCH + HOUSE BLUR + 3D COMING SOON DROP!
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
        // REAL NEWTONIAN BALLISTIC SPIN-JUMP ARC + SEAMLESS SCALE BLOSSOM!
        const t = revealAge;
        const u = Math.min(1, t / JUMP_DURATION);

        stagePos.x = launchPos.x + jumpVx * t;
        stagePos.y = launchPos.y + jumpVy0 * t + 0.5 * JUMP_GRAVITY * t * t;
        stagePos.z = launchPos.z + jumpVz * t;

        // Smoothly grow from doorway scale (0.74) to foreground hero scale (0.96)
        const sEase = 1 - Math.pow(1 - u, 2.2);
        stageScale = 0.74 + (0.96 - 0.74) * sEase;

        // Silky-smooth full 360-degree celebratory spin in mid-air!
        const spinEase = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        stageRotY = spinEase * Math.PI * 2;
        stageRotZ = -Math.sin(u * Math.PI) * 0.18;

        motion.vx = jumpVx;
        motion.vy = jumpVy0 + JUMP_GRAVITY * t;
        motion.vz = jumpVz;
      } else {
        // WEIGHTED REAL-PHYSICS TOUCHDOWN + CONTINUOUS 'M' COMPRESSION + SEATED SIT_WAIT!
        if (revealStage !== "seated") {
          revealStage = "seated";
          const landingSpeed = Math.abs(jumpVy0 + JUMP_GRAVITY * JUMP_DURATION);
          motion.impactVy = Math.max(4.5, landingSpeed);
          stageNour.setState("sit_wait", { force: true });
          comingSoon.setSeatedWeight(1.0); // Continuous physical weight compresses 'M'!
          comingSoon.nudgeTopRow(1.25);    // Juicy initial touchdown squash impulse!
          Audio?.playComingSoonDrop();
        }

        // Real gravity physics for interactive click / stretch-catapult mini-hops while seated!
        if (seatedHopY > 0.0005 || seatedHopVy > 0.01) {
          comingSoon.setSeatedWeight(0.0); // Weight lifts -> 'M' springs back tall!
          seatedHopVy -= 18.5 * cdt;
          seatedHopY += seatedHopVy * cdt;
          motion.vy = seatedHopVy;
          if (seatedHopY <= 0) {
            const hitSpd = Math.abs(seatedHopVy);
            seatedHopY = 0;
            seatedHopVy = 0;
            motion.impactVy = hitSpd;
            comingSoon.setSeatedWeight(1.0); // Weight back on 'M' -> squishes down!
            comingSoon.nudgeTopRow(0.95);
          }
        } else {
          comingSoon.setSeatedWeight(1.0);
        }

        // Ride the LIVE physical top surface of 'M' (compression, rebound & user stretching!)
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
    // STATIC ARCHITECTURAL HOUSE CAMERA (Zero Dizzy Void Swinging!)
    // ========================================================================
    const FOCUS_TARGETS = {
      room: { lookX: 0, lookY: 2.15, dist: 10.6 },
      yale: { lookX: -4.52, lookY: 3.58, dist: 3.1 },
      asren: { lookX: -2.48, lookY: 3.35, dist: 2.95 },
      nasa: { lookX: -3.45, lookY: 1.66, dist: 3.2 },
    };

    let activeFocus = "room";
    let pointerNX = 0;
    let pointerNY = 0;
    let curLookX = 0, curLookY = 2.15, curDist = 10.6;
    let cameraShake = 0;

    function getResponsiveDist(baseDist) {
      const w = houseEl.clientWidth || window.innerWidth;
      const h = houseEl.clientHeight || window.innerHeight;
      const aspect = w / Math.max(1, h);
      if (activeFocus === "room" && aspect < 1.66) {
        return baseDist * (1.72 / Math.max(0.68, aspect));
      }
      if (aspect < 1.15) {
        return baseDist * (1.18 / Math.max(0.68, aspect));
      }
      return baseDist;
    }

    // Throttled fast raycasting using O(1) invisible hit proxies + elastic letter drag!
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const letterDragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const dragIntersectPt = new THREE.Vector3();
    const houseDom = houseRenderer.domElement;
    const revealDom = revealRenderer.domElement;
    let lastHoverCheck = 0;
    let suppressNextRevealClick = false;
    let activeDragPointerId = null;

    function pointerToRevealPlane(clientX, clientY) {
      const rect = revealDom.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, revealCam);
      return raycaster.ray.intersectPlane(letterDragPlane, dragIntersectPt) ? dragIntersectPt : null;
    }

    revealDom.addEventListener("pointerdown", (e) => {
      if (sequenceMode !== "reveal") return;
      const rect = revealDom.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, revealCam);

      // Prioritize clicking Little Nour directly when clicking his body
      if (raycaster.intersectObject(nourHitProxy, false).length) {
        return;
      }

      // Grab ANY 3D letter in "COMING SOON" to stretch it elastically!
      const letterHits = raycaster.intersectObjects(comingSoon.hitMeshes, false);
      if (letterHits.length) {
        const idx = letterHits[0].object.userData.letterIdx;
        const pt = pointerToRevealPlane(e.clientX, e.clientY);
        if (pt && comingSoon.startDrag(idx, pt.x, pt.y)) {
          activeDragPointerId = e.pointerId;
          suppressNextRevealClick = true;
          revealDom.style.cursor = "grabbing";
          try {
            revealDom.setPointerCapture(e.pointerId);
          } catch (_) {}
          // Little Nour notices you pulling a letter (surprised if it's his 'M' seat!)
          stageNour.setExpression(idx === comingSoon.SEAT_IDX ? "surprised" : "curious");
        }
      }
    });

    function finishLetterDrag() {
      if (!comingSoon.isDragging()) return;
      const res = comingSoon.endDrag();
      activeDragPointerId = null;
      revealDom.style.cursor = "grab";
      stageNour.setExpression("auto");

      if (res) {
        const power = Math.max(0.45, Math.min(1.6, res.stretchMag));
        Audio?.playElasticBoing(power);
        // Pulling & snapping the 'M' Little Nour sits on catapults him in an excited hop!
        if (res.wasSeatLetter && res.stretchMag > 0.30 && revealStage === "seated") {
          seatedHopVy = Math.min(6.0, 2.8 + res.stretchMag * 2.1);
          stageNour.setState("celebrate", { force: true, returnTo: "sit_wait" });
        }
      }
      // Keep suppress flag active through the synthetic click event fired right after pointerup
      setTimeout(() => {
        suppressNextRevealClick = false;
      }, 60);
    }

    window.addEventListener("pointerup", finishLetterDrag);
    window.addEventListener("pointercancel", finishLetterDrag);

    window.addEventListener("pointermove", (e) => {
      pointerNX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerNY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;

      if (sequenceMode !== "idle") {
        global.NourCharacter.lookAtNDC(pointerNX, pointerNY);
      }

      // Live 60fps elastic letter stretch tracking while dragging!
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

      // Sprayed wall paint stays completely inert unless a future link href is assigned!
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
      rooActor.setHovered(interactiveComp === "roo");
      houseDom.style.cursor = interactiveComp ? "pointer" : "default";
    });

    houseDom.addEventListener("click", (e) => {
      if (sequenceMode === "reveal") return;

      const rect = houseDom.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, houseCam);

      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length) {
        const comp = hits[0].object.userData.comp;

        if (comp === "door") {
          if (sequenceMode === "idle") startDoorPeekSequence();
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
          // Inert wall paint right now — fall through like clicking bare wall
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
          seatedHopVy = 4.55; // Real gravity mini-hop lifts weight off 'M'!
          comingSoon.setSeatedWeight(0.0);
        }
        return;
      }

      // Clicking a letter directly without dragging gives it a playful squish-boing (does not close!)
      const letterHits = raycaster.intersectObjects(comingSoon.hitMeshes, false);
      if (letterHits.length) {
        Audio?.playElasticBoing(0.65);
        comingSoon.nudgeTopRow(0.55);
        return;
      }

      dismissAll();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (sequenceMode !== "idle") dismissAll();
        else activeFocus = "room";
      }
    });

    // ========================================================================
    // RESIZE & PERFORMANCE-OPTIMIZED RENDER LOOP (NEVER TWO ACTIVE HEAVY SCENES!)
    // ========================================================================
    function resize() {
      const w = houseEl.clientWidth || window.innerWidth;
      const h = houseEl.clientHeight || window.innerHeight;
      const aspect = w / Math.max(1, h);

      houseCam.aspect = aspect;
      houseCam.updateProjectionMatrix();
      houseRenderer.setSize(w, h, false);

      revealCam.aspect = aspect;
      revealCam.updateProjectionMatrix();
      revealRenderer.setSize(w, h, false);

      const revDist = aspect < 1.35 ? 10.6 * (1.38 / Math.max(0.68, aspect)) : 10.6;
      revealCam.position.set(0, 0.78, revDist);
      revealCam.lookAt(0, 0.42, 0);

      houseRenderer.shadowMap.needsUpdate = true;
      if (sequenceMode === "reveal") {
        captureBlurredBackdrop();
      }
    }

    window.addEventListener("resize", resize);
    resize();

    let last = performance.now();
    let elapsed = 0;
    let shadowTick = 0;

    function animate(now) {
      requestAnimationFrame(animate);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      elapsed += dt;

      // Render House Scene ONLY when visible (0% GPU cost while reveal is open!)
      if (!housePausedForBlur) {
        door.update(dt, elapsed);
        yaleAward.update(dt, elapsed);
        asrenAward.update(dt, elapsed);
        nasaAward.update(dt, elapsed);
        rooActor.update(dt, elapsed);

        if (sequenceMode === "door_peek") {
          updateDoorPeekChoreography(dt, elapsed);
        }

        // Only update the 512px shadow map when dynamic objects actually move!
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
        const tDist = getResponsiveDist(target.dist);
        const damp = 1 - Math.exp(-5.5 * dt);

        curLookX += (target.lookX - curLookX) * damp;
        curLookY += (target.lookY - curLookY) * damp;
        curDist += (tDist - curDist) * damp;

        let shakeX = 0, shakeY = 0;
        if (cameraShake > 0.005) {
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
