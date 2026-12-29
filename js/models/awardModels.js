/* ============================================================================
 * BESPOKE 3D AWARD MODELS — ALL 4 HONORS
 *   1. Yale Science & Engineering Association (YSEA) Award — ISEF 2025
 *   2. 2nd Place — ASREN e-AGE26 Hackathon (Bibliotheca Alexandrina, 2026)
 *   3. UNDP & Egypt Innovators Support Fund (ISF) Offers (2026)
 *   4. Global Nominee — NASA International Space Apps Challenge (2026)
 * ============================================================================ */
(function (global) {
  "use strict";

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  // Crisp metallic engraved plaque canvas texture
  function makePlaqueTexture({ bg, border, title, subtitle, accent = "#f6c21c" }) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 176;
    const ctx = c.getContext("2d");

    const g = ctx.createLinearGradient(0, 0, 512, 176);
    g.addColorStop(0, bg[0]);
    g.addColorStop(0.5, bg[1]);
    g.addColorStop(1, bg[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 176);

    ctx.strokeStyle = border;
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 156);

    // Corner rivets
    ctx.fillStyle = accent;
    [
      [24, 24],
      [488, 24],
      [24, 152],
      [488, 152],
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 34px 'Space Grotesk', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 256, 68);

    ctx.fillStyle = accent;
    ctx.font = "600 22px monospace";
    ctx.fillText(subtitle, 256, 120);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeBadgeDiscTexture({ bg, ring, topText, mainText, subText, accent }) {
    const c = document.createElement("canvas");
    c.width = 384;
    c.height = 384;
    const ctx = c.getContext("2d");

    const g = ctx.createRadialGradient(192, 148, 20, 192, 192, 192);
    g.addColorStop(0, bg[0]);
    g.addColorStop(1, bg[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 384, 384);

    ctx.strokeStyle = ring;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(192, 192, 172, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(192, 192, 148, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = "700 24px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(topText, 192, 114);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 68px 'Space Grotesk', system-ui, sans-serif";
    ctx.fillText(mainText, 192, 192);

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = "700 22px monospace";
    ctx.fillText(subText, 192, 266);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // Shared 5-pointed 3D star mesh builder
  function createStarMesh(outerR, innerR, depth, material) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: depth * 0.25,
      bevelSize: depth * 0.2,
      bevelSegments: 2,
    });
    geo.center();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    return mesh;
  }

  // ==========================================================================
  // AWARD 01 — YALE SCIENCE & ENGINEERING ASSOCIATION (YSEA · ISEF 2025)
  // Sapphire Crystal Obelisk + Brushed Gold Yale Crest Medallion
  // ==========================================================================
  function buildYaleYseaAward() {
    const g = new THREE.Group();

    const yaleBlueMat = new THREE.MeshStandardMaterial({ color: col(0x0b2545), roughness: 0.28, metalness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: col(0xeab308), roughness: 0.2, metalness: 0.92 });
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: col(0x1d4ed8),
      emissive: col(0x0f2d7a),
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.88,
    });

    // Weighted tiered octagonal plinth
    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.24, 8), yaleBlueMat);
    base1.position.y = 0.12;
    base1.castShadow = true;
    base1.receiveShadow = true;
    g.add(base1);

    const goldCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.06, 8), goldMat);
    goldCollar.position.y = 0.27;
    g.add(goldCollar);

    const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.38, 0.72), yaleBlueMat);
    base2.position.y = 0.48;
    base2.castShadow = true;
    g.add(base2);

    // Front engraved plaque
    const plaqueTex = makePlaqueTexture({
      bg: ["#081b38", "#102d59", "#081b38"],
      border: "#eab308",
      title: "YALE YSEA",
      subtitle: "ISEF 2025 · MOST OUTSTANDING",
      accent: "#fde047",
    });
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04, 0.34),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(0, 0.48, 0.365);
    g.add(plaque);

    // Sculpted sapphire crystal obelisk prism
    const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.46, 1.56, 6), crystalMat);
    prism.position.y = 1.44;
    prism.castShadow = true;
    g.add(prism);

    // Faceted crystal apex pyramid
    const apex = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 6), crystalMat);
    apex.position.y = 2.39;
    g.add(apex);

    // Twin brushed-gold framing ribs flanking the obelisk
    [-0.44, 0.44].forEach((sx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.68, 0),
        new THREE.Vector3(sx * 0.82, 1.45, 0),
        new THREE.Vector3(sx * 0.45, 2.22, 0),
      ]);
      const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.032, 10, false), goldMat);
      rib.castShadow = true;
      g.add(rib);
    });

    // Raised Yale YSEA Gold Crest Medallion on the face of the crystal
    const crestTex = makeBadgeDiscTexture({
      bg: ["#1d4ed8", "#0b1f44"],
      ring: "#facc15",
      topText: "YALE · ISEF",
      mainText: "YSEA",
      subText: "SPECIAL AWARD",
      accent: "#fde047",
    });
    const crestRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 14, 36), goldMat);
    crestRing.position.set(0, 1.52, 0.36);
    g.add(crestRing);

    const crestFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.35, 36),
      new THREE.MeshBasicMaterial({ map: crestTex })
    );
    crestFace.position.set(0, 1.52, 0.375);
    g.add(crestFace);

    const crestBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 0.06, 32),
      goldMat
    );
    crestBack.rotation.x = Math.PI / 2;
    crestBack.position.set(0, 1.52, 0.34);
    g.add(crestBack);

    // Golden star topper
    const star = createStarMesh(0.18, 0.08, 0.06, goldMat);
    star.position.y = 2.66;
    g.add(star);

    return g;
  }

  // ==========================================================================
  // AWARD 02 — SECOND PLACE · ASREN e-AGE26 HACKATHON (2026)
  // Tilted Brushed-Silver Bibliotheca Alexandrina Sun-Disc & Teal Ring Trophy
  // ==========================================================================
  function buildAsrenAward() {
    const g = new THREE.Group();

    const slateMat = new THREE.MeshStandardMaterial({ color: col(0x0f172a), roughness: 0.3, metalness: 0.55 });
    const silverMat = new THREE.MeshStandardMaterial({ color: col(0xe2e8f0), roughness: 0.16, metalness: 0.95 });
    const tealMat = new THREE.MeshPhysicalMaterial({
      color: col(0x00afb9),
      emissive: col(0x007b82),
      emissiveIntensity: 0.45,
      roughness: 0.16,
      metalness: 0.45,
      clearcoat: 1.0,
    });

    // Stepped obsidian-granite base
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 0.82), slateMat);
    base1.position.y = 0.11;
    base1.castShadow = true;
    base1.receiveShadow = true;
    g.add(base1);

    const silverStep = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.72), silverMat);
    silverStep.position.y = 0.25;
    g.add(silverStep);

    const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.34, 0.68), slateMat);
    base2.position.y = 0.45;
    base2.castShadow = true;
    g.add(base2);

    const plaqueTex = makePlaqueTexture({
      bg: ["#0c1926", "#132c3d", "#0c1926"],
      border: "#00afb9",
      title: "ASREN e-AGE26",
      subtitle: "2ND PLACE · ALEXANDRIA",
      accent: "#5eead4",
    });
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.32),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(0, 0.45, 0.345);
    g.add(plaque);

    // Twin sweeping silver cradle pillars holding the slanted sun-disc
    [-0.36, 0.36].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.82, 16), silverMat);
      pillar.position.set(px, 0.96, 0);
      pillar.rotation.z = px > 0 ? 0.16 : -0.16;
      pillar.castShadow = true;
      g.add(pillar);
    });

    // Iconic Slanted Bibliotheca Alexandrina Brushed-Silver Sun-Disc!
    const discGroup = new THREE.Group();
    discGroup.position.set(0, 1.56, 0);
    discGroup.rotation.x = -0.18;

    const silverDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.14, 48), silverMat);
    silverDisc.rotation.x = Math.PI / 2;
    silverDisc.castShadow = true;
    discGroup.add(silverDisc);

    // Glowing tropical-teal perimeter ring
    const tealHalo = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.052, 14, 48), tealMat);
    discGroup.add(tealHalo);

    // Front sculpted "2ND" medal emblem face
    const discTex = makeBadgeDiscTexture({
      bg: ["#0e4f5c", "#081c28"],
      ring: "#cbd5e1",
      topText: "e-AGE26",
      mainText: "2ND",
      subText: "TEAM TRAVERSE",
      accent: "#5eead4",
    });
    const discFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 40),
      new THREE.MeshBasicMaterial({ map: discTex })
    );
    discFace.position.z = 0.078;
    discGroup.add(discFace);

    g.add(discGroup);
    return g;
  }

  // ==========================================================================
  // AWARD 03 — UNDP & EGYPT INNOVATORS SUPPORT FUND (ISF · 2026)
  // Cerulean Latitude-Longitude Globe Cradled by Twin Golden Laurel Arcs
  // ==========================================================================
  function buildUndpIsfAward() {
    const g = new THREE.Group();

    const cobaltMat = new THREE.MeshStandardMaterial({ color: col(0x09314d), roughness: 0.26, metalness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: col(0xf0b429), roughness: 0.2, metalness: 0.92 });
    const globeMat = new THREE.MeshPhysicalMaterial({
      color: col(0x0081a7),
      emissive: col(0x004966),
      emissiveIntensity: 0.45,
      roughness: 0.16,
      metalness: 0.25,
      clearcoat: 1.0,
    });
    const beaconMat = new THREE.MeshStandardMaterial({
      color: col(0xfde047),
      emissive: col(0xfacc15),
      emissiveIntensity: 1.4,
    });

    // Circular stepped diplomatic pedestal
    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.22, 32), cobaltMat);
    base1.position.y = 0.11;
    base1.castShadow = true;
    base1.receiveShadow = true;
    g.add(base1);

    const trim1 = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.03, 10, 36), goldMat);
    trim1.rotation.x = Math.PI / 2;
    trim1.position.y = 0.22;
    g.add(trim1);

    const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.36, 0.72), cobaltMat);
    base2.position.y = 0.42;
    base2.castShadow = true;
    g.add(base2);

    const plaqueTex = makePlaqueTexture({
      bg: ["#07243b", "#0b3d5c", "#07243b"],
      border: "#f0b429",
      title: "UNDP · EGYPT ISF",
      subtitle: "INNOVATION & TALENT OFFERS",
      accent: "#fde68a",
    });
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 0.32),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(0, 0.42, 0.365);
    g.add(plaque);

    // Gold stem pedestal rising into globe cradle
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.36, 20), goldMat);
    stem.position.y = 0.78;
    g.add(stem);

    // Sculpted Cerulean Globe with Golden Meridians & Equator
    const globeGroup = new THREE.Group();
    globeGroup.position.y = 1.46;

    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.52, 32, 24), globeMat);
    sphere.castShadow = true;
    globeGroup.add(sphere);

    // Equator + 3 longitude meridian brass rings
    const eq = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.018, 10, 40), goldMat);
    eq.rotation.x = Math.PI / 2;
    globeGroup.add(eq);

    for (let i = 0; i < 3; i++) {
      const mer = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.016, 10, 40), goldMat);
      mer.rotation.y = (i / 3) * Math.PI;
      globeGroup.add(mer);
    }

    // Glowing golden pin over Alexandria / Egypt
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), beaconMat);
    pin.position.set(0.18, 0.25, 0.44);
    globeGroup.add(pin);

    g.add(globeGroup);
    g.userData.spinGlobe = globeGroup;

    // Twin Sweeping Golden Laurel Olive Branches cradling the globe (UN emblem motif!)
    [-1, 1].forEach((side) => {
      const branchPts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const angle = -Math.PI * 0.46 + t * Math.PI * 0.86;
        const r = 0.76;
        branchPts.push(
          new THREE.Vector3(
            side * Math.cos(angle) * r,
            1.44 + Math.sin(angle) * r,
            0.04 * Math.sin(t * Math.PI)
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(branchPts);
      const branch = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.032, 8, false), goldMat);
      branch.castShadow = true;
      g.add(branch);

      // Stylized golden laurel leaves along the branch
      for (let i = 2; i <= 12; i += 2) {
        const pt = curve.getPoint(i / 14);
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), goldMat);
        leaf.scale.set(1.45, 0.55, 0.45);
        leaf.position.copy(pt).add(new THREE.Vector3(side * 0.06, 0.03, 0));
        leaf.rotation.z = side * (0.45 - (i / 14) * 0.9);
        g.add(leaf);
      }
    });

    // Innovation star finial at top
    const topStar = createStarMesh(0.16, 0.072, 0.05, goldMat);
    topStar.position.y = 2.28;
    g.add(topStar);

    return g;
  }

  // ==========================================================================
  // AWARD 04 — GLOBAL NOMINEE · NASA SPACE APPS CHALLENGE 2026 (ZIJ)
  // Cobalt Mission Disc + Swept Crimson Vector Swoosh + Dual Golden Orbital Rings
  // ==========================================================================
  function buildNasaAward() {
    const g = new THREE.Group();

    const spaceMat = new THREE.MeshStandardMaterial({ color: col(0x0a1226), roughness: 0.28, metalness: 0.55 });
    const nasaBlueMat = new THREE.MeshPhysicalMaterial({
      color: col(0x0b3d91),
      emissive: col(0x072559),
      emissiveIntensity: 0.45,
      roughness: 0.16,
      metalness: 0.28,
      clearcoat: 1.0,
    });
    const crimsonMat = new THREE.MeshPhysicalMaterial({
      color: col(0xf05248),
      emissive: col(0xb91c1c),
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.35,
      clearcoat: 0.9,
    });
    const brassMat = new THREE.MeshStandardMaterial({ color: col(0xeec972), roughness: 0.2, metalness: 0.92 });

    // Heavy hexagonal space plinth
    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.86, 0.24, 6), spaceMat);
    base1.position.y = 0.12;
    base1.castShadow = true;
    base1.receiveShadow = true;
    g.add(base1);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.06, 6), brassMat);
    collar.position.y = 0.27;
    g.add(collar);

    const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.36, 0.72), spaceMat);
    base2.position.y = 0.48;
    base2.castShadow = true;
    g.add(base2);

    const plaqueTex = makePlaqueTexture({
      bg: ["#081633", "#0b2e6b", "#081633"],
      border: "#f07167",
      title: "NASA SPACE APPS",
      subtitle: "2026 GLOBAL NOMINEE · ZIJ",
      accent: "#fca5a5",
    });
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.32),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(0, 0.48, 0.365);
    g.add(plaque);

    // Angled bronze mission stanchion
    const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.14, 0.42, 16), brassMat);
    stanchion.position.y = 0.82;
    g.add(stanchion);

    // Core NASA-Cobalt Mission Disc + Starfield Emblem
    const emblemGroup = new THREE.Group();
    emblemGroup.position.set(0, 1.58, 0);

    const missionDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.18, 44), nasaBlueMat);
    missionDisc.rotation.x = Math.PI / 2;
    missionDisc.castShadow = true;
    emblemGroup.add(missionDisc);

    const missionTex = makeBadgeDiscTexture({
      bg: ["#104db5", "#071d4d"],
      ring: "#eec972",
      topText: "GLOBAL NOMINEE",
      mainText: "NASA",
      subText: "SPACE APPS 2026",
      accent: "#fca5a5",
    });
    const missionFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.56, 40),
      new THREE.MeshBasicMaterial({ map: missionTex })
    );
    missionFace.position.z = 0.102;
    emblemGroup.add(missionFace);

    // Swept 3D Crimson-Coral Orbital Vector Chevron (classic aerospace swoosh!)
    const swooshCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.74, -0.34, 0.14),
      new THREE.Vector3(-0.18, 0.18, 0.22),
      new THREE.Vector3(0.42, 0.56, 0.16),
      new THREE.Vector3(0.76, 0.12, -0.06),
    ]);
    const swoosh = new THREE.Mesh(new THREE.TubeGeometry(swooshCurve, 28, 0.048, 12, false), crimsonMat);
    swoosh.castShadow = true;
    emblemGroup.add(swoosh);

    // Dual inclined golden astrolabe orbital rings (MODIS + VIIRS orbits!)
    const orbitRig = new THREE.Group();
    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.022, 10, 56), brassMat);
    orbit1.rotation.set(0.68, 0.35, 0.2);
    orbitRig.add(orbit1);

    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.018, 10, 56), brassMat);
    orbit2.rotation.set(-0.55, 0.52, -0.3);
    orbitRig.add(orbit2);

    // Tiny orbiting gold satellite node
    const sat = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.075, 0),
      new THREE.MeshStandardMaterial({
        color: col(0xfde047),
        emissive: col(0xf6c21c),
        emissiveIntensity: 1.2,
        roughness: 0.2,
        metalness: 0.9,
      })
    );
    sat.position.set(0.84, 0, 0);
    orbit1.add(sat);

    emblemGroup.add(orbitRig);
    g.add(emblemGroup);
    g.userData.orbitRig = orbitRig;

    // Faceted North-Star apex
    const apexStar = createStarMesh(0.17, 0.075, 0.055, brassMat);
    apexStar.position.y = 2.48;
    g.add(apexStar);

    return g;
  }

  global.Portfolio3D = global.Portfolio3D || {};
  global.Portfolio3D.AwardModels = {
    buildYaleYseaAward,
    buildAsrenAward,
    buildUndpIsfAward,
    buildNasaAward,
  };
})(window);
