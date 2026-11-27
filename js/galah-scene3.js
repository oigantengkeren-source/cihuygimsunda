/* =========================================================
   HALAMAN 3: ARENA GALAH ASIN (TAMPAK ATAS)
   - Menampilkan arena permainan top-down beserta properti & animasi lingkungan
   - Menyiapkan pool efek debu berterbangan saat karakter berjalan/berlari
   - Tanpa reload saat perpindahan otomatis dari Halaman 2
   ========================================================= */
(function () {
  const scene3El = document.getElementById('scene-3');
  const dustLayer = document.getElementById('h3-dust-layer');

  const DUST_LIFE_MS = 600;
  const DUST_POOL_SIZE = 24;

  const dustPool = [];
  if (dustLayer) {
    for (let i = 0; i < DUST_POOL_SIZE; i++) {
      const el = document.createElement('img');
      el.src = 'assets/debu.png';
      el.alt = '';
      el.draggable = false;
      el.className = 'h3-dust-puff pixel-art absolute pointer-events-none hidden';
      dustLayer.appendChild(el);
      dustPool.push({ el, active: false, spawnAt: 0, x: 0, y: 0, dirX: 1, dirY: 0, scale: 1 });
    }
  }

  let dustCursor = 0;
  let dustRafId = null;

  function stepDust(now) {
    let anyActive = false;
    for (let i = 0; i < dustPool.length; i++) {
      const p = dustPool[i];
      if (!p.active) continue;
      const age = now - p.spawnAt;
      if (age >= DUST_LIFE_MS) {
        p.active = false;
        p.el.classList.add('hidden');
        continue;
      }
      anyActive = true;
      const t = age / DUST_LIFE_MS;
      const ease = 1 - (1 - t) * (1 - t);
      const dx = -p.dirX * 2.6 * ease * p.scale;
      const dy = (-p.dirY * 1.1 - 0.9) * ease * p.scale;
      const s = p.scale * (0.62 + 0.44 * ease);
      const alpha = (1 - t) * 0.66;
      p.el.style.left = (p.x + dx).toFixed(3) + '%';
      p.el.style.top = (p.y + dy).toFixed(3) + '%';
      p.el.style.opacity = alpha.toFixed(3);
      p.el.style.transform = `translate(-65%, -88%) scale(${s.toFixed(3)})`;
    }

    if (anyActive) {
      dustRafId = window.requestAnimationFrame(stepDust);
    } else {
      dustRafId = null;
    }
  }

  /** Memunculkan kepulan debu di sekitar langkah kaki saat berjalan. */
  function spawnDust(now, x, y, dirX = 1, dirY = 0, scale = 1) {
    if (dustPool.length === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timestamp = typeof now === 'number' ? now : performance.now();
    const puff = dustPool[dustCursor];
    dustCursor = (dustCursor + 1) % DUST_POOL_SIZE;
    puff.active = true;
    puff.spawnAt = timestamp;
    puff.x = x - dirX * 1.5 * scale;
    puff.y = y - dirY * 0.5 * scale + 0.25;
    puff.dirX = dirX;
    puff.dirY = dirY;
    puff.scale = scale;
    puff.el.classList.remove('hidden');

    if (dustRafId === null) {
      dustRafId = window.requestAnimationFrame(stepDust);
    }
  }

  function clearDust() {
    if (dustRafId !== null) {
      window.cancelAnimationFrame(dustRafId);
      dustRafId = null;
    }
    dustPool.forEach((p) => {
      p.active = false;
      p.el.classList.add('hidden');
    });
  }

  /** Mengaktifkan lapisan Halaman 3 secara halus tanpa reload. */
  function enter() {
    if (!scene3El) return;
    clearDust();
    scene3El.classList.add('is-active');
    scene3El.setAttribute('aria-hidden', 'false');
  }

  /** Menyembunyikan kembali lapisan Halaman 3 ke kondisi awal. */
  function reset() {
    clearDust();
    if (!scene3El) return;
    scene3El.classList.remove('is-active');
    scene3El.setAttribute('aria-hidden', 'true');
  }

  window.GalahAsinScene3 = {
    enter,
    reset,
    spawnDust
  };
})();
