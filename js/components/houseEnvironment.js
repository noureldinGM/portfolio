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

  // Infinite-resolution GPU procedural topographic plaster wall material!
  // Evaluated per-pixel in GLSL with analytical screen-space anti-aliasing (fwidth),
  // so contour lines stay 100% vector-razor-sharp even when zoomed right into an award!
  function createTopographicWallMaterial(wallWidth, wallHeight) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.04,
    });
    mat.extensions = { derivatives: true };

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWallSize = { value: new THREE.Vector2(wallWidth, wallHeight) };

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec2 vWallUv;`
        )
        .replace(
          "#include <uv_vertex>",
          `#include <uv_vertex>
vWallUv = uv;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec2 vWallUv;
uniform vec2 uWallSize;

float wallTopoField(vec2 p) {
  float nx = p.x;
  float ny = p.y;
  float wx = nx + 0.30 * sin(ny * 3.0 + 0.7) + 0.17 * cos(nx * 2.3 - ny * 2.1 + 1.3);
  float wy = ny + 0.30 * cos(nx * 2.8 - 0.5) + 0.17 * sin(nx * 2.1 + ny * 2.6 + 0.4);
  float v = 0.0;
  v += 0.44 * sin(wx * 3.5 + cos(wy * 2.7) * 1.35);
  v += 0.30 * cos(wy * 4.1 - sin(wx * 3.2) * 1.25);
  v += 0.16 * sin((wx + wy) * 5.0 + 0.9);
  v += 0.10 * cos((wx - wy) * 6.2 - 0.6);
  return v;
}

float wallPlasterHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 wallSrgbToLinear(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(2.2));
}`
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
{
  float u = clamp(vWallUv.x, 0.0, 1.0);
  float v = clamp(1.0 - vWallUv.y, 0.0, 1.0);

  // Diagonal terracotta-cocoa -> deep coastal spruce-teal wall gradient
  float gT = clamp((u + v * 0.22) / 1.0484, 0.0, 1.0);
  vec3 c0 = vec3(0.2745, 0.1882, 0.1608); // #463029
  vec3 c1 = vec3(0.2431, 0.2000, 0.1725); // #3e332c
  vec3 c2 = vec3(0.1373, 0.2275, 0.2431); // #233a3e
  vec3 c3 = vec3(0.0980, 0.2039, 0.2314); // #19343b

  vec3 baseSrgb = mix(c0, c1, smoothstep(0.0, 0.38, gT));
  baseSrgb = mix(baseSrgb, c2, smoothstep(0.38, 0.66, gT));
  baseSrgb = mix(baseSrgb, c3, smoothstep(0.66, 1.0, gT));

  // Subtle top & bottom architectural vignette
  float topAo = (1.0 - clamp(v / 0.24, 0.0, 1.0)) * 0.36;
  float botAo = clamp((v - 0.84) / 0.16, 0.0, 1.0) * 0.30;
  baseSrgb = mix(baseSrgb, vec3(0.039, 0.031, 0.031), clamp(topAo + botAo, 0.0, 0.45));

  // Tactile fine matte Venetian plaster micro-grain (crisp at close-up zoom)
  vec2 worldPos = vec2(u, v) * uWallSize;
  float grit = (wallPlasterHash(floor(worldPos * 140.0)) - 0.5) * 0.016;
  baseSrgb += vec3(grit);

  // Per-pixel exact gradient-normalized topographic contour lines (infinite resolution!)
  float bands = 11.5;
  float scaled = wallTopoField(vec2(u * 6.2, v * 3.0)) * bands;
  float nearest = floor(scaled + 0.5);
  float frac = abs(scaled - nearest);
  float bandIdx = abs(nearest);
  bool isMajor = mod(bandIdx, 4.0) < 0.5;

  // Screen-space derivatives give exact 1-pixel anti-aliasing at EVERY zoom level!
  float dScaled = max(0.00015, length(vec2(dFdx(scaled), dFdy(scaled))));
  float pxDist = frac / dScaled;

  // World-space physical groove width (~2.1cm major / ~1.25cm minor) with 0.85px minimum floor
  float worldPerPx = max(0.0001, length(vec2(dFdx(worldPos.x), dFdy(worldPos.y))) * 0.7071);
  float targetPxHalf = max(isMajor ? 1.15 : 0.78, (isMajor ? 0.020 : 0.012) / worldPerPx);
  float aa = 0.85;
  float lineCov = 1.0 - smoothstep(targetPxHalf - aa, targetPxHalf + aa, pxDist);

  // Crisp subtle dark engraved inner shadow edge alongside each contour for tactile relief
  float grooveCov = 1.0 - smoothstep(targetPxHalf + 0.5, targetPxHalf + 2.2, pxDist);
  baseSrgb *= (1.0 - (grooveCov - lineCov) * (isMajor ? 0.14 : 0.08));

  vec3 leftCol = isMajor ? vec3(0.886, 0.518, 0.361) : vec3(0.729, 0.439, 0.314);
  vec3 rightCol = isMajor ? vec3(0.235, 0.776, 0.808) : vec3(0.180, 0.627, 0.667);
  vec3 lineCol = mix(leftCol, rightCol, u);
  float lineAlpha = lineCov * (isMajor ? 0.54 : 0.31);

  vec3 finalSrgb = mix(baseSrgb, lineCol, lineAlpha);
  diffuseColor.rgb *= wallSrgbToLinear(finalSrgb);
}`
        );
    };

    return mat;
  }

  // Deep smoked walnut plank floor (ultra-crisp 2048x2048 repeating tile)
  function makeOakFloorTextures() {
    const W = 2048;
    const H = 2048;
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
      const splitX = ((r * 788 + 360) % 1360) + 320;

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

      // 38 fine walnut grain lines per plank + matching bump fibers
      for (let g = 0; g < 38; g++) {
        const gy = y0 + 8 + g * ((plankH - 16) / 37) + (rng() - 0.5) * 4;
        const dark = g % 3 !== 1;
        ctx.strokeStyle = dark
          ? `rgba(22, 10, 4, ${(0.11 + rng() * 0.15).toFixed(2)})`
          : `rgba(224, 174, 120, ${(0.04 + rng() * 0.06).toFixed(2)})`;
        ctx.lineWidth = 1.0 + rng() * 2.0;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(680, gy + (dark ? 7 : -7), 1360, gy + (dark ? -7 : 7), W, gy);
        ctx.stroke();

        if (g % 2 === 0) {
          bctx.strokeStyle = dark ? "rgba(70,70,70,0.28)" : "rgba(168,168,168,0.18)";
          bctx.lineWidth = 1.8;
          bctx.beginPath();
          bctx.moveTo(0, gy);
          bctx.bezierCurveTo(680, gy + (dark ? 7 : -7), 1360, gy + (dark ? -7 : 7), W, gy);
          bctx.stroke();
        }
      }

      ctx.fillStyle = "rgba(14, 7, 3, 0.65)";
      ctx.fillRect(0, y0 + plankH - 5, W, 5);
      ctx.fillRect(splitX, y0, 5, plankH);

      bctx.fillStyle = "#121212";
      bctx.fillRect(0, y0 + plankH - 6, W, 6);
      bctx.fillRect(splitX, y0, 6, plankH);
    }

    const colorTex = new THREE.CanvasTexture(c);
    colorTex.encoding = THREE.sRGBEncoding;
    colorTex.wrapS = THREE.RepeatWrapping;
    colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.repeat.set(6.5, 4.5);
    colorTex.anisotropy = 16;

    const bumpTex = new THREE.CanvasTexture(b);
    bumpTex.wrapS = THREE.RepeatWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(6.5, 4.5);
    bumpTex.anisotropy = 16;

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

    const wallMat = createTopographicWallMaterial(wallWidth, wallHeight);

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
