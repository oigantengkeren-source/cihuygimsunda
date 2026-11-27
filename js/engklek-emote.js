// =========================================================================
// SCENE 6: ARENA ENGKLEK TOP-DOWN (4-ARAH + COLLISION KOTAK ANGKA & OBJEK)
// =========================================================================
const sceneTopDownEngklek = document.getElementById('sceneTopDownEngklek');
const topdownPlayerStage = document.getElementById('topdownPlayerStage');
const topdownPlayerNametag = document.getElementById('topdownPlayerNametag');
const topdownPlayerBody = document.getElementById('topdownPlayerBody');
const topdownPlayerSprite = document.getElementById('topdownPlayerSprite');
const backToLivingSaungBtn = document.getElementById('backToLivingSaungBtn');

function syncAllPlayerSprites() {
  const activeSet = getActiveSpriteSet();
  const isMale = (currentSelectedImg === 'assets/characters/char_male.png');
  const isFemale = (currentSelectedImg === 'assets/characters/char_female.png');
  const isNengMayang = (currentSelectedImg === 'assets/characters/char_neng_mayang.png');
  const isKangBagja = (currentSelectedImg === 'assets/characters/char_kang_bagja.png');
  const isNengSekar = (currentSelectedImg === 'assets/characters/char_neng_sekar.png');
  if (playerStandingSprite) {
    playerStandingSprite.src = currentSelectedImg;
    playerStandingSprite.classList.toggle('is-male', isMale);
    playerStandingSprite.classList.toggle('is-female', isFemale);
  }
  if (playerNametag) playerNametag.textContent = playerName;
  [
    [livingPlayerStage, livingPlayerSprite, livingPlayerNametag],
    [topdownPlayerStage, topdownPlayerSprite, topdownPlayerNametag]
  ].forEach(([st, sp, nt]) => {
    if (st) {
      st.classList.toggle('is-male', isMale);
      st.classList.toggle('is-female', isFemale);
      st.classList.toggle('is-neng-mayang', isNengMayang);
      st.classList.toggle('is-kang-bagja', isKangBagja);
      st.classList.toggle('is-neng-sekar', isNengSekar);
    }
    if (sp) sp.src = activeSet.neutral;
    if (nt) nt.textContent = playerName;
  });
  if (typeof clearPlayerEmote === 'function') clearPlayerEmote();
  if (typeof renderEmojiHuds === 'function') renderEmojiHuds();
}

// =========================================================================
// SISTEM EMOJI IN-GAME (6 SLOT PER KARAKTER + EMOTE BUBBLE + PARTIKEL + SHORTCUT)
// =========================================================================
const EMOJI_SLOT_COUNT = 6;
const EMOJI_COOLDOWN_MS = 3000;
const EMOJI_BUBBLE_DURATION_MS = 2600;
const EMOTE_SPARKLE_PRESETS = [
  { tx: -34, ty: -24, size: 7, delay: 0.04, star: true, rot: 45 },
  { tx: 36, ty: -22, size: 6, delay: 0.09, star: false, rot: 70 },
  { tx: -24, ty: -40, size: 5, delay: 0.12, star: false, rot: 95 },
  { tx: 26, ty: -42, size: 7, delay: 0.06, star: true, rot: 120 },
  { tx: -40, ty: 2, size: 5, delay: 0.14, star: false, rot: 60 },
  { tx: 40, ty: 4, size: 6, delay: 0.11, star: true, rot: 85 }
];
const EMOTE_PARTICLE_PALETTES = {
  wiggle: ['#ffe08a', '#ffffff', '#ffb86c'],
  bounce: ['#ffe45e', '#ffffff', '#ff9f43'],
  sob: ['#74d7ff', '#b8eeff', '#ffffff'],
  angry: ['#ff5e57', '#ff9f43', '#ffd32a'],
  shiver: ['#a3d8ff', '#ffffff', '#ffeaa7'],
  float: ['#a29bfe', '#74b9ff', '#dfe6e9']
};
const EMOTE_EXPRESSIONS = [
  { key: 'Jail', anim: 'wiggle' },
  { key: 'Ketawa', anim: 'bounce' },
  { key: 'Nangis', anim: 'sob' },
  { key: 'Marah', anim: 'angry' },
  { key: 'Kaget', anim: 'shiver' },
  { key: 'Ngantuk', anim: 'float' }
];
function buildStandardEmojiSet(slug, charLabel) {
  return EMOTE_EXPRESSIONS.map((exp, idx) => ({
    id: `${slug.replace(/_/g, '-')}-${idx + 1}`,
    src: `assets/emotes/emoji_${slug}_${idx + 1}.png`,
    label: `${charLabel} ${exp.key}`,
    anim: exp.anim
  }));
}
const charEmojiSets = {
  'assets/characters/char_male.png': buildStandardEmojiSet('ksatria_sunda', 'Ksatria Sunda'),
  'assets/characters/char_female.png': buildStandardEmojiSet('mojang_priangan', 'Mojang Priangan'),
  'assets/characters/char_nyi_galuh.png': buildStandardEmojiSet('nyi_galuh', 'Nyi Galuh'),
  'assets/characters/char_kang_raka.png': buildStandardEmojiSet('kang_raka', 'Kang Raka'),
  'assets/characters/char_neng_sekar.png': buildStandardEmojiSet('neng_sekar', 'Neng Sekar'),
  'assets/characters/char_neng_mayang.png': buildStandardEmojiSet('neng_mayang', 'Neng Mayang'),
  'assets/characters/char_kang_bagja.png': buildStandardEmojiSet('kang_bagja', 'Kang Bagja'),
  'assets/characters/char_ki_purnama.png': buildStandardEmojiSet('ki_purnama', 'Ki Purnama')
};

const saungEmojiHud = document.getElementById('saungEmojiHud');
const engklekEmojiHud = document.getElementById('engklekEmojiHud');
const galahEmojiHud = document.getElementById('galahEmojiHud');
const livingEmoteBubble = document.getElementById('livingEmoteBubble');
const livingEmoteImg = document.getElementById('livingEmoteImg');
const topdownEmoteBubble = document.getElementById('topdownEmoteBubble');
const topdownEmoteImg = document.getElementById('topdownEmoteImg');
const galahEmoteBubble = document.getElementById('galahEmoteBubble');
const galahEmoteImg = document.getElementById('galahEmoteImg');

let isEmojiPanelOpen = false;
let emojiCooldownUntil = 0;
let emojiCooldownInterval = null;
let emoteBubbleTimer = null;

function getActiveEmojiSlots() {
  const list = charEmojiSets[currentSelectedImg] || [];
  return Array.from({ length: EMOJI_SLOT_COUNT }, (_, i) => list[i] || null);
}

function spawnEmoteParticles(bubble, anim = 'wiggle') {
  const prevLayer = bubble.querySelector('.emote-particles');
  if (prevLayer) prevLayer.remove();

  const palette = EMOTE_PARTICLE_PALETTES[anim] || EMOTE_PARTICLE_PALETTES.wiggle;
  const layer = document.createElement('div');
  layer.className = 'emote-particles';
  EMOTE_SPARKLE_PRESETS.forEach((p, idx) => {
    const dot = document.createElement('span');
    dot.className = 'emote-sparkle' + (p.star ? ' is-star' : '');
    dot.style.setProperty('--tx', `${p.tx}px`);
    dot.style.setProperty('--ty', `${p.ty}px`);
    dot.style.setProperty('--size', `${p.size}px`);
    dot.style.setProperty('--color', palette[idx % palette.length]);
    dot.style.setProperty('--delay', `${p.delay}s`);
    dot.style.setProperty('--rot', `${p.rot}deg`);
    layer.appendChild(dot);
  });
  bubble.appendChild(layer);
}

function clearPlayerEmote() {
  if (emoteBubbleTimer) {
    clearTimeout(emoteBubbleTimer);
    emoteBubbleTimer = null;
  }
  [livingEmoteBubble, topdownEmoteBubble, galahEmoteBubble].forEach((b) => {
    if (!b) return;
    b.classList.remove('active');
    delete b.dataset.anim;
    const oldParticles = b.querySelector('.emote-particles');
    if (oldParticles) oldParticles.remove();
  });
}

function showPlayerEmoteBubble(src, anim = 'wiggle') {
  clearPlayerEmote();
  const resolvedAnim = anim || 'wiggle';
  [
    [livingEmoteBubble, livingEmoteImg],
    [topdownEmoteBubble, topdownEmoteImg],
    [galahEmoteBubble, galahEmoteImg]
  ].forEach(([bubble, img]) => {
    if (!bubble || !img) return;
    img.src = src;
    bubble.dataset.anim = resolvedAnim;
    spawnEmoteParticles(bubble, resolvedAnim);
    void bubble.offsetWidth;
    bubble.classList.add('active');
  });
  emoteBubbleTimer = setTimeout(() => {
    clearPlayerEmote();
  }, EMOJI_BUBBLE_DURATION_MS);
}

function syncEmojiCooldownUI() {
  const remainingMs = Math.max(0, emojiCooldownUntil - Date.now());
  const isCooling = remainingMs > 0;
  document.querySelectorAll('.emoji-toggle-btn').forEach((btn) => {
    btn.classList.toggle('is-cooldown', isCooling);
  });
  document.querySelectorAll('.emoji-slot-btn:not(.is-empty)').forEach((slot) => {
    slot.classList.toggle('is-cooldown', isCooling);
  });
  if (!isCooling && emojiCooldownInterval) {
    clearInterval(emojiCooldownInterval);
    emojiCooldownInterval = null;
  }
}

function setEmojiPanelsOpen(nextOpen) {
  isEmojiPanelOpen = !!nextOpen;
  document.querySelectorAll('.emoji-panel').forEach((p) => p.classList.toggle('open', isEmojiPanelOpen));
  document.querySelectorAll('.emoji-toggle-btn').forEach((b) => b.classList.toggle('is-open', isEmojiPanelOpen));
}

function closeEmojiPanels() {
  setEmojiPanelsOpen(false);
}

function triggerEmojiSlot(slotData) {
  initAudio();
  if (!slotData) {
    playTone(300, 'triangle', 0.05, 0.06);
    showToast('Slot emoji ini masih kosong.');
    return;
  }
  const remainingMs = emojiCooldownUntil - Date.now();
  if (remainingMs > 0) {
    const secs = Math.ceil(remainingMs / 1000);
    playTone(230, 'triangle', 0.06, 0.07);
    showToast(`Tunggu ${secs} detik sebelum memakai emoji lagi.`, 'warning');
    return;
  }

  emojiCooldownUntil = Date.now() + EMOJI_COOLDOWN_MS;
  showPlayerEmoteBubble(slotData.src, slotData.anim || 'wiggle');
  closeEmojiPanels();
  playTone(659.25, 'triangle', 0.06, 0.11);
  setTimeout(() => playTone(987.77, 'triangle', 0.1, 0.12), 65);
  syncEmojiCooldownUI();
  if (emojiCooldownInterval) clearInterval(emojiCooldownInterval);
  emojiCooldownInterval = setInterval(syncEmojiCooldownUI, 200);
}

function renderEmojiHuds() {
  const slots = getActiveEmojiSlots();
  const filledCount = slots.filter(Boolean).length;
  [saungEmojiHud, engklekEmojiHud, galahEmojiHud].forEach((hud) => {
    if (!hud) return;
    hud.innerHTML = '';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'emoji-toggle-btn' + (isEmojiPanelOpen ? ' is-open' : '');
    toggleBtn.title = 'Buka Emoji';
    toggleBtn.setAttribute('aria-label', 'Buka Emoji');
    toggleBtn.innerHTML = `
      <svg class="emoji-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5"></circle>
        <path d="M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2"></path>
        <circle cx="9" cy="9.75" r="1" fill="currentColor" stroke="none"></circle>
        <circle cx="15" cy="9.75" r="1" fill="currentColor" stroke="none"></circle>
      </svg>
    `;

    const panel = document.createElement('div');
    panel.className = 'emoji-panel' + (isEmojiPanelOpen ? ' open' : '');

    const header = document.createElement('div');
    header.className = 'emoji-panel-header';
    header.innerHTML = `<span>Ekspresi (${filledCount}/${EMOJI_SLOT_COUNT})</span><span class="emoji-panel-char">${currentSelectedChar}</span>`;
    panel.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'emoji-grid';
    slots.forEach((slotData, idx) => {
      const slotBtn = document.createElement('button');
      slotBtn.type = 'button';
      slotBtn.className = 'emoji-slot-btn' + (slotData ? '' : ' is-empty');
      slotBtn.title = slotData ? slotData.label : `Slot ${idx + 1} (Kosong)`;
      if (slotData) {
        const img = document.createElement('img');
        img.src = slotData.src;
        img.alt = slotData.label;
        img.className = 'emoji-slot-img';
        slotBtn.appendChild(img);
      } else {
        slotBtn.appendChild(document.createTextNode('+'));
      }

      slotBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerEmojiSlot(slotData);
      });
      grid.appendChild(slotBtn);
    });
    panel.appendChild(grid);

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      initAudio();
      playTone(540, 'triangle', 0.05, 0.08);
      setEmojiPanelsOpen(!isEmojiPanelOpen);
    });

    hud.appendChild(toggleBtn);
    hud.appendChild(panel);
  });
  syncEmojiCooldownUI();
}

document.addEventListener('click', (e) => {
  if (isEmojiPanelOpen && !e.target.closest('.emoji-hud-wrap')) {
    closeEmojiPanels();
  }
});

renderEmojiHuds();

const topDownBounds = { minX: 8.0, maxX: 95.8, minY: 23.0, maxY: 95.0 };
// Zona terlarang ketat (koridor kanan kotak 10 dan koridor kiri antara saung/pohon & kotak 1 terbuka lebar)
const topDownObstacles = [
  { id: 'saung-roof',    xMin: 0.0,  xMax: 22.8, yMin: 20.0, yMax: 59.0 },
  { id: 'tree-canopy',   xMin: 0.0,  xMax: 24.0, yMin: 51.0, yMax: 100.0 },
  { id: 'engklek-spine', xMin: 29.2, xMax: 92.4, yMin: 39.0, yMax: 68.0 },
  { id: 'engklek-23',    xMin: 37.2, xMax: 50.2, yMin: 30.5, yMax: 75.5 },
  { id: 'engklek-56',    xMin: 54.0, xMax: 66.8, yMin: 30.5, yMax: 75.5 },
  { id: 'engklek-89',    xMin: 70.6, xMax: 85.4, yMin: 30.5, yMax: 75.5 },
  { id: 'engklek-10top', xMin: 82.0, xMax: 92.4, yMin: 32.5, yMax: 73.0 }
];

const topDownPos = { x: 28.0, y: 25.0 };
let topDownTargetPos = null;
let topDownPathQueue = [];
let topDownSaungDoorGoal = false;
let topDownFacingRight = true;
let topDownFacingDir = 'side'; // 'side' | 'down' | 'up'
let topDownLastAnimDir = '';
const topDownKeys = { left: false, right: false, up: false, down: false };
const topDownSpeed = 0.34;
let topDownWalkIndex = 0;
let topDownWalkTimer = 0;

function isInsideObstacle(x, y) {
  return topDownObstacles.some(o => x > o.xMin && x < o.xMax && y > o.yMin && y < o.yMax);
}

function isPointWalkableTopDown(x, y, pad = 0) {
  if (x < topDownBounds.minX || x > topDownBounds.maxX || y < topDownBounds.minY || y > topDownBounds.maxY) {
    return false;
  }
  if (pad <= 0) return !isInsideObstacle(x, y);
  return !topDownObstacles.some(o =>
    x > (o.xMin - pad) && x < (o.xMax + pad) && y > (o.yMin - pad) && y < (o.yMax + pad)
  );
}

function hasClearLineOfSightTopDown(a, b, pad = 0) {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(2, Math.ceil(dist / 0.25));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sx = a.x + (b.x - a.x) * t;
    const sy = a.y + (b.y - a.y) * t;
    if (!isPointWalkableTopDown(sx, sy, pad)) return false;
  }
  return true;
}

function computeTopDownPath(start, goal) {
  const pathPad = 0.65;
  if (hasClearLineOfSightTopDown(start, goal, pathPad)) {
    return [{ x: goal.x, y: goal.y }];
  }

  const step = 0.8;
  const cols = Math.floor((topDownBounds.maxX - topDownBounds.minX) / step) + 1;
  const rows = Math.floor((topDownBounds.maxY - topDownBounds.minY) / step) + 1;

  const toGrid = (p) => ({
    c: Math.max(0, Math.min(cols - 1, Math.round((p.x - topDownBounds.minX) / step))),
    r: Math.max(0, Math.min(rows - 1, Math.round((p.y - topDownBounds.minY) / step)))
  });
  const toWorld = (c, r) => ({
    x: Math.min(topDownBounds.maxX, topDownBounds.minX + c * step),
    y: Math.min(topDownBounds.maxY, topDownBounds.minY + r * step)
  });

  const walkableGrid = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wp = toWorld(c, r);
      if (isPointWalkableTopDown(wp.x, wp.y, pathPad)) {
        walkableGrid[r * cols + c] = 1;
      }
    }
  }

  const findNearestWalkableCell = (refWorld, cell) => {
    if (walkableGrid[cell.r * cols + cell.c]) return cell;
    let bestVisible = null;
    let bestVisibleD = Infinity;
    let bestAny = null;
    let bestAnyD = Infinity;
    for (let rad = 1; rad <= 14; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
          const nr = cell.r + dr;
          const nc = cell.c + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          if (!walkableGrid[nr * cols + nc]) continue;
          const wp = toWorld(nc, nr);
          const d = Math.hypot(wp.x - refWorld.x, wp.y - refWorld.y);
          if (d < bestAnyD) {
            bestAnyD = d;
            bestAny = { c: nc, r: nr };
          }
          if (hasClearLineOfSightTopDown(refWorld, wp, 0) && d < bestVisibleD) {
            bestVisibleD = d;
            bestVisible = { c: nc, r: nr };
          }
        }
      }
      if (bestVisible) return bestVisible;
    }
    return bestAny;
  };

  const startCell = findNearestWalkableCell(start, toGrid(start));
  const goalCell = findNearestWalkableCell(goal, toGrid(goal));
  if (!startCell || !goalCell) {
    return [{ x: goal.x, y: goal.y }];
  }

  const total = cols * rows;
  const gScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);

  const startIdx = startCell.r * cols + startCell.c;
  const goalIdx = goalCell.r * cols + goalCell.c;
  gScore[startIdx] = 0;

  // Binary min-heap keyed by fScore for fast A* search
  const heapIdx = [];
  const heapF = [];
  const pushHeap = (idx, f) => {
    heapIdx.push(idx);
    heapF.push(f);
    let i = heapIdx.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapF[p] <= heapF[i]) break;
      [heapIdx[p], heapIdx[i]] = [heapIdx[i], heapIdx[p]];
      [heapF[p], heapF[i]] = [heapF[i], heapF[p]];
      i = p;
    }
  };
  const popHeap = () => {
    const top = heapIdx[0];
    const lastIdx = heapIdx.pop();
    const lastF = heapF.pop();
    if (heapIdx.length > 0) {
      heapIdx[0] = lastIdx;
      heapF[0] = lastF;
      let i = 0;
      const n = heapIdx.length;
      while (true) {
        let s = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < n && heapF[l] < heapF[s]) s = l;
        if (r < n && heapF[r] < heapF[s]) s = r;
        if (s === i) break;
        [heapIdx[i], heapIdx[s]] = [heapIdx[s], heapIdx[i]];
        [heapF[i], heapF[s]] = [heapF[s], heapF[i]];
        i = s;
      }
    }
    return top;
  };

  const octile = (c1, r1, c2, r2) => {
    const dx = Math.abs(c1 - c2);
    const dy = Math.abs(r1 - r2);
    return (dx + dy) + (Math.SQRT2 - 2) * Math.min(dx, dy);
  };

  pushHeap(startIdx, octile(startCell.c, startCell.r, goalCell.c, goalCell.r));

  const dirs = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]
  ];

  let found = false;
  while (heapIdx.length > 0) {
    const cur = popHeap();
    if (closed[cur]) continue;
    if (cur === goalIdx) {
      found = true;
      break;
    }
    closed[cur] = 1;
    const cc = cur % cols;
    const cr = (cur / cols) | 0;

    for (let k = 0; k < dirs.length; k++) {
      const [dc, dr, cost] = dirs[k];
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (closed[nIdx] || !walkableGrid[nIdx]) continue;
      // Prevent diagonal corner cutting across obstacle corners
      if (dc !== 0 && dr !== 0) {
        if (!walkableGrid[cr * cols + nc] || !walkableGrid[nr * cols + cc]) continue;
      }
      const tentativeG = gScore[cur] + cost;
      if (tentativeG < gScore[nIdx]) {
        gScore[nIdx] = tentativeG;
        cameFrom[nIdx] = cur;
        const f = tentativeG + octile(nc, nr, goalCell.c, goalCell.r);
        pushHeap(nIdx, f);
      }
    }
  }

  if (!found) {
    return [{ x: goal.x, y: goal.y }];
  }

  const safePoints = [];
  let trace = goalIdx;
  while (trace !== -1) {
    const tc = trace % cols;
    const tr = (trace / cols) | 0;
    safePoints.push(toWorld(tc, tr));
    if (trace === startIdx) break;
    trace = cameFrom[trace];
  }
  safePoints.reverse();
  if (safePoints.length === 0) {
    return [{ x: goal.x, y: goal.y }];
  }

  // Smooth only inside the padded corridor so corners maintain full obstacle clearance
  const smoothedSafe = [safePoints[0]];
  let anchorIdx = 0;
  while (anchorIdx < safePoints.length - 1) {
    let furthest = anchorIdx + 1;
    for (let probe = safePoints.length - 1; probe > anchorIdx + 1; probe--) {
      if (hasClearLineOfSightTopDown(safePoints[anchorIdx], safePoints[probe], pathPad)) {
        furthest = probe;
        break;
      }
    }
    smoothedSafe.push(safePoints[furthest]);
    anchorIdx = furthest;
  }

  // Skip initial safePoints[0] only if direct unpadded line from start to smoothedSafe[1] is strictly safe with margin
  if (smoothedSafe.length >= 2 && hasClearLineOfSightTopDown(start, smoothedSafe[1], pathPad * 0.5)) {
    smoothedSafe.shift();
  } else if (Math.hypot(smoothedSafe[0].x - start.x, smoothedSafe[0].y - start.y) <= 0.25 && smoothedSafe.length >= 2) {
    smoothedSafe.shift();
  }

  const lastSafe = smoothedSafe[smoothedSafe.length - 1];
  if (Math.hypot(lastSafe.x - goal.x, lastSafe.y - goal.y) > 0.25) {
    if (smoothedSafe.length >= 2 && hasClearLineOfSightTopDown(smoothedSafe[smoothedSafe.length - 2], goal, pathPad * 0.5)) {
      smoothedSafe[smoothedSafe.length - 1] = { x: goal.x, y: goal.y };
    } else {
      smoothedSafe.push({ x: goal.x, y: goal.y });
    }
  } else {
    smoothedSafe[smoothedSafe.length - 1] = { x: goal.x, y: goal.y };
  }
  return smoothedSafe;
}

// Jika user mengklik ke dalam kotak engklek / halangan, dorong titik target ke tepi luar terdekat
function clampTargetOutsideObstacles(x, y) {
  let tx = Math.max(topDownBounds.minX, Math.min(topDownBounds.maxX, x));
  let ty = Math.max(topDownBounds.minY, Math.min(topDownBounds.maxY, y));
  for (let pass = 0; pass < 3; pass++) {
    let hit = null;
    for (const o of topDownObstacles) {
      if (tx > o.xMin && tx < o.xMax && ty > o.yMin && ty < o.yMax) {
        hit = o;
        break;
      }
    }
    if (!hit) break;
    const candidates = [
      { x: hit.xMin - 0.5, y: ty, d: Math.abs(tx - hit.xMin) },
      { x: hit.xMax + 0.5, y: ty, d: Math.abs(hit.xMax - tx) },
      { x: tx, y: hit.yMin - 0.5, d: Math.abs(ty - hit.yMin) },
      { x: tx, y: hit.yMax + 0.5, d: Math.abs(hit.yMax - ty) }
    ].filter(c =>
      c.x >= topDownBounds.minX && c.x <= topDownBounds.maxX &&
      c.y >= topDownBounds.minY && c.y <= topDownBounds.maxY
    );
    candidates.sort((a, b) => a.d - b.d);
    if (candidates.length > 0) {
      tx = candidates[0].x;
      ty = candidates[0].y;
    } else {
      break;
    }
  }
  return { x: tx, y: ty };
}

function crossfadeSaungAndEngklek(fromScene, toScene, onComplete) {
  isSceneTransitioning = true;
  closeEmojiPanels();
  fromScene.classList.remove('active');
  fromScene.classList.add('fade-layer');
  fromScene.style.zIndex = '11';
  fromScene.style.transition = 'none';
  fromScene.style.opacity = '1';

  toScene.classList.remove('active');
  toScene.classList.add('fade-layer');
  toScene.style.zIndex = '12';
  toScene.style.transition = 'none';
  toScene.style.opacity = '0';

  void fromScene.offsetWidth;

  requestAnimationFrame(() => {
    toScene.style.transition = 'opacity 320ms ease-out';
    toScene.style.opacity = '1';
  });

  setTimeout(() => {
    fromScene.classList.remove('fade-layer');
    fromScene.style.zIndex = '';
    fromScene.style.transition = '';
    fromScene.style.opacity = '';

    toScene.classList.remove('fade-layer');
    toScene.style.zIndex = '';
    toScene.style.transition = '';
    toScene.style.opacity = '';
    toScene.classList.add('active');

    isSceneTransitioning = false;
    if (onComplete) onComplete();
  }, 340);
}

function enterTopDownEngklek(smooth = false) {
  if (isSceneTransitioning) return;
  resetJumpState('living', livingPlayerStage);
  resetJumpState('topdown', topdownPlayerStage);
  if (isSitting) standUpFromSaung(null, true);
  if (isOnSwing) leaveSwingSeat(null, true);
  if (isOnBranch) leaveBranchSeat(null, true);
  if (isClimbingTree) cancelTreeClimb(null, true);
  pendingSitTarget = null;
  livingKeys.left = livingKeys.right = livingKeys.up = livingKeys.down = false;
  livingTargetPos = null;

  syncAllPlayerSprites();
  // Muncul di sebelah kanan-atas objek saung menghadap ke kanan
  topDownPos.x = 28.0;
  topDownPos.y = 25.0;
  topDownTargetPos = null;
  topDownPathQueue = [];
  topDownSaungDoorGoal = false;
  topDownFacingRight = true;
  topDownFacingDir = 'side';
  topDownLastAnimDir = '';
  topDownWalkIndex = 0;
  topDownWalkTimer = 0;
  topDownPortalReadyAt = Date.now() + 700;
  topDownKeys.left = topDownKeys.right = topDownKeys.up = topDownKeys.down = false;
  if (topdownPlayerStage) {
    topdownPlayerStage.classList.remove('walking');
    topdownPlayerStage.style.left = topDownPos.x.toFixed(2) + '%';
    topdownPlayerStage.style.top = topDownPos.y.toFixed(2) + '%';
  }
  if (topdownPlayerBody) {
    topdownPlayerBody.style.transform = 'scaleX(-1)';
  }

  const finish = () => {
    hintText.innerHTML = '<strong>Halaman Engklek:</strong> Gerakkan karakter dengan <strong>W/A/S/D</strong>, <strong>Panah</strong>, <strong>Spasi</strong> (loncat), atau <strong>Klik Tanah</strong>. Dekati setengah depan saung untuk kembali.';
  };

  if (smooth) {
    crossfadeSaungAndEngklek(sceneLivingSaung, sceneTopDownEngklek, finish);
  } else {
    sceneLivingSaung.classList.remove('active');
    sceneTopDownEngklek.classList.add('active');
    finish();
  }
}

function returnToLivingSaungFromEngklek(smooth = true) {
  if (isSceneTransitioning) return;
  resetJumpState('topdown', topdownPlayerStage);
  resetJumpState('living', livingPlayerStage);
  topDownKeys.left = topDownKeys.right = topDownKeys.up = topDownKeys.down = false;
  topDownTargetPos = null;
  topDownPathQueue = [];
  topDownSaungDoorGoal = false;
  topDownSaungDoorGoal = false;

  // Muncul kembali di sisi kanan Halaman Saung Dekat menghadap ke kiri (di dalam batas agar tidak langsung mantul)
  livingKeys.left = livingKeys.right = livingKeys.up = livingKeys.down = false;
  livingTargetPos = null;
  pendingSitTarget = null;
  livingPlayerPos.x = 84.5;
  livingPlayerPos.y = 87.0;
  livingFacingRight = false;
  livingFacingDir = 'side';
  livingLastAnimDir = '';
  livingPortalReadyAt = Date.now() + 700;
  syncAllPlayerSprites();
  syncLivingGroundDepth();
  if (livingPlayerStage) {
    livingPlayerStage.classList.remove('walking');
    livingPlayerStage.style.left = livingPlayerPos.x.toFixed(2) + '%';
    livingPlayerStage.style.top = livingPlayerPos.y.toFixed(2) + '%';
    syncLivingGroundDepth();
  }
  if (livingPlayerBody) {
    livingPlayerBody.style.transform = 'scaleX(1)';
  }

  const finish = () => {
    hintText.innerHTML = '<strong>Halaman Saung Dekat:</strong> Gerakkan karakter dengan <strong>A / D / Panah</strong> atau <strong>Klik Tanah</strong>. Jalan ke ujung kanan untuk ke Halaman Engklek.';
    showToast('Kembali ke Halaman Saung Dekat.');
  };

  if (smooth) {
    crossfadeSaungAndEngklek(sceneTopDownEngklek, sceneLivingSaung, finish);
  } else {
    sceneTopDownEngklek.classList.remove('active');
    sceneLivingSaung.classList.add('active');
    finish();
  }
}

if (backToLivingSaungBtn) {
  backToLivingSaungBtn.addEventListener('click', (e) => {
    if (isSceneTransitioning) return;
    e.stopPropagation();
    initAudio();
    playTone(440, 'triangle', 0.08, 0.12);
    returnToLivingSaungFromEngklek(true);
  });
}

if (sceneTopDownEngklek) {
  sceneTopDownEngklek.addEventListener('click', (e) => {
    if (e.target.closest('#backToLivingSaungBtn') || e.target.closest('.emoji-hud-wrap') || e.target.closest('.mobile-gamepad')) return;
    const rect = sceneTopDownEngklek.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Klik di area depan/pintu Saung mengarahkan karakter otomatis ke pintu kembali ke Saung Dekat
    const clickedSaungDoorway = (clickX <= 25.8 && clickY <= 55.0);
    topDownSaungDoorGoal = clickedSaungDoorway;
    const safeGoal = clickedSaungDoorway
      ? { x: 24.4, y: 34.0 }
      : clampTargetOutsideObstacles(clickX, clickY);

    topDownPathQueue = computeTopDownPath(topDownPos, safeGoal);
    topDownTargetPos = topDownPathQueue.shift() || null;
    initAudio();

    const ripple = document.createElement('div');
    ripple.className = 'ground-click-ripple';
    ripple.style.left = safeGoal.x + '%';
    ripple.style.top = safeGoal.y + '%';
    sceneTopDownEngklek.appendChild(ripple);
    setTimeout(() => ripple.remove(), 550);
  });
}

window.addEventListener('keydown', (e) => {
  if (!sceneTopDownEngklek || !sceneTopDownEngklek.classList.contains('active')) return;
  const activeTag = document.activeElement ? document.activeElement.tagName : '';
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable)) return;

  if (e.code === 'Space' || e.key === ' ') {
    if (e.repeat) { e.preventDefault(); return; }
    if (!isSceneTransitioning) {
      e.preventDefault();
      triggerPlayerJump('topdown', topdownPlayerStage);
    }
    return;
  }

  const k = e.key.toLowerCase();
  let handled = false;
  if (k === 'a' || k === 'arrowleft')  { topDownKeys.left = true;  topDownTargetPos = null; topDownPathQueue = []; topDownSaungDoorGoal = false; handled = true; }
  if (k === 'd' || k === 'arrowright') { topDownKeys.right = true; topDownTargetPos = null; topDownPathQueue = []; topDownSaungDoorGoal = false; handled = true; }
  if (k === 'w' || k === 'arrowup')    { topDownKeys.up = true;    topDownTargetPos = null; topDownPathQueue = []; topDownSaungDoorGoal = false; handled = true; }
  if (k === 's' || k === 'arrowdown')  { topDownKeys.down = true;  topDownTargetPos = null; topDownPathQueue = []; topDownSaungDoorGoal = false; handled = true; }
  if (handled) {
    initAudio();
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'a' || k === 'arrowleft')  topDownKeys.left = false;
  if (k === 'd' || k === 'arrowright') topDownKeys.right = false;
  if (k === 'w' || k === 'arrowup')    topDownKeys.up = false;
  if (k === 's' || k === 'arrowdown')  topDownKeys.down = false;
});

