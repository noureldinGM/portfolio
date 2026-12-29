/* ============================================================================
 * SEAMLESS COZY DARKENED HOUSE WALL, SCULPTED BRASS SCONCE & WALNUT FLOOR
 * High-resolution (2048x1024) gradient-normalized topographic relief plaster
 * wall (zero jagged/dotted Moiré even on zoomed phone view!), architectural
 * curved gooseneck antique-brass wall sconce with glowing Edison bulb, and
 * deep smoked walnut floorboards extending past all viewport edges.
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  function topoField(nx, ny) {
    const wx =
      nx +
      0.3 * Math.sin(ny * 3.0 + 0.7) +
      0.17 * Math.cos(nx * 2.3 - ny * 2.1 + 1.3);
    const wy =
      ny +
      0.3 * Math.cos(nx * 2.8 - 0.5) +
      0.17 * Math.sin(nx * 2.1 + ny * 2.6 + 0.4);

    let v = 0;
    v += 0.44 * Math.sin(wx * 3.5 + Math.cos(wy * 2.7) * 1.35);
    v += 0.3 * Math.cos(wy * 4.1 - Math.sin(wx * 3.2) * 1.25);
    v += 0.16 * Math.sin((wx + wy) * 5.0 + 0.9);
    v += 0.1 * Math.cos((wx - wy) * 6.2 - 0.6);
    return v;
  }

  // Ultra-crisp 2048x1024 gradient-normalized topographic plaster wall + bump map
  function makeTopographicWallTextures() {
    const W = 2048;
    const H = 1024;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    // Rich darkened terracotta-cocoa (left) -> deep coastal spruce-teal (right)
    const baseGrad = ctx.createLinearGradient(0, 0, W, H * 0.22);
    baseGrad.addColorStop(0.0, "#463029");
    baseGrad.addColorStop(0.38, "#3e332c");
    baseGrad.addColorStop(0.66, "#233a3e");
    baseGrad.addColorStop(1.0, "#19343b");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, W, H);

    // Soft architectural studio shading top & bottom
    const aoVert = ctx.createLinearGradient(0, 0, 0, H);
    aoVert.addColorStop(0.0, "rgba(10, 8, 8, 0.36)");
    aoVert.addColorStop(0.24, "rgba(10, 8, 8, 0.0)");
    aoVert.addColorStop(0.84, "rgba(10, 8, 8, 0.0)");
    aoVert.addColorStop(1.0, "rgba(10, 8, 8, 0.30)");
    ctx.fillStyle = aoVert;
    ctx.fillRect(0, 0, W, H);

    // Compute scalar field natively at full 2048x1024 resolution (zero upscaling blur!)
    const fw = W;
    const fh = H;
    const field = new Float32Array(fw * fh);
    const invW = 6.2 / fw;
    const invH = 3.0 / fh;

    for (let y = 0; y < fh; y++) {
      const ny = y * invH;
      const row = y * fw;
      for (let x = 0; x < fw; x++) {
        field[row + x] = topoField(x * invW, ny);
      }
    }

    const colOff = document.createElement("canvas");
    colOff.width = fw;
    colOff.height = fh;
    const cctx = colOff.getContext("2d");
    const colImg = cctx.createImageData(fw, fh);
    const cd = colImg.data;

    const bumpOff = document.createElement("canvas");
    bumpOff.width = fw;
    bumpOff.height = fh;
    const bctx = bumpOff.getContext("2d");
    const bumpImg = bctx.createImageData(fw, fh);
    const bd = bumpImg.data;

    const bands = 11.5;
    for (let y = 0; y < fh; y++) {
      const yUp = y > 0 ? y - 1 : 0;
      const yDn = y < fh - 1 ? y + 1 : fh - 1;
      const row = y * fw;
      const rowUp = yUp * fw;
      const rowDn = yDn * fw;

      for (let x = 0; x < fw; x++) {
        const xL = x > 0 ? x - 1 : 0;
        const xR = x < fw - 1 ? x + 1 : fw - 1;
        const val = field[row + x];
        const scaled = val * bands;
        const frac = Math.abs(scaled - Math.round(scaled));

        // Pixel-space gradient of `scaled` keeps every contour line uniformly crisp!
        const gx = (field[row + xR] - field[row + xL]) * 0.5 * bands;
        const gy = (field[rowDn + x] - field[rowUp + x]) * 0.5 * bands;
        const grad = Math.max(0.018, Math.hypot(gx, gy));
        const pxDist = frac / grad;

        const bandIdx = Math.abs(Math.round(scaled));
        const isMajor = bandIdx % 4 === 0;
        const halfWidth = isMajor ? 1.95 : 1.18;

        const idx = (row + x) * 4;
        let bumpVal = 126;

        if (pxDist < halfWidth) {
          const t = 1 - pxDist / halfWidth;
          const smooth = t * t * (3 - 2 * t);
          const u = x / fw;

          const r = Math.round((isMajor ? 226 : 186) * (1 - u) + (isMajor ? 60 : 46) * u);
          const g = Math.round((isMajor ? 132 : 112) * (1 - u) + (isMajor ? 198 : 160) * u);
          const b = Math.round((isMajor ? 92 : 80) * (1 - u) + (isMajor ? 206 : 170) * u);
          const alpha = Math.round(smooth * (isMajor ? 138 : 78));

          cd[idx] = r;
          cd[idx + 1] = g;
          cd[idx + 2] = b;
          cd[idx + 3] = alpha;

          bumpVal = Math.max(32, bumpVal - Math.round(smooth * (isMajor ? 64 : 34)));
        }

        bd[idx] = bumpVal;
        bd[idx + 1] = bumpVal;
        bd[idx + 2] = bumpVal;
        bd[idx + 3] = 255;
      }
    }

    cctx.putImageData(colImg, 0, 0);
    bctx.putImageData(bumpImg, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(colOff, 0, 0, W, H);

    const colorTex = new THREE.CanvasTexture(c);
    colorTex.encoding = THREE.sRGBEncoding;
    colorTex.anisotropy = 8;

    const bumpTex = new THREE.CanvasTexture(bumpOff);
    bumpTex.anisotropy = 8;
    return { colorTex, bumpTex };
  }

  // Deep smoked walnut plank floor (ultra-crisp 1024x1024 repeating tile)
  function makeOakFloorTextures() {
    const W = 1024;
    const H = 1024;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    const b = document.createElement("canvas");
    b.width = W;
    b.height = H;
    const bctx = b.getContext("2d");
    bctx.fillStyle = "#929292";
    bctx.fillRect(0, 0, W, H);

    const rows = 8;
    const plankH = H / rows;
    const palette = ["#593a24", "#4f331f", "#634229", "#482e1c", "#5b3c25"];

    let seed = 41091;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let r = 0; r < rows; r++) {
      const y0 = r * plankH;
      const splitX = ((r * 394 + 180) % 680) + 160;

      ctx.fillStyle = palette[r % palette.length];
      ctx.fillRect(0, y0, splitX, plankH);
      ctx.fillStyle = palette[(r + 2) % palette.length];
      ctx.fillRect(splitX, y0, W - splitX, plankH);

      // Subtle beveled top sheen & bottom shadow inside each plank
      const pGrad = ctx.createLinearGradient(0, y0, 0, y0 + plankH);
      pGrad.addColorStop(0.0, "rgba(255, 224, 182, 0.06)");
      pGrad.addColorStop(0.14, "rgba(255, 224, 182, 0)");
      pGrad.addColorStop(0.88, "rgba(18, 9, 4, 0)");
      pGrad.addColorStop(1.0, "rgba(14, 7, 3, 0.24)");
      ctx.fillStyle = pGrad;
      ctx.fillRect(0, y0, W, plankH);

      // 22 fine walnut grain lines per plank + matching bump fibers
      for (let g = 0; g < 22; g++) {
        const gy = y0 + 5 + g * ((plankH - 10) / 21) + (rng() - 0.5) * 2.5;
        const dark = g % 3 !== 1;
        ctx.strokeStyle = dark
          ? `rgba(22, 10, 4, ${(0.12 + rng() * 0.16).toFixed(2)})`
          : `rgba(224, 174, 120, ${(0.05 + rng() * 0.06).toFixed(2)})`;
        ctx.lineWidth = 0.8 + rng() * 1.4;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(340, gy + (dark ? 4 : -4), 680, gy + (dark ? -4 : 4), W, gy);
        ctx.stroke();

        if (g % 2 === 0) {
          bctx.strokeStyle = dark ? "rgba(70,70,70,0.28)" : "rgba(168,168,168,0.18)";
          bctx.lineWidth = 1.2;
          bctx.beginPath();
          bctx.moveTo(0, gy);
          bctx.bezierCurveTo(340, gy + (dark ? 4 : -4), 680, gy + (dark ? -4 : 4), W, gy);
          bctx.stroke();
        }
      }

      ctx.fillStyle = "rgba(14, 7, 3, 0.65)";
      ctx.fillRect(0, y0 + plankH - 3, W, 3);
      ctx.fillRect(splitX, y0, 3, plankH);

      bctx.fillStyle = "#121212";
      bctx.fillRect(0, y0 + plankH - 4, W, 4);
      bctx.fillRect(splitX, y0, 4, plankH);
    }

    const colorTex = new THREE.CanvasTexture(c);
    colorTex.encoding = THREE.sRGBEncoding;
    colorTex.wrapS = THREE.RepeatWrapping;
    colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.repeat.set(6.5, 4.5);
    colorTex.anisotropy = 8;

    const bumpTex = new THREE.CanvasTexture(b);
    bumpTex.wrapS = THREE.RepeatWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(6.5, 4.5);
    bumpTex.anisotropy = 8;

    return { colorTex, bumpTex };
  }

  // Soft warm amber-ivory gradient texture for the Craftsman porch lantern glass (512x512)
  function makeLanternGlassTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.scale(4, 4);
    const g = ctx.createRadialGradient(64, 62, 10, 64, 64, 72);
    g.addColorStop(0.0, "#fffbe8");
    g.addColorStop(0.45, "#ffd98c");
    g.addColorStop(0.82, "#d48d3b");
    g.addColorStop(1.0, "#8f5420");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // Handcrafted Craftsman Antique-Brass & Warm Amber-Glass Porch Wall Lantern
  // Built strictly from closed solid primitives (zero overlapping or inverted shells!)
  function buildDoorWallSconce() {
    const g = new THREE.Group();

    const agedBrass = new THREE.MeshStandardMaterial({
      color: col(0xc89a44),
      roughness: 0.28,
      metalness: 0.88,
    });
    const darkBronze = new THREE.MeshStandardMaterial({
      color: col(0x362619),
      roughness: 0.44,
      metalness: 0.72,
    });
    const lanternTex = makeLanternGlassTexture();
    const glassMat = new THREE.MeshStandardMaterial({
      map: lanternTex,
      emissiveMap: lanternTex,
      emissive: col(0xffc25c),
      emissiveIntensity: 1.35,
      roughness: 0.22,
      metalness: 0.04,
    });

    // 1. Wall mounting backplate (sits cleanly flush at z = 0..0.04)
    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.032), darkBronze);
    backPlate.position.set(0, 0.04, 0.016);
    g.add(backPlate);

    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.28, 0.016), agedBrass);
    backTrim.position.set(0, 0.04, 0.036);
    g.add(backTrim);

    // Horizontal bracket arm + subtle lower support strut extending to z = 0.24
    const topArm = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.032, 0.22), darkBronze);
    topArm.position.set(0, 0.14, 0.13);
    g.add(topArm);

    const lowStrut = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.18), agedBrass);
    lowStrut.position.set(0, 0.04, 0.11);
    lowStrut.rotation.x = -0.52;
    g.add(lowStrut);

    // 2. Centered Craftsman Lantern Body at z = 0.24 (clean solid closed geometry!)
    const lantern = new THREE.Group();
    lantern.position.set(0, 0.02, 0.24);
    g.add(lantern);

    // Top antique-brass finial ball + stepped chimney vent + tapered bronze roof hood
    const topFinial = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), agedBrass);
    topFinial.position.y = 0.275;
    lantern.add(topFinial);

    const ventCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.058, 0.05, 8), agedBrass);
    ventCap.position.y = 0.232;
    lantern.add(ventCap);

    const roofHood = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.205, 0.095, 8), darkBronze);
    roofHood.position.y = 0.162;
    roofHood.rotation.y = Math.PI / 8;
    lantern.add(roofHood);

    const roofEaves = new THREE.Mesh(new THREE.CylinderGeometry(0.218, 0.224, 0.022, 8), agedBrass);
    roofEaves.position.y = 0.108;
    roofEaves.rotation.y = Math.PI / 8;
    lantern.add(roofEaves);

    // Warm frosted amber glass lantern chamber (sits cleanly inside corner pillars!)
    const glassCore = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.096, 0.205, 8), glassMat);
    glassCore.position.y = -0.004;
    glassCore.rotation.y = Math.PI / 8;
    lantern.add(glassCore);

    // 4 crisp solid dark-bronze corner mullions outside the glass (r = 0.132, zero clipping!)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.22, 8), darkBronze);
      bar.position.set(Math.cos(a) * 0.128, -0.004, Math.sin(a) * 0.128);
      bar.rotation.z = Math.cos(a) * 0.095;
      bar.rotation.x = -Math.sin(a) * 0.095;
      lantern.add(bar);
    }

    // Bottom antique-brass rim, tapered bronze base cup & lower finial drop
    const baseRim = new THREE.Mesh(new THREE.CylinderGeometry(0.126, 0.118, 0.022, 8), agedBrass);
    baseRim.position.y = -0.114;
    baseRim.rotation.y = Math.PI / 8;
    lantern.add(baseRim);

    const baseCup = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.048, 0.048, 8), darkBronze);
    baseCup.position.y = -0.146;
    baseCup.rotation.y = Math.PI / 8;
    lantern.add(baseCup);

    const botFinial = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), agedBrass);
    botFinial.position.y = -0.182;
    lantern.add(botFinial);

    const lampLight = new THREE.PointLight(col(0xffcc72), 1.55, 10.0, 1.55);
    lampLight.position.set(0, -0.04, 0.42);
    g.add(lampLight);

    return { group: g, lampLight, globeMat: glassMat };
  }

  function createHouseFoyerShell(opts = {}) {
    const wallWidth = opts.wallWidth ?? 28.0;
    const wallHeight = opts.wallHeight ?? 14.0;
    const doorWidth = opts.doorWidth ?? 1.86;
    const doorHeight = opts.doorHeight ?? 3.28;

    const group = new THREE.Group();
    group.name = "HouseFoyerShell";

    const wallTex = makeTopographicWallTextures();
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex.colorTex,
      bumpMap: wallTex.bumpTex,
      bumpScale: 0.028,
      roughness: 0.85,
      metalness: 0.04,
    });

    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(wallWidth, wallHeight), wallMat);
    wallMesh.position.set(0, wallHeight / 2, 0);
    wallMesh.receiveShadow = true;
    group.add(wallMesh);

    // Warm dark walnut baseboards spanning edge-to-edge on both sides of the door
    const trimMat = new THREE.MeshStandardMaterial({ color: col(0x352820), roughness: 0.5, metalness: 0.06 });
    const sideSpan = (wallWidth - doorWidth) / 2 - 0.14;

    [-1, 1].forEach((side) => {
      const bx = side * (doorWidth / 2 + 0.14 + sideSpan / 2);
      const base = new THREE.Mesh(new THREE.BoxGeometry(sideSpan, 0.24, 0.075), trimMat);
      base.position.set(bx, 0.12, 0.037);
      base.receiveShadow = true;
      group.add(base);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(sideSpan, 0.035, 0.095), trimMat);
      cap.position.set(bx, 0.245, 0.046);
      group.add(cap);
    });

    const sconce = buildDoorWallSconce();
    sconce.group.position.set(0, doorHeight + 0.64, 0);
    group.add(sconce.group);

    let lampFlicker = 0;
    function triggerLampFlicker() {
      lampFlicker = 1.0;
    }
    function update(dt) {
      if (lampFlicker > 0.005) {
        lampFlicker *= Math.exp(-3.2 * dt);
        const wave = Math.sin(lampFlicker * Math.PI * 5.0) * 0.45 * lampFlicker;
        sconce.lampLight.intensity = 1.55 + wave * 1.15;
        sconce.globeMat.emissiveIntensity = 1.35 + wave * 1.1;
      } else if (lampFlicker > 0) {
        lampFlicker = 0;
        sconce.lampLight.intensity = 1.55;
        sconce.globeMat.emissiveIntensity = 1.35;
      }
    }

    // Oversized smoked honey-walnut hardwood floor extending far past bottom/left/right
    const floorTex = makeOakFloorTextures();
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex.colorTex,
      bumpMap: floorTex.bumpTex,
      bumpScale: 0.022,
      roughness: 0.38,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(wallWidth + 4, 24), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 12);
    floor.receiveShadow = true;
    floor.userData.isFloor = true;
    group.add(floor);

    return { group, floor, wallMesh, triggerLampFlicker, update };
  }

  global.PortfolioComponents = global.PortfolioComponents || {};
  global.PortfolioComponents.createHouseFoyerShell = createHouseFoyerShell;
})(window);
