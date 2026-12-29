/* ============================================================================
 * PROCEDURAL WEB AUDIO FOLEY ENGINE (ZERO EXTERNAL AUDIO FILES)
 * Synthesizes crisp, tactile, organic sound effects on user interaction:
 *   - playLockedDoor(): Heavy wooden double-rattle + metallic brass latch clack
 *   - playComingSoonDrop(): Deep soft cinematic landing thud + warm chord shimmer
 *   - playRooBoop(): Playful gentle robotic chirp
 * ============================================================================ */
(function (global) {
  "use strict";

  let ctx = null;

  function ensureContext() {
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function playLatchHit(audioCtx, startTime, gainScale = 1.0) {
    // 1. Metallic brass bolt click
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(620, startTime);
    osc.frequency.exponentialRampToValueAtTime(140, startTime + 0.055);
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(0.16 * gainScale, startTime + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.075);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.08);

    // 2. Heavy hollow solid-wood door thud
    const wood = audioCtx.createOscillator();
    const wg = audioCtx.createGain();
    wood.type = "sine";
    wood.frequency.setValueAtTime(128, startTime);
    wood.frequency.exponentialRampToValueAtTime(48, startTime + 0.12);
    wg.gain.setValueAtTime(0.001, startTime);
    wg.gain.linearRampToValueAtTime(0.24 * gainScale, startTime + 0.008);
    wg.gain.exponentialRampToValueAtTime(0.001, startTime + 0.14);
    wood.connect(wg).connect(audioCtx.destination);
    wood.start(startTime);
    wood.stop(startTime + 0.15);
  }

  function playLockedDoor() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    // Double rattle: tug-clack, tug-clack!
    playLatchHit(audioCtx, t, 1.0);
    playLatchHit(audioCtx, t + 0.14, 0.85);
    playLatchHit(audioCtx, t + 0.27, 0.52);
  }

  function playComingSoonDrop() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t = audioCtx.currentTime;

    // Weighty physical landing thump
    const thump = audioCtx.createOscillator();
    const tg = audioCtx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(115, t);
    thump.frequency.exponentialRampToValueAtTime(36, t + 0.24);
    tg.gain.setValueAtTime(0.001, t);
    tg.gain.linearRampToValueAtTime(0.28, t + 0.012);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    thump.connect(tg).connect(audioCtx.destination);
    thump.start(t);
    thump.stop(t + 0.3);

    // Subtle warm sunlit chime
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, t + 0.04 + idx * 0.04);
      g.gain.setValueAtTime(0.0005, t + 0.04 + idx * 0.04);
      g.gain.linearRampToValueAtTime(0.032, t + 0.08 + idx * 0.04);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.85 + idx * 0.04);
      o.connect(g).connect(audioCtx.destination);
      o.start(t + 0.04 + idx * 0.04);
      o.stop(t + 0.9 + idx * 0.04);
    });
  }

  function playRooBoop() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(740, t + 0.09);
    o.frequency.exponentialRampToValueAtTime(560, t + 0.17);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.19);
    o.connect(g).connect(audioCtx.destination);
    o.start(t);
    o.stop(t + 0.2);
  }

  function playDoorCreak() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    // Crisp brass latch unclick
    playLatchHit(audioCtx, t, 0.72);
    // Gentle warm timber hinge creak
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(195, t + 0.08);
    osc.frequency.exponentialRampToValueAtTime(280, t + 0.24);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.42);

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(520, t + 0.08);
    filter.Q.setValueAtTime(6.0, t + 0.08);

    g.gain.setValueAtTime(0.0005, t + 0.08);
    g.gain.linearRampToValueAtTime(0.042, t + 0.16);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.46);
    osc.connect(filter).connect(g).connect(audioCtx.destination);
    osc.start(t + 0.08);
    osc.stop(t + 0.48);
  }

  function playJumpWhoosh() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    // Playful bouncy upward cartoon leap sweep
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(690, t + 0.22);
    o.frequency.exponentialRampToValueAtTime(480, t + 0.36);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.38);
    o.connect(g).connect(audioCtx.destination);
    o.start(t);
    o.stop(t + 0.4);
  }

  function playElasticBoing(intensity = 1.0) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    const base = 175 + Math.min(1.5, intensity) * 65;
    o.frequency.setValueAtTime(base, t);
    o.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.07);
    o.frequency.exponentialRampToValueAtTime(base * 1.15, t + 0.16);
    o.frequency.exponentialRampToValueAtTime(base * 1.65, t + 0.24);
    o.frequency.exponentialRampToValueAtTime(base * 1.25, t + 0.34);

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(Math.min(0.14, 0.08 * intensity), t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.36);
    o.connect(g).connect(audioCtx.destination);
    o.start(t);
    o.stop(t + 0.38);
  }

  global.PortfolioAudio = {
    playLockedDoor,
    playDoorCreak,
    playJumpWhoosh,
    playElasticBoing,
    playComingSoonDrop,
    playRooBoop,
  };
})(window);
