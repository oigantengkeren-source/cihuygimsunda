// KLIK DI MANA SAJA PADA LAYAR DESA LUAS -> ZOOM IN KE SAUNG HIDUP
sceneWide.addEventListener('click', () => {
  if (isSceneTransitioning) return;
  initAudio();
  playSuccessChime();
  transitionWideToLivingSaung('Mendekat ke Saung Asri...');
});

// SUARA LANGKAH KAKI PEMAIN
function playLivingStepSound() {
  const now = Date.now();
  if (now - livingStepSoundTimer > 230) {
    livingStepSoundTimer = now;
    playTone(310 + Math.random() * 35, 'sine', 0.025, 0.035);
  }
}

// TOMBOL KEMBALI KE DESA LUAS -> ZOOM OUT
if (backToVillageBtn) {
  backToVillageBtn.addEventListener('click', (e) => {
    if (isSceneTransitioning) return;
    e.stopPropagation();
    initAudio();
    playTone(440, 'triangle', 0.08, 0.12);
    transitionLivingSaungToWide();
  });
}

// HELPER: DORONG AYUNAN BAN AGAR BERAYUN KENCANG
function triggerSwingHard() {
  if (!swingWrap) return;
  playTone(330, 'sine', 0.15, 0.12);
  setTimeout(() => playTone(520, 'sine', 0.18, 0.14), 100);
  swingWrap.classList.remove('swung-hard');
  void swingWrap.offsetWidth;
  swingWrap.classList.add('swung-hard');
}

// HELPER: NAIK DAN DUDUK KE AYUNAN BAN (MAKS 1 USER)
function enterSwingSeat() {
  if (swingOccupant !== null && swingOccupant !== 'local-player') {
    showToast(`Ayunan ban sedang dipakai (1/${SWING_MAX_SEATS})!`);
    playTone(220, 'triangle', 0.14, 0.12);
    return;
  }

  swingOccupant = 'local-player';
  isOnSwing = true;
  isHopping = true;
  livingTargetPos = null;
  pendingSitTarget = null;

  livingPlayerStage.classList.remove('walking', 'sitting');
  livingPlayerStage.classList.add('on-swing');
  if (swingWrap) {
    swingWrap.classList.add('has-rider');
    swingWrap.appendChild(livingPlayerStage);
  }

  livingPlayerStage.style.transition = '';
  livingPlayerStage.style.zIndex = '';
  livingPlayerStage.style.left = '51.3%';
  livingPlayerStage.style.top = '96.0%';
  if (livingPlayerBody) {
    livingPlayerBody.style.transform = '';
  }
  if (livingPlayerSprite) {
    livingPlayerSprite.src = getActiveSpriteSet().swing;
  }

  triggerSwingHard();
  if (typeof syncMobileGamepadVisibility === 'function') syncMobileGamepadVisibility();
  showToast(`Wheee! Duduk di ayunan ban (1/${SWING_MAX_SEATS}). Spasi = dorong, klik ban = turun.`);

  setTimeout(() => {
    isHopping = false;
  }, 220);
}

// HELPER: TURUN DARI AYUNAN BAN KEMBALI KE TANAH
function leaveSwingSeat(nextTargetPos = null, instant = false) {
  if (!isOnSwing) return;
  if (swingOccupant === 'local-player') {
    swingOccupant = null;
  }
  isOnSwing = false;
  if (typeof syncMobileGamepadVisibility === 'function') syncMobileGamepadVisibility();

  if (swingWrap) swingWrap.classList.remove('has-rider');
  livingPlayerStage.classList.remove('on-swing');
  sceneLivingSaung.appendChild(livingPlayerStage);

  livingPlayerPos.x = 27.2;
  livingPlayerPos.y = 84.5;
  syncLivingGroundDepth();

  if (livingPlayerSprite) {
    livingPlayerSprite.src = getActiveSpriteSet().neutral;
  }

  if (!instant) {
    isHopping = true;
    livingPlayerStage.style.transition = 'none';
    livingPlayerStage.style.left = '27.20%';
    livingPlayerStage.style.top = '78.00%';
    void livingPlayerStage.offsetWidth;
    livingPlayerStage.style.transition = 'left 0.18s ease-out, top 0.22s ease-out';
    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    // 2.5D Y-Sorting: Di belakang batang pohon & ayunan jika Y < 91.5%, di depan jika Y >= 91.5%
    syncLivingGroundDepth();
    playTone(392, 'sine', 0.07, 0.08);
    setTimeout(() => {
      if (livingPlayerStage) livingPlayerStage.style.transition = '';
      isHopping = false;
      if (nextTargetPos) livingTargetPos = nextTargetPos;
    }, 230);
  } else {
    livingPlayerStage.style.transition = '';
    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    syncLivingGroundDepth();
    isHopping = false;
    if (nextTargetPos) livingTargetPos = nextTargetPos;
  }
}

// HELPER: CARI KURSI KOSONG TERDEKAT DI DAHAN POHON ATAS (MAKS 2 USER)
function findBestAvailableBranchSeat(clickX) {
  let bestIdx = -1;
  let bestDist = Infinity;
  branchSeats.forEach((seat, idx) => {
    if (seat.occupant === null) {
      const seatVX = -2.0 + seat.tx * 0.56;
      const d = Math.abs(seatVX - clickX);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    }
  });
  return bestIdx;
}

// HELPER: DUDUK DI DAHAN POHON ATAS SETELAH MEMANJAT
function enterBranchSeat(seatIndex) {
  let targetIdx = seatIndex;
  if (targetIdx < 0 || branchSeats[targetIdx].occupant !== null) {
    targetIdx = branchSeats.findIndex(s => s.occupant === null);
  }
  if (targetIdx === -1) {
    const occupied = branchSeats.filter(s => s.occupant !== null).length;
    showToast(`Dahan pohon sudah penuh (${occupied}/${BRANCH_MAX_SEATS})!`);
    playTone(220, 'triangle', 0.14, 0.12);
    cancelTreeClimb(null, false);
    return;
  }

  const seat = branchSeats[targetIdx];
  seat.occupant = 'local-player';
  isClimbingTree = false;
  isOnBranch = true;
  currentBranchSeatIndex = targetIdx;
  livingTargetPos = null;
  pendingSitTarget = null;

  livingPlayerStage.classList.remove('walking', 'climbing', 'sitting', 'on-swing');
  livingPlayerStage.classList.add('on-branch');
  if (treeWrap) {
    treeWrap.appendChild(livingPlayerStage);
  }

  livingPlayerStage.style.transition = '';
  livingPlayerStage.style.zIndex = '';
  livingPlayerStage.style.left = seat.tx.toFixed(1) + '%';
  livingPlayerStage.style.top = seat.ty.toFixed(1) + '%';
  if (livingPlayerBody) {
    livingPlayerBody.style.transform = '';
  }
  if (livingPlayerSprite) {
    livingPlayerSprite.src = getActiveSpriteSet().branch;
  }

  playTone(587.33, 'triangle', 0.08, 0.12);
  setTimeout(() => playTone(880, 'triangle', 0.12, 0.14), 75);
  const occupiedCount = branchSeats.filter(s => s.occupant !== null).length;
  showToast(`Duduk santai di dahan atas (${occupiedCount}/${BRANCH_MAX_SEATS} terisi). Klik dahan/tanah untuk turun.`);
}

// HELPER: ANIMASI MEMANJAT MENYUSURI BATANG POHON KE DAHAN ATAS
function climbToBranchSeat(seatIndex) {
  let targetIdx = seatIndex;
  if (targetIdx < 0 || branchSeats[targetIdx].occupant !== null) {
    targetIdx = branchSeats.findIndex(s => s.occupant === null);
  }
  if (targetIdx === -1) {
    const occupied = branchSeats.filter(s => s.occupant !== null).length;
    showToast(`Dahan pohon sudah penuh (${occupied}/${BRANCH_MAX_SEATS})!`);
    playTone(220, 'triangle', 0.14, 0.12);
    return;
  }

  const seat = branchSeats[targetIdx];
  const targetVX = -2.0 + seat.tx * 0.56;
  const targetVY = 2.5 + seat.ty * 0.972;

  const myToken = ++climbToken;
  isClimbingTree = true;
  pendingSitTarget = null;
  livingTargetPos = null;

  livingPlayerStage.classList.remove('walking', 'sitting', 'on-swing', 'on-branch');
  livingPlayerStage.classList.add('climbing');
  livingPlayerStage.style.transition = '';
  livingPlayerStage.style.zIndex = 12;

  const activeSet = getActiveSpriteSet();
  const waypoints = [
    { x: livingPlayerPos.x, y: livingPlayerPos.y },
    { x: 14.5, y: 65.0 },
    { x: 16.0, y: 44.0 },
    { x: 20.5, y: 31.0 },
    { x: targetVX, y: targetVY }
  ];

  let segIdx = 0;
  let segStartTime = performance.now();
  let lastClimbTap = 0;
  const segDurations = [320, 300, 260, 260];

  function stepClimb(now) {
    if (myToken !== climbToken || !isClimbingTree) return;
    const dur = segDurations[segIdx] || 280;
    const t = Math.min(1, (now - segStartTime) / dur);
    const p0 = waypoints[segIdx];
    const p1 = waypoints[segIdx + 1];

    const curX = p0.x + (p1.x - p0.x) * t;
    const curY = p0.y + (p1.y - p0.y) * t;
    livingPlayerPos.x = curX;
    livingPlayerPos.y = curY;
    livingPlayerStage.style.left = curX.toFixed(2) + '%';
    livingPlayerStage.style.top = curY.toFixed(2) + '%';

    if (livingPlayerBody) {
      const facingR = (p1.x - p0.x) > 0.2;
      livingPlayerBody.style.transform = 'scaleX(' + (facingR ? -1 : 1) + ')';
    }

    if (now - lastClimbTap >= 145) {
      lastClimbTap = now;
      charWalkIndex = (charWalkIndex + 1) % activeSet.walk.length;
      if (livingPlayerSprite) livingPlayerSprite.src = activeSet.walk[charWalkIndex];
      playTone(230 + Math.random() * 40, 'triangle', 0.03, 0.04);
    }

    if (t >= 1) {
      segIdx++;
      segStartTime = now;
      if (segIdx >= waypoints.length - 1) {
        enterBranchSeat(targetIdx);
        return;
      }
    }
    requestAnimationFrame(stepClimb);
  }

  requestAnimationFrame(stepClimb);
}

// HELPER: BATALKAN PANJAT DI TENGAH JALAN & TURUN KE PANGKAL POHON
function cancelTreeClimb(nextTargetPos = null, instant = false) {
  if (!isClimbingTree) return;
  climbToken++;
  isClimbingTree = false;
  livingPlayerStage.classList.remove('climbing');
  livingPlayerPos.x = Math.max(10.0, Math.min(24.0, livingPlayerPos.x));
  livingPlayerPos.y = 86.5;
  livingPlayerStage.style.zIndex = 6;
  if (livingPlayerSprite) livingPlayerSprite.src = getActiveSpriteSet().neutral;

  if (instant) {
    livingPlayerStage.style.transition = '';
    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    syncLivingGroundDepth();
    isHopping = false;
    if (nextTargetPos) livingTargetPos = nextTargetPos;
  } else {
    isHopping = true;
    livingPlayerStage.style.transition = 'left 0.18s ease-out, top 0.22s ease-in';
    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    syncLivingGroundDepth();
    setTimeout(() => {
      if (livingPlayerStage) livingPlayerStage.style.transition = '';
      isHopping = false;
      if (nextTargetPos) livingTargetPos = nextTargetPos;
    }, 230);
  }
}

// HELPER: TURUN DARI DAHAN POHON KEMBALI KE TANAH
function leaveBranchSeat(nextTargetPos = null, instant = false) {
  if (!isOnBranch) return;
  const prevSeat = branchSeats[currentBranchSeatIndex];
  if (currentBranchSeatIndex >= 0 && prevSeat) {
    prevSeat.occupant = null;
  }
  isOnBranch = false;
  currentBranchSeatIndex = -1;

  const startVX = prevSeat ? (-2.0 + prevSeat.tx * 0.56) : 30.0;
  const startVY = prevSeat ? (2.5 + prevSeat.ty * 0.972) : 33.0;

  livingPlayerStage.classList.remove('on-branch');
  sceneLivingSaung.appendChild(livingPlayerStage);

  livingPlayerPos.x = 18.5;
  livingPlayerPos.y = 87.0;
  syncLivingGroundDepth();

  if (livingPlayerSprite) {
    livingPlayerSprite.src = getActiveSpriteSet().neutral;
  }

  if (!instant) {
    isHopping = true;
    livingPlayerStage.style.transition = 'none';
    livingPlayerStage.style.left = startVX.toFixed(2) + '%';
    livingPlayerStage.style.top = startVY.toFixed(2) + '%';
    void livingPlayerStage.offsetWidth;
    livingPlayerStage.style.transition = 'left 0.30s ease-out, top 0.32s cubic-bezier(0.35, 0, 0.75, 0.85)';
    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    syncLivingGroundDepth();
    playTone(392, 'sine', 0.08, 0.08);
    setTimeout(() => {
      if (livingPlayerStage) livingPlayerStage.style.transition = '';
      playTone(190, 'triangle', 0.04, 0.05);
      isHopping = false;
      if (nextTargetPos) livingTargetPos = nextTargetPos;
    }, 330);
  } else {
    livingPlayerStage.style.transition = '';
    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    syncLivingGroundDepth();
    isHopping = false;
    if (nextTargetPos) livingTargetPos = nextTargetPos;
  }
}

// INTERAKSI DAHAN POHON ATAS (KLIK UNTUK MEMANJAT & DUDUK, BATAS 2 USER)
if (treeBranchHitbox) {
  treeBranchHitbox.addEventListener('click', (e) => {
    e.stopPropagation();
    initAudio();

    // Jika sudah duduk di dahan, klik lagi untuk turun
    if (isOnBranch) {
      leaveBranchSeat(null);
      showToast('Melompat turun dari dahan pohon.');
      return;
    }

    const rect = sceneLivingSaung.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const seatIdx = findBestAvailableBranchSeat(clickX);
    if (seatIdx === -1) {
      const occupied = branchSeats.filter(s => s.occupant !== null).length;
      playTone(220, 'triangle', 0.14, 0.12);
      showToast(`Dahan pohon sudah penuh (${occupied}/${BRANCH_MAX_SEATS})!`);
      return;
    }

    const climbStart = { x: 14.5, y: 87.0 };
    if (isSitting) {
      standUpFromSaung(climbStart);
    } else if (isOnSwing) {
      leaveSwingSeat(climbStart);
    } else if (isClimbingTree) {
      return;
    } else {
      livingTargetPos = climbStart;
    }
    pendingSitTarget = { type: 'branch', seatIndex: seatIdx };

    const ripple = document.createElement('div');
    ripple.className = 'ground-click-ripple';
    ripple.style.left = '14.5%';
    ripple.style.top = '87.0%';
    sceneLivingSaung.appendChild(ripple);
    setTimeout(() => ripple.remove(), 550);
  });
}

// INTERAKSI AYUNAN BAN (KLIK UNTUK NAIK/TURUN TOGGLE, BATAS 1 USER)
if (swingWrap) {
  swingWrap.addEventListener('click', (e) => {
    e.stopPropagation();
    initAudio();

    // Jika sudah duduk di ayunan, klik lagi untuk langsung turun (toggle)
    if (isOnSwing) {
      leaveSwingSeat(null);
      showToast('Turun dari ayunan ban.');
      return;
    }

    // Batasi maksimal 1 user di ayunan ban
    if (swingOccupant !== null) {
      playTone(220, 'triangle', 0.14, 0.12);
      showToast(`Ayunan ban sedang dipakai (1/${SWING_MAX_SEATS})!`);
      return;
    }

    // Jalan otomatis ke bawah ayunan ban lalu naik duduk
    const swingTarget = { x: 27.2, y: 84.5 };
    if (isSitting) {
      standUpFromSaung(swingTarget);
    } else if (isOnBranch) {
      leaveBranchSeat(swingTarget);
    } else if (isClimbingTree) {
      cancelTreeClimb(swingTarget);
    } else {
      livingTargetPos = swingTarget;
    }
    pendingSitTarget = { type: 'swing' };

    const ripple = document.createElement('div');
    ripple.className = 'ground-click-ripple';
    ripple.style.left = '27.2%';
    ripple.style.top = '84.5%';
    sceneLivingSaung.appendChild(ripple);
    setTimeout(() => ripple.remove(), 550);
  });
}

// HELPER: CARI KURSI KOSONG TERDEKAT DARI 5 SLOT SAUNG
function findBestAvailableSaungSeat(clickX, clickY) {
  let bestIndex = -1;
  let bestDist = Infinity;
  saungSeats.forEach((seat, idx) => {
    if (seat.occupant === null) {
      const d = Math.hypot(seat.x - clickX, (seat.y - clickY) * 1.5);
      if (d < bestDist) {
        bestDist = d;
        bestIndex = idx;
      }
    }
  });
  return bestIndex;
}

// HELPER: NAIK DAN DUDUK KE SLOT SAUNG
function enterSaungSeat(seatIndex) {
  let targetIdx = seatIndex;
  if (targetIdx < 0 || saungSeats[targetIdx].occupant !== null) {
    targetIdx = saungSeats.findIndex(s => s.occupant === null);
  }
  if (targetIdx === -1) {
    const occupied = saungSeats.filter(s => s.occupant !== null).length;
    showToast(`Saung sudah penuh (${occupied}/${SAUNG_MAX_SEATS})!`);
    playTone(220, 'triangle', 0.14, 0.12);
    return;
  }

  const seat = saungSeats[targetIdx];
  seat.occupant = 'local-player';
  isSitting = true;
  currentSeatIndex = targetIdx;
  isHopping = true;
  livingTargetPos = null;
  pendingSitTarget = null;

  livingPlayerStage.classList.remove('walking');
  livingPlayerStage.classList.add('sitting');
  livingPlayerStage.style.zIndex = seat.z;
  livingPlayerStage.style.transition = 'left 0.26s ease-out, top 0.26s cubic-bezier(0.25, 1.35, 0.5, 1)';

  livingPlayerPos.x = seat.x;
  livingPlayerPos.y = seat.y;
  livingPlayerStage.style.left = seat.x.toFixed(2) + '%';
  livingPlayerStage.style.top = seat.y.toFixed(2) + '%';

  if (livingPlayerBody) {
    livingPlayerBody.style.transform = `scale(${seat.scale})`;
  }
  if (livingPlayerSprite) {
    livingPlayerSprite.src = getActiveSpriteSet().sit;
  }

  playTone(523.25, 'triangle', 0.08, 0.12);
  setTimeout(() => playTone(783.99, 'triangle', 0.12, 0.14), 75);

  const occupiedCount = saungSeats.filter(s => s.occupant !== null).length;
  showToast(`Duduk santai di saung (${occupiedCount}/${SAUNG_MAX_SEATS} terisi).`);

  setTimeout(() => {
    if (livingPlayerStage) livingPlayerStage.style.transition = '';
    isHopping = false;
  }, 280);
}

// HELPER: BERDIRI & TURUN DARI SAUNG KEMBALI KE TANAH
function standUpFromSaung(nextTargetPos = null, instant = false) {
  if (!isSitting) return;
  if (currentSeatIndex >= 0 && saungSeats[currentSeatIndex]) {
    saungSeats[currentSeatIndex].occupant = null;
  }
  isSitting = false;
  currentSeatIndex = -1;

  livingPlayerStage.classList.remove('sitting');

  // Turun ke tepi tanah tepat di depan kursi tadi
  livingPlayerPos.y = 81.5;
  syncLivingGroundDepth();

  if (!instant) {
    isHopping = true;
    livingPlayerStage.style.transition = 'left 0.20s ease-out, top 0.22s ease-out';
    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    syncLivingGroundDepth();
    playTone(392, 'sine', 0.07, 0.08);
  } else {
    livingPlayerStage.style.transition = '';
    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    syncLivingGroundDepth();
  }

  if (livingPlayerSprite) {
    livingPlayerSprite.src = getActiveSpriteSet().neutral;
  }

  if (instant) {
    isHopping = false;
    if (nextTargetPos) livingTargetPos = nextTargetPos;
  } else {
    setTimeout(() => {
      if (livingPlayerStage) livingPlayerStage.style.transition = '';
      isHopping = false;
      if (nextTargetPos) livingTargetPos = nextTargetPos;
    }, 230);
  }
}

// INTERAKSI SAUNG BAMBU (OPSI A: KLIK LANGSUNG -> JALAN & DUDUK, BATAS 5 USER)
if (saungWrap) {
  saungWrap.addEventListener('click', (e) => {
    const rect = sceneLivingSaung.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Jika klik berada di area tanah bagian bawah saung (y >= 80%), biarkan bubbling untuk jalan di tanah
    if (clickY >= livingBounds.minY) {
      return;
    }
    e.stopPropagation();
    initAudio();

    // Jika sudah sedang duduk di saung
    if (isSitting) {
      const occupied = saungSeats.filter(s => s.occupant !== null).length;
      playTone(659.25, 'triangle', 0.10, 0.12);
      showToast(`Sedang duduk di saung (${occupied}/${SAUNG_MAX_SEATS}). Klik tanah atau tekan A/D untuk berdiri.`);
      return;
    }

    // Cek apakah masih ada kursi kosong (maksimal 5 user)
    const seatIdx = findBestAvailableSaungSeat(clickX, clickY);
    if (seatIdx === -1) {
      const occupied = saungSeats.filter(s => s.occupant !== null).length;
      playTone(220, 'triangle', 0.14, 0.12);
      showToast(`Saung sudah penuh (${occupied}/${SAUNG_MAX_SEATS})!`);
      return;
    }

    // Opsi A: Jalan otomatis mendekati saung lalu naik duduk (turun dari ayunan dulu jika perlu)
    const targetSeat = saungSeats[seatIdx];
    const walkGoal = { x: targetSeat.x, y: 81.0 };
    if (isOnSwing) {
      leaveSwingSeat(walkGoal);
    } else if (isOnBranch) {
      leaveBranchSeat(walkGoal);
    } else if (isClimbingTree) {
      cancelTreeClimb(walkGoal);
    } else {
      livingTargetPos = walkGoal;
    }
    pendingSitTarget = { type: 'saung', seatIndex: seatIdx };

    const ripple = document.createElement('div');
    ripple.className = 'ground-click-ripple';
    ripple.style.left = targetSeat.x + '%';
    ripple.style.top = '81.0%';
    sceneLivingSaung.appendChild(ripple);
    setTimeout(() => ripple.remove(), 550);
  });
}

// INTERAKSI KARAKTER PEMAIN
if (livingPlayerStage) {
  livingPlayerStage.addEventListener('click', (e) => {
    // Jika sedang duduk di ayunan ban, biarkan klik diteruskan/langsung turun (toggle)
    if (isOnSwing) {
      e.stopPropagation();
      initAudio();
      leaveSwingSeat(null);
      showToast('Turun dari ayunan ban.');
      return;
    }
    if (isOnBranch) {
      e.stopPropagation();
      initAudio();
      leaveBranchSeat(null);
      showToast('Melompat turun dari dahan pohon.');
      return;
    }
    e.stopPropagation();
    initAudio();
    playTone(587.33, 'triangle', 0.08, 0.12);
    setTimeout(() => playTone(783.99, 'triangle', 0.12, 0.14), 70);
    if (isSitting) {
      const occupied = saungSeats.filter(s => s.occupant !== null).length;
      showToast(`${playerName} sedang duduk santai di saung (${occupied}/${SAUNG_MAX_SEATS}).`);
    } else {
      showToast(`${playerName} siap menjelajah tanah desa.`);
    }
  });
}

// KLIK PADA TANAH UNTUK GERAKKAN KARAKTER (CLICK-TO-MOVE)
sceneLivingSaung.addEventListener('click', (e) => {
  if (e.target.closest('#backToVillageBtn') || e.target.closest('#swingWrap') || e.target.closest('.emoji-hud-wrap') || e.target.closest('.mobile-gamepad')) return;

  const rect = sceneLivingSaung.getBoundingClientRect();
  const clickX = ((e.clientX - rect.left) / rect.width) * 100;
  const clickY = ((e.clientY - rect.top) / rect.height) * 100;

  // Batasi target agar kaki selalu menyentuh tanah
  const clampedX = Math.max(livingBounds.minX, Math.min(livingBounds.maxX, clickX));
  const clampedY = Math.max(livingBounds.minY, Math.min(livingBounds.maxY, clickY));

  pendingSitTarget = null;
  initAudio();

  // Efek visual klik tanah
  const ripple = document.createElement('div');
  ripple.className = 'ground-click-ripple';
  ripple.style.left = clampedX + '%';
  ripple.style.top = clampedY + '%';
  sceneLivingSaung.appendChild(ripple);
  setTimeout(() => ripple.remove(), 550);

  if (isSitting) {
    standUpFromSaung({ x: clampedX, y: clampedY });
  } else if (isOnSwing) {
    leaveSwingSeat({ x: clampedX, y: clampedY });
  } else if (isOnBranch) {
    leaveBranchSeat({ x: clampedX, y: clampedY });
  } else if (isClimbingTree) {
    cancelTreeClimb({ x: clampedX, y: clampedY });
  } else {
    livingTargetPos = { x: clampedX, y: clampedY };
  }
});

// SISTEM LONCAT KARAKTER (SPASI DI SAUNG & ENGKLEK)
const JUMP_DURATION_MS = 430;
const JUMP_MAX_HEIGHT_PX = 36;
const jumpStates = {
  living: { active: false, startAt: 0 },
  topdown: { active: false, startAt: 0 }
};

function getJumpSpriteSrc(activeSet, facingDir) {
  if (facingDir === 'down') return activeSet.jumpFront || activeSet.down;
  if (facingDir === 'up') return activeSet.jumpBack || activeSet.up;
  return activeSet.jumpSide || activeSet.neutral;
}

function resetJumpState(key, stageEl) {
  const st = jumpStates[key];
  if (!st) return;
  st.active = false;
  if (stageEl) {
    stageEl.classList.remove('jumping');
    stageEl.style.removeProperty('--jump-lift');
    stageEl.style.removeProperty('--jump-shadow-scale');
    stageEl.style.removeProperty('--jump-shadow-opacity');
  }
}

function triggerPlayerJump(key, stageEl) {
  const st = jumpStates[key];
  if (!st || !stageEl || st.active) return false;
  initAudio();
  st.active = true;
  st.startAt = performance.now();
  stageEl.classList.add('jumping');
  playTone(340, 'triangle', 0.05, 0.09);
  setTimeout(() => playTone(520, 'triangle', 0.07, 0.08), 45);
  return true;
}

function stepPlayerJump(key, stageEl) {
  const st = jumpStates[key];
  if (!st || !st.active || !stageEl) return false;
  const elapsed = performance.now() - st.startAt;
  if (elapsed >= JUMP_DURATION_MS) {
    resetJumpState(key, stageEl);
    playTone(170, 'sine', 0.04, 0.05);
    return false;
  }
  const t = elapsed / JUMP_DURATION_MS;
  const arc = Math.sin(t * Math.PI);
  const vpH = gameViewport ? gameViewport.clientHeight : 576;
  const liftPx = arc * (vpH * 0.0625);
  const shadowScale = 1 - arc * 0.34;
  const shadowOpacity = 1 - arc * 0.45;
  stageEl.style.setProperty('--jump-lift', `-${liftPx.toFixed(1)}px`);
  stageEl.style.setProperty('--jump-shadow-scale', shadowScale.toFixed(3));
  stageEl.style.setProperty('--jump-shadow-opacity', shadowOpacity.toFixed(3));
  return true;
}

// EVENT LISTENER KEYBOARD (A/D/W/S, PANAH & SPASI LONCAT / DORONG AYUNAN)
window.addEventListener('keydown', (e) => {
  if (!sceneLivingSaung.classList.contains('active')) return;
  const activeTag = document.activeElement ? document.activeElement.tagName : '';
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable)) return;

  if (e.code === 'Space' || e.key === ' ') {
    if (e.repeat) { e.preventDefault(); return; }
    if (isOnSwing) {
      initAudio();
      e.preventDefault();
      triggerSwingHard();
      showToast('Wheee! Ayunan berayun lebih kencang!');
      return;
    }
    if (!isSitting && !isOnBranch && !isClimbingTree && !isHopping && !isSceneTransitioning) {
      e.preventDefault();
      triggerPlayerJump('living', livingPlayerStage);
      return;
    }
  }
  const k = e.key.toLowerCase();
  let handled = false;
  if (k === 'a' || k === 'arrowleft') { livingKeys.left = true; livingTargetPos = null; pendingSitTarget = null; handled = true; }
  if (k === 'd' || k === 'arrowright') { livingKeys.right = true; livingTargetPos = null; pendingSitTarget = null; handled = true; }
  if (k === 'w' || k === 'arrowup') { livingKeys.up = true; livingTargetPos = null; pendingSitTarget = null; handled = true; }
  if (k === 's' || k === 'arrowdown') { livingKeys.down = true; livingTargetPos = null; pendingSitTarget = null; handled = true; }
  if (handled) {
    initAudio();
    e.preventDefault();
    if (isSitting) standUpFromSaung(null);
    if (isOnSwing) leaveSwingSeat(null);
    if (isOnBranch) leaveBranchSeat(null);
    if (isClimbingTree) cancelTreeClimb(null);
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'a' || k === 'arrowleft') livingKeys.left = false;
  if (k === 'd' || k === 'arrowright') livingKeys.right = false;
  if (k === 'w' || k === 'arrowup') livingKeys.up = false;
  if (k === 's' || k === 'arrowdown') livingKeys.down = false;
});

// GAME LOOP UNTUK PERGERAKAN PEMAIN DI TANAH (DELTA-TIME AGAR SAMA DI HP & PC)
const LIVING_SPEED_PER_SEC = 28.5;
let livingLastFrameTs = null;
function updateLivingMovement(ts) {
  if (!sceneLivingSaung.classList.contains('active') || !livingPlayerStage) {
    livingLastFrameTs = null;
    requestAnimationFrame(updateLivingMovement);
    return;
  }
  const nowTs = typeof ts === 'number' ? ts : performance.now();
  const dt = livingLastFrameTs === null ? (1 / 60) : Math.min(0.05, Math.max(0.001, (nowTs - livingLastFrameTs) / 1000));
  livingLastFrameTs = nowTs;
  const stepAmt = LIVING_SPEED_PER_SEC * dt;

  if (!isSitting && !isOnSwing && !isOnBranch && !isClimbingTree && !isHopping) {
    let isMoving = false;
    let dx = 0;
    let dy = 0;
    const prevX = livingPlayerPos.x;
    const prevY = livingPlayerPos.y;

    if (livingKeys.left) { dx -= 1; livingFacingRight = false; }
    if (livingKeys.right) { dx += 1; livingFacingRight = true; }
    if (livingKeys.up) dy -= 1;
    if (livingKeys.down) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      livingPlayerPos.x += (dx / len) * stepAmt;
      livingPlayerPos.y += (dy / len) * stepAmt;
      if (dx !== 0 && dy === 0) {
        livingFacingDir = 'side';
      } else if (dy > 0 && Math.abs(dx) === 0) {
        livingFacingDir = 'down';
      } else if (dy < 0 && Math.abs(dx) === 0) {
        livingFacingDir = 'up';
      } else if (dx !== 0) {
        livingFacingDir = 'side';
      }
      isMoving = true;
      livingTargetPos = null;
    } else if (livingTargetPos) {
      const distX = livingTargetPos.x - livingPlayerPos.x;
      const distY = livingTargetPos.y - livingPlayerPos.y;
      const dist = Math.hypot(distX, distY);

      if (dist > 0.6) {
        dx = distX / dist;
        dy = distY / dist;
        const moveStep = Math.min(stepAmt, dist);
        livingPlayerPos.x += dx * moveStep;
        livingPlayerPos.y += dy * moveStep;
        if (Math.abs(distX) > 0.25 && Math.abs(distX) >= Math.abs(distY) * 0.45) {
          livingFacingRight = (distX > 0);
          livingFacingDir = 'side';
        } else if (distY > 0.25 && Math.abs(distX) < Math.abs(distY) * 0.45) {
          livingFacingDir = 'down';
        } else if (distY < -0.25 && Math.abs(distX) < Math.abs(distY) * 0.45) {
          livingFacingDir = 'up';
        }
        isMoving = true;
      } else {
        livingTargetPos = null;
        // Jika sampai di depan tujuan duduk (saung atau ayunan ban), langsung naik duduk
        if (pendingSitTarget !== null) {
          resetJumpState('living', livingPlayerStage);
          if (pendingSitTarget.type === 'swing') {
            enterSwingSeat();
          } else if (pendingSitTarget.type === 'branch') {
            climbToBranchSeat(pendingSitTarget.seatIndex);
          } else {
            enterSaungSeat(pendingSitTarget.seatIndex);
          }
          requestAnimationFrame(updateLivingMovement);
          return;
        }
      }
    }

    // Kunci posisi agar kaki selalu menyentuh tanah koridor 2.5D
    livingPlayerPos.x = Math.max(livingBounds.minX, Math.min(livingBounds.maxX, livingPlayerPos.x));
    livingPlayerPos.y = Math.max(livingBounds.minY, Math.min(livingBounds.maxY, livingPlayerPos.y));

    if (isMoving) {
      const movedDist = Math.hypot(livingPlayerPos.x - prevX, livingPlayerPos.y - prevY);
      isMoving = movedDist > 0.02;
    }

    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    syncLivingGroundDepth();

    // Pintu transisi otomatis di sisi paling kanan Halaman Saung Dekat -> Halaman Engklek
    if (!isSceneTransitioning && pendingSitTarget === null && Date.now() >= livingPortalReadyAt && dx > 0 && livingPlayerPos.x >= 91.2) {
      initAudio();
      playSuccessChime();
      enterTopDownEngklek(true);
      requestAnimationFrame(updateLivingMovement);
      return;
    }

    const activeSet = getActiveSpriteSet();
    const isJumping = stepPlayerJump('living', livingPlayerStage);

    // Arah hadap karakter (hanya flip horizontal saat pose samping)
    if (livingPlayerBody) {
      const flipX = (livingFacingDir === 'side' && livingFacingRight) ? -1 : 1;
      livingPlayerBody.style.transform = 'scaleX(' + flipX + ')';
    }

    if (isJumping) {
      livingPlayerStage.classList.remove('walking');
      livingLastAnimDir = '';
      const jumpSrc = getJumpSpriteSrc(activeSet, livingFacingDir);
      if (livingPlayerSprite && !livingPlayerSprite.src.endsWith(jumpSrc)) {
        livingPlayerSprite.src = jumpSrc;
      }
    } else if (isMoving) {
      livingPlayerStage.classList.add('walking');
      const frames = livingFacingDir === 'down'
        ? activeSet.walkDown
        : (livingFacingDir === 'up' ? activeSet.walkUp : activeSet.walk);
      const now = Date.now();
      if (livingLastAnimDir !== livingFacingDir) {
        livingLastAnimDir = livingFacingDir;
        charWalkIndex = 0;
        charWalkTimer = now;
        if (livingPlayerSprite) {
          livingPlayerSprite.src = frames[0];
        }
        playLivingStepSound();
      } else if (now - charWalkTimer >= 145) {
        charWalkTimer = now;
        charWalkIndex = (charWalkIndex + 1) % frames.length;
        if (livingPlayerSprite) {
          livingPlayerSprite.src = frames[charWalkIndex];
        }
        // Bunyikan langkah kaki saat kaki menyentuh tanah (frame 0 = kanan, frame 2 = kiri)
        if (charWalkIndex === 0 || charWalkIndex === 2) {
          playLivingStepSound();
        }
      }
    } else {
      livingPlayerStage.classList.remove('walking');
      livingLastAnimDir = '';
      // Reset ke frame netral sesuai arah hadap ketika berhenti / tidak bergerak
      if (livingPlayerSprite) {
        charWalkIndex = 0;
        charWalkTimer = 0;
        const idleSrc = livingFacingDir === 'down'
          ? activeSet.down
          : (livingFacingDir === 'up' ? activeSet.up : activeSet.neutral);
        if (!livingPlayerSprite.src.endsWith(idleSrc)) {
          livingPlayerSprite.src = idleSrc;
        }
      }
    }
  }

  requestAnimationFrame(updateLivingMovement);
}

requestAnimationFrame(updateLivingMovement);

codeField.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleJoin(e);
  else if (e.key.length === 1) playTone(660, 'sine', 0.02, 0.03);
});

nameField.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    tryOpenCharSelect();
  } else if (e.key.length === 1) {
    playTone(680, 'sine', 0.02, 0.03);
  }
});

s1JoinBtn.addEventListener('click', handleJoin);
s1SearchBtn.addEventListener('click', handleJoin);

const s1LogoContainer = document.getElementById('s1LogoContainer');
if (s1LogoContainer) {
  s1LogoContainer.addEventListener('click', () => {
    playTone(587.33, 'triangle', 0.08, 0.12);
    setTimeout(() => playTone(880, 'triangle', 0.12, 0.14), 70);
    showToast('Sunda Empire Jaya!');
  });
}

