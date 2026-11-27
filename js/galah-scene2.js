/* =========================================================
   HALAMAN 2: LAPANGAN GALAH ASIN
   - 8 karakter masuk berbaris dari pojok kiri bawah (batu pijakan)
   - Efek debu kaki selama berlari
   - Berhenti di 8 titik lingkaran dengan animasi napas/idle halus
   ========================================================= */
(function () {
  const scene2El = document.getElementById('scene-2');
  const runnersLayer = document.getElementById('h2-runners-layer');
  const dustLayer = document.getElementById('h2-dust-layer');

  const PART_NAMES = [
    'rambut-belakang',
    'lengan-belakang',
    'kaki-belakang',
    'kaki-depan',
    'badan',
    'lengan-depan',
    'kepala'
  ];

  // Titik masuk pojok kiri bawah & gerbang keluar batu pijakan
  const START = { x: -3.5, y: 98.5 };
  const GATE = { x: 19.5, y: 82.0 };

  const ENTRY_DELAY_MS = 350;
  const STAGGER_MS = 380;
  const SPEED_PCT_PER_SEC = 26.5;
  const DUST_LIFE_MS = 600;
  const DUST_POOL_SIZE = 28;
  const TRANSITION_TO_SCENE3_HOLD_MS = 2200;

  // 4 Penjaga (4 persimpangan garis tengah) & 4 Penyerang (depan garis kiri, tanpa penonton)
  const FORMATION = [
    { id: 'karakter-1', role: 'penjaga', tx: 73.44, ty: 58.43, finalFacing: -1, cpX: 42, cpY: 70, strideHz: 2.62, phaseOffset: 0.2, hairTrailBase: 0 },
    { id: 'karakter-5', role: 'penjaga', tx: 63.67, ty: 68.52, finalFacing: -1, cpX: 39, cpY: 75, strideHz: 2.68, phaseOffset: 1.3, hairTrailBase: 0 },
    { id: 'karakter-2', role: 'penjaga', tx: 53.42, ty: 77.22, finalFacing: -1, cpX: 35, cpY: 79, strideHz: 2.64, phaseOffset: 2.4, hairTrailBase: 0 },
    { id: 'karakter-4', role: 'penjaga', tx: 42.58, ty: 87.13, finalFacing: -1, cpX: 30, cpY: 85, strideHz: 2.58, phaseOffset: 0.8, hairTrailBase: 0 },
    { id: 'karakter-8', role: 'penyerang', tx: 30.2, ty: 79.4, finalFacing: 1, cpX: 24, cpY: 80, strideHz: 2.6, phaseOffset: 1.9, hairTrailBase: 0 },
    { id: 'karakter-6', role: 'penyerang', tx: 37.2, ty: 89.2, finalFacing: 1, cpX: 28, cpY: 87, strideHz: 2.56, phaseOffset: 3.1, hairTrailBase: 0 },
    { id: 'karakter-3', role: 'penyerang', tx: 32.8, ty: 90.4, finalFacing: 1, cpX: 25, cpY: 87, strideHz: 2.66, phaseOffset: 0.5, hairTrailBase: 0 },
    { id: 'karakter-7', role: 'penyerang', tx: 26.2, ty: 83.2, finalFacing: 1, cpX: 22, cpY: 82, strideHz: 2.62, phaseOffset: 2.2, hairTrailBase: 0 }
  ];

  // =========================================================
  // POOL EFEK JALAN BERDEBU HALAMAN 2
  // =========================================================
  const dustPool = [];
  if (dustLayer) {
    for (let i = 0; i < DUST_POOL_SIZE; i++) {
      const el = document.createElement('img');
      el.src = 'assets/debu.png';
      el.alt = '';
      el.draggable = false;
      el.className = 'h2-dust-puff pixel-art absolute pointer-events-none hidden';
      dustLayer.appendChild(el);
      dustPool.push({ el, active: false, spawnAt: 0, x: 0, y: 0, dirX: 1, dirY: 0, scale: 1 });
    }
  }
  let dustCursor = 0;

  function spawnDust(now, x, y, dirX, dirY, scale) {
    if (dustPool.length === 0) return;
    const puff = dustPool[dustCursor];
    dustCursor = (dustCursor + 1) % DUST_POOL_SIZE;
    puff.active = true;
    puff.spawnAt = now;
    puff.x = x - dirX * 1.8 * scale;
    puff.y = y - dirY * 0.6 * scale + 0.3;
    puff.dirX = dirX;
    puff.dirY = dirY;
    puff.scale = scale;
    puff.el.classList.remove('hidden');
  }

  function updateDust(now) {
    for (let i = 0; i < dustPool.length; i++) {
      const p = dustPool[i];
      if (!p.active) continue;
      const age = now - p.spawnAt;
      if (age >= DUST_LIFE_MS) {
        p.active = false;
        p.el.classList.add('hidden');
        continue;
      }
      const t = age / DUST_LIFE_MS;
      const ease = 1 - (1 - t) * (1 - t);
      const dx = -p.dirX * 2.8 * ease * p.scale;
      const dy = (-p.dirY * 1.1 - 1.2) * ease * p.scale;
      const s = p.scale * (0.65 + 0.45 * ease);
      const alpha = (1 - t) * 0.68;
      p.el.style.left = (p.x + dx).toFixed(3) + '%';
      p.el.style.top = (p.y + dy).toFixed(3) + '%';
      p.el.style.opacity = alpha.toFixed(3);
      p.el.style.transform = `translate(-65%, -88%) scale(${s.toFixed(3)})`;
    }
  }

  // =========================================================
  // PEMBENTUKAN LINTASAN & RIG 8 KARAKTER
  // =========================================================
  function quadBezier(a, b, c, t) {
    const u = 1 - t;
    return u * u * a + 2 * u * t * b + t * t * c;
  }

  function buildPathTable(cfg) {
    const seg1Len = Math.hypot(GATE.x - START.x, GATE.y - START.y);
    const samples2 = 16;
    const pts2 = [];
    let seg2Len = 0;
    let prevX = GATE.x;
    let prevY = GATE.y;
    pts2.push({ x: prevX, y: prevY, cum: 0 });

    for (let i = 1; i <= samples2; i++) {
      const u = i / samples2;
      const x = quadBezier(GATE.x, cfg.cpX, cfg.tx, u);
      const y = quadBezier(GATE.y, cfg.cpY, cfg.ty, u);
      seg2Len += Math.hypot(x - prevX, y - prevY);
      pts2.push({ x, y, cum: seg2Len });
      prevX = x;
      prevY = y;
    }

    const totalLen = seg1Len + seg2Len;
    const durationMs = Math.max(1400, (totalLen / SPEED_PCT_PER_SEC) * 1000);
    return { seg1Len, seg2Len, totalLen, pts2, durationMs };
  }

  function samplePath(pathData, s) {
    const dist = Math.max(0, Math.min(1, s)) * pathData.totalLen;
    if (dist <= pathData.seg1Len) {
      const u = pathData.seg1Len > 0 ? dist / pathData.seg1Len : 1;
      const dx = GATE.x - START.x;
      const dy = GATE.y - START.y;
      const len = Math.hypot(dx, dy) || 1;
      return {
        x: START.x + dx * u,
        y: START.y + dy * u,
        dirX: dx / len,
        dirY: dy / len
      };
    }

    const d2 = dist - pathData.seg1Len;
    const pts = pathData.pts2;
    for (let i = 1; i < pts.length; i++) {
      if (d2 <= pts[i].cum || i === pts.length - 1) {
        const span = pts[i].cum - pts[i - 1].cum;
        const u = span > 0 ? (d2 - pts[i - 1].cum) / span : 1;
        const dx = pts[i].x - pts[i - 1].x;
        const dy = pts[i].y - pts[i - 1].y;
        const len = Math.hypot(dx, dy) || 1;
        return {
          x: pts[i - 1].x + dx * u,
          y: pts[i - 1].y + dy * u,
          dirX: dx / len,
          dirY: dy / len
        };
      }
    }

    return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y, dirX: 1, dirY: 0 };
  }

  function easeArrival(t) {
    // Kecepatan lari konstan lalu melambat mulus pada 22% akhir saat tiba di lingkaran
    const decelStart = 0.78;
    const vConst = 1 / (decelStart + (1 - decelStart) * 0.5);
    if (t < decelStart) {
      return vConst * t;
    }
    const u = (t - decelStart) / (1 - decelStart);
    return vConst * (decelStart + (1 - decelStart) * (u - 0.5 * u * u));
  }

  function createRunner(cfg, idx) {
    const rig = document.createElement('div');
    rig.className = 'h2-runner-rig pixel-art absolute hidden';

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
    if (runnersLayer) {
      runnersLayer.appendChild(rig);
    }

    const pathData = buildPathTable(cfg);
    return {
      cfg,
      delayMs: ENTRY_DELAY_MS + idx * STAGGER_MS,
      pathData,
      rig,
      shadowEl,
      bodyGroup,
      parts,
      active: false,
      arrived: false,
      nextDustAt: 0
    };
  }

  const runners = FORMATION.map(createRunner);

  function computeDepthScale(y) {
    const norm = Math.max(0, Math.min(1, (y - 54) / 46));
    return 0.82 + norm * 0.24;
  }

  function applyIdlePose(runner, elapsedSec, x, y, reducedMotion) {
    const { cfg, rig, shadowEl, bodyGroup, parts } = runner;
    const scale = computeDepthScale(y);
    rig.style.left = x.toFixed(3) + '%';
    rig.style.top = y.toFixed(3) + '%';
    rig.style.zIndex = String(20 + Math.round(y * 0.5));
    rig.style.transform = `translate(-50%, -98%) scale(${(scale * cfg.finalFacing).toFixed(4)}, ${scale.toFixed(4)})`;

    shadowEl.style.opacity = '0.42';
    shadowEl.style.transform = 'translateX(-50%) scale(1)';

    parts['kaki-depan'].style.transform = 'none';
    parts['kaki-belakang'].style.transform = 'none';
    parts['badan'].style.transform = 'none';

    const breath = Math.sin(elapsedSec * Math.PI * 2 * 0.42 + cfg.phaseOffset);
    const lift = 0.5 + 0.5 * breath;

    bodyGroup.style.transform = `translateY(${(-0.45 * lift).toFixed(2)}%) scaleY(${(1 + 0.007 * lift).toFixed(4)})`;
    parts['kepala'].style.transform = `translateY(${(0.3 * breath).toFixed(2)}%) rotate(${(0.65 * breath).toFixed(2)}deg)`;
    parts['lengan-depan'].style.transform = `rotate(${(1.4 * breath).toFixed(2)}deg)`;
    parts['lengan-belakang'].style.transform = `rotate(${(-1.4 * breath).toFixed(2)}deg)`;

    if (cfg.hairTrailBase > 0) {
      parts['rambut-belakang'].style.transform =
        `rotate(${(1.2 * Math.sin(elapsedSec * 1.9 + cfg.phaseOffset)).toFixed(2)}deg)`;
    } else {
      parts['rambut-belakang'].style.transform = 'none';
    }
  }

  function applyRunningPose(runner, now, localElapsedMs, progress, reducedMotion) {
    const { cfg, pathData, rig, shadowEl, bodyGroup, parts } = runner;
    const s = easeArrival(progress);
    const pos = samplePath(pathData, s);
    const scale = computeDepthScale(pos.y);

    // Transisi halus antara berlari (1) -> berdiri siap (0) di 20% akhir
    let runBlend = 1;
    if (progress >= 0.8) {
      const u = (progress - 0.8) / 0.2;
      runBlend = 1 - u * u * (3 - 2 * u);
    }

    const facing = progress >= 0.94 ? cfg.finalFacing : 1;

    rig.style.left = pos.x.toFixed(3) + '%';
    rig.style.top = pos.y.toFixed(3) + '%';
    rig.style.zIndex = String(20 + Math.round(pos.y * 0.5));
    rig.style.transform = `translate(-50%, -98%) scale(${(scale * facing).toFixed(4)}, ${scale.toFixed(4)})`;

    if (runBlend > 0.35 && pos.x > 1.5 && now >= runner.nextDustAt) {
      spawnDust(now, pos.x, pos.y, pos.dirX, pos.dirY, scale);
      runner.nextDustAt = now + 220;
    }

    const elapsedSec = localElapsedMs / 1000;
    const phase = elapsedSec * Math.PI * 2 * cfg.strideHz + cfg.phaseOffset;
    const bounce = Math.abs(Math.sin(phase)) * runBlend;
    const lean = (5.2 + Math.sin(phase * 2) * 0.9) * runBlend;

    const breath = Math.sin(elapsedSec * Math.PI * 2 * 0.42 + cfg.phaseOffset);
    const idleLift = 0.5 + 0.5 * breath;
    const idleBlend = 1 - runBlend;

    bodyGroup.style.transform =
      `translateY(${(-bounce * 4.0 - 0.45 * idleLift * idleBlend).toFixed(2)}%) ` +
      `rotate(${lean.toFixed(2)}deg) ` +
      `scaleY(${(1 + 0.007 * idleLift * idleBlend).toFixed(4)})`;

    const shadowScale = 1 - bounce * 0.22;
    shadowEl.style.opacity = (0.42 - bounce * 0.12).toFixed(3);
    shadowEl.style.transform =
      `translateX(-50%) scale(${shadowScale.toFixed(3)}, ${(shadowScale * 0.92).toFixed(3)})`;

    const fSin = Math.sin(phase) * runBlend;
    const fCos = Math.cos(phase);
    const fLift = Math.max(0, -fCos) * runBlend;
    parts['kaki-depan'].style.transform =
      `translate(${(fSin * 6.2).toFixed(2)}%, ${(-fLift * 5.6).toFixed(2)}%) rotate(${(-fSin * 15).toFixed(2)}deg)`;

    const bPhase = phase + Math.PI;
    const bSin = Math.sin(bPhase) * runBlend;
    const bCos = Math.cos(bPhase);
    const bLift = Math.max(0, -bCos) * runBlend;
    parts['kaki-belakang'].style.transform =
      `translate(${(bSin * 6.2).toFixed(2)}%, ${(-bLift * 5.6).toFixed(2)}%) rotate(${(-bSin * 15).toFixed(2)}deg)`;

    const idleArm = 1.4 * breath * idleBlend;
    parts['lengan-depan'].style.transform =
      `translateY(${(-bounce * 0.85).toFixed(2)}%) rotate(${(fSin * 21 + idleArm).toFixed(2)}deg)`;
    parts['lengan-belakang'].style.transform =
      `translateY(${(-bounce * 0.85).toFixed(2)}%) rotate(${(-fSin * 19 - idleArm).toFixed(2)}deg)`;

    parts['badan'].style.transform = `rotate(${(fSin * 1.9).toFixed(2)}deg)`;
    parts['kepala'].style.transform =
      `translateY(${(bounce * 0.95 + 0.3 * breath * idleBlend).toFixed(2)}%) ` +
      `rotate(${(-Math.sin(phase * 2) * 1.5 * runBlend + 0.65 * breath * idleBlend).toFixed(2)}deg)`;

    if (cfg.hairTrailBase > 0) {
      const hairRun = (cfg.hairTrailBase + Math.sin(phase * 2 - 0.7) * 1.8) * runBlend;
      const hairIdle = 1.0 * Math.sin(elapsedSec * 1.9 + cfg.phaseOffset) * idleBlend;
      parts['rambut-belakang'].style.transform =
        `translate(${((-0.4 - bounce * 0.4) * runBlend).toFixed(2)}%, ${(bounce * 0.6 * runBlend).toFixed(2)}%) rotate(${(hairRun + hairIdle).toFixed(2)}deg)`;
    }
  }

  // =========================================================
  // LOOP ANIMASI & KONTROL HALAMAN 2
  // =========================================================
  let isActive = false;
  let startTime = null;
  let rafId = null;
  let transitionScheduled = false;
  let transitionTimerId = null;
  let fadeStopTimerId = null;

  function transitionToScene3() {
    if (!isActive) return;
    if (scene2El) {
      scene2El.classList.remove('is-active');
      scene2El.setAttribute('aria-hidden', 'true');
    }
    if (window.GalahAsinScene3) {
      window.GalahAsinScene3.enter();
    }
    fadeStopTimerId = window.setTimeout(() => {
      isActive = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      fadeStopTimerId = null;
    }, 900);
  }

  function step(now) {
    if (!isActive) return;
    if (startTime === null) startTime = now;
    const globalElapsed = Math.max(0, now - startTime);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let allArrived = true;

    for (let i = 0; i < runners.length; i++) {
      const r = runners[i];
      const localElapsed = globalElapsed - r.delayMs;

      if (localElapsed < 0) {
        allArrived = false;
        continue;
      }

      if (!r.active) {
        r.active = true;
        r.nextDustAt = now;
        r.rig.classList.remove('hidden');
      }

      if (localElapsed < r.pathData.durationMs) {
        allArrived = false;
        const progress = localElapsed / r.pathData.durationMs;
        applyRunningPose(r, now, localElapsed, progress, reducedMotion);
      } else {
        r.arrived = true;
        applyIdlePose(r, localElapsed / 1000, r.cfg.tx, r.cfg.ty, reducedMotion);
      }
    }

    updateDust(now);

    if (allArrived && !transitionScheduled) {
      transitionScheduled = true;
      transitionTimerId = window.setTimeout(transitionToScene3, TRANSITION_TO_SCENE3_HOLD_MS);
    }

    rafId = window.requestAnimationFrame(step);
  }

  function resetRunners() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (transitionTimerId !== null) {
      window.clearTimeout(transitionTimerId);
      transitionTimerId = null;
    }
    if (fadeStopTimerId !== null) {
      window.clearTimeout(fadeStopTimerId);
      fadeStopTimerId = null;
    }
    transitionScheduled = false;
    startTime = null;
    runners.forEach((r) => {
      r.active = false;
      r.arrived = false;
      r.nextDustAt = 0;
      r.rig.classList.add('hidden');
    });
    dustPool.forEach((p) => {
      p.active = false;
      p.el.classList.add('hidden');
    });
  }

  function enter() {
    if (!scene2El) return;
    resetRunners();
    isActive = true;
    scene2El.classList.add('is-active');
    scene2El.setAttribute('aria-hidden', 'false');
    rafId = window.requestAnimationFrame(step);
  }

  function reset() {
    isActive = false;
    resetRunners();
    if (!scene2El) return;
    scene2El.classList.remove('is-active');
    scene2El.setAttribute('aria-hidden', 'true');
  }

  window.GalahAsinScene2 = {
    enter,
    reset
  };
})();
