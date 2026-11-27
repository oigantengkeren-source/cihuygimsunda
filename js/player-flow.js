// Character Selection Click (mendukung karakter aktif & karakter pratinjau belum aktif)
charOptionCols.forEach((col, idx) => {
  col.addEventListener('click', () => {
    playTone(520 + idx * 18, 'square', 0.06);
    charOptionCols.forEach((c) => c.classList.remove('selected'));
    col.classList.add('selected');
    previewSelectedChar = col.dataset.char || 'Ksatria Sunda';
    previewSelectedImg = col.dataset.img || 'assets/characters/char_male.png';
    previewSelectedPlayable = (col.dataset.playable === 'true');
  });
});

let isSceneTransitioning = false;

const lerp = (a, b, t) => a + (b - a) * t;
const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutQuart = (t) => t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
const prefersReducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function transitionJoinToNameWithMagnifier() {
  if (isSceneTransitioning || !scene1.classList.contains('active')) return;
  isSceneTransitioning = true;
  codeField.blur();
  scene1.style.pointerEvents = 'none';

  const vpRect = gameViewport ? gameViewport.getBoundingClientRect() : null;
  const svgEl = s1SearchBtn ? s1SearchBtn.querySelector('.s1-search-icon') : null;

  if (!vpRect || !vpRect.width || !vpRect.height || !magnifierTransitionSvg) {
    scene1.style.pointerEvents = '';
    scene1.classList.remove('active');
    scene2.classList.add('active');
    isSceneTransitioning = false;
    hintText.innerHTML = 'Masukkan nama Anda terlebih dahulu, lalu klik <strong>Avatar</strong> di kiri bawah';
    nameField.focus();
    return;
  }

  let startX = vpRect.width * 0.635;
  let startY = vpRect.height * 0.54;
  let startR = 9;
  if (svgEl) {
    const svgRect = svgEl.getBoundingClientRect();
    if (svgRect.width > 0 && svgRect.height > 0) {
      startX = (svgRect.left - vpRect.left) + svgRect.width * (10.5 / 24);
      startY = (svgRect.top - vpRect.top) + svgRect.height * (10.5 / 24);
      startR = Math.max(6, svgRect.width * (6.5 / 24));
    }
  }

  const vpW = vpRect.width;
  const vpH = vpRect.height;
  const midX = vpW * 0.5;
  const midY = vpH * 0.5;
  const midR = Math.min(vpW, vpH) * 0.22;
  const endR = Math.hypot(vpW * 0.5, vpH * 0.5) + 48;

  magnifierTransitionSvg.setAttribute('viewBox', '0 0 ' + vpW + ' ' + vpH);
  if (s1SearchBtn) s1SearchBtn.style.visibility = 'hidden';

  scene2.classList.add('magnifier-reveal');
  magnifierTransitionSvg.classList.add('active');

  const applyFrame = (cx, cy, r, scene2Scale, glareAlpha, rimAlpha, scene1Brightness) => {
    scene2.style.clipPath = 'circle(' + r.toFixed(2) + 'px at ' + cx.toFixed(2) + 'px ' + cy.toFixed(2) + 'px)';
    scene2.style.transformOrigin = cx.toFixed(2) + 'px ' + cy.toFixed(2) + 'px';
    scene2.style.transform = 'scale(' + scene2Scale.toFixed(4) + ')';
    scene1.style.filter = 'brightness(' + scene1Brightness.toFixed(3) + ')';

    const strokeW = Math.min(18, Math.max(3, 2.8 + r * 0.065));

    if (magRimOuter) {
      magRimOuter.setAttribute('cx', cx.toFixed(2));
      magRimOuter.setAttribute('cy', cy.toFixed(2));
      magRimOuter.setAttribute('r', (r + strokeW * 0.45).toFixed(2));
      magRimOuter.setAttribute('stroke-width', strokeW.toFixed(2));
      magRimOuter.setAttribute('opacity', rimAlpha.toFixed(3));
    }
    if (magRimInner) {
      magRimInner.setAttribute('cx', cx.toFixed(2));
      magRimInner.setAttribute('cy', cy.toFixed(2));
      magRimInner.setAttribute('r', Math.max(1, r).toFixed(2));
      magRimInner.setAttribute('stroke-width', Math.max(1.2, strokeW * 0.22).toFixed(2));
      magRimInner.setAttribute('opacity', (glareAlpha * 0.7).toFixed(3));
    }
    if (magGlassTint) {
      magGlassTint.setAttribute('cx', cx.toFixed(2));
      magGlassTint.setAttribute('cy', cy.toFixed(2));
      magGlassTint.setAttribute('r', Math.max(1, r).toFixed(2));
      magGlassTint.setAttribute('opacity', glareAlpha.toFixed(3));
    }
    if (magGlareArc) {
      const rArc = Math.max(2, r * 0.78);
      const a1 = -150 * Math.PI / 180;
      const a2 = -105 * Math.PI / 180;
      const ax1 = cx + rArc * Math.cos(a1);
      const ay1 = cy + rArc * Math.sin(a1);
      const ax2 = cx + rArc * Math.cos(a2);
      const ay2 = cy + rArc * Math.sin(a2);
      magGlareArc.setAttribute('d', 'M ' + ax1.toFixed(2) + ' ' + ay1.toFixed(2) + ' A ' + rArc.toFixed(2) + ' ' + rArc.toFixed(2) + ' 0 0 1 ' + ax2.toFixed(2) + ' ' + ay2.toFixed(2));
      magGlareArc.setAttribute('stroke-width', Math.max(1.5, strokeW * 0.34).toFixed(2));
      magGlareArc.setAttribute('opacity', glareAlpha.toFixed(3));
    }

    const rimEdge = (r + strokeW * 0.65) * Math.SQRT1_2;
    const hx1 = cx + rimEdge;
    const hy1 = cy + rimEdge;
    const handleLen = Math.min(Math.max(8, r * 0.88), vpH * 0.34);
    const hx2 = hx1 + handleLen * Math.SQRT1_2;
    const hy2 = hy1 + handleLen * Math.SQRT1_2;

    if (magHandleOuter) {
      magHandleOuter.setAttribute('x1', hx1.toFixed(2));
      magHandleOuter.setAttribute('y1', hy1.toFixed(2));
      magHandleOuter.setAttribute('x2', hx2.toFixed(2));
      magHandleOuter.setAttribute('y2', hy2.toFixed(2));
      magHandleOuter.setAttribute('stroke-width', (strokeW * 1.15).toFixed(2));
      magHandleOuter.setAttribute('opacity', rimAlpha.toFixed(3));
    }
    if (magHandleInner) {
      magHandleInner.setAttribute('x1', hx1.toFixed(2));
      magHandleInner.setAttribute('y1', hy1.toFixed(2));
      magHandleInner.setAttribute('x2', hx2.toFixed(2));
      magHandleInner.setAttribute('y2', hy2.toFixed(2));
      magHandleInner.setAttribute('stroke-width', Math.max(1, strokeW * 0.45).toFixed(2));
      magHandleInner.setAttribute('opacity', (rimAlpha * glareAlpha).toFixed(3));
    }
  };

  applyFrame(startX, startY, startR, 1.15, 0.85, 1, 1);

  const T_GLIDE = 440;
  const T_HOLD = 80;
  const T_EXPAND = 440;
  const TOTAL = T_GLIDE + T_HOLD + T_EXPAND;
  let startTime = null;
  let expandTonePlayed = false;

  function step(ts) {
    if (startTime === null) startTime = ts;
    const elapsed = ts - startTime;

    if (elapsed >= TOTAL) {
      scene1.classList.remove('active');
      scene1.style.filter = '';
      scene1.style.pointerEvents = '';
      if (s1SearchBtn) s1SearchBtn.style.visibility = '';

      scene2.classList.remove('magnifier-reveal');
      scene2.style.clipPath = '';
      scene2.style.transform = '';
      scene2.style.transformOrigin = '';
      scene2.classList.add('active');

      magnifierTransitionSvg.classList.remove('active');
      isSceneTransitioning = false;
      hintText.innerHTML = 'Masukkan nama Anda terlebih dahulu, lalu klik <strong>Avatar</strong> di kiri bawah';
      nameField.focus();
      return;
    }

    let cx, cy, r, scene2Scale, glareAlpha, rimAlpha, scene1Brightness;
    if (elapsed <= T_GLIDE) {
      const raw = elapsed / T_GLIDE;
      const p = easeInOutCubic(raw);
      cx = lerp(startX, midX, p);
      cy = lerp(startY, midY, p);
      r = lerp(startR, midR, easeOutCubic(raw));
      scene2Scale = lerp(1.15, 1.05, p);
      scene1Brightness = lerp(1.0, 0.86, p);
      glareAlpha = 0.9;
      rimAlpha = 1;
    } else if (elapsed <= T_GLIDE + T_HOLD) {
      const p = (elapsed - T_GLIDE) / T_HOLD;
      cx = midX;
      cy = midY;
      r = lerp(midR, midR * 1.04, p);
      scene2Scale = lerp(1.05, 1.04, p);
      scene1Brightness = 0.86;
      glareAlpha = 0.9;
      rimAlpha = 1;
    } else {
      if (!expandTonePlayed) {
        expandTonePlayed = true;
        playTone(620, 'triangle', 0.12, 0.06);
      }
      const raw = Math.min(1, (elapsed - T_GLIDE - T_HOLD) / T_EXPAND);
      const p = easeInOutQuart(raw);
      cx = midX;
      cy = midY;
      r = lerp(midR * 1.04, endR, p);
      scene2Scale = lerp(1.04, 1.0, easeOutCubic(raw));
      scene1Brightness = lerp(0.86, 0.72, raw);
      glareAlpha = Math.max(0, 0.9 * (1 - raw * 1.55));
      rimAlpha = raw < 0.85 ? 1 : Math.max(0, 1 - (raw - 0.85) / 0.15);
    }

    applyFrame(cx, cy, r, scene2Scale, glareAlpha, rimAlpha, scene1Brightness);
    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

// Step 1: Submit Code -> Move to Step 2
function handleJoin(e) {
  if (e) e.preventDefault();
  if (isSceneTransitioning || !scene1.classList.contains('active')) return;
  initAudio();
  const code = codeField.value.trim();
  if (!code) {
    playErrorBuzz();
    s1InputWrapper.classList.remove('shake');
    void s1InputWrapper.offsetWidth;
    s1InputWrapper.classList.add('shake');
    showToast('Masukkan kode terlebih dahulu!', 'warning');
    codeField.focus();
    return;
  }

  playSuccessChime();
  showToast('Kode terhubung! Membuka halaman input nama...');
  transitionJoinToNameWithMagnifier();
}

// Helper koordinat lingkaran reveal antara ikon avatar pojok kiri bawah & pop-up pilih karakter
function triggerAvatarRipple(kind) {
  if (!charAvatarRipple) return;
  charAvatarRipple.classList.remove('burst-open', 'burst-close');
  void charAvatarRipple.offsetWidth;
  charAvatarRipple.classList.add(kind === 'close' ? 'burst-close' : 'burst-open');
}

function getCharRevealMetrics() {
  const vpRect = gameViewport ? gameViewport.getBoundingClientRect() : null;
  const btnEl = (scene3.classList.contains('active') && waitingAvatarBtn) ? waitingAvatarBtn : s2AvatarBtn;
  if (!vpRect || !vpRect.width || !vpRect.height || !btnEl || !charSelectOverlay) return null;

  const btnRect = btnEl.getBoundingClientRect();
  const ovRect = charSelectOverlay.getBoundingClientRect();
  if (!btnRect.width || !ovRect.width) return null;

  const cxOv = (btnRect.left - ovRect.left) + btnRect.width * 0.5;
  const cyOv = (btnRect.top - ovRect.top) + btnRect.height * 0.5;
  // Mulai tepat saat lingkaran menyentuh tepi kiri bawah pop-up agar tidak ada jeda kosong
  const edgeTouchDist = Math.max(btnRect.width * 0.5, (ovRect.left - (btnRect.left + btnRect.width * 0.5)));
  const startR = Math.max(10, edgeTouchDist - 2);

  const corners = [
    [0, 0],
    [ovRect.width, 0],
    [0, ovRect.height],
    [ovRect.width, ovRect.height]
  ];
  const endR = Math.max(...corners.map(([x, y]) => Math.hypot(x - cxOv, y - cyOv))) + 18;

  return { ovW: ovRect.width, ovH: ovRect.height, cxOv, cyOv, startR, endR };
}

function applyCharRevealCircleFrame(m, r, ringAlpha, backdropAlpha) {
  charSelectOverlay.style.clipPath = 'circle(' + r.toFixed(2) + 'px at ' + m.cxOv.toFixed(2) + 'px ' + m.cyOv.toFixed(2) + 'px)';
  if (charRevealBackdrop) {
    charRevealBackdrop.style.opacity = backdropAlpha.toFixed(3);
  }

  const strokeW = Math.max(2.0, Math.min(4.2, 2.2 + r * 0.0035));
  if (charRevealMainRing) {
    charRevealMainRing.setAttribute('cx', m.cxOv.toFixed(2));
    charRevealMainRing.setAttribute('cy', m.cyOv.toFixed(2));
    charRevealMainRing.setAttribute('r', Math.max(1, r).toFixed(2));
    charRevealMainRing.setAttribute('stroke-width', strokeW.toFixed(2));
    charRevealMainRing.setAttribute('opacity', ringAlpha.toFixed(3));
  }
  if (charRevealGlowRing) {
    charRevealGlowRing.setAttribute('cx', m.cxOv.toFixed(2));
    charRevealGlowRing.setAttribute('cy', m.cyOv.toFixed(2));
    charRevealGlowRing.setAttribute('r', Math.max(1, r + strokeW * 1.3).toFixed(2));
    charRevealGlowRing.setAttribute('stroke-width', (strokeW * 3.0).toFixed(2));
    charRevealGlowRing.setAttribute('opacity', (ringAlpha * 0.5).toFixed(3));
  }
}

function cleanupCharRevealOverlays(keepModalOpen) {
  charSelectOverlay.style.clipPath = '';
  charSelectOverlay.style.pointerEvents = '';
  if (!keepModalOpen) {
    charSelectOverlay.classList.remove('active', 'is-collapsing');
  }
  if (charRevealRingSvg) charRevealRingSvg.classList.remove('active');
  if (charAvatarRipple) charAvatarRipple.classList.remove('burst-open', 'burst-close');
  if (charRevealBackdrop) {
    if (!keepModalOpen) {
      charRevealBackdrop.classList.remove('active');
      charRevealBackdrop.style.opacity = '';
    } else {
      charRevealBackdrop.style.opacity = '1';
    }
  }
}

// TRANSISI 1 (BUKA): Lingkaran avatar pojok kiri bawah mekar sinematik menyingkap pop-up pilih karakter (~600ms)
let activeCharModalRafId = null;
let activeCharModalMode = ''; // 'open' | 'close' | ''

function cancelOpenCharModalMidFlight() {
  if (activeCharModalMode !== 'open') return;
  if (activeCharModalRafId !== null) {
    cancelAnimationFrame(activeCharModalRafId);
    activeCharModalRafId = null;
  }
  activeCharModalMode = '';
  cleanupCharRevealOverlays(true);
  isSceneTransitioning = false;
}

function openCharModalAnimated() {
  if (isSceneTransitioning || charSelectOverlay.classList.contains('active')) return;
  syncCharModalSelection();
  nameField.blur();

  if (prefersReducedMotion()) {
    charSelectOverlay.classList.add('active');
    if (charRevealBackdrop) {
      charRevealBackdrop.classList.add('active');
      charRevealBackdrop.style.opacity = '1';
    }
    return;
  }

  isSceneTransitioning = true;
  activeCharModalMode = 'open';
  charSelectOverlay.classList.remove('is-collapsing');
  charSelectOverlay.style.pointerEvents = 'none';
  charSelectOverlay.style.clipPath = 'circle(0px at 0px 0px)';
  charSelectOverlay.classList.add('active');

  const m = getCharRevealMetrics();
  if (!m) {
    activeCharModalMode = '';
    cleanupCharRevealOverlays(true);
    isSceneTransitioning = false;
    return;
  }

  if (charRevealBackdrop) {
    charRevealBackdrop.classList.add('active');
    charRevealBackdrop.style.opacity = '0';
  }
  if (charRevealRingSvg) {
    charRevealRingSvg.setAttribute('viewBox', '0 0 ' + m.ovW + ' ' + m.ovH);
    charRevealRingSvg.classList.add('active');
  }
  triggerAvatarRipple('open');

  const DURATION = 600;
  let startTime = null;

  function step(ts) {
    if (activeCharModalMode !== 'open') return;
    if (startTime === null) startTime = ts;
    const raw = Math.min(1, (ts - startTime) / DURATION);
    const p = easeInOutCubic(raw);
    const r = lerp(m.startR, m.endR, p);
    const ringAlpha = raw < 0.72 ? 0.95 : Math.max(0, 0.95 * (1 - (raw - 0.72) / 0.28));
    const backdropAlpha = easeOutCubic(Math.min(1, raw * 1.4));

    if (raw >= 0.45 && charSelectOverlay.style.pointerEvents === 'none') {
      charSelectOverlay.style.pointerEvents = '';
    }

    applyCharRevealCircleFrame(m, r, ringAlpha, backdropAlpha);

    if (raw >= 1) {
      activeCharModalRafId = null;
      activeCharModalMode = '';
      cleanupCharRevealOverlays(true);
      isSceneTransitioning = false;
      return;
    }
    activeCharModalRafId = requestAnimationFrame(step);
  }

  applyCharRevealCircleFrame(m, m.startR, 0.95, 0);
  activeCharModalRafId = requestAnimationFrame(step);
}

// TRANSISI 1 (TUTUP / BATAL): Pop-up menyusut melingkar kembali ke ikon avatar pojok kiri bawah (~560ms)
function closeCharModalAnimated(onClosed) {
  if (activeCharModalMode === 'open') {
    cancelOpenCharModalMidFlight();
  }
  if (isSceneTransitioning || !charSelectOverlay.classList.contains('active')) return;

  const finishClose = () => {
    activeCharModalRafId = null;
    activeCharModalMode = '';
    cleanupCharRevealOverlays(false);
    syncCharModalSelection();
    isSceneTransitioning = false;
    if (onClosed) onClosed();
  };

  if (prefersReducedMotion()) {
    finishClose();
    return;
  }

  const m = getCharRevealMetrics();
  if (!m) {
    finishClose();
    return;
  }

  isSceneTransitioning = true;
  activeCharModalMode = 'close';
  charSelectOverlay.style.pointerEvents = 'none';

  if (charRevealBackdrop) {
    charRevealBackdrop.classList.add('active');
    charRevealBackdrop.style.opacity = '1';
  }
  if (charRevealRingSvg) {
    charRevealRingSvg.setAttribute('viewBox', '0 0 ' + m.ovW + ' ' + m.ovH);
    charRevealRingSvg.classList.add('active');
  }

  const DURATION = 560;
  let startTime = null;
  let closeRippleTriggered = false;

  function step(ts) {
    if (activeCharModalMode !== 'close') return;
    if (startTime === null) startTime = ts;
    const raw = Math.min(1, (ts - startTime) / DURATION);
    const p = 1 - easeInOutCubic(raw);
    const r = lerp(m.startR, m.endR, p);
    const ringAlpha = raw > 0.80 ? Math.max(0, 0.95 * (1 - (raw - 0.80) / 0.20)) : Math.min(0.95, raw * 4.5);
    const backdropAlpha = Math.max(0, 1 - easeInOutCubic(raw));

    applyCharRevealCircleFrame(m, r, ringAlpha, backdropAlpha);

    if (!closeRippleTriggered && raw >= 0.72) {
      closeRippleTriggered = true;
      triggerAvatarRipple('close');
    }

    if (raw >= 1) {
      finishClose();
      return;
    }
    activeCharModalRafId = requestAnimationFrame(step);
  }

  activeCharModalRafId = requestAnimationFrame(step);
}

// TRANSISI 2 (DUAL MORPH ~780ms): Pop-up pilih karakter berubah menjadi kotak nama & pensil + sprite meluncur berdiri
function transitionModalToWaitingRoom(selectedColEl) {
  if (isSceneTransitioning) return;
  isSceneTransitioning = true;

  const completeInstant = () => {
    charSelectOverlay.classList.remove('active', 'is-collapsing');
    if (charRevealBackdrop) {
      charRevealBackdrop.classList.remove('active');
      charRevealBackdrop.style.opacity = '';
    }
    scene2.classList.remove('active');
    scene3.classList.add('active');
    syncAllPlayerSprites();
    hintText.innerHTML = 'Menunggu host... Klik tombol <strong>Masuk</strong> di kanan bawah untuk mulai.';
    isSceneTransitioning = false;
  };

  const vpRect = gameViewport ? gameViewport.getBoundingClientRect() : null;
  if (prefersReducedMotion() || !vpRect || !vpRect.width || !vpRect.height || !charMorphLayer || !playerNametagRow) {
    completeInstant();
    return;
  }

  charSelectOverlay.style.pointerEvents = 'none';
  const cardImg = selectedColEl ? selectedColEl.querySelector('.char-sprite') : null;
  const modalCheckRect = charSelectOverlay.getBoundingClientRect();

  if (!modalCheckRect.width || !modalCheckRect.height) {
    completeInstant();
    return;
  }

  const wasAlreadyWaiting = scene3.classList.contains('active');

  // Fase 1 (0 - 170ms): Highlight kartu pilihan & redupkan elemen pop-up lainnya
  charSelectOverlay.classList.add('is-collapsing');

  const PHASE1_MS = 170;
  const MORPH_MS = 490;
  const SETTLE_MS = 120;

  setTimeout(() => {
    const modalRect = charSelectOverlay.getBoundingClientRect();
    const srcSpriteRect = cardImg ? cardImg.getBoundingClientRect() : null;
    const waitingBadgeEl = scene3.querySelector('.waiting-badge');

    // Aktifkan Scene 3 di belakang dan tahan nametag + sprite asli agar bisa diukur tepat di posisinya
    scene2.classList.remove('active');
    scene3.classList.add('active');
    syncAllPlayerSprites();

    playerNametagRow.style.opacity = '0';
    if (playerStandingSprite) {
      playerStandingSprite.style.opacity = '0';
      playerStandingSprite.style.animation = 'none';
    }
    if (!wasAlreadyWaiting) {
      if (waitingBadgeEl) {
        waitingBadgeEl.style.transition = 'none';
        waitingBadgeEl.style.opacity = '0';
      }
      if (simulasiBtn) {
        simulasiBtn.style.transition = 'none';
        simulasiBtn.style.opacity = '0';
      }
    }

    void scene3.offsetWidth;

    const curVpRect = gameViewport.getBoundingClientRect();
    const dstTagRect = playerNametagRow.getBoundingClientRect();
    const dstSpriteRect = playerStandingSprite ? playerStandingSprite.getBoundingClientRect() : null;

    // Sembunyikan pop-up asli setelah clone morph siap di layar
    charSelectOverlay.classList.remove('active', 'is-collapsing');
    charSelectOverlay.style.pointerEvents = '';
    if (charRevealBackdrop) {
      charRevealBackdrop.classList.remove('active');
      charRevealBackdrop.style.opacity = '';
    }

    // Bangun cangkang morph (kotak pop-up -> kotak nama + tombol pensil)
    charMorphLayer.innerHTML = '';
    charMorphLayer.style.opacity = '1';
    charMorphLayer.classList.add('active');

    const shell = document.createElement('div');
    shell.className = 'char-morph-shell';

    const rowPreview = document.createElement('div');
    rowPreview.className = 'char-morph-row-preview';
    const tagClone = playerNametag.cloneNode(true);
    tagClone.removeAttribute('id');
    rowPreview.appendChild(tagClone);
    if (waitingRenameBtn) {
      const pencilClone = waitingRenameBtn.cloneNode(true);
      pencilClone.removeAttribute('id');
      pencilClone.disabled = true;
      rowPreview.appendChild(pencilClone);
    }
    shell.appendChild(rowPreview);
    charMorphLayer.appendChild(shell);

    let spriteClone = null;
    if (srcSpriteRect && dstSpriteRect && srcSpriteRect.width && dstSpriteRect.width) {
      spriteClone = document.createElement('img');
      spriteClone.className = 'char-morph-sprite';
      spriteClone.src = currentSelectedImg;
      spriteClone.alt = '';
      charMorphLayer.appendChild(spriteClone);
    }

    const mLeft0 = modalRect.left - curVpRect.left;
    const mTop0 = modalRect.top - curVpRect.top;
    const mW0 = modalRect.width;
    const mH0 = modalRect.height;

    const tLeft1 = dstTagRect.left - curVpRect.left;
    const tTop1 = dstTagRect.top - curVpRect.top;
    const tW1 = dstTagRect.width;
    const tH1 = dstTagRect.height;

    const sLeft0 = srcSpriteRect ? (srcSpriteRect.left - curVpRect.left) : 0;
    const sTop0 = srcSpriteRect ? (srcSpriteRect.top - curVpRect.top) : 0;
    const sW0 = srcSpriteRect ? srcSpriteRect.width : 0;
    const sH0 = srcSpriteRect ? srcSpriteRect.height : 0;

    const sLeft1 = dstSpriteRect ? (dstSpriteRect.left - curVpRect.left) : 0;
    const sTop1 = dstSpriteRect ? (dstSpriteRect.top - curVpRect.top) : 0;
    const sW1 = dstSpriteRect ? dstSpriteRect.width : 0;
    const sH1 = dstSpriteRect ? dstSpriteRect.height : 0;

    const applyMorphFrame = (raw) => {
      const p = easeInOutCubic(raw);

      if (!wasAlreadyWaiting) {
        const badgeAlpha = easeOutCubic(Math.min(1, raw / 0.65));
        const btnAlpha = easeOutCubic(Math.min(1, Math.max(0, (raw - 0.12) / 0.65)));
        if (waitingBadgeEl) waitingBadgeEl.style.opacity = badgeAlpha.toFixed(3);
        if (simulasiBtn) simulasiBtn.style.opacity = btnAlpha.toFixed(3);
      }

      // 1) Cangkang pop-up menyusut menuju koordinat exact nametag + pensil
      shell.style.left = lerp(mLeft0, tLeft1, p).toFixed(2) + 'px';
      shell.style.top = lerp(mTop0, tTop1, p).toFixed(2) + 'px';
      shell.style.width = lerp(mW0, tW1, p).toFixed(2) + 'px';
      shell.style.height = lerp(mH0, tH1, p).toFixed(2) + 'px';

      const shellFadeOut = raw < 0.52 ? 1 : Math.max(0, 1 - (raw - 0.52) / 0.42);
      shell.style.backgroundColor = 'rgba(18, 16, 14, ' + (0.94 * shellFadeOut).toFixed(3) + ')';
      shell.style.border = (lerp(3, 2, p)).toFixed(2) + 'px solid rgba(223, 177, 108, ' + (0.85 * shellFadeOut).toFixed(3) + ')';
      shell.style.borderRadius = lerp(6, 5, p).toFixed(2) + 'px';
      shell.style.boxShadow = '0 10px 28px rgba(0, 0, 0, ' + (0.55 * shellFadeOut).toFixed(3) + ')';

      const previewAlpha = raw < 0.36 ? 0 : Math.min(1, (raw - 0.36) / 0.42);
      const previewScale = lerp(0.84, 1.0, easeOutCubic(Math.min(1, Math.max(0, (raw - 0.25) / 0.75))));
      rowPreview.style.opacity = previewAlpha.toFixed(3);
      rowPreview.style.transform = 'scale(' + previewScale.toFixed(4) + ')';

      // 2) Sprite karakter terbang melengkung halus ke posisi berdiri tengah
      if (spriteClone) {
        const pSp = easeInOutQuart(raw);
        const arcY = -Math.sin(raw * Math.PI) * Math.min(22, curVpRect.height * 0.038);
        spriteClone.style.left = lerp(sLeft0, sLeft1, pSp).toFixed(2) + 'px';
        spriteClone.style.top = (lerp(sTop0, sTop1, pSp) + arcY).toFixed(2) + 'px';
        spriteClone.style.width = lerp(sW0, sW1, pSp).toFixed(2) + 'px';
        spriteClone.style.height = lerp(sH0, sH1, pSp).toFixed(2) + 'px';
      }
    };

    // Terapkan frame awal t=0 seketika agar tidak ada 1-frame flicker di sudut (0,0)
    applyMorphFrame(0);

    let morphStart = null;
    let soundTicked = false;

    function stepMorph(ts) {
      if (morphStart === null) morphStart = ts;
      const elapsed = ts - morphStart;
      const raw = Math.min(1, elapsed / MORPH_MS);

      applyMorphFrame(raw);

      if (!soundTicked && raw >= 0.92) {
        soundTicked = true;
        playTone(880, 'triangle', 0.08, 0.07);
      }

      if (raw >= 1) {
        // Fase 3: Crossfade mulus ke elemen asli + kilau emas saat mendarat
        playerNametagRow.style.opacity = '1';
        playerNametagRow.classList.remove('morph-glint');
        void playerNametagRow.offsetWidth;
        playerNametagRow.classList.add('morph-glint');

        if (playerStandingSprite) {
          playerStandingSprite.style.opacity = '1';
          playerStandingSprite.style.animation = '';
          playerStandingSprite.classList.remove('morph-settle');
          void playerStandingSprite.offsetWidth;
          playerStandingSprite.classList.add('morph-settle');
        }

        charMorphLayer.style.transition = 'opacity ' + SETTLE_MS + 'ms ease-out';
        charMorphLayer.style.opacity = '0';

        setTimeout(() => {
          charMorphLayer.classList.remove('active');
          charMorphLayer.style.transition = '';
          charMorphLayer.style.opacity = '';
          charMorphLayer.innerHTML = '';

          playerNametagRow.style.opacity = '';
          if (playerStandingSprite) {
            playerStandingSprite.style.opacity = '';
            playerStandingSprite.classList.remove('morph-settle');
          }
          if (waitingBadgeEl) {
            waitingBadgeEl.style.opacity = '1';
            waitingBadgeEl.style.transition = '';
            waitingBadgeEl.style.opacity = '';
          }
          if (simulasiBtn) {
            simulasiBtn.style.opacity = '1';
            simulasiBtn.style.transition = '';
            simulasiBtn.style.opacity = '';
          }

          setTimeout(() => playerNametagRow.classList.remove('morph-glint'), 360);
          hintText.innerHTML = 'Menunggu host... Klik tombol <strong>Masuk</strong> di kanan bawah untuk mulai.';
          isSceneTransitioning = false;
        }, SETTLE_MS + 10);
        return;
      }

      requestAnimationFrame(stepMorph);
    }

    requestAnimationFrame(stepMorph);
  }, PHASE1_MS);
}

// ATURAN 1: User GABISA milih avatar/karakter sebelum ngisi nama
function tryOpenCharSelect() {
  if (isSceneTransitioning) return;
  initAudio();
  const name = nameField.value.trim();
  if (!name) {
    playErrorBuzz();
    s2InputWrapper.classList.remove('shake');
    void s2InputWrapper.offsetWidth;
    s2InputWrapper.classList.add('shake');
    showToast('Silakan isi nama Anda terlebih dahulu sebelum memilih karakter!', 'warning');
    nameField.focus();
    return;
  }

  playTone(500, 'triangle', 0.08);
  openCharModalAnimated();
}

s2AvatarBtn.addEventListener('click', tryOpenCharSelect);
s2EnterBtn.addEventListener('click', tryOpenCharSelect);

if (waitingAvatarBtn) {
  waitingAvatarBtn.addEventListener('click', () => {
    if (isSceneTransitioning) return;
    initAudio();
    playTone(500, 'triangle', 0.08);
    openCharModalAnimated();
    hintText.innerHTML = 'Pilih karakter Anda lalu klik <strong>Pilih Karakter</strong>.';
  });
}

if (waitingRenameBtn) {
  waitingRenameBtn.addEventListener('click', () => {
    if (isSceneTransitioning) return;
    initAudio();
    playTone(500, 'triangle', 0.08);
    charSelectOverlay.classList.remove('active');
    scene3.classList.remove('active');
    scene2.classList.add('active');
    nameField.value = (playerName && playerName !== 'Player') ? playerName : (nameField.value || '');
    nameField.focus();
    nameField.select();
    hintText.innerHTML = 'Ubah nama Anda lalu klik <strong>Avatar</strong> atau tombol lanjut untuk kembali ke Waiting Room.';
  });
}

charCloseBtn.addEventListener('click', () => {
  if (activeCharModalMode === 'open') {
    cancelOpenCharModalMidFlight();
  }
  if (isSceneTransitioning) return;
  playTone(320, 'square', 0.05);
  closeCharModalAnimated(() => {
    if (scene2.classList.contains('active')) {
      nameField.focus();
    } else if (scene3.classList.contains('active')) {
      hintText.innerHTML = 'Menunggu host... Klik tombol <strong>Masuk</strong> di kanan bawah untuk mulai.';
    }
  });
});

// ATURAN 2: Setelah memilih karakter -> Dual Morph menuju kotak nama & pensil + sprite berdiri di Waiting Room
charConfirmBtn.addEventListener('click', () => {
  if (activeCharModalMode === 'open') {
    cancelOpenCharModalMidFlight();
  }
  if (isSceneTransitioning) return;
  const activePreviewCard = charOptionCols.find((c) => c.classList.contains('selected'));

  if (!previewSelectedPlayable) {
    playErrorBuzz();
    if (activePreviewCard) {
      activePreviewCard.classList.remove('shake');
      void activePreviewCard.offsetWidth;
      activePreviewCard.classList.add('shake');
    }
    showToast(`Karakter ${previewSelectedChar} belum bisa dipakai in-game. Pilih karakter yang sudah tersedia.`, 'warning');
    return;
  }

  if (!scene3.classList.contains('active')) {
    const name = nameField.value.trim();
    if (!name) {
      closeCharModalAnimated(() => nameField.focus());
      return;
    }
    playerName = name;
  }

  currentSelectedChar = previewSelectedChar;
  currentSelectedImg = previewSelectedImg;

  playSuccessChime();
  showToast(`Karakter ${currentSelectedChar} dipilih!`);
  transitionModalToWaitingRoom(activePreviewCard);
});

const sceneGalahAsin = document.getElementById('sceneGalahAsin');

function resetGalahAsinScenes() {
  if (window.GalahAsinScene1 && typeof window.GalahAsinScene1.reset === 'function') window.GalahAsinScene1.reset();
  if (window.GalahAsinScene2 && typeof window.GalahAsinScene2.reset === 'function') window.GalahAsinScene2.reset();
  if (window.GalahAsinScene3 && typeof window.GalahAsinScene3.reset === 'function') window.GalahAsinScene3.reset();
  if (sceneGalahAsin) {
    sceneGalahAsin.classList.remove('active', 'wind-reveal');
    sceneGalahAsin.style.clipPath = '';
    sceneGalahAsin.style.transform = '';
    sceneGalahAsin.style.transformOrigin = '';
    sceneGalahAsin.style.filter = '';
  }
}

function startWindAndLeafWipeToTarget(targetScene, toastMsg, onRevealed) {
  if (!targetScene || !windLeafTransitionLayer) {
    scene3.classList.remove('active', 'is-starting');
    if (targetScene) targetScene.classList.add('active');
    isSceneTransitioning = false;
    if (typeof onRevealed === 'function') onRevealed();
    return;
  }

  playFanfare();
  playWindBreeze();
  showToast(toastMsg || 'Memasuki Arena Desa Sunda Empire...', 'success');

  const vpW = gameViewport ? gameViewport.clientWidth : 1024;
  const vpH = gameViewport ? gameViewport.clientHeight : 576;

  targetScene.classList.add('wind-reveal');
  targetScene.style.clipPath = 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)';
  targetScene.style.transformOrigin = '50% 50%';
  targetScene.style.transform = 'scale(1.055)';
  targetScene.style.filter = 'brightness(1.08)';

  windLeafTransitionLayer.innerHTML = '';
  windLeafTransitionLayer.classList.add('active');

  const leafSrcs = ['assets/props/leaf_1.png', 'assets/props/leaf_2.png', 'assets/props/leaf_3.png'];
  const leaves = [];
  const LEAF_COUNT = 26;
  for (let i = 0; i < LEAF_COUNT; i++) {
    const el = document.createElement('img');
    el.src = leafSrcs[i % leafSrcs.length];
    el.alt = '';
    el.className = 'wind-leaf-particle';
    const sizeW = 20 + (i % 5) * 4.5 + Math.random() * 4;
    el.style.width = sizeW.toFixed(1) + 'px';
    windLeafTransitionLayer.appendChild(el);
    leaves.push({
      el,
      yFrac: (i + 0.35) / LEAF_COUNT + (Math.random() - 0.5) * 0.04,
      offsetPct: -6.5 + Math.random() * 14.5,
      bobPx: 8 + Math.random() * 14,
      driftY: (Math.random() - 0.5) * vpH * 0.08,
      phase: Math.random() * Math.PI * 2,
      startRot: Math.random() * 360,
      rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (160 + Math.random() * 220),
      scale: (0.85 + Math.random() * 0.4).toFixed(2)
    });
  }

  const streaks = [];
  const STREAK_COUNT = 6;
  for (let k = 0; k < STREAK_COUNT; k++) {
    const el = document.createElement('div');
    el.className = 'wind-streak';
    const w = vpW * (0.14 + Math.random() * 0.14);
    el.style.width = w.toFixed(1) + 'px';
    windLeafTransitionLayer.appendChild(el);
    streaks.push({
      el,
      yFrac: 0.1 + (k / (STREAK_COUNT - 1)) * 0.8 + (Math.random() - 0.5) * 0.05,
      offsetPct: -4 + Math.random() * 10
    });
  }

  const WIPE_MS = 1180;
  let startTs = null;

  function step(ts) {
    if (startTs === null) startTs = ts;
    const elapsed = ts - startTs;

    if (elapsed >= WIPE_MS) {
      scene3.classList.remove('active', 'is-starting');
      targetScene.classList.remove('wind-reveal');
      targetScene.style.clipPath = '';
      targetScene.style.transform = '';
      targetScene.style.transformOrigin = '';
      targetScene.style.filter = '';
      targetScene.classList.add('active');

      windLeafTransitionLayer.classList.remove('active');
      windLeafTransitionLayer.innerHTML = '';
      isSceneTransitioning = false;
      if (typeof onRevealed === 'function') onRevealed();
      return;
    }

    const raw = elapsed / WIPE_MS;
    const easeWipe = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
    const easeOut = 1 - Math.pow(1 - raw, 3);

    const xTop = 116 + (-26 - 116) * easeWipe;
    const xBot = 136 + (-6 - 136) * easeWipe;

    targetScene.style.clipPath = 'polygon(' + xTop.toFixed(2) + '% 0%, 100% 0%, 100% 100%, ' + xBot.toFixed(2) + '% 100%)';
    targetScene.style.transform = 'scale(' + (1.055 - 0.055 * easeOut).toFixed(4) + ')';
    targetScene.style.filter = 'brightness(' + (1.08 - 0.08 * raw).toFixed(3) + ')';

    const sec = elapsed / 1000;
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const frontPct = xTop + (xBot - xTop) * lf.yFrac + lf.offsetPct;
      const px = (frontPct / 100) * vpW;
      const py = lf.yFrac * vpH + Math.sin(elapsed * 0.0065 + lf.phase) * lf.bobPx + lf.driftY * raw;
      const rot = lf.startRot + lf.rotSpeed * sec;
      const fadeIn = frontPct > 94 ? Math.max(0, (110 - frontPct) / 16) : 1;
      const fadeOut = frontPct < 6 ? Math.max(0, (frontPct + 14) / 20) : 1;
      lf.el.style.opacity = Math.min(fadeIn, fadeOut).toFixed(3);
      lf.el.style.transform = 'translate3d(' + px.toFixed(1) + 'px, ' + py.toFixed(1) + 'px, 0) rotate(' + rot.toFixed(1) + 'deg) scale(' + lf.scale + ')';
    }

    for (let k = 0; k < streaks.length; k++) {
      const st = streaks[k];
      const frontPct = xTop + (xBot - xTop) * st.yFrac + st.offsetPct;
      const px = (frontPct / 100) * vpW - 60;
      const py = st.yFrac * vpH;
      const alpha = (raw < 0.15 ? raw / 0.15 : (raw > 0.8 ? (1 - raw) / 0.2 : 1)) * 0.85;
      st.el.style.opacity = Math.max(0, alpha).toFixed(3);
      st.el.style.transform = 'translate3d(' + px.toFixed(1) + 'px, ' + py.toFixed(1) + 'px, 0) rotate(-7deg)';
    }

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function startWindAndLeafWipeToWide() {
  startWindAndLeafWipeToTarget(sceneWide, 'Memasuki Arena Desa Sunda Empire...', () => {
    hintText.innerHTML = '<strong>Desa Luas:</strong> Klik di mana saja untuk melihat Saung Asri beranimasi.';
  });
}

function transitionWaitingToTargetWithLeaves(mode = 'engklek') {
  if (isSceneTransitioning || !scene3.classList.contains('active')) return;
  isSceneTransitioning = true;
  charSelectOverlay.classList.remove('active');
  scene3.classList.add('is-starting');
  hintText.innerHTML = '<strong>Bersiap!</strong> Permainan segera dimulai...';

  const launchTarget = () => {
    if (mode === 'galah') {
      resetGalahAsinScenes();
      startWindAndLeafWipeToTarget(sceneGalahAsin, 'Memasuki Mode Galah Asin...', () => {
        if (typeof renderEmojiHuds === 'function') renderEmojiHuds();
        if (window.GalahAsinScene1 && typeof window.GalahAsinScene1.enter === 'function') {
          window.GalahAsinScene1.enter();
        }
        if (hintText) {
          hintText.innerHTML = '<strong>Galah Asin:</strong> Intro sawah senja &rarr; lapangan 4v4 &rarr; arena Galah Asin.';
        }
      });
    } else {
      startWindAndLeafWipeToWide();
    }
  };

  const steps = [
    { text: '3', freq: 440.00 },
    { text: '2', freq: 554.37 },
    { text: '1', freq: 659.25 }
  ];
  const STEP_MS = 700;

  if (!waitingCountdownOverlay || !waitingCountdownNum) {
    launchTarget();
    return;
  }

  waitingCountdownOverlay.classList.add('active');

  const showDigit = (idx) => {
    if (idx >= steps.length) {
      waitingCountdownOverlay.classList.remove('active');
      waitingCountdownNum.classList.remove('pop');
      launchTarget();
      return;
    }
    const item = steps[idx];
    waitingCountdownNum.textContent = item.text;
    waitingCountdownNum.classList.remove('pop');
    void waitingCountdownNum.offsetWidth;
    waitingCountdownNum.classList.add('pop');
    playTone(item.freq, 'triangle', 0.14, 0.14);
    setTimeout(() => showDigit(idx + 1), STEP_MS);
  };

  showDigit(0);
}

function transitionWaitingToWideWithLeaves() {
  transitionWaitingToTargetWithLeaves('engklek');
}

// KLIK TOMBOL "MASUK" -> TAMPILKAN POP-UP SIMULASI SEMENTARA (ENGKLEK VS GALAH ASIN)
const waitingModeSimModal = document.getElementById('waitingModeSimModal');
const simModeEngklekBtn = document.getElementById('simModeEngklekBtn');
const simModeGalahBtn = document.getElementById('simModeGalahBtn');
const simModeCloseBtn = document.getElementById('simModeCloseBtn');

function openWaitingModeSimModal() {
  if (!waitingModeSimModal || isSceneTransitioning || !scene3.classList.contains('active')) return;
  waitingModeSimModal.classList.add('active');
  if (hintText) {
    hintText.innerHTML = '<strong>Simulasi Sementara:</strong> Pilih mode permainan (nanti akan diatur oleh Host).';
  }
}

function closeWaitingModeSimModal(restoreHint = true) {
  if (!waitingModeSimModal) return;
  waitingModeSimModal.classList.remove('active');
  if (restoreHint && scene3 && scene3.classList.contains('active') && hintText) {
    hintText.innerHTML = 'Menunggu host... Klik tombol <strong>Masuk</strong> di kanan bawah untuk mulai.';
  }
}

if (simulasiBtn) {
  simulasiBtn.addEventListener('click', () => {
    initAudio();
    playTone(540, 'triangle', 0.05, 0.08);
    openWaitingModeSimModal();
  });
}

if (simModeEngklekBtn) {
  simModeEngklekBtn.addEventListener('click', () => {
    initAudio();
    playTone(660, 'triangle', 0.07, 0.1);
    closeWaitingModeSimModal(false);
    transitionWaitingToWideWithLeaves();
  });
}

if (simModeGalahBtn) {
  simModeGalahBtn.addEventListener('click', () => {
    initAudio();
    playTone(660, 'triangle', 0.07, 0.1);
    closeWaitingModeSimModal(false);
    transitionWaitingToTargetWithLeaves('galah');
  });
}

if (simModeCloseBtn) {
  simModeCloseBtn.addEventListener('click', () => {
    initAudio();
    playTone(400, 'triangle', 0.05, 0.07);
    closeWaitingModeSimModal(true);
  });
}

if (waitingModeSimModal) {
  waitingModeSimModal.addEventListener('click', (e) => {
    if (e.target === waitingModeSimModal) {
      closeWaitingModeSimModal(true);
    }
  });
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && waitingModeSimModal && waitingModeSimModal.classList.contains('active')) {
    closeWaitingModeSimModal(true);
  }
});

function transitionWideToLivingSaung(toastMsg) {
  if (isSceneTransitioning || !sceneWide.classList.contains('active')) return;
  isSceneTransitioning = true;
  syncAllPlayerSprites();
  syncLivingGroundDepth();
  if (toastMsg) showToast(toastMsg, 'success');

  sceneWide.classList.remove('active');
  sceneWide.classList.add('zoom-layer');
  sceneWide.style.transition = 'none';
  sceneWide.style.transform = 'scale(1)';
  sceneWide.style.opacity = '1';

  sceneLivingSaung.classList.remove('active');
  sceneLivingSaung.classList.add('zoom-layer');
  sceneLivingSaung.style.transition = 'none';
  sceneLivingSaung.style.transform = 'scale(0.46)';
  sceneLivingSaung.style.opacity = '0';

  void sceneWide.offsetWidth;

  requestAnimationFrame(() => {
    sceneWide.style.transition = 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)';
    sceneWide.style.transform = 'scale(2.174)';

    sceneLivingSaung.style.transition = 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease-out 260ms';
    sceneLivingSaung.style.transform = 'scale(1)';
    sceneLivingSaung.style.opacity = '1';
  });

  setTimeout(() => {
    sceneWide.classList.remove('zoom-layer');
    sceneWide.style.transition = '';
    sceneWide.style.transform = '';
    sceneWide.style.opacity = '';

    sceneLivingSaung.classList.remove('zoom-layer');
    sceneLivingSaung.style.transition = '';
    sceneLivingSaung.style.transform = '';
    sceneLivingSaung.style.opacity = '';
    sceneLivingSaung.classList.add('active');

    hintText.innerHTML = '<strong>Saung Asri:</strong> Gerakkan karakter dengan <strong>A / D / Panah</strong> atau <strong>Klik Tanah</strong>.';
    isSceneTransitioning = false;
  }, 710);
}

function transitionLivingSaungToWide() {
  if (isSceneTransitioning || !sceneLivingSaung.classList.contains('active')) return;
  isSceneTransitioning = true;
  closeEmojiPanels();

  if (isSitting) standUpFromSaung(null, true);
  if (isOnSwing) leaveSwingSeat(null, true);
  if (isOnBranch) leaveBranchSeat(null, true);
  if (isClimbingTree) cancelTreeClimb(null, true);
  pendingSitTarget = null;
  livingKeys.left = false;
  livingKeys.right = false;
  livingKeys.up = false;
  livingKeys.down = false;
  livingTargetPos = null;

  sceneWide.classList.remove('active');
  sceneWide.classList.add('zoom-layer');
  sceneWide.style.transition = 'none';
  sceneWide.style.transform = 'scale(2.174)';
  sceneWide.style.opacity = '1';

  sceneLivingSaung.classList.remove('active');
  sceneLivingSaung.classList.add('zoom-layer');
  sceneLivingSaung.style.transition = 'none';
  sceneLivingSaung.style.transform = 'scale(1)';
  sceneLivingSaung.style.opacity = '1';

  void sceneWide.offsetWidth;

  requestAnimationFrame(() => {
    sceneWide.style.transition = 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1)';
    sceneWide.style.transform = 'scale(1)';

    sceneLivingSaung.style.transition = 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease-out';
    sceneLivingSaung.style.transform = 'scale(0.46)';
    sceneLivingSaung.style.opacity = '0';
  });

  setTimeout(() => {
    sceneLivingSaung.classList.remove('zoom-layer');
    sceneLivingSaung.style.transition = '';
    sceneLivingSaung.style.transform = '';
    sceneLivingSaung.style.opacity = '';

    sceneWide.classList.remove('zoom-layer');
    sceneWide.style.transition = '';
    sceneWide.style.transform = '';
    sceneWide.style.opacity = '';
    sceneWide.classList.add('active');

    hintText.innerHTML = '<strong>Desa Luas:</strong> Klik di mana saja untuk melihat Saung Asri beranimasi.';
    showToast('Kembali ke Arena Desa.');
    isSceneTransitioning = false;
  }, 670);
}

