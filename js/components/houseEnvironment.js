/* ============================================================================
 * SEAMLESS COZY DARKENED HOUSE WALL & WALNUT FLOOR (ZERO VOID EDGES!)
 * Oversized continuous topographic relief plaster wall (28 x 14) + deep walnut
 * floorboards extending well beyond any viewport aspect ratio — so the room
 * NEVER looks like a floating block in a void, and initializes fast!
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

  // Optimized fast-load (1024x512) cozy topographic wall texture + physical bump map
  function makeTopographicWallTextures() {
    const W = 1536;
    const H = 768;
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

    // Subtle soft atmospheric studio shading top & bottom
    const aoVert = ctx.createLinearGradient(0, 0, 0, H);
    aoVert.addColorStop(0.0, "rgba(10, 8, 8, 0.36)");
    aoVert.addColorStop(0.24, "rgba(10, 8, 8, 0.0)");
    aoVert.addColorStop(0.84, "rgba(10, 8, 8, 0.0)");
    aoVert.addColorStop(1.0, "rgba(10, 8, 8, 0.30)");
    ctx.fillStyle = aoVert;
    ctx.fillRect(0, 0, W, H);

    // Crisp smooth anti-aliased contour lines (computed once at startup -> zero per-frame lag!)
    const fw = 1024;
    const fh = 512;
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
      const ny = (y / fh) * 3.0;
      for (let x = 0; x < fw; x++) {
        const u = x / fw;
        const nx = u * 6.2;
        const val = topoField(nx, ny);
        const scaled = val * bands;
        const frac = Math.abs(scaled - Math.round(scaled));
        const idx = (y * fw + x) * 4;

        let bumpVal = 124;

        if (frac < 0.19) {
          const lineStrength = Math.max(0, 1 - frac / 0.19);
          const smooth = lineStrength * lineStrength * (3 - 2 * lineStrength);
          const bandIdx = Math.abs(Math.round(scaled));
          const isMajor = bandIdx % 4 === 0;

          const r = Math.round((isMajor ? 222 : 182) * (1 - u) + (isMajor ? 56 : 44) * u);
          const g = Math.round((isMajor ? 128 : 108) * (1 - u) + (isMajor ? 194 : 156) * u);
          const b = Math.round((isMajor ? 88 : 78) * (1 - u) + (isMajor ? 202 : 166) * u);
          const alpha = Math.round(smooth * (isMajor ? 128 : 74));

          cd[idx] = r;
          cd[idx + 1] = g;
          cd[idx + 2] = b;
          cd[idx + 3] = alpha;

          bumpVal = Math.max(28, bumpVal - Math.round(smooth * (isMajor ? 68 : 36)));
        }

        bd[idx] = bumpVal;
        bd[idx + 1] = bumpVal;
        bd[idx + 2] = bumpVal;
        bd[idx + 3] = 255;
      }
    }

    cctx.putImageData(colImg, 0, 0);
    bctx.putImageData(bumpImg, 0, 0);
    ctx.drawImage(colOff, 0, 0, W, H);

    const colorTex = new THREE.CanvasTexture(c);
    colorTex.encoding = THREE.sRGBEncoding;

    const bumpTex = new THREE.CanvasTexture(bumpOff);
    return { colorTex, bumpTex };
  }

  // Deep smoked walnut plank floor (fast 512x512 repeating tile!)
  function makeOakFloorTextures() {
    const W = 512;
    const H = 512;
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

    for (let r = 0; r < rows; r++) {
      const y0 = r * plankH;
      const splitX = ((r * 197 + 90) % 340) + 80;

      ctx.fillStyle = palette[r % palette.length];
      ctx.fillRect(0, y0, splitX, plankH);
      ctx.fillStyle = palette[(r + 2) % palette.length];
      ctx.fillRect(splitX, y0, W - splitX, plankH);

      for (let g = 0; g < 7; g++) {
        const gy = y0 + 5 + g * ((plankH - 10) / 6);
        const dark = g % 2 === 0;
        ctx.strokeStyle = dark ? "rgba(24, 12, 5, 0.24)" : "rgba(216, 166, 112, 0.08)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + (dark ? 3 : -3), 340, gy + (dark ? -3 : 3), W, gy);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(16, 9, 4, 0.58)";
      ctx.fillRect(0, y0 + plankH - 2, W, 2);
      ctx.fillRect(splitX, y0, 2, plankH);

      bctx.fillStyle = "#141414";
      bctx.fillRect(0, y0 + plankH - 3, W, 3);
      bctx.fillRect(splitX, y0, 3, plankH);
    }

    const colorTex = new THREE.CanvasTexture(c);
    colorTex.encoding = THREE.sRGBEncoding;
    colorTex.wrapS = THREE.RepeatWrapping;
    colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.repeat.set(6.5, 4.5);

    const bumpTex = new THREE.CanvasTexture(b);
    bumpTex.wrapS = THREE.RepeatWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(6.5, 4.5);

    return { colorTex, bumpTex };
  }

  function buildDoorWallSconce() {
    const g = new THREE.Group();
    const brass = new THREE.MeshStandardMaterial({ color: col(0xc89a45), roughness: 0.26, metalness: 0.9 });
    const glass = new THREE.MeshStandardMaterial({
      color: col(0xffe7b2),
      emissive: col(0xffbf58),
      emissiveIntensity: 1.5,
      roughness: 0.22,
    });

    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 16), brass);
    mount.rotation.x = Math.PI / 2;
    mount.position.z = 0.02;
    g.add(mount);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 10), brass);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(0, 0, 0.13);
    g.add(arm);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.11, 20), brass);
    cap.position.set(0, 0.06, 0.25);
    g.add(cap);

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), glass);
    globe.position.set(0, -0.04, 0.25);
    g.add(globe);

    const lampLight = new THREE.PointLight(col(0xffcc70), 1.45, 9.5, 1.6);
    lampLight.position.set(0, -0.18, 0.42);
    g.add(lampLight);

    return g;
  }

  function createHouseFoyerShell(opts = {}) {
    // Generous seamless room dimensions so ZERO void edge is ever visible on any screen!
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
      bumpScale: 0.03,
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
    sconce.position.set(0, doorHeight + 0.68, 0);
    group.add(sconce);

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

    return { group, floor, wallMesh };
  }

  global.PortfolioComponents = global.PortfolioComponents || {};
  global.PortfolioComponents.createHouseFoyerShell = createHouseFoyerShell;
})(window);
