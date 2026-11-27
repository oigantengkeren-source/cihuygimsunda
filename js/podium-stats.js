// =========================================================================
// HALAMAN PODIUM & KLASEMEN STATISTIK MODULAR (#scenePodium, #sceneStatsLeaderboard)
// =========================================================================
const scenePodium = document.getElementById('scenePodium');
const sceneStatsLeaderboard = document.getElementById('sceneStatsLeaderboard');
const podConfettiLayer = document.getElementById('podConfettiLayer');
let activeMatchResults = null;
let podiumConfettiReady = false;

function ensurePodiumConfetti() {
  if (podiumConfettiReady || !podConfettiLayer) return;
  podiumConfettiReady = true;
  const colors = ['#ffd84d', '#ff6b6b', '#52d669', '#4db8ff', '#fff4b8', '#ff9f43'];
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('span');
    piece.className = 'pod-confetti-piece';
    piece.style.left = `${4 + ((i * 37) % 92)}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty('--cf-dur', `${(4.8 + (i % 5) * 0.85).toFixed(2)}s`);
    piece.style.setProperty('--cf-delay', `-${((i * 0.7) % 6.5).toFixed(2)}s`);
    piece.style.setProperty('--cf-sway', `${(i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 7)}px`);
    piece.style.setProperty('--cf-rot', `${(i % 2 === 0 ? 1 : -1) * (240 + (i % 3) * 90)}deg`);
    podConfettiLayer.appendChild(piece);
  }
}

function buildSimulatedMatchResults() {
  const localName = (playerName && playerName !== 'Player') ? playerName : 'Prabu Sunda';
  const localAvatar = currentSelectedImg || 'assets/characters/char_male.png';
  const sampleQs = ENGKLEK_QUESTION_BANK.slice(0, 3);
  return {
    pin: hostSetupState.pin || '4028-SE',
    modeLabel: hostSetupState.mode || 'ENGKLEK',
    totalQuestions: 10,
    answeredCount: 10,
    correctCount: 8,
    durationText: '3 MNT',
    standings: [
      { name: localName, score: 920, avatar: localAvatar, isMe: true },
      { name: 'Nyi Galuh', score: 860, avatar: 'assets/characters/char_nyi_galuh.png' },
      { name: 'Kang Raka', score: 790, avatar: 'assets/characters/char_kang_raka.png' },
      { name: 'Neng Sekar', score: 720, avatar: 'assets/characters/char_neng_sekar.png' },
      { name: 'Kang Bagja', score: 650, avatar: 'assets/characters/char_kang_bagja.png' },
      { name: 'Neng Mayang', score: 580, avatar: 'assets/characters/char_neng_mayang.png' },
      { name: 'Ki Purnama', score: 510, avatar: 'assets/characters/char_ki_purnama.png' },
      { name: 'Mojang Sari', score: 440, avatar: 'assets/characters/char_female.png' },
      { name: 'Bagus Wirawan', score: 380, avatar: 'assets/characters/char_male.png' },
      { name: 'Raden Suta', score: 340, avatar: 'assets/characters/char_kang_raka.png' },
      { name: 'Nyi Wulan', score: 290, avatar: 'assets/characters/char_neng_mayang.png' },
      { name: 'Kang Dedi', score: 250, avatar: 'assets/characters/char_kang_bagja.png' }
    ]
  };
}

function returnToJoinFromResults() {
  if (scenePodium) scenePodium.classList.remove('active');
  if (sceneStatsLeaderboard) sceneStatsLeaderboard.classList.remove('active');
  if (sceneQuizQuestion) sceneQuizQuestion.classList.remove('active');
  document.querySelectorAll('.scene.active').forEach((sc) => sc.classList.remove('active'));
  if (scene1) scene1.classList.add('active');
  if (gameViewportEl) gameViewportEl.classList.remove('is-host-workspace');
  if (hintText) hintText.innerHTML = 'Masukkan kode lalu klik <strong>Join</strong>';
  if (codeField) codeField.focus();
}

function openPodiumScreen(matchData = null) {
  const data = matchData || buildSimulatedMatchResults();
  activeMatchResults = data;
  const list = Array.isArray(data.standings) ? data.standings.slice().sort((a, b) => b.score - a.score) : [];

  if (typeof resetGalahAsinScenes === 'function') resetGalahAsinScenes();
  document.querySelectorAll('.scene.active').forEach((sc) => sc.classList.remove('active'));
  ensurePodiumConfetti();
  if (scenePodium) {
    scenePodium.classList.remove('is-entering');
    void scenePodium.offsetWidth;
    scenePodium.classList.add('active', 'is-entering');
  }
  if (gameViewportEl) gameViewportEl.classList.remove('is-host-workspace');

  const pinEl = document.getElementById('podiumPinBadge');
  if (pinEl) pinEl.textContent = `PIN: ${data.pin || '4028-SE'}`;

  [0, 1, 2].forEach((idx) => {
    const rankNum = idx + 1;
    const entry = list[idx] || { name: `Pemain ${rankNum}`, score: 0, avatar: 'assets/characters/char_male.png' };
    const nameEl = document.getElementById(`podName${rankNum}`);
    const ptEl = document.getElementById(`podPoint${rankNum}`);
    const avEl = document.getElementById(`podAvatar${rankNum}`);
    if (nameEl) nameEl.textContent = entry.name;
    if (ptEl) ptEl.textContent = `${entry.score} PTS`;
    if (avEl) avEl.src = entry.avatar || 'assets/characters/char_male.png';
  });

  initAudio();
  playFanfare();
  if (hintText) {
    hintText.innerHTML = '<strong>Podium Juara:</strong> Klik <strong>Maen Deui</strong> untuk kembali ke Join atau <strong>Klasmen &amp; Statistik</strong>.';
  }
}

function openStatsLeaderboardScreen(matchData = null) {
  const data = matchData || activeMatchResults || buildSimulatedMatchResults();
  activeMatchResults = data;
  const list = Array.isArray(data.standings) ? data.standings.slice().sort((a, b) => b.score - a.score) : [];
  const me = list.find((s) => s.isMe) || list[0] || { name: 'Prabu Sunda', score: 0 };

  const totalQ = Math.max(1, Number(data.totalQuestions) || 10);
  const answeredQ = Math.min(totalQ, Number(data.answeredCount) || totalQ);
  const correctQ = Math.min(totalQ, Number(data.correctCount) || 0);
  const accPct = Math.round((correctQ / totalQ) * 100);

  document.querySelectorAll('.scene.active').forEach((sc) => sc.classList.remove('active'));
  if (sceneStatsLeaderboard) sceneStatsLeaderboard.classList.add('active');

  const pinEl = document.getElementById('statsPinBadge');
  if (pinEl) pinEl.textContent = `PIN: ${data.pin || '4028-SE'}`;

  const nameEl = document.getElementById('statsPlayerName');
  if (nameEl) nameEl.textContent = (me.name || 'PLAYER').toUpperCase();

  const pctEl = document.getElementById('statsAccuracyPct');
  if (pctEl) pctEl.textContent = `${accPct}%`;

  const barsEl = document.getElementById('statsAccBars');
  if (barsEl) {
    const filledCount = Math.round((accPct / 100) * 10);
    barsEl.innerHTML = Array.from({ length: 10 }, (_, i) =>
      `<span class="stats-acc-seg${i < filledCount ? ' filled' : ''}"></span>`
    ).join('');
  }

  const totEl = document.getElementById('statsTotalVal');
  if (totEl) totEl.textContent = `${answeredQ}/${totalQ}`;
  const timeEl = document.getElementById('statsTimeVal');
  if (timeEl) timeEl.textContent = data.durationText || '3 MNT';
  const corEl = document.getElementById('statsCorrectVal');
  if (corEl) corEl.textContent = `${correctQ}/${totalQ}`;
  const scrEl = document.getElementById('statsScoreVal');
  if (scrEl) scrEl.textContent = String(me.score || 0);

  const starCount = Math.max(1, Math.min(5, Math.round((accPct / 100) * 5)));
  const starsEl = document.getElementById('statsStarsRow');
  if (starsEl) starsEl.textContent = '★'.repeat(starCount) + '☆'.repeat(5 - starCount);

  const cmtEl = document.getElementById('statsCommentText');
  if (cmtEl) {
    cmtEl.textContent = accPct >= 80
      ? `Keren! ${correctQ} dari ${totalQ} berhasil kamu taklukkan. Sedikit lagi menuju sempurna!`
      : `Bagus! Kamu berhasil menjawab ${correctQ} dari ${totalQ} soal dengan benar.`;
  }

  const lbEl = document.getElementById('statsLeaderboardRows');
  if (lbEl) {
    lbEl.innerHTML = '';
    list.forEach((entry, idx) => {
      const rankNum = idx + 1;
      const row = document.createElement('div');
      row.className = 'stats-lb-row' + (entry.isMe ? ' is-me' : '');
      const medalHtml = rankNum <= 3 ? `<span class="stats-lb-medal m${rankNum}">${rankNum}</span>` : '';
      row.innerHTML = `
        <div class="stats-lb-left">
          <span class="stats-lb-rank">#${rankNum}</span>
          <span class="stats-lb-name"></span>
        </div>
        <div class="stats-lb-right">
          <span class="stats-lb-pts">${entry.score} PTS</span>
          ${medalHtml}
        </div>
      `;
      row.querySelector('.stats-lb-name').textContent = entry.name;
      lbEl.appendChild(row);
    });
  }

  if (hintText) {
    hintText.innerHTML = '<strong>Klasemen &amp; Statistik:</strong> Klik <strong>Kembali</strong> ke podium atau <strong>Main Lagi</strong>.';
  }
}

['podiumSoundBtn', 'statsSoundBtn'].forEach((id) => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', () => soundToggle && soundToggle.click());
});
['podiumExitBtn', 'podiumPlayAgainBtn', 'statsExitBtn', 'statsPlayAgainBtn'].forEach((id) => {
  const btn = document.getElementById(id);
  if (btn) {
    btn.addEventListener('click', () => {
      initAudio();
      playTone(460, 'triangle', 0.05, 0.07);
      returnToJoinFromResults();
    });
  }
});
const podiumStatsBtn = document.getElementById('podiumStatsBtn');
if (podiumStatsBtn) {
  podiumStatsBtn.addEventListener('click', () => {
    initAudio();
    playTone(620, 'triangle', 0.05, 0.08);
    openStatsLeaderboardScreen(activeMatchResults);
  });
}
const statsBackBtn = document.getElementById('statsBackBtn');
if (statsBackBtn) {
  statsBackBtn.addEventListener('click', () => {
    initAudio();
    playTone(480, 'triangle', 0.05, 0.07);
    openPodiumScreen(activeMatchResults);
  });
}
const statsShareBtn = document.getElementById('statsShareBtn');
if (statsShareBtn) {
  statsShareBtn.addEventListener('click', () => {
    initAudio();
    playTone(640, 'triangle', 0.05, 0.07);
    const list = (activeMatchResults && activeMatchResults.standings) || [];
    const summary = list.slice(0, 3).map((s, i) => `#${i + 1} ${s.name} (${s.score} PTS)`).join(' | ');
    if (navigator.clipboard && navigator.clipboard.writeText && summary) {
      navigator.clipboard.writeText(`Sunda Empire Engklek: ${summary}`).catch(() => {});
    }
    showToast('Ringkasan klasemen disalin ke clipboard!');
  });
}

// Tombol simulasi di samping "Suara: AKTIF":
// - Di laman lain -> buka laman Pertanyaan (openQuestionScreen)
// - Di laman Pertanyaan -> lompat ke laman Podium (openPodiumScreen)
// - Di laman Podium / Klasemen -> tidak melakukan aksi apa pun
if (nextQuestionTestBtn) {
  const openSimulatedQuestion = () => {
    initAudio();
    playTone(620, 'triangle', 0.05, 0.08);
    const q = pickRandomEngklekQuestion(lastSimulatedQuestionId ? [lastSimulatedQuestionId] : []);
    lastSimulatedQuestionId = q.id;
    openQuestionScreen({
      questionData: q,
      tileLabel: null,
      continueLabel: 'Soal Acak Lain ▸',
      onContinue: openSimulatedQuestion
    });
  };
  nextQuestionTestBtn.addEventListener('click', () => {
    if ((scenePodium && scenePodium.classList.contains('active')) ||
        (sceneStatsLeaderboard && sceneStatsLeaderboard.classList.contains('active'))) {
      return;
    }
    if (sceneQuizQuestion && sceneQuizQuestion.classList.contains('active')) {
      openPodiumScreen(buildSimulatedMatchResults());
      return;
    }
    openSimulatedQuestion();
  });
}

window.addEventListener('DOMContentLoaded', () => codeField.focus());
