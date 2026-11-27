// Audio Synthesizer
let audioCtx = null;
let soundEnabled = true;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, type = 'square', duration = 0.08, vol = 0.1) {
  if (!soundEnabled) return;
  try {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function playSuccessChime() {
  if (!soundEnabled) return;
  [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => setTimeout(() => playTone(f, 'triangle', 0.12, 0.14), i * 75));
}

function playFanfare() {
  if (!soundEnabled) return;
  [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => setTimeout(() => playTone(f, 'triangle', 0.14, 0.16), i * 75));
}

function playWindBreeze() {
  if (!soundEnabled) return;
  try {
    initAudio();
    const dur = 0.95;
    const bufSize = Math.floor(audioCtx.sampleRate * dur);
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) ch[i] = Math.random() * 2 - 1;

    const src = audioCtx.createBufferSource();
    src.buffer = buf;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.4, audioCtx.currentTime);
    filter.frequency.setValueAtTime(360, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1150, audioCtx.currentTime + 0.35);
    filter.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + dur);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.085, audioCtx.currentTime + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start();
    src.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}

function playErrorBuzz() {
  if (!soundEnabled) return;
  playTone(130, 'sawtooth', 0.2, 0.12);
}

// Elements
const scene1 = document.getElementById('scene1');
const scene2 = document.getElementById('scene2');
const scene3 = document.getElementById('scene3');
const sceneWide = document.getElementById('sceneWide');
const sceneLivingSaung = document.getElementById('sceneLivingSaung');
const codeField = document.getElementById('codeField');
const nameField = document.getElementById('nameField');
const s1InputWrapper = document.getElementById('s1InputWrapper');
const s2InputWrapper = document.getElementById('s2InputWrapper');
const s1JoinBtn = document.getElementById('s1JoinBtn');
const s1SearchBtn = document.getElementById('s1SearchBtn');
const gameViewport = document.getElementById('gameViewport');
const magnifierTransitionSvg = document.getElementById('magnifierTransitionSvg');
const magHandleOuter = document.getElementById('magHandleOuter');
const magHandleInner = document.getElementById('magHandleInner');
const magGlassTint = document.getElementById('magGlassTint');
const magGlareArc = document.getElementById('magGlareArc');
const magRimOuter = document.getElementById('magRimOuter');
const magRimInner = document.getElementById('magRimInner');
const s2EnterBtn = document.getElementById('s2EnterBtn');
const s2AvatarBtn = document.getElementById('s2AvatarBtn');
const waitingAvatarBtn = document.getElementById('waitingAvatarBtn');
const waitingRenameBtn = document.getElementById('waitingRenameBtn');
const waitingCountdownOverlay = document.getElementById('waitingCountdownOverlay');
const waitingCountdownNum = document.getElementById('waitingCountdownNum');
const windLeafTransitionLayer = document.getElementById('windLeafTransitionLayer');
const charSelectOverlay = document.getElementById('charSelectOverlay');
const charRevealBackdrop = document.getElementById('charRevealBackdrop');
const charAvatarRipple = document.getElementById('charAvatarRipple');
const charRevealRingSvg = document.getElementById('charRevealRingSvg');
const charRevealGlowRing = document.getElementById('charRevealGlowRing');
const charRevealMainRing = document.getElementById('charRevealMainRing');
const charMorphLayer = document.getElementById('charMorphLayer');
const colMale = document.getElementById('colMale');
const colFemale = document.getElementById('colFemale');
const charConfirmBtn = document.getElementById('charConfirmBtn');
const charCloseBtn = document.getElementById('charCloseBtn');
const playerNametagRow = document.querySelector('#scene3 .player-nametag-row');
const playerNametag = document.getElementById('playerNametag');
const playerStandingSprite = document.getElementById('playerStandingSprite');
const livingPlayerNametag = document.getElementById('livingPlayerNametag');
const livingPlayerSprite = document.getElementById('livingPlayerSprite');
const livingPlayerBody = document.getElementById('livingPlayerBody');
const swingWrap = document.getElementById('swingWrap');
const saungWrap = document.getElementById('saungWrap');
const livingPlayerStage = document.getElementById('livingPlayerStage');

// STATE GERAKAN PEMAIN PADA SAUNG HIDUP (SCENE 6)
const livingBounds = { minX: 6.0, maxX: 92.0, minY: 80.0, maxY: 98.5 };
const livingPlayerPos = { x: 60.0, y: 88.0 };
let livingTargetPos = null;
let livingFacingRight = true;
let livingFacingDir = 'side'; // 'side' | 'down' | 'up'
let livingLastAnimDir = '';
const livingKeys = { left: false, right: false, up: false, down: false };
const livingSpeed = 0.36; // Kecepatan gerak (% viewport per frame)
let livingStepSoundTimer = 0;
let livingPortalReadyAt = 0;
let topDownPortalReadyAt = 0;

// SET SPRITE TERPADU UNTUK PRIA & WANITA (BERJALAN 4-TAHAP, DEPAN, BELAKANG, DUDUK SAUNG, AYUNAN BAN)
const charSpriteSets = {
  'assets/characters/char_female.png': {
    neutral: 'assets/characters/char_female_neutral.png',
    down: 'assets/characters/char_female.png',
    up: 'assets/characters/char_female_back.png',
    walk: ['assets/characters/char_female_walk_r.png', 'assets/characters/char_female_neutral.png', 'assets/characters/char_female_walk_l.png', 'assets/characters/char_female_neutral.png'],
    walkDown: ['assets/characters/char_female_down_1.png', 'assets/characters/char_female.png', 'assets/characters/char_female_down_2.png', 'assets/characters/char_female.png'],
    walkUp: ['assets/characters/char_female_back_1.png', 'assets/characters/char_female_back.png', 'assets/characters/char_female_back_2.png', 'assets/characters/char_female_back.png'],
    jumpSide: 'assets/characters/char_female_jump_side.png',
    jumpFront: 'assets/characters/char_female_jump_front.png',
    jumpBack: 'assets/characters/char_female_jump_back.png',
    sit: 'assets/characters/char_female_sit.png',
    swing: 'assets/characters/char_female_swing.png',
    branch: 'assets/characters/char_female_branch.png'
  },
  'assets/characters/char_male.png': {
    neutral: 'assets/characters/char_male_neutral.png',
    down: 'assets/characters/char_male.png',
    up: 'assets/characters/char_male_back.png',
    walk: ['assets/characters/char_male_walk_r.png', 'assets/characters/char_male_neutral.png', 'assets/characters/char_male_walk_l.png', 'assets/characters/char_male_neutral.png'],
    walkDown: ['assets/characters/char_male_down_1.png', 'assets/characters/char_male.png', 'assets/characters/char_male_down_2.png', 'assets/characters/char_male.png'],
    walkUp: ['assets/characters/char_male_back_1.png', 'assets/characters/char_male_back.png', 'assets/characters/char_male_back_2.png', 'assets/characters/char_male_back.png'],
    jumpSide: 'assets/characters/char_male_jump_side.png',
    jumpFront: 'assets/characters/char_male_jump_front.png',
    jumpBack: 'assets/characters/char_male_jump_back.png',
    sit: 'assets/characters/char_male_sit.png',
    swing: 'assets/characters/char_male_swing.png',
    branch: 'assets/characters/char_male_branch.png'
  },
  'assets/characters/char_nyi_galuh.png': {
    neutral: 'assets/characters/char_nyi_galuh_neutral.png',
    down: 'assets/characters/char_nyi_galuh.png',
    up: 'assets/characters/char_nyi_galuh_back.png',
    walk: ['assets/characters/char_nyi_galuh_walk_r.png', 'assets/characters/char_nyi_galuh_neutral.png', 'assets/characters/char_nyi_galuh_walk_l.png', 'assets/characters/char_nyi_galuh_neutral.png'],
    walkDown: ['assets/characters/char_nyi_galuh_down_1.png', 'assets/characters/char_nyi_galuh.png', 'assets/characters/char_nyi_galuh_down_2.png', 'assets/characters/char_nyi_galuh.png'],
    walkUp: ['assets/characters/char_nyi_galuh_back_1.png', 'assets/characters/char_nyi_galuh_back.png', 'assets/characters/char_nyi_galuh_back_2.png', 'assets/characters/char_nyi_galuh_back.png'],
    jumpSide: 'assets/characters/char_nyi_galuh_jump_side.png',
    jumpFront: 'assets/characters/char_nyi_galuh_jump_front.png',
    jumpBack: 'assets/characters/char_nyi_galuh_jump_back.png',
    sit: 'assets/characters/char_nyi_galuh_sit.png',
    swing: 'assets/characters/char_nyi_galuh_swing.png',
    branch: 'assets/characters/char_nyi_galuh_branch.png'
  },
  'assets/characters/char_ki_purnama.png': {
    neutral: 'assets/characters/char_ki_purnama_neutral.png',
    down: 'assets/characters/char_ki_purnama.png',
    up: 'assets/characters/char_ki_purnama_back.png',
    walk: ['assets/characters/char_ki_purnama_walk_l.png', 'assets/characters/char_ki_purnama_neutral.png', 'assets/characters/char_ki_purnama_walk_l.png', 'assets/characters/char_ki_purnama_neutral.png'],
    walkDown: ['assets/characters/char_ki_purnama_down_1.png', 'assets/characters/char_ki_purnama.png', 'assets/characters/char_ki_purnama_down_2.png', 'assets/characters/char_ki_purnama.png'],
    walkUp: ['assets/characters/char_ki_purnama_back_1.png', 'assets/characters/char_ki_purnama_back.png', 'assets/characters/char_ki_purnama_back_2.png', 'assets/characters/char_ki_purnama_back.png'],
    jumpSide: 'assets/characters/char_ki_purnama_jump_side.png',
    jumpFront: 'assets/characters/char_ki_purnama_jump_front.png',
    jumpBack: 'assets/characters/char_ki_purnama_jump_back.png',
    sit: 'assets/characters/char_ki_purnama_sit.png',
    swing: 'assets/characters/char_ki_purnama_swing.png',
    branch: 'assets/characters/char_ki_purnama_branch.png'
  },
  'assets/characters/char_neng_mayang.png': {
    neutral: 'assets/characters/char_neng_mayang_neutral.png',
    down: 'assets/characters/char_neng_mayang.png',
    up: 'assets/characters/char_neng_mayang_back.png',
    walk: ['assets/characters/char_neng_mayang_walk_l.png', 'assets/characters/char_neng_mayang_neutral.png', 'assets/characters/char_neng_mayang_walk_l.png', 'assets/characters/char_neng_mayang_neutral.png'],
    walkDown: ['assets/characters/char_neng_mayang_down_1.png', 'assets/characters/char_neng_mayang.png', 'assets/characters/char_neng_mayang_down_2.png', 'assets/characters/char_neng_mayang.png'],
    walkUp: ['assets/characters/char_neng_mayang_back_1.png', 'assets/characters/char_neng_mayang_back.png', 'assets/characters/char_neng_mayang_back_2.png', 'assets/characters/char_neng_mayang_back.png'],
    jumpSide: 'assets/characters/char_neng_mayang_jump_side.png',
    jumpFront: 'assets/characters/char_neng_mayang_jump_front.png',
    jumpBack: 'assets/characters/char_neng_mayang_jump_back.png',
    sit: 'assets/characters/char_neng_mayang_sit.png',
    swing: 'assets/characters/char_neng_mayang_swing.png',
    branch: 'assets/characters/char_neng_mayang_branch.png'
  },
  'assets/characters/char_kang_bagja.png': {
    neutral: 'assets/characters/char_kang_bagja_neutral.png',
    down: 'assets/characters/char_kang_bagja.png',
    up: 'assets/characters/char_kang_bagja_back.png',
    walk: ['assets/characters/char_kang_bagja_walk_l.png', 'assets/characters/char_kang_bagja_neutral.png', 'assets/characters/char_kang_bagja_walk_l.png', 'assets/characters/char_kang_bagja_neutral.png'],
    walkDown: ['assets/characters/char_kang_bagja_down_1.png', 'assets/characters/char_kang_bagja.png', 'assets/characters/char_kang_bagja_down_2.png', 'assets/characters/char_kang_bagja.png'],
    walkUp: ['assets/characters/char_kang_bagja_back_1.png', 'assets/characters/char_kang_bagja_back.png', 'assets/characters/char_kang_bagja_back_2.png', 'assets/characters/char_kang_bagja_back.png'],
    jumpSide: 'assets/characters/char_kang_bagja_jump_side.png',
    jumpFront: 'assets/characters/char_kang_bagja_jump_front.png',
    jumpBack: 'assets/characters/char_kang_bagja_jump_back.png',
    sit: 'assets/characters/char_kang_bagja_sit.png',
    swing: 'assets/characters/char_kang_bagja_swing.png',
    branch: 'assets/characters/char_kang_bagja_branch.png'
  },
  'assets/characters/char_neng_sekar.png': {
    neutral: 'assets/characters/char_neng_sekar_neutral.png',
    down: 'assets/characters/char_neng_sekar.png',
    up: 'assets/characters/char_neng_sekar_back.png',
    walk: ['assets/characters/char_neng_sekar_walk_l.png', 'assets/characters/char_neng_sekar_neutral.png', 'assets/characters/char_neng_sekar_walk_l.png', 'assets/characters/char_neng_sekar_neutral.png'],
    walkDown: ['assets/characters/char_neng_sekar_down_1.png', 'assets/characters/char_neng_sekar.png', 'assets/characters/char_neng_sekar_down_2.png', 'assets/characters/char_neng_sekar.png'],
    walkUp: ['assets/characters/char_neng_sekar_back_1.png', 'assets/characters/char_neng_sekar_back.png', 'assets/characters/char_neng_sekar_back_2.png', 'assets/characters/char_neng_sekar_back.png'],
    jumpSide: 'assets/characters/char_neng_sekar_jump_side.png',
    jumpFront: 'assets/characters/char_neng_sekar_jump_front.png',
    jumpBack: 'assets/characters/char_neng_sekar_jump_back.png',
    sit: 'assets/characters/char_neng_sekar_sit.png',
    swing: 'assets/characters/char_neng_sekar_swing.png',
    branch: 'assets/characters/char_neng_sekar_branch.png'
  },
  'assets/characters/char_kang_raka.png': {
    neutral: 'assets/characters/char_kang_raka_neutral.png',
    down: 'assets/characters/char_kang_raka.png',
    up: 'assets/characters/char_kang_raka_back.png',
    walk: ['assets/characters/char_kang_raka_walk_l.png', 'assets/characters/char_kang_raka_neutral.png', 'assets/characters/char_kang_raka_walk_l.png', 'assets/characters/char_kang_raka_neutral.png'],
    walkDown: ['assets/characters/char_kang_raka_down_1.png', 'assets/characters/char_kang_raka.png', 'assets/characters/char_kang_raka_down_2.png', 'assets/characters/char_kang_raka.png'],
    walkUp: ['assets/characters/char_kang_raka_back_1.png', 'assets/characters/char_kang_raka_back.png', 'assets/characters/char_kang_raka_back_2.png', 'assets/characters/char_kang_raka_back.png'],
    jumpSide: 'assets/characters/char_kang_raka_jump_side.png',
    jumpFront: 'assets/characters/char_kang_raka_jump_front.png',
    jumpBack: 'assets/characters/char_kang_raka_jump_back.png',
    sit: 'assets/characters/char_kang_raka_sit.png',
    swing: 'assets/characters/char_kang_raka_swing.png',
    branch: 'assets/characters/char_kang_raka_branch.png'
  }
};
function getActiveSpriteSet() {
  return charSpriteSets[currentSelectedImg] || charSpriteSets['assets/characters/char_male.png'];
}
// Preload seluruh aset pose pria & wanita agar transisi instan tanpa jeda/flicker
[
  'assets/characters/char_female_walk_r.png', 'assets/characters/char_female_neutral.png', 'assets/characters/char_female_walk_l.png', 'assets/characters/char_female_sit.png', 'assets/characters/char_female_swing.png',
  'assets/characters/char_female_back.png', 'assets/characters/char_female_back_1.png', 'assets/characters/char_female_back_2.png', 'assets/characters/char_female_down_1.png', 'assets/characters/char_female_down_2.png',
  'assets/characters/char_female_jump_side.png', 'assets/characters/char_female_jump_front.png', 'assets/characters/char_female_jump_back.png',
  'assets/characters/char_male_walk_r.png', 'assets/characters/char_male_neutral.png', 'assets/characters/char_male_walk_l.png', 'assets/characters/char_male_sit.png', 'assets/characters/char_male_swing.png',
  'assets/characters/char_male_back.png', 'assets/characters/char_male_back_1.png', 'assets/characters/char_male_back_2.png', 'assets/characters/char_male_down_1.png', 'assets/characters/char_male_down_2.png',
  'assets/characters/char_male_jump_side.png', 'assets/characters/char_male_jump_front.png', 'assets/characters/char_male_jump_back.png',
  'assets/characters/char_female_branch.png', 'assets/characters/char_male_branch.png',
  'assets/characters/char_nyi_galuh_neutral.png', 'assets/characters/char_nyi_galuh_walk_r.png', 'assets/characters/char_nyi_galuh_walk_l.png',
  'assets/characters/char_nyi_galuh_down_1.png', 'assets/characters/char_nyi_galuh_down_2.png', 'assets/characters/char_nyi_galuh_back.png',
  'assets/characters/char_nyi_galuh_back_1.png', 'assets/characters/char_nyi_galuh_back_2.png', 'assets/characters/char_nyi_galuh_sit.png',
  'assets/characters/char_nyi_galuh_swing.png', 'assets/characters/char_nyi_galuh_branch.png',
  'assets/characters/char_nyi_galuh_jump_side.png', 'assets/characters/char_nyi_galuh_jump_front.png', 'assets/characters/char_nyi_galuh_jump_back.png',
  'assets/characters/char_ki_purnama_neutral.png', 'assets/characters/char_ki_purnama_walk_l.png', 'assets/characters/char_ki_purnama_down_1.png', 'assets/characters/char_ki_purnama_down_2.png',
  'assets/characters/char_ki_purnama_back.png', 'assets/characters/char_ki_purnama_back_1.png', 'assets/characters/char_ki_purnama_back_2.png',
  'assets/characters/char_ki_purnama_sit.png', 'assets/characters/char_ki_purnama_swing.png', 'assets/characters/char_ki_purnama_branch.png',
  'assets/characters/char_ki_purnama_jump_side.png', 'assets/characters/char_ki_purnama_jump_front.png', 'assets/characters/char_ki_purnama_jump_back.png',
  'assets/characters/char_neng_mayang_neutral.png', 'assets/characters/char_neng_mayang_walk_l.png', 'assets/characters/char_neng_mayang_down_1.png', 'assets/characters/char_neng_mayang_down_2.png',
  'assets/characters/char_neng_mayang_back.png', 'assets/characters/char_neng_mayang_back_1.png', 'assets/characters/char_neng_mayang_back_2.png',
  'assets/characters/char_neng_mayang_sit.png', 'assets/characters/char_neng_mayang_swing.png', 'assets/characters/char_neng_mayang_branch.png',
  'assets/characters/char_neng_mayang_jump_side.png', 'assets/characters/char_neng_mayang_jump_front.png', 'assets/characters/char_neng_mayang_jump_back.png',
  'assets/characters/char_kang_bagja_neutral.png', 'assets/characters/char_kang_bagja_walk_l.png', 'assets/characters/char_kang_bagja_down_1.png', 'assets/characters/char_kang_bagja_down_2.png',
  'assets/characters/char_kang_bagja_back.png', 'assets/characters/char_kang_bagja_back_1.png', 'assets/characters/char_kang_bagja_back_2.png',
  'assets/characters/char_kang_bagja_sit.png', 'assets/characters/char_kang_bagja_swing.png', 'assets/characters/char_kang_bagja_branch.png',
  'assets/characters/char_kang_bagja_jump_side.png', 'assets/characters/char_kang_bagja_jump_front.png', 'assets/characters/char_kang_bagja_jump_back.png',
  'assets/characters/char_neng_sekar_neutral.png', 'assets/characters/char_neng_sekar_walk_l.png', 'assets/characters/char_neng_sekar_down_1.png', 'assets/characters/char_neng_sekar_down_2.png',
  'assets/characters/char_neng_sekar_back.png', 'assets/characters/char_neng_sekar_back_1.png', 'assets/characters/char_neng_sekar_back_2.png',
  'assets/characters/char_neng_sekar_sit.png', 'assets/characters/char_neng_sekar_swing.png', 'assets/characters/char_neng_sekar_branch.png',
  'assets/characters/char_neng_sekar_jump_side.png', 'assets/characters/char_neng_sekar_jump_front.png', 'assets/characters/char_neng_sekar_jump_back.png',
  'assets/characters/char_kang_raka_neutral.png', 'assets/characters/char_kang_raka_walk_l.png', 'assets/characters/char_kang_raka_down_1.png', 'assets/characters/char_kang_raka_down_2.png',
  'assets/characters/char_kang_raka_back.png', 'assets/characters/char_kang_raka_back_1.png', 'assets/characters/char_kang_raka_back_2.png',
  'assets/characters/char_kang_raka_sit.png', 'assets/characters/char_kang_raka_swing.png', 'assets/characters/char_kang_raka_branch.png',
  'assets/characters/char_kang_raka_jump_side.png', 'assets/characters/char_kang_raka_jump_front.png', 'assets/characters/char_kang_raka_jump_back.png',
  'assets/emotes/emoji_ki_purnama_1.png'
].forEach(src => {
  const img = new Image();
  img.src = src;
});
let charWalkIndex = 0;
let charWalkTimer = 0;

// SISTEM DUDUK & BATAS KAPASITAS 5 USER DI SAUNG (3 BELAKANG, 2 DEPAN)
const SAUNG_MAX_SEATS = 5;
const saungSeats = [
  { id: 'back-left',   x: 60.5, y: 66.2, z: 13, scale: 0.92, occupant: null },
  { id: 'back-center', x: 68.8, y: 66.2, z: 13, scale: 0.92, occupant: null },
  { id: 'back-right',  x: 77.1, y: 66.2, z: 13, scale: 0.92, occupant: null },
  { id: 'front-left',  x: 64.6, y: 70.5, z: 15, scale: 0.98, occupant: null },
  { id: 'front-right', x: 73.0, y: 70.5, z: 15, scale: 0.98, occupant: null }
];
let isSitting = false;
let currentSeatIndex = -1;
let pendingSitTarget = null;
let isHopping = false;

// API internal kapasitas saung (siap diintegrasikan dengan multiplayer)
window.saungSeatSystem = {
  maxSeats: SAUNG_MAX_SEATS,
  getSeats: () => saungSeats,
  getOccupiedCount: () => saungSeats.filter(s => s.occupant !== null).length,
  occupySeat: (index, userId) => {
    if (index < 0 || index >= saungSeats.length || saungSeats[index].occupant !== null) return false;
    saungSeats[index].occupant = userId;
    return true;
  },
  releaseSeat: (userId) => {
    saungSeats.forEach(s => { if (s.occupant === userId) s.occupant = null; });
  }
};

// SISTEM DUDUK & BATAS KAPASITAS 1 USER DI AYUNAN BAN
const SWING_MAX_SEATS = 1;
let swingOccupant = null;
let isOnSwing = false;

window.swingSeatSystem = {
  maxSeats: SWING_MAX_SEATS,
  getOccupant: () => swingOccupant,
  isOccupied: () => swingOccupant !== null,
  occupy: (userId) => {
    if (swingOccupant !== null) return false;
    swingOccupant = userId;
    return true;
  },
  release: (userId) => {
    if (swingOccupant === userId) swingOccupant = null;
  }
};

// SISTEM DUDUK & BATAS KAPASITAS 2 USER DI DAHAN POHON ATAS + Y-SORTING POHON
const TREE_DEPTH_LINE_Y = 91.5;
function syncLivingGroundDepth() {
  if (livingPlayerStage && !isSitting && !isOnSwing && !isOnBranch && !isClimbingTree) {
    livingPlayerStage.style.zIndex = (livingPlayerPos.y < TREE_DEPTH_LINE_Y) ? 6 : 15;
  }
}
const treeWrap = document.getElementById('treeWrap');
const treeBranchHitbox = document.getElementById('treeBranchHitbox');
const BRANCH_MAX_SEATS = 2;
const branchSeats = [
  { id: 'branch-left',  tx: 55.5, ty: 34.5, occupant: null },
  { id: 'branch-right', tx: 67.5, ty: 31.8, occupant: null }
];
let isOnBranch = false;
let currentBranchSeatIndex = -1;
let isClimbingTree = false;
let climbToken = 0;

window.branchSeatSystem = {
  maxSeats: BRANCH_MAX_SEATS,
  getSeats: () => branchSeats,
  getOccupiedCount: () => branchSeats.filter(s => s.occupant !== null).length,
  occupySeat: (index, userId) => {
    if (index < 0 || index >= branchSeats.length || branchSeats[index].occupant !== null) return false;
    branchSeats[index].occupant = userId;
    return true;
  },
  releaseSeat: (userId) => {
    branchSeats.forEach(s => { if (s.occupant === userId) s.occupant = null; });
  }
};
const backToVillageBtn = document.getElementById('backToVillageBtn');
const simulasiBtn = document.getElementById('simulasiBtn');
const statusToast = document.getElementById('statusToast');
const soundToggle = document.getElementById('soundToggle');
const hintText = document.getElementById('hintText');

let currentSelectedChar = 'Ksatria Sunda';
let currentSelectedImg = 'assets/characters/char_male.png';
let previewSelectedChar = currentSelectedChar;
let previewSelectedImg = currentSelectedImg;
let previewSelectedPlayable = true;
let playerName = 'Player';

const charOptionCols = Array.from(document.querySelectorAll('#charSelectOverlay .char-col:not(.empty-slot)'));

function syncCharModalSelection() {
  previewSelectedChar = currentSelectedChar;
  previewSelectedImg = currentSelectedImg;
  previewSelectedPlayable = true;
  charOptionCols.forEach((col) => {
    col.classList.toggle('selected', col.dataset.char === currentSelectedChar);
  });
}

let toastTimer = null;
function showToast(text, type = '') {
  statusToast.textContent = text;
  statusToast.className = 'status-toast show' + (type ? ' ' + type : '');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => statusToast.classList.remove('show'), 3000);
}

soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggle.textContent = soundEnabled ? 'Suara: AKTIF' : 'Suara: MATI';
  if (!soundEnabled) {
    stopLobbyBgm();
  } else {
    playTone(540, 'square', 0.05);
    if (sceneHost && sceneHost.classList.contains('active') && hostSetupState.lobbyMusic !== false) {
      startLobbyBgm(hostSetupState.lobbyMusicTrack, false);
    }
  }
});

const controlBarEl = document.getElementById('controlBar');
const fullscreenToggleBtn = document.getElementById('fullscreenToggle');
const controlBarToggleBtn = document.getElementById('controlBarToggleBtn');

function syncFullscreenButton() {
  if (!fullscreenToggleBtn) return;
  const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  fullscreenToggleBtn.textContent = isFs ? '🗗 Keluar' : '⛶ Fullscreen';
}

if (fullscreenToggleBtn) {
  fullscreenToggleBtn.addEventListener('click', async () => {
    try {
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (!isFs) {
        const root = document.documentElement;
        if (root.requestFullscreen) await root.requestFullscreen();
        else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    } catch (err) {
      showToast('Tekan F11 untuk masuk/keluar layar penuh', 'warning');
    } finally {
      syncFullscreenButton();
    }
  });
  document.addEventListener('fullscreenchange', syncFullscreenButton);
  document.addEventListener('webkitfullscreenchange', syncFullscreenButton);
}

if (controlBarToggleBtn && controlBarEl) {
  controlBarToggleBtn.addEventListener('click', () => {
    const minimized = controlBarEl.classList.toggle('is-minimized');
    controlBarToggleBtn.textContent = minimized ? '⚙' : '▾';
    controlBarToggleBtn.title = minimized ? 'Tampilkan Bar Kontrol' : 'Sembunyikan Bar Kontrol';
  });
  if (window.innerWidth <= 960 || window.innerHeight <= 540) {
    controlBarEl.classList.add('is-minimized');
    controlBarToggleBtn.textContent = '⚙';
    controlBarToggleBtn.title = 'Tampilkan Bar Kontrol';
  }
}

// Mobile Touch Detection + Stable Viewport Height Lock (Virtual Keyboard Safe)
function markTouchDevice() {
  document.body.classList.add('is-touch-device');
}
if ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 0) {
  markTouchDevice();
}
window.addEventListener('touchstart', markTouchDevice, { passive: true, once: true });

let stablePortraitVh = window.innerHeight;
function updateStableViewportHeight(force = false) {
  const activeEl = document.activeElement;
  const isTextFocused = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
  if (isTextFocused && !force) return;
  stablePortraitVh = window.innerHeight;
  document.documentElement.style.setProperty('--stable-vh', stablePortraitVh + 'px');
}
updateStableViewportHeight(true);

document.addEventListener('focusin', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
    document.body.classList.add('is-kbd-open');
  }
});
document.addEventListener('focusout', () => {
  setTimeout(() => {
    const activeEl = document.activeElement;
    const stillFocused = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
    if (!stillFocused) {
      document.body.classList.remove('is-kbd-open');
      updateStableViewportHeight(true);
    }
  }, 120);
});

