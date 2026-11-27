// === MOBILE PORTRAIT/LANDSCAPE SYNC + VIRTUAL D-PAD & JUMP/AYUN ===
const mobileGamepadEl = document.getElementById('mobileGamepad');
const mgDpadEl = document.getElementById('mgDpad');
const mgJumpBtnEl = document.getElementById('mgJumpBtn');
const mgDirButtons = mgDpadEl ? Array.from(mgDpadEl.querySelectorAll('.mg-dir')) : [];
let activeDpadPointerId = null;

function clearMobileGamepadDirections() {
  livingKeys.left = false;
  livingKeys.right = false;
  livingKeys.up = false;
  livingKeys.down = false;
  if (typeof topDownKeys !== 'undefined') {
    topDownKeys.left = false;
    topDownKeys.right = false;
    topDownKeys.up = false;
    topDownKeys.down = false;
  }
  mgDirButtons.forEach((btn) => btn.classList.remove('is-pressed'));
}

function syncMobileGamepadVisibility() {
  if (!mobileGamepadEl) return;
  const inSaung = Boolean(sceneLivingSaung && sceneLivingSaung.classList.contains('active'));
  const inEngklek = Boolean(sceneTopDownEngklek && sceneTopDownEngklek.classList.contains('active'));
  const shouldShow = inSaung || inEngklek;
  mobileGamepadEl.classList.toggle('is-visible', shouldShow);
  document.body.classList.toggle('has-mobile-gamepad', shouldShow);
  if (!shouldShow) {
    activeDpadPointerId = null;
    clearMobileGamepadDirections();
  }
  if (mgJumpBtnEl) {
    mgJumpBtnEl.textContent = (inSaung && isOnSwing) ? 'AYUN!' : 'LOMPAT';
  }
}

function syncMobileViewportMode() {
  syncMobileGamepadVisibility();
  if (typeof updateHostCanvasScale === 'function') {
    updateHostCanvasScale();
  }
}

const sceneClassObserver = new MutationObserver(() => syncMobileViewportMode());
document.querySelectorAll('.scene').forEach((sc) => {
  sceneClassObserver.observe(sc, { attributes: true, attributeFilter: ['class'] });
});

window.addEventListener('resize', () => {
  updateStableViewportHeight(false);
  syncMobileViewportMode();
});
window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    updateStableViewportHeight(true);
    syncMobileViewportMode();
  }, 150);
});
syncMobileViewportMode();

function applyMobileGamepadDirections(dirs) {
  const inSaung = Boolean(sceneLivingSaung && sceneLivingSaung.classList.contains('active'));
  const inEngklek = Boolean(sceneTopDownEngklek && sceneTopDownEngklek.classList.contains('active'));
  if (!inSaung && !inEngklek) {
    clearMobileGamepadDirections();
    return;
  }

  const targetKeys = inSaung ? livingKeys : topDownKeys;
  targetKeys.up = Boolean(dirs.up);
  targetKeys.down = Boolean(dirs.down);
  targetKeys.left = Boolean(dirs.left);
  targetKeys.right = Boolean(dirs.right);

  mgDirButtons.forEach((btn) => {
    btn.classList.toggle('is-pressed', Boolean(dirs[btn.dataset.dir]));
  });

  if (dirs.up || dirs.down || dirs.left || dirs.right) {
    initAudio();
    if (inSaung) {
      livingTargetPos = null;
      pendingSitTarget = null;
      if (isSitting) standUpFromSaung(null);
      if (isOnSwing) leaveSwingSeat(null);
      if (isOnBranch) leaveBranchSeat(null);
      if (isClimbingTree) cancelTreeClimb(null);
    } else {
      topDownTargetPos = null;
      topDownPathQueue = [];
      topDownSaungDoorGoal = false;
    }
  }
}

function updateDpadFromClientXY(clientX, clientY) {
  if (!mgDpadEl) return;
  const rect = mgDpadEl.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const dx = clientX - cx;
  const dy = clientY - cy;
  if (Math.hypot(dx, dy) < 14) {
    applyMobileGamepadDirections({});
    return;
  }
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  const dirs = {};
  if (absX >= absY * 0.45) {
    if (dx < 0) dirs.left = true;
    else dirs.right = true;
  }
  if (absY >= absX * 0.45) {
    if (dy < 0) dirs.up = true;
    else dirs.down = true;
  }
  applyMobileGamepadDirections(dirs);
}

if (mgDpadEl) {
  mgDpadEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    activeDpadPointerId = e.pointerId;
    if (mgDpadEl.setPointerCapture) {
      try { mgDpadEl.setPointerCapture(e.pointerId); } catch (_) {}
    }
    updateDpadFromClientXY(e.clientX, e.clientY);
  });
  mgDpadEl.addEventListener('pointermove', (e) => {
    if (activeDpadPointerId !== e.pointerId) return;
    e.preventDefault();
    updateDpadFromClientXY(e.clientX, e.clientY);
  });
  const releaseDpad = (e) => {
    if (activeDpadPointerId !== null && e.pointerId !== undefined && activeDpadPointerId !== e.pointerId) return;
    activeDpadPointerId = null;
    clearMobileGamepadDirections();
  };
  mgDpadEl.addEventListener('pointerup', releaseDpad);
  mgDpadEl.addEventListener('pointercancel', releaseDpad);
}

if (mgJumpBtnEl) {
  const triggerMobileJumpAction = (e) => {
    e.preventDefault();
    e.stopPropagation();
    mgJumpBtnEl.classList.add('is-pressed');
    setTimeout(() => mgJumpBtnEl.classList.remove('is-pressed'), 140);
    if (sceneLivingSaung && sceneLivingSaung.classList.contains('active')) {
      if (isOnSwing) {
        initAudio();
        triggerSwingHard();
        showToast('Wheee! Ayunan berayun lebih kencang!');
        return;
      }
      if (!isSitting && !isOnBranch && !isClimbingTree && !isHopping && !isSceneTransitioning) {
        initAudio();
        triggerPlayerJump('living', livingPlayerStage);
      }
    } else if (sceneTopDownEngklek && sceneTopDownEngklek.classList.contains('active')) {
      if (!isSceneTransitioning) {
        initAudio();
        triggerPlayerJump('topdown', topdownPlayerStage);
      }
    }
  };
  mgJumpBtnEl.addEventListener('pointerdown', triggerMobileJumpAction);
}

window.addEventListener('blur', () => {
  activeDpadPointerId = null;
  clearMobileGamepadDirections();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    activeDpadPointerId = null;
    clearMobileGamepadDirections();
  }
});

const TOPDOWN_SPEED_PER_SEC = 26.5;
let topDownLastFrameTs = null;
function updateTopDownMovement(ts) {
  if (!sceneTopDownEngklek || !sceneTopDownEngklek.classList.contains('active') || !topdownPlayerStage) {
    topDownLastFrameTs = null;
    requestAnimationFrame(updateTopDownMovement);
    return;
  }
  const nowTs = typeof ts === 'number' ? ts : performance.now();
  const dt = topDownLastFrameTs === null ? (1 / 60) : Math.min(0.05, Math.max(0.001, (nowTs - topDownLastFrameTs) / 1000));
  topDownLastFrameTs = nowTs;
  const stepAmt = TOPDOWN_SPEED_PER_SEC * dt;

  {
    let isMoving = false;
    let dx = 0;
    let dy = 0;

    if (topDownKeys.left)  { dx -= 1; topDownFacingRight = false; }
    if (topDownKeys.right) { dx += 1; topDownFacingRight = true; }
    if (topDownKeys.up)    dy -= 1;
    if (topDownKeys.down)  dy += 1;

    let stepX = 0;
    let stepY = 0;
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      stepX = (dx / len) * stepAmt;
      stepY = (dy / len) * stepAmt;
      if (dx !== 0 && dy === 0) {
        topDownFacingDir = 'side';
      } else if (dy > 0 && Math.abs(dx) === 0) {
        topDownFacingDir = 'down';
      } else if (dy < 0 && Math.abs(dx) === 0) {
        topDownFacingDir = 'up';
      } else if (dx !== 0) {
        topDownFacingDir = 'side';
      }
    } else if (topDownTargetPos) {
      let distX = topDownTargetPos.x - topDownPos.x;
      let distY = topDownTargetPos.y - topDownPos.y;
      let dist = Math.hypot(distX, distY);
      const wpRadius = topDownPathQueue.length > 0 ? 0.25 : 0.45;
      while (dist <= wpRadius && topDownPathQueue.length > 0) {
        topDownTargetPos = topDownPathQueue.shift();
        distX = topDownTargetPos.x - topDownPos.x;
        distY = topDownTargetPos.y - topDownPos.y;
        dist = Math.hypot(distX, distY);
      }
      if (dist > (topDownPathQueue.length > 0 ? 0.25 : 0.45)) {
        const moveStep = Math.min(stepAmt, dist);
        stepX = (distX / dist) * moveStep;
        stepY = (distY / dist) * moveStep;
        if (Math.abs(distX) > 0.25 && Math.abs(distX) >= Math.abs(distY) * 0.45) {
          topDownFacingRight = (distX > 0);
          topDownFacingDir = 'side';
        } else if (distY > 0.25 && Math.abs(distX) < Math.abs(distY) * 0.45) {
          topDownFacingDir = 'down';
        } else if (distY < -0.25 && Math.abs(distX) < Math.abs(distY) * 0.45) {
          topDownFacingDir = 'up';
        }
      } else {
        topDownTargetPos = null;
        topDownPathQueue = [];
      }
    }

    if (stepX !== 0 || stepY !== 0) {
      const prevX = topDownPos.x;
      const prevY = topDownPos.y;

      // Resolusi tumbukan terpisah sumbu X lalu Y -> meluncur halus di tepi kotak engklek!
      const tryX = Math.max(topDownBounds.minX, Math.min(topDownBounds.maxX, prevX + stepX));
      if (!isInsideObstacle(tryX, prevY)) {
        topDownPos.x = tryX;
      }

      const tryY = Math.max(topDownBounds.minY, Math.min(topDownBounds.maxY, prevY + stepY));
      if (!isInsideObstacle(topDownPos.x, tryY)) {
        topDownPos.y = tryY;
      }

      const movedDist = Math.hypot(topDownPos.x - prevX, topDownPos.y - prevY);
      if (movedDist > 0.03) {
        isMoving = true;
      } else if (topDownTargetPos) {
        topDownTargetPos = topDownPathQueue.shift() || null;
      }
    }

    topdownPlayerStage.style.left = topDownPos.x.toFixed(2) + '%';
    topdownPlayerStage.style.top = topDownPos.y.toFixed(2) + '%';

    // Pintu transisi kembali ke Halaman Saung Dekat saat mendekati setengah bagian depan saung (hanya saat jalan manual atau klik pintu Saung)
    const allowSaungPortal = (dx !== 0 || dy !== 0) || topDownSaungDoorGoal;
    if (allowSaungPortal && !isSceneTransitioning && Date.now() >= topDownPortalReadyAt && (stepX !== 0 || stepY !== 0) && topDownPos.x <= 25.8 && topDownPos.y <= 43.0) {
      initAudio();
      playTone(440, 'triangle', 0.08, 0.12);
      returnToLivingSaungFromEngklek(true);
      requestAnimationFrame(updateTopDownMovement);
      return;
    }

    const activeSet = getActiveSpriteSet();
    const isJumping = stepPlayerJump('topdown', topdownPlayerStage);
    if (topdownPlayerBody) {
      const flipX = (topDownFacingDir === 'side' && topDownFacingRight) ? -1 : 1;
      topdownPlayerBody.style.transform = 'scaleX(' + flipX + ')';
    }

    if (isJumping) {
      topdownPlayerStage.classList.remove('walking');
      topDownLastAnimDir = '';
      const jumpSrc = getJumpSpriteSrc(activeSet, topDownFacingDir);
      if (topdownPlayerSprite && !topdownPlayerSprite.src.endsWith(jumpSrc)) {
        topdownPlayerSprite.src = jumpSrc;
      }
    } else if (isMoving) {
      topdownPlayerStage.classList.add('walking');
      const frames = topDownFacingDir === 'down'
        ? activeSet.walkDown
        : (topDownFacingDir === 'up' ? activeSet.walkUp : activeSet.walk);
      const now = Date.now();
      if (topDownLastAnimDir !== topDownFacingDir) {
        topDownLastAnimDir = topDownFacingDir;
        topDownWalkIndex = 0;
        topDownWalkTimer = now;
        if (topdownPlayerSprite) {
          topdownPlayerSprite.src = frames[0];
        }
        playLivingStepSound();
      } else if (now - topDownWalkTimer >= 145) {
        topDownWalkTimer = now;
        topDownWalkIndex = (topDownWalkIndex + 1) % frames.length;
        if (topdownPlayerSprite) {
          topdownPlayerSprite.src = frames[topDownWalkIndex];
        }
        if (topDownWalkIndex === 0 || topDownWalkIndex === 2) {
          playLivingStepSound();
        }
      }
    } else {
      topdownPlayerStage.classList.remove('walking');
      topDownLastAnimDir = '';
      if (topdownPlayerSprite) {
        topDownWalkIndex = 0;
        topDownWalkTimer = 0;
        const idleSrc = topDownFacingDir === 'down'
          ? activeSet.down
          : (topDownFacingDir === 'up' ? activeSet.up : activeSet.neutral);
        if (!topdownPlayerSprite.src.endsWith(idleSrc)) {
          topdownPlayerSprite.src = idleSrc;
        }
      }
    }
  }

  requestAnimationFrame(updateTopDownMovement);
}

requestAnimationFrame(updateTopDownMovement);

