# Panduan Konteks & Aturan Proyek — Sunda Empire (Untuk Antigravity Tim Backend)

> **Cara Pakai di Antigravity:**
> Letakkan file ini di folder root hasil ekstrak `Sunda_Empire_Rapi_Terbaru.zip` lalu **ubah namanya menjadi `AGENTS.md`** agar Antigravity membacanya otomatis di setiap sesi, **atau** cukup lampirkan file ini saat memulai prompt integrasi backend.

---

## 1. Gambaran Singkat Arsitektur Frontend

- **Jenis Aplikasi:** Single-Page Application (**SPA**) Vanilla HTML + CSS + JavaScript tanpa bundler.
- **File Entri Tunggal:** `index.html` (~1.244 baris) memuat seluruh 14 halaman (`<div class="scene" id="...">`) dan modal overlay.
- **Peran Pengguna (Istilah Resmi):**
  - **Host:** Penyelenggara yang mengelola kuis, mengatur mode permainan (`Engklek` / `Galah Asin`), membuka ruang PIN/QR, dan memulai/mengakhiri sesi.
  - **Pemain (Player):** Peserta yang masuk memakai PIN, memilih 1 dari 8 karakter budaya Sunda, bermain di arena, dan menjawab kuis.

---

## 2. Aturan Keras (WAJIB Dipatuhi Saat Integrasi Backend)

1. **JANGAN ubah SPA menjadi multi-page `.html` terpisah.**
   - Perpindahan antar scene bergantung pada transisi mulus tanpa reload (sapuan daun, hitung mundur 3-2-1, 3 adegan Galah Asin), musik WebAudio, dan koneksi real-time (WebSocket/Socket.IO/Firebase/Supabase) yang akan putus jika browser reload.
2. **JANGAN ubah urutan muat `<link>` CSS dan `<script>` JS di `index.html`.**
   - Semua file JS inti menggunakan `<script src="js/...">` klasik (bukan ES module) sehingga berbagi lexical/global scope secara berurutan.
   - Tiga file `js/galah-scene3.js`, `js/galah-scene2.js`, `js/galah-scene1.js` memakai `defer` di akhir `<body>`.
3. **JANGAN ubah logika visual/responsif yang sudah stabil tanpa kebutuhan backend:**
   - Skala karakter & viewport berbasis `--vp-uh` / `cqh` di `css/scenes-player.css` & `css/mobile.css`.
   - Gerakan berbasis `deltaTime` (`LIVING_SPEED_PER_SEC`, `TOPDOWN_SPEED_PER_SEC`).
   - Layar wajib putar HP (`#portraitRotateOverlay`) & kontrol sentuh (`#mobileGamepad`).
   - Sekuens animasi 3 adegan Mode Galah Asin (`js/galah-scene1..3.js`).
4. **Gunakan path aset yang sudah terstruktur (jangan menaruh aset di root):**
   - `assets/backgrounds/`, `assets/characters/`, `assets/covers/`, `assets/emotes/`, `assets/props/`
   - `assets/burung-terbang/`, `assets/halaman2/`, `assets/halaman3/`, `assets/karakter/` (khusus Mode Galah Asin)
   - `assets_host/` (khusus Dashboard Host; di dalam `css/*.css` selalu direferensikan dengan `../assets_host/...`)

---

## 3. Struktur Folder Proyek

```text
.
├── index.html                    # Struktur HTML bersih (14 scene + modal/overlay)
├── css/
│   ├── galah_asin.css            # Styling khusus Mode Galah Asin (dimuat pertama)
│   ├── base.css                  # Reset, viewport 16:9, container .scene, toast, control bar
│   ├── scenes-player.css         # Join, Input Nama, Pilih Karakter, Waiting, Desa, Saung, Emote HUD, Engklek
│   ├── scenes-host.css           # Lobby Host, Kuis Saya, Studio Kuis, Setup Sesi, modal Host
│   ├── scenes-quiz-podium.css    # Layar Kuis, Podium Juara, Klasemen & Statistik
│   └── mobile.css                # Touch ergonomics, D-Pad virtual, wajib Landscape, optimasi GPU HP
├── js/
│   ├── core.js                   # Audio synth, state inti, sprite map 8 karakter, API kursi Saung/Ayunan/Dahan
│   ├── player-flow.js            # Join PIN, Input Nama, Modal Karakter, Waiting Room, Countdown + Sapuan Daun
│   ├── saung.js                  # Desa Luas, gerakan Saung Asri, ayunan, 5 kursi saung, panjat dahan, lompat
│   ├── host.js                   # CRUD Kuis Saya, Studio Kuis, Setup Sesi, musik lobi, Lobby Host
│   ├── engklek-emote.js          # Arena Engklek top-down (collision & pathfinding) + sistem HUD Emot 6 Slot
│   ├── mobile-controls.js        # Deteksi Portrait/Landscape HP, D-Pad virtual, tombol LOMPAT/AYUN!, loop top-down
│   ├── quiz.js                   # Bank soal & tampilan Layar Kuis (#sceneQuizQuestion)
│   ├── podium-stats.js           # Podium Juara (#scenePodium) & Klasemen Statistik (#sceneStatsLeaderboard)
│   ├── galah-scene3.js           # Mode Galah Asin — Adegan 3 (Arena Top-Down) [defer]
│   ├── galah-scene2.js           # Mode Galah Asin — Adegan 2 (Formasi 4v4) [defer]
│   └── galah-scene1.js           # Mode Galah Asin — Adegan 1 (Jalan Sawah Senja) [defer]
├── assets/                       # Seluruh aset gambar game (306 file)
└── assets_host/                  # Seluruh aset UI papan kayu/perkamen Host (42 file)
```

---

## 4. Daftar Lengkap 14 Page (`Scene`) & Modal Pendukung

### A. Alur Pemain (10 Page)
| No | Nama Page | ID Elemen HTML | File JS Utama | Kebutuhan Backend |
|---:|---|---|---|---|
| 1 | **Halaman Join** | `#scene1` | `js/player-flow.js` | Validasi PIN ruang (`GET/POST /rooms/:pin/validate`) |
| 2 | **Input Nama** | `#scene2` | `js/player-flow.js` | Registrasi profil pemain sesi (nama + avatar terpilih) |
| 3 | **Waiting Room** | `#scene3` | `js/player-flow.js` | Subscribe event ruang (`room:players`, `room:started` beserta mode terpilih) |
| 4 | **Desa Luas** | `#sceneWide` | `js/saung.js` | Transisi pembuka ke Saung Asri (opsional sinkronisasi fase) |
| 5 | **Saung Asri** | `#sceneLivingSaung` | `js/saung.js`, `js/engklek-emote.js` | (Opsional multiplayer) sync posisi, 5 slot kursi saung, ayunan, dahan, & emot |
| 6 | **Mode Engklek** | `#sceneTopDownEngklek` | `js/engklek-emote.js`, `js/mobile-controls.js` | Sync progres petak 1–10, pemicu soal kuis, & broadcast emot |
| 7 | **Mode Galah Asin** | `#sceneGalahAsin` (`#scene-1`, `#scene-2`, `#scene-3`) | `js/galah-scene1..3.js` | Penetapan tim 4v4 (Penjaga/Penyerang), skor & status ronde, emot |
| 8 | **Layar Kuis** | `#sceneQuizQuestion` | `js/quiz.js` | Ambil soal sesi, validasi jawaban di server, timer, hitung skor & streak |
| 9 | **Podium Juara** | `#scenePodium` | `js/podium-stats.js` | Terima daftar 3 besar (`name`, `score`, `avatar`) dari server |
| 10 | **Klasemen & Statistik** | `#sceneStatsLeaderboard` | `js/podium-stats.js` | Terima statistik individu (`correct`, `total`, `duration`, `score`) & papan peringkat penuh |

### B. Alur Dashboard Host (4 Page — seluruhnya di `js/host.js`)
| No | Nama Page | ID Elemen HTML | Kebutuhan Backend |
|---:|---|---|---|
| 11 | **Kuis Saya** | `#sceneKuisSaya` | CRUD daftar paket kuis milik Host (ganti `localStorage` ke database) |
| 12 | **Studio Kuis** | `#sceneQuizStudio` | Simpan/ubah daftar soal (Pilihan Ganda / Benar-Salah), durasi, sampul, catatan budaya |
| 13 | **Setup Sesi** | `#sceneHostSetup` | Buat sesi ruang baru dengan konfigurasi `hostSetupState` (mode, waktu, streak, acak soal/opsi) |
| 14 | **Lobby Host** | `#sceneHost` | Tampilkan PIN/QR dari server, daftar pemain masuk secara real-time, aksi `MULAI`, `RESET DAFTAR`, `AKHIRI SESI` |

### C. Modal & Overlay Pendukung
- **Modal Pilih Karakter:** `#charSelectOverlay` (8 karakter aktif: `Ksatria Sunda`, `Mojang Priangan`, `Nyi Galuh`, `Kang Raka`, `Neng Sekar`, `Neng Mayang`, `Kang Bagja`, `Ki Purnama`).
- **Modal Manajemen Kuis Host:** `#importQuizModal`, `#exportQuizModal`, `#renameQuizModal`, `#presetPickerModal`.
- **Transisi & Perangkat:** `#waitingCountdownOverlay`, `#windLeafTransitionLayer`, `#portraitRotateOverlay`, `#mobileGamepad`.

---

## 5. Peta Hook & State Siap Sambung di Kode JS

Gunakan titik-titik berikut untuk menyambungkan REST API / WebSocket secara bersih (disarankan menambah 1 file baru misalnya `js/api-client.js` atau `js/socket-client.js` tanpa mengacak kode UI):

1. **Join & Alur Masuk (`js/player-flow.js`):**
   - `handleJoin(e)` — tempat validasi kode PIN sebelum memanggil `transitionJoinToNameWithMagnifier()`.
   - `transitionWaitingToTargetWithLeaves(mode)` — panggil dari event server saat Host menekan **MULAI** (`mode`: `'engklek'` atau `'galah_asin'`).
2. **Manajemen Kuis & Lobby Host (`js/host.js`):**
   - Saat ini penyimpanan kuis masih lokal via `HOST_QUIZ_STORAGE_KEY = 'sunda_empire_quizzes_v1'` di `loadQuizLibrary()` & `saveQuizLibrary()`. Ganti atau sinkronkan fungsi ini ke API CRUD backend.
   - `normalizeQuizCoverPath(cover)` menjaga kompatibilitas path sampul `assets/covers/cover_*.png` maupun gambar custom `data:image/...` / URL backend.
   - Konfigurasi sesi tersimpan di objek `hostSetupState` (`quizId`, `mode`, `timeLimit`, `streak`, `shuffleQ`, `shuffleOpts`, `leaderboard`, `lobbyMusic`, `lobbyMusicTrack`, `pin`).
3. **Multiplayer Hub Saung & Emot (`js/core.js`, `js/engklek-emote.js`):**
   - Sudah tersedia API internal kapasitas kursi yang siap dihubungkan ke state multiplayer: `window.saungSeatSystem` (maks 5 kursi), `window.swingSeatSystem`, dan `window.branchSeatSystem`.
   - Emot 6 slot per karakter dipicu lewat `triggerEmojiSlot(slotData)` dan ditampilkan lewat `showPlayerEmoteBubble(src, anim)` (cooldown `EMOJI_COOLDOWN_MS = 3000`).
4. **Mode Galah Asin (`js/galah-scene1..3.js`):**
   - Mengekspos objek global `window.GalahAsinScene1`, `window.GalahAsinScene2`, dan `window.GalahAsinScene3`.
5. **Kuis, Podium & Klasemen (`js/quiz.js`, `js/podium-stats.js`):**
   - `openQuestionScreen({ questionData, tileLabel, continueLabel, onAnswer, onContinue })` sudah modular — cukup isi `questionData` dari server dan kirim jawaban pada callback `onAnswer`.
   - `openPodiumScreen(matchData)` dan `openStatsLeaderboardScreen(matchData)` saat ini fallback ke `buildSimulatedMatchResults()` jika `matchData` kosong — kirim payload hasil pertandingan asli dari server ke kedua fungsi ini.

---

## 6. Elemen Simulasi/Testing Frontend (Untuk Dinonaktifkan Saat Produksi)

Elemen berikut sengaja ada untuk pengujian lokal frontend tanpa backend; sembunyikan atau ganti alurnya saat backend sudah aktif:
- `#controlBar` (bar tombol uji coba di bawah layar: Suara, Next, Fullscreen, hint).
- `#waitingModeSimModal` / `openWaitingModeSimModal()` (popup simulasi pilih mode di Waiting Room — saat produksi, mode ditentukan penuh oleh Host di `#sceneHostSetup`).
- `#s1HostBtn` di `#scene1` (tombol pintas masuk Dashboard Host — sesuaikan jika backend memakai halaman/modal login Host tersendiri).

---

## 7. Checklist Verifikasi Setelah Integrasi Backend

Setelah menyambungkan API/WebSocket, pastikan:
- [ ] `0` error di Console browser dan `0` status HTTP 404 pada aset `assets/` maupun `assets_host/`.
- [ ] Alur lengkap **Host** (`Kuis Saya` → `Studio Kuis` → `Setup Sesi` → `Lobby Host`) dan **Pemain** (`Join` → `Input Nama` → `Waiting Room` → `Saung`/`Engklek`/`Galah Asin` → `Kuis` → `Podium` → `Klasemen`) berjalan tanpa reload.
- [ ] Tampilan tetap proporsional di **Desktop 16:9** serta **HP Landscape** (D-Pad & tombol Lompat/Ayun tampil normal) dan **HP Portrait** (layar putar Landscape muncul).
