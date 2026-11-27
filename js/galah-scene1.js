/* =========================================================
   HALAMAN 1: JALAN SAWAH SENJA (8 pelari, debu, burung, kelapa)
   ========================================================= */
(function () {
  const scene1El = document.getElementById('scene-1');
  const birdBtn = document.getElementById('obj-burung');
  const flyingBirdEl = document.getElementById('flying-bird');
  const treeBtn = document.getElementById('obj-pohon-kelapa');
  const palmCanopyImg = document.getElementById('palm-canopy-img');
  const fallingCoconutEl = document.getElementById('falling-coconut');
  const dustLayer = document.getElementById('dust-layer');
  const runnersLayer = document.getElementById('runners-layer');

  let sceneActive = false;
  let rafId = null;
  let transitionTimerId = null;

  function triggerOnce(el, className, durationMs) {
    if (!el || !sceneActive) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    window.setTimeout(() => el.classList.remove(className), durationMs);
  }

  if (birdBtn) {
    birdBtn.addEventListener('click', () => triggerOnce(birdBtn, 'is-hopping', 650));
  }

  if (treeBtn) {
    treeBtn.addEventListener('click', () => triggerOnce(treeBtn, 'is-gusting', 1600));
  }

  // =========================================================
  // PRELOAD ASET ANIMASI HALAMAN 1 & LATAR HALAMAN 2
  // =========================================================
  const FLY_FRAME_COUNT = 12;
  const flyFrameSrcs = Array.from(
    { length: FLY_FRAME_COUNT },
    (_, i) => `assets/burung-terbang/frame-${i + 1}.png`
  );
  flyFrameSrcs.forEach((src) => {
    const im = new Image();
    im.src = src;
  });

  const CANOPY_BEFORE_SRC = 'assets/pohon-kelapa-daun-before.png';
  const CANOPY_AFTER_SRC = 'assets/pohon-kelapa-daun.png';
  [
    CANOPY_BEFORE_SRC,
    CANOPY_AFTER_SRC,
    'assets/kelapa-jatuh.png',
    'assets/debu.png',
    'assets/halaman2/lapangan.png'
  ].forEach((src) => {
    const im = new Image();
    im.src = src;
  });

  // =========================================================
  // POOL EFEK JALAN BERDEBU
  // =========================================================
  const DUST_POOL_SIZE = 28;
  const dustPool = [];
  for (let i = 0; i < DUST_POOL_SIZE; i++) {
    const el = document.createElement('img');
    el.src = 'assets/debu.png';
    el.alt = '';
    el.draggable = false;
    el.className = 'dust-puff pixel-art absolute pointer-events-none hidden';
    dustLayer.appendChild(el);
    dustPool.push({ el, active: false, spawnAt: 0, x: 0, y: 0, scale: 1 });
  }
  let dustCursor = 0;
  const DUST_LIFE_MS = 680;

  function spawnDust(now, x, y, scale) {
    const puff = dustPool[dustCursor];
    dustCursor = (dustCursor + 1) % DUST_POOL_SIZE;
    puff.active = true;
    puff.spawnAt = now;
    puff.x = x - 2.2 * scale;
    puff.y = y + 0.3;
    puff.scale = scale;
    puff.el.classList.remove('hidden');
  }

  function updateDust(now) {
    let anyDust = false;
    for (let i = 0; i < dustPool.length; i++) {
      const p = dustPool[i];
      if (!p.active) continue;
      const age = now - p.spawnAt;
      if (age >= DUST_LIFE_MS) {
        p.active = false;
        p.el.classList.add('hidden');
        continue;
      }
      anyDust = true;
      const t = age / DUST_LIFE_MS;
      const ease = 1 - (1 - t) * (1 - t);
      const dx = -3.4 * ease * p.scale;
      const dy = -1.6 * ease * p.scale;
      const s = p.scale * (0.72 + 0.52 * ease);
      const alpha = (1 - t) * 0.78;
      p.el.style.left = (p.x + dx).toFixed(3) + '%';
      p.el.style.top = (p.y + dy).toFixed(3) + '%';
      p.el.style.opacity = alpha.toFixed(3);
      p.el.style.transform = `translate(-70%, -88%) scale(${s.toFixed(3)})`;
    }
    return anyDust;
  }

  // =========================================================
  // BARISAN 8 KARAKTER BERLARI
  // =========================================================
  const PART_NAMES = [
    'rambut-belakang',
    'lengan-belakang',
    'kaki-belakang',
    'kaki-depan',
    'badan',
    'lengan-depan',
    'kepala'
  ];

  const STAGGER_MS = 520;
  const RUN_DURATION_MS = 5400;

  const CHARACTERS = [
    { id: 'karakter-1', delayMs: 0 * STAGGER_MS, yOffset: 0.0, strideHz: 2.6, phaseOffset: 0.0, hairTrailBase: 0 },
    { id: 'karakter-2', delayMs: 1 * STAGGER_MS, yOffset: 0.9, strideHz: 2.65, phaseOffset: 1.3, hairTrailBase: 0 },
    { id: 'karakter-3', delayMs: 2 * STAGGER_MS, yOffset: -0.6, strideHz: 2.55, phaseOffset: 2.6, hairTrailBase: 0 },
    { id: 'karakter-4', delayMs: 3 * STAGGER_MS, yOffset: 0.7, strideHz: 2.62, phaseOffset: 0.7, hairTrailBase: 0 },
    { id: 'karakter-5', delayMs: 4 * STAGGER_MS, yOffset: -0.4, strideHz: 2.68, phaseOffset: 2.0, hairTrailBase: 0 },
    { id: 'karakter-6', delayMs: 5 * STAGGER_MS, yOffset: 1.0, strideHz: 2.58, phaseOffset: 3.1, hairTrailBase: 0 },
    { id: 'karakter-7', delayMs: 6 * STAGGER_MS, yOffset: -0.5, strideHz: 2.64, phaseOffset: 1.1, hairTrailBase: 0 },
    { id: 'karakter-8', delayMs: 7 * STAGGER_MS, yOffset: 0.5, strideHz: 2.6, phaseOffset: 2.4, hairTrailBase: 0 }
  ];

  const PATH = {
    p0: { x: -2.0, y: 77.5, scale: 0.44 },
    p1: { x: 48.0, y: 88.5, scale: 0.76 },
    p2: { x: 109.0, y: 97.5, scale: 1.06 }
  };

  CHARACTERS.forEach((cfg) => {
    PART_NAMES.forEach((part) => {
      const preload = new Image();
      preload.src = `assets/karakter/${cfg.id}/${part}.png`;
    });
  });

  function createRunnerRig(cfg) {
    const rig = document.createElement('div');
    rig.className = 'runner-rig pixel-art absolute hidden';
    rig.style.zIndex = String(22 + Math.round((cfg.yOffset + 1.5) * 1.5));

    const shadowEl = document.createElement('div');
    shadowEl.className = 'runner-shadow';
    rig.appendChild(shadowEl);

    const bodyGroup = document.createElement('div');
    bodyGroup.className = 'runner-body-group';

    const parts = {};
    PART_NAMES.forEach((partName) => {
      const img = document.createElement('img');
      img.src = `assets/karakter/${cfg.id}/${partName}.png`;
      img.alt = '';
      img.draggable = false;
      img.className = `runner-part part-${partName}`;
      bodyGroup.appendChild(img);
      parts[partName] = img;
    });

    rig.appendChild(bodyGroup);
    runnersLayer.appendChild(rig);

    return { cfg, rig, shadowEl, bodyGroup, parts, active: false, nextDustAt: 0 };
  }

  const runners = CHARACTERS.map(createRunnerRig);

  function quadBezier(a, b, c, t) {
    const u = 1 - t;
    return u * u * a + 2 * u * t * b + t * t * c;
  }

  function cubicBezier(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  }

  function applyRunnerPose(runner, now, localElapsedMs, progress, reducedMotion) {
    const { cfg, rig, shadowEl, bodyGroup, parts } = runner;
    const x = quadBezier(PATH.p0.x, PATH.p1.x, PATH.p2.x, progress);
    const y = quadBezier(PATH.p0.y, PATH.p1.y, PATH.p2.y, progress) + cfg.yOffset;
    const scale = quadBezier(PATH.p0.scale, PATH.p1.scale, PATH.p2.scale, progress);

    rig.style.left = x.toFixed(3) + '%';
    rig.style.top = y.toFixed(3) + '%';
    rig.style.transform = `translate(-50%, -98%) scale(${scale.toFixed(4)})`;

    if (x > 16.5 && x < 102 && now >= runner.nextDustAt) {
      spawnDust(now, x, y, scale);
      runner.nextDustAt = now + 230;
    }

    const elapsedSec = localElapsedMs / 1000;
    const phase = elapsedSec * Math.PI * 2 * cfg.strideHz + cfg.phaseOffset;
    const bounce = Math.abs(Math.sin(phase));
    const lean = 5.5 + Math.sin(phase * 2) * 1.0;

    bodyGroup.style.transform = `translateY(${(-bounce * 4.2).toFixed(2)}%) rotate(${lean.toFixed(2)}deg)`;

    const shadowScale = 1 - bounce * 0.22;
    shadowEl.style.opacity = (0.42 - bounce * 0.12).toFixed(3);
    shadowEl.style.transform = `translateX(-50%) scale(${shadowScale.toFixed(3)}, ${(shadowScale * 0.92).toFixed(3)})`;

    const fSin = Math.sin(phase);
    const fCos = Math.cos(phase);
    const fLift = Math.max(0, -fCos);
    parts['kaki-depan'].style.transform =
      `translate(${(fSin * 6.5).toFixed(2)}%, ${(-fLift * 5.8).toFixed(2)}%) rotate(${(-fSin * 16).toFixed(2)}deg)`;

    const bPhase = phase + Math.PI;
    const bSin = Math.sin(bPhase);
    const bCos = Math.cos(bPhase);
    const bLift = Math.max(0, -bCos);
    parts['kaki-belakang'].style.transform =
      `translate(${(bSin * 6.5).toFixed(2)}%, ${(-bLift * 5.8).toFixed(2)}%) rotate(${(-bSin * 16).toFixed(2)}deg)`;

    parts['lengan-depan'].style.transform =
      `translateY(${(-bounce * 0.9).toFixed(2)}%) rotate(${(fSin * 22).toFixed(2)}deg)`;
    parts['lengan-belakang'].style.transform =
      `translateY(${(-bounce * 0.9).toFixed(2)}%) rotate(${(-fSin * 20).toFixed(2)}deg)`;

    parts['badan'].style.transform = `rotate(${(fSin * 2.0).toFixed(2)}deg)`;
    parts['kepala'].style.transform =
      `translateY(${(bounce * 1.0).toFixed(2)}%) rotate(${(-Math.sin(phase * 2) * 1.6).toFixed(2)}deg)`;

    if (cfg.hairTrailBase > 0) {
      const hairTrail = cfg.hairTrailBase + Math.sin(phase * 2 - 0.7) * 1.8;
      parts['rambut-belakang'].style.transform =
        `translate(${(-0.4 - bounce * 0.4).toFixed(2)}%, ${(bounce * 0.6).toFixed(2)}%) rotate(${hairTrail.toFixed(2)}deg)`;
    }
  }

  // =========================================================
  // ANIMASI BURUNG TERBANG (12 FRAME) & HINGGAP KEMBALI
  // =========================================================
  const BIRD_TAKEOFF_MS = 550;
  const BIRD_FLIGHT_MS = 6400;
  let lastFlyFrame = -1;

  function updateBirdFlight(globalElapsed, reducedMotion) {
    const flightTime = globalElapsed - BIRD_TAKEOFF_MS;
    if (flightTime < 0) {
      birdBtn.classList.remove('hidden');
      flyingBirdEl.classList.add('hidden');
      return true;
    }
    if (flightTime >= BIRD_FLIGHT_MS) {
      flyingBirdEl.classList.add('hidden');
      birdBtn.classList.remove('hidden');
      return false;
    }

    birdBtn.classList.add('hidden');
    flyingBirdEl.classList.remove('hidden');

    const p = flightTime / BIRD_FLIGHT_MS;
    let x, y, facing, tiltDeg;

    if (p < 0.48) {
      const t = p / 0.48;
      const ease = t * (2 - t);
      x = cubicBezier(16.2, 30.0, 56.0, 74.0, ease);
      y = cubicBezier(79.5, 50.0, 26.0, 24.0, ease);
      facing = 1;
      tiltDeg = -10 * (1 - t);
    } else {
      const t = (p - 0.48) / 0.52;
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      x = cubicBezier(74.0, 62.0, 28.0, 16.2, ease);
      y = cubicBezier(24.0, 13.0, 42.0, 79.5, ease);
      facing = -1;
      tiltDeg = 8 * Math.sin(t * Math.PI);
    }

    const frameIdx = Math.floor((flightTime / 72) % FLY_FRAME_COUNT);
    if (frameIdx !== lastFlyFrame) {
      lastFlyFrame = frameIdx;
      flyingBirdEl.src = flyFrameSrcs[frameIdx];
    }
    y += Math.sin(flightTime * 0.012) * 0.9;

    flyingBirdEl.style.left = x.toFixed(3) + '%';
    flyingBirdEl.style.top = y.toFixed(3) + '%';
    flyingBirdEl.style.transform =
      `translate(-50%, -50%) scaleX(${facing}) rotate(${tiltDeg.toFixed(2)}deg)`;
    return true;
  }

  // =========================================================
  // ANIMASI BUAH KELAPA JATUH (BEFORE -> NGAGULUTUK -> AFTER)
  // =========================================================
  const COCONUT_TRIGGER_MS = 3200;
  const COCONUT_FALL_MS = 500;
  const COCONUT_BOUNCE_MS = 320;
  const COCONUT_ROLL_MS = 1150;
  const COCONUT_TOTAL_MS = COCONUT_FALL_MS + COCONUT_BOUNCE_MS + COCONUT_ROLL_MS;
  let switchedToAfter = false;

  function updateFallingCoconut(globalElapsed) {
    const dt = globalElapsed - COCONUT_TRIGGER_MS;
    if (dt < 0) {
      if (switchedToAfter) {
        switchedToAfter = false;
        palmCanopyImg.src = CANOPY_BEFORE_SRC;
      }
      fallingCoconutEl.classList.add('hidden');
      return true;
    }

    if (!switchedToAfter) {
      switchedToAfter = true;
      palmCanopyImg.src = CANOPY_AFTER_SRC;
    }

    if (dt >= COCONUT_TOTAL_MS) {
      fallingCoconutEl.classList.add('hidden');
      return false;
    }

    fallingCoconutEl.classList.remove('hidden');

    const startX = 78.4;
    const startY = 44.9;
    const groundY = 93.2;
    let x = startX;
    let y = startY;
    let rot = 0;

    if (dt < COCONUT_FALL_MS) {
      const t = dt / COCONUT_FALL_MS;
      x = startX + t * 2.2;
      y = startY + (groundY - startY) * (t * t);
      rot = t * 28;
    } else if (dt < COCONUT_FALL_MS + COCONUT_BOUNCE_MS) {
      const t = (dt - COCONUT_FALL_MS) / COCONUT_BOUNCE_MS;
      const arc = Math.sin(t * Math.PI);
      x = 80.4 - t * 2.4;
      y = groundY - arc * 5.2 + t * 1.4;
      rot = 28 - t * 85;
    } else {
      const t = (dt - COCONUT_FALL_MS - COCONUT_BOUNCE_MS) / COCONUT_ROLL_MS;
      const ease = t * (0.4 + 0.6 * t);
      x = 78.0 - ease * 11.5;
      y = 94.6 + ease * 16.5;
      rot = -57 - ease * 640;
    }

    fallingCoconutEl.style.left = x.toFixed(3) + '%';
    fallingCoconutEl.style.top = y.toFixed(3) + '%';
    fallingCoconutEl.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`;
    return true;
  }

  // =========================================================
  // LOOP UTAMA & TRANSISI OTOMATIS KE HALAMAN 2
  // =========================================================
  let isRunning = false;
  let startTime = null;
  let transitionScheduled = false;

  function clearScene1Timers() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (transitionTimerId !== null) {
      window.clearTimeout(transitionTimerId);
      transitionTimerId = null;
    }
  }

  function transitionToScene2() {
    if (!sceneActive) return;
    sceneActive = false;
    isRunning = false;
    clearScene1Timers();
    if (scene1El) {
      scene1El.classList.remove('is-active');
      scene1El.setAttribute('aria-hidden', 'true');
    }
    if (window.GalahAsinScene2) {
      window.GalahAsinScene2.enter();
    }
  }

  function step(now) {
    if (!isRunning || !sceneActive) return;
    if (startTime === null) startTime = now;
    const globalElapsed = Math.max(0, now - startTime);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let anyRunnersRemaining = false;

    for (let i = 0; i < runners.length; i++) {
      const r = runners[i];
      const localElapsed = globalElapsed - r.cfg.delayMs;

      if (localElapsed < 0) {
        anyRunnersRemaining = true;
        continue;
      }

      if (localElapsed < RUN_DURATION_MS) {
        anyRunnersRemaining = true;
        if (!r.active) {
          r.active = true;
          r.nextDustAt = now;
          r.rig.classList.remove('hidden');
        }
        applyRunnerPose(r, now, localElapsed, localElapsed / RUN_DURATION_MS, reducedMotion);
      } else if (r.active) {
        r.active = false;
        r.rig.classList.add('hidden');
      }
    }

    const dustRemaining = updateDust(now);
    const birdRemaining = updateBirdFlight(globalElapsed, reducedMotion);
    const coconutRemaining = updateFallingCoconut(globalElapsed);

    if (anyRunnersRemaining || dustRemaining || birdRemaining || coconutRemaining) {
      rafId = window.requestAnimationFrame(step);
    } else {
      isRunning = false;
      rafId = null;
      if (!transitionScheduled) {
        transitionScheduled = true;
        transitionTimerId = window.setTimeout(transitionToScene2, 420);
      }
    }
  }

  function resetVisuals() {
    clearScene1Timers();
    isRunning = false;
    transitionScheduled = false;
    startTime = null;
    switchedToAfter = false;
    if (palmCanopyImg) palmCanopyImg.src = CANOPY_BEFORE_SRC;
    if (fallingCoconutEl) fallingCoconutEl.classList.add('hidden');
    if (flyingBirdEl) flyingBirdEl.classList.add('hidden');
    if (birdBtn) birdBtn.classList.remove('hidden');

    runners.forEach((r) => {
      r.active = false;
      r.rig.classList.add('hidden');
    });
    dustPool.forEach((p) => {
      p.active = false;
      p.el.classList.add('hidden');
    });
  }

  function startRun() {
    if (!sceneActive || isRunning) return;
    resetVisuals();
    isRunning = true;
    rafId = window.requestAnimationFrame(step);
  }

  function enter() {
    if (!scene1El) return;
    if (window.GalahAsinScene2) window.GalahAsinScene2.reset();
    if (window.GalahAsinScene3) window.GalahAsinScene3.reset();
    sceneActive = true;
    scene1El.classList.add('is-active');
    scene1El.setAttribute('aria-hidden', 'false');
    // Otomatis berlari saat masuk ke Halaman 1 Galah Asin
    startRun();
  }

  function reset() {
    sceneActive = false;
    resetVisuals();
    if (scene1El) {
      scene1El.classList.remove('is-active');
      scene1El.setAttribute('aria-hidden', 'true');
    }
  }

  window.__galahAsinRunner = { startRun };
  window.GalahAsinScene1 = { enter, reset, startRun };
})();
