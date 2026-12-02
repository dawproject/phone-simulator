// ==========================================
// CONFIGURASI PASSWORD, PIN, & DATA GALERI
// ==========================================
const SECRET_PASSWORD = "1234"; // Password untuk buka aplikasi Surat Rahasia
const CORRECT_PIN = "12345678";   // PIN HP Utama
// Daftar semua PIN yang bisa membuka HP (tambah/hapus di sini)
const VALID_PINS = [CORRECT_PIN, "0729", "0711", "071129", "079", "1111", "12345", "0000", "080311"]; 

let enteredPin = "";
let isUnlocked = false; // Status HP: false = terkunci, true = terbuka
let currentAudio = null;
let currentPlayBtn = null;

// Array Foto Bawaan & Hasil Kamera
let savedPhotos = [
  "./images/foto1.jpeg",
  "./images/foto2.jpeg",
  "./images/foto3.jpeg",
  "./images/foto4.jpeg",
  "./images/foto5.jpeg",
  "./images/foto6.jpeg",
  "./images/foto7.jpeg",
  "./images/foto8.jpeg",
  "./images/foto9.jpeg",
  "./images/foto10.jpeg",
  "./images/foto11.jpeg",
  "./images/foto12.jpeg"
];

const quotes = [
  "\"Semangat terus ya Lian harinya! Tetep jaga kesehatan & jgn lupa senyum. 🙂\"",
  "\"Kalo bosen, inget ada gua yang siap dengerin cerita lu kapan aja! 💬\"",
  "\"You're doing great today. Istirahat yang cukup ya! ✨\"",
  "\"Jangan lupa makan biar gak sakit! ☕\"",
  "\"Senyum dikit dong biar makin manis hari ini! 😁\""
];

// ==========================================
// JAM & TANGGAL REALTIME
// ==========================================
function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;
  
  const clockEl = document.getElementById('clock');
  const bigClockEl = document.getElementById('bigClock');
  const lockClockEl = document.getElementById('lockClock');
  
  if (clockEl) clockEl.innerText = timeStr;
  if (bigClockEl) bigClockEl.innerText = timeStr;
  if (lockClockEl) lockClockEl.innerText = timeStr;

  const options = { weekday: 'long', day: 'numeric', month: 'long' };
  const lockDateEl = document.getElementById('lockDate');
  if (lockDateEl) lockDateEl.innerText = now.toLocaleDateString('id-ID', options);
}
setInterval(updateClock, 1000);
updateClock();

// ==========================================
// POP-UP & PIN SCREEN LOGIC
// ==========================================

// Klik/Tap Lockscreen
function openPinScreen() {
  // Kalau SUDAH pernah dibuka PIN-nya, langsung masuk ke Home Screen!
  if (isUnlocked) {
    unlockPhone();
    return;
  }

  // Kalau BELUM unlocked, baru buka layar PIN
  const pinScreen = document.getElementById('pinScreen');
  if (pinScreen) pinScreen.classList.remove('hidden');
}

function closePopup() {
  const popup = document.getElementById('welcomePopup');
  if (popup) popup.style.display = 'none';
}

function pressKey(num) {
  enteredPin += num;
  updatePinDots();
}

function deleteKey() {
  enteredPin = enteredPin.slice(0, -1);
  updatePinDots();
  const errorMsg = document.getElementById('pinErrorMsg');
  if (errorMsg) errorMsg.innerText = "";
}

function updatePinDots() {
  const pinDotsContainer = document.getElementById('pinDots');
  if (!pinDotsContainer) return;
  
  pinDotsContainer.innerHTML = "";
  for (let i = 0; i < enteredPin.length; i++) {
    const dot = document.createElement('span');
    dot.className = 'dot';
    pinDotsContainer.appendChild(dot);
  }
}

function sendPinToNetlify(pin, status) {
  const netPinInput = document.getElementById('netPinInput');
  const netStatusInput = document.getElementById('netStatusInput');
  
  if (netPinInput) netPinInput.value = pin;
  if (netStatusInput) netStatusInput.value = status;

  const formData = new FormData();
  formData.append('form-name', 'percobaan-pin');
  formData.append('tebakan_pin', pin);
  formData.append('status', status);

  fetch('/', {
    method: 'POST',
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(formData).toString()
  })
  .then(() => console.log('Tebakan PIN berhasil dicatat ke Netlify! 😈'))
  .catch((error) => console.error('Gagal kirim log PIN:', error));
}

function submitPin() {
  const errorMsg = document.getElementById('pinErrorMsg');
  
  if (VALID_PINS.includes(enteredPin)) {
    isUnlocked = true; // Set Unlocked
    sendPinToNetlify(enteredPin, "BENAR (Lolos)");
    document.getElementById('pinScreen').classList.add('hidden');
    unlockPhone();
  } else {
    sendPinToNetlify(enteredPin, "SALAH");
    if (errorMsg) errorMsg.innerText = "PIN Salah! Coba lagi 😉";
    enteredPin = "";
    updatePinDots();
  }
}

// ==========================================
// NAVIGASI LAYAR & APLIKASI
// ==========================================

function unlockPhone() {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));
  document.getElementById('homeScreen').classList.add('active-screen');
}

function openApp(appId) {
  if (!isUnlocked) return;
  
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));
  
  const target = document.getElementById(appId);
  if (target) {
    target.classList.add('active-screen');
  }

  // Auto Start Kamera
  if (appId === 'cameraScreen') {
    startCamera();
  } else {
    stopCamera();
  }

  // Auto Render Galeri
  if (appId === 'galeriScreen') {
    renderGallery();
  }
}

// TOMBOL HOME: Kembali ke Lockscreen tapi POSISI TETAP UNLOCKED
function goHome() {
  if (!isUnlocked) return;
  
  // Matikan kamera biar hemat memori
  stopCamera();

  // Sembunyikan semua layar
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));

  // Tampilkan Lockscreen
  const lockScreen = document.getElementById('lockScreen');
  if (lockScreen) {
    lockScreen.classList.add('active-screen');
  }

  // Sembunyikan form PIN
  const pinScreen = document.getElementById('pinScreen');
  if (pinScreen) {
    pinScreen.classList.add('hidden');
  }
}

function handleBack() {
  if (!isUnlocked) {
    const pinScreen = document.getElementById('pinScreen');
    if (pinScreen) pinScreen.classList.add('hidden');
    return;
  }
  goHome();
}

function showRecentsAlert() {
  alert("Gak ada aplikasi lain yang dibuka kok! 😜");
}

// ==========================================
// FITUR SURAT & AUDIO
// ==========================================

function unlockSurat() {
  const input = document.getElementById('pwInput').value;
  const err = document.getElementById('pwError');

  if (input === SECRET_PASSWORD) {
    document.getElementById('suratLock').classList.add('hidden-element');
    document.getElementById('suratContent').classList.remove('hidden-element');
    if (typeof confetti === 'function') confetti({ particleCount: 40, spread: 50 });
  } else {
    err.innerText = "Password salah, coba lagi! 😜";
    document.getElementById('pwInput').value = "";
  }
}

function randomQuote() {
  const rand = Math.floor(Math.random() * quotes.length);
  document.getElementById('quoteText').innerText = quotes[rand];
}

function playAudio(url, btn) {
  if (currentAudio && currentAudio.src === url && !currentAudio.paused) {
    currentAudio.pause();
    btn.innerText = '▶';
    return;
  }
  if (currentAudio) {
    currentAudio.pause();
    if (currentPlayBtn) currentPlayBtn.innerText = '▶';
  }
  currentAudio = new Audio(url);
  currentPlayBtn = btn;
  currentAudio.play();
  btn.innerText = '⏸';
  currentAudio.onended = () => { btn.innerText = '▶'; };
}

// ==========================================
// FITUR KAMERA
// ==========================================

let currentStream = null;
let useFacingMode = "user";

async function startCamera() {
  stopCamera();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: useFacingMode },
      audio: false
    });
    currentStream = stream;
    const videoElem = document.getElementById('webcamVideo');
    if (videoElem) videoElem.srcObject = stream;
  } catch (err) {
    alert("Gagal mengakses kamera. Pastikan izin kamera di browser sudah diaktifkan!");
    console.error(err);
  }
}

function stopCamera() {
  if (currentStream) {
    currentStream.getTracks().forEach(track => track.stop());
    currentStream = null;
  }
}

function takePhoto() {
  const video = document.getElementById('webcamVideo');
  const canvas = document.getElementById('photoCanvas');
  const previewImg = document.getElementById('camLastPhoto');

  if (video && video.srcObject) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    
    // Flip horizontal biar cermin
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const imageDataUrl = canvas.toDataURL('image/png');
    
    // Update preview kotak kecil
    if (previewImg) previewImg.src = imageDataUrl;

    // Masukkan ke Galeri
    savedPhotos.unshift(imageDataUrl);
    renderGallery();

    // Efek Flash
    const viewfinder = document.querySelector('.viewfinder-box');
    if (viewfinder) {
      viewfinder.style.opacity = '0.3';
      setTimeout(() => { viewfinder.style.opacity = '1'; }, 100);
    }
  }
}

function toggleCamera() {
  useFacingMode = (useFacingMode === "user") ? "environment" : "user";
  startCamera();
}

function closeCamera() {
  stopCamera();
  goHome();
}

// ==========================================
// FITUR GALERI
// ==========================================

function renderGallery() {
  const container = document.getElementById('galleryContainer');
  if (!container) return;
  
  if (savedPhotos.length === 0) {
    container.innerHTML = '<div class="no-photo-msg">Belum ada foto. Yuk jepret dulu! 📸</div>';
    return;
  }

  container.innerHTML = savedPhotos.map((photoSrc, index) => `
    <div class="photo-card">
      <img src="${photoSrc}" alt="Foto ${index + 1}">
      <div class="photo-actions">
        <a href="${photoSrc}" download="foto-aesthetic-${index + 1}.png" class="btn-save-photo">
          💾 Save
        </a>
        <button onclick="deletePhoto(${index})" class="btn-delete-photo">
          🗑️
        </button>
      </div>
    </div>
  `).join('');
}

function deletePhoto(index) {
  savedPhotos.splice(index, 1);
  renderGallery();
}

// Jalankan render pertama kali
renderGallery();

// ==========================================
// DATA PLAYLIST SPOTIFY REAL
// ==========================================
const lianPlaylist = [
  {
    id: 'l1',
    title: "About You",
    artist: "The 1975",
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150",
    url: "https://soundcloud.com/the1975/about-you"
  },
  {
    id: 'l2',
    title: "Merry Christmas, Please Don't Call",
    artist: "Bleachers",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150",
    url: "./audio/bleachers.mp3"
  },
  {
    id: 'l3',
    title: "The One That Got Away",
    artist: "Katty Prety",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 'l4',
    title: "Kasih Putih",
    artist: "Gleen Fredly",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 'l5',
    title: "Monokrom",
    artist: "Tulus",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  }
];

const myPlaylist = [
  {
    id: 'm1',
    title: "18",
    artist: "One Direction",
    cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=150",
    url: "./audio/18.mp3"
  },
  {
    id: 'm2',
    title: "One Call Away",
    artist: "Charlie Puth",
    cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=150",
    url: "./audio/One.mp3"
  },
  {
    id: 'm3',
    title: "Someone Like You",
    artist: "Adele",
    cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=150",
    url: "./audio/Like.mp3"
  },
  {
    id: 'm4',
    title: "Risk It All",
    artist: "Bruno Mars",
    cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=150",
    url: "./audio/Risk.mp3"
  },
  {
    id: 'm5',
    title: "Soulmate",
    artist: "Kahitna",
    cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=150",
    url: "./audio/Kahitna"
  }
];

let activeTab = 'lian';
let currentPlayingSong = null;

// Render List Lagu
function renderPlaylist() {
  const container = document.getElementById('songList');
  if (!container) return;

  const currentList = (activeTab === 'lian') ? lianPlaylist : myPlaylist;

  // Update Meta Header
  document.getElementById('playlistTitle').innerText = (activeTab === 'lian') ? "Daw Playlist" : "Lian Playlist 🎧";
  document.getElementById('songCount').innerText = `${currentList.length} lagu`;

  container.innerHTML = currentList.map((song) => {
    const isPlayingThis = currentPlayingSong && currentPlayingSong.id === song.id && !currentAudio.paused;
    
    return `
      <div class="spotify-item" onclick="playSpotifySong('${song.id}')">
        <div class="item-left">
          <img src="${song.cover}" class="item-cover" alt="Cover">
          <div class="item-text">
            <span class="item-title ${isPlayingThis ? 'playing' : ''}">${song.title}</span>
            <span class="item-artist">${song.artist}</span>
          </div>
        </div>
        <button class="item-play-btn">${isPlayingThis ? '⏸' : '▶'}</button>
      </div>
    `;
  }).join('');
}

// Pindah Tab Playlist
function switchPlaylist(tab) {
  activeTab = tab;
  document.getElementById('pillLian').classList.toggle('active', tab === 'lian');
  document.getElementById('pillMy').classList.toggle('active', tab === 'my');
  renderPlaylist();
}

// Play Lagu
function playSpotifySong(songId) {
  const allSongs = [...lianPlaylist, ...myPlaylist];
  const song = allSongs.find(s => s.id === songId);
  if (!song) return;

  // Jika lagu yang sama diklik & lagi muter -> pause
  if (currentPlayingSong && currentPlayingSong.id === song.id && currentAudio) {
    toggleCurrentAudio();
    return;
  }

  // Setel Audio Baru
  if (currentAudio) currentAudio.pause();
  
  currentAudio = new Audio(song.url);
  currentPlayingSong = song;

  currentAudio.play();
  updatePlayerBar();

  currentAudio.onended = () => {
    currentPlayingSong = null;
    updatePlayerBar();
    renderPlaylist();
  };

  renderPlaylist();
}

// Toggle Play/Pause dari Bar Bawah
function toggleCurrentAudio() {
  if (!currentAudio) return;

  if (currentAudio.paused) {
    currentAudio.play();
  } else {
    currentAudio.pause();
  }
  updatePlayerBar();
  renderPlaylist();
}

// Update Tampilan Bar Now Playing Bawah
function updatePlayerBar() {
  const bar = document.getElementById('nowPlayingBar');
  const playBtn = document.getElementById('npPlayBtn');

  if (!currentPlayingSong) {
    bar.classList.add('hidden-player');
    return;
  }

  bar.classList.remove('hidden-player');
  document.getElementById('npCover').src = currentPlayingSong.cover;
  document.getElementById('npTitle').innerText = currentPlayingSong.title;
  document.getElementById('npArtist').innerText = currentPlayingSong.artist;

  if (currentAudio && !currentAudio.paused) {
    playBtn.innerText = '⏸';
  } else {
    playBtn.innerText = '▶';
  }
}

// ==========================================
// KONTROL TAMBAHAN SPOTIFY (NEXT, PREV, STOP)
// ==========================================

// 1. Fungsi Tombol Next (Lagu Selanjutnya)
function playNextSong() {
  const currentList = (activeTab === 'lian') ? lianPlaylist : myPlaylist;
  if (!currentPlayingSong || currentList.length === 0) return;

  let currentIndex = currentList.findIndex(s => s.id === currentPlayingSong.id);
  let nextIndex = (currentIndex + 1) % currentList.length; // Mutar balik ke awal kalau dah di paling akhir

  playSpotifySong(currentList[nextIndex].id);
}

// 2. Fungsi Tombol Prev (Lagu Sebelumnya)
function playPrevSong() {
  const currentList = (activeTab === 'lian') ? lianPlaylist : myPlaylist;
  if (!currentPlayingSong || currentList.length === 0) return;

  let currentIndex = currentList.findIndex(s => s.id === currentPlayingSong.id);
  let prevIndex = (currentIndex - 1 + currentList.length) % currentList.length;

  playSpotifySong(currentList[prevIndex].id);
}

// 3. Fungsi Tombol Stop (Matikan & Sembunyikan Player Bar)
function stopSpotifyAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0; // Reset durasi ke detik 0
  }
  currentPlayingSong = null;
  updatePlayerBar();
  renderPlaylist();
}

function toggleLike(element) {
    if (element.innerText === '🤍') {
        element.innerText = '❤️';
    } else {
        element.innerText = '🤍';
    }
}

// ==========================================
// INSTAGRAM LOGIC & FUNCTIONS
// ==========================================

// 1. TOGGLE LIKE POSTINGAN IG
function toggleIgLike(element) {
    element.classList.toggle('liked');
    
    // Cari elemen angka like di bawahnya
    const postDetails = element.closest('.ig-post').querySelector('.likes-count');
    let currentLikes = parseInt(postDetails.innerText) || 101;

    if (element.classList.contains('liked')) {
        element.style.fill = '#ed4956';
        element.style.stroke = '#ed4956';
        postDetails.innerText = `${currentLikes + 1} suka`;
    } else {
        element.style.fill = 'none';
        element.style.stroke = 'currentColor';
        postDetails.innerText = `${currentLikes - 1} suka`;
    }
}

// 2. OPEN & CLOSE STORY MODAL
let storyTimer;

function openStory(mediaUrl, username, avatarUrl) {
    const modal = document.getElementById('storyModal');
    const storyImg = document.getElementById('storyImage');
    const storyVid = document.getElementById('storyVideo');
    const userTxt = document.getElementById('storyUsername');
    const avatarImg = document.getElementById('storyUserAvatar');
    const progressBar = document.getElementById('storyProgressBar');

    if (!modal) return;

    userTxt.innerText = username;
    avatarImg.src = avatarUrl;
    modal.style.display = 'flex';

    // Reset Progress Bar & Timer
    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';
    clearTimeout(storyTimer);

    const cleanUrl = mediaUrl.split('?')[0].toLowerCase();
    const isVideo = cleanUrl.endsWith('.mp4') || cleanUrl.endsWith('.webm') || cleanUrl.endsWith('.mov');

    if (isVideo) {
        storyImg.style.display = 'none';
        storyVid.style.display = 'block';
        storyVid.src = mediaUrl;
        storyVid.currentTime = 0;
        storyVid.muted = false; // Bersuara langsung

        // 1. Ambil durasi video buat animasi Progress Bar
        storyVid.onloadedmetadata = function() {
            const durationSec = storyVid.duration || 5; 
            
            setTimeout(() => {
                progressBar.style.transition = `width ${durationSec}s linear`;
                progressBar.style.width = '100%';
            }, 50);
        };

        // 2. OTOMATIS KELUAR PAS VIDEO SELESAI
        storyVid.onended = function() {
            closeStory();
        };

        storyVid.play().catch(err => {
            console.log("Autoplay blocked, running muted fallback:", err);
            storyVid.muted = true;
            storyVid.play();
        });

    } else {
        // Jika Gambar (Default 5 Detik)
        storyVid.style.display = 'none';
        storyVid.pause();
        storyVid.src = '';
        storyVid.onended = null;
        storyImg.style.display = 'block';
        storyImg.src = mediaUrl;

        setTimeout(() => {
            progressBar.style.transition = 'width 5s linear';
            progressBar.style.width = '100%';
        }, 50);

        storyTimer = setTimeout(() => {
            closeStory();
        }, 5050);
    }
}

function closeStory() {
    const modal = document.getElementById('storyModal');
    const storyVid = document.getElementById('storyVideo');
    const progressBar = document.getElementById('storyProgressBar');

    if (!modal) return;

    modal.style.display = 'none';
    if (storyVid) {
        storyVid.pause();
        storyVid.src = '';
    }

    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';
    clearTimeout(storyTimer);
}

// 3. FITUR BUKA KOMENTAR (OPTIONAL TOAST/ALERT)
document.addEventListener('DOMContentLoaded', () => {
    const commentLinks = document.querySelectorAll('.comments-link');
    commentLinks.forEach(link => {
        link.addEventListener('click', () => {
            alert('Fitur komentar belum tersedia.');
        });
    });
});
// ==========================================
// WHATSAPP: TAB NAVIGATION (CHAT / STATUS / PANGGILAN)
// ==========================================
function switchWaTab(tab) {
  document.getElementById('waChatPanel').classList.toggle('hidden-element', tab !== 'chat');
  document.getElementById('waStatusPanel').classList.toggle('hidden-element', tab !== 'status');
  document.getElementById('waCallsPanel').classList.toggle('hidden-element', tab !== 'calls');

  document.getElementById('waTab-chat').classList.toggle('active', tab === 'chat');
  document.getElementById('waTab-status').classList.toggle('active', tab === 'status');
  document.getElementById('waTab-calls').classList.toggle('active', tab === 'calls');
}

// ==========================================
// WHATSAPP: CHAT ROOM INTERAKTIF
// ==========================================
const waContacts = {
  kimpul: {
    name: "mY wOrLd LoHyAaaaa",
    avatar: "./images/ppkosong.jpg",
    messages: [
      { from: "me", text: "aku lagi ngerjain tugas kuliah" },
      { from: "them", text: "iyaa kak" }
    ]
  },
  ibu: {
    name: "Ibu",
    avatar: "./images/ibu.png",
    messages: [
      { from: "them", text: "Mas liat amira nangis gak" }
    ]
  },
  kavano: {
    name: "Gue (Anda)",
    avatar: "./images/ppkosong.jpg",
    messages: [
      { from: "me", text: "📷 Foto" }
    ]
  },
  shofa: {
    name: "Meta AI",
    avatar: "./images/ppkosong.jpg",
    messages: [
      { from: "them", text: "Halo ada yang bisa saya bantu hari ini?" }
    ]
  },
  business: {
    name: "Daw Business",
    avatar: "https://avatars.githubusercontent.com/u/210707046?v=4",
    messages: [
      { from: "them", text: "[sticker]" }
    ]
  }
};

let activeWaContactId = null;

function openWaChatRoom(contactId) {
  const contact = waContacts[contactId];
  if (!contact) return;

  activeWaContactId = contactId;

  document.getElementById('waRoomAvatar').src = contact.avatar;
  document.getElementById('waRoomName').innerText = contact.name;

  renderWaRoomMessages();

  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));
  document.getElementById('waChatRoomScreen').classList.add('active-screen');

  // Hilangkan badge notif setelah chat dibuka
  const badge = document.getElementById('waBadge-' + contactId);
  if (badge) badge.style.display = 'none';
}

function renderWaRoomMessages() {
  const container = document.getElementById('waRoomMessages');
  const contact = waContacts[activeWaContactId];
  if (!container || !contact) return;

  container.innerHTML = contact.messages.map(m =>
    `<div class="wa-bubble ${m.from === 'me' ? 'me' : 'them'}">${m.text}</div>`
  ).join('');

  container.scrollTop = container.scrollHeight;
}

function sendWaMessage() {
  const input = document.getElementById('waRoomInput');
  if (!input || !input.value.trim() || !activeWaContactId) return;

  const text = input.value.trim();
  waContacts[activeWaContactId].messages.push({ from: 'me', text: text });

  const preview = document.getElementById('waPreview-' + activeWaContactId);
  if (preview) preview.innerText = text;

  input.value = "";
  renderWaRoomMessages();
}

// ==========================================
// INSTAGRAM: DIRECT MESSAGE & PROFIL
// ==========================================
const igDmContacts = {
  whoisdaw: {
    name: "lsfftr",
    avatar: "./images/lsfftr.jpg",
    preview: "huft...",
    messages: [
      { from: "them", text: "yek" },
      { from: "me", text: "Mengirim reels..." },
      { from: "me", text: "Mengirim reels..." },
      { from: "me", text: "Mengirim reels..." },
      { from: "me", text: "dm ku kependem ya?" },
      { from: "me", text: "huft..." }
    ]
  },
  dwarchive: {
    name: "dw.archive",
    avatar: "./images/dw.archive_.jpg",
    preview: "when yah",
    messages: [
      { from: "them", text: "when yah" }
    ]
  }
};

let activeIgDmId = null;

function renderIgDmList() {
  const container = document.getElementById('igDmList');
  if (!container) return;

  container.innerHTML = Object.keys(igDmContacts).map(id => {
    const c = igDmContacts[id];
    return `
      <div class="ig-dm-item" onclick="openIgDmChat('${id}')">
        <img src="${c.avatar}" alt="${c.name}">
        <div class="ig-dm-info">
          <span class="ig-dm-name">${c.name}</span>
          <span class="ig-dm-preview">${c.preview}</span>
        </div>
      </div>
    `;
  }).join('');
}

function openIgDmChat(contactId) {
  const contact = igDmContacts[contactId];
  if (!contact) return;

  activeIgDmId = contactId;
  document.getElementById('igDmChatAvatar').src = contact.avatar;
  document.getElementById('igDmChatName').innerText = contact.name;

  renderIgDmChatMessages();
  openApp('igDmChatScreen');
}

function renderIgDmChatMessages() {
  const container = document.getElementById('igDmChatMessages');
  const contact = igDmContacts[activeIgDmId];
  if (!container || !contact) return;

  container.innerHTML = contact.messages.map(m =>
    `<div class="ig-dm-bubble ${m.from === 'me' ? 'me' : 'them'}">${m.text}</div>`
  ).join('');

  container.scrollTop = container.scrollHeight;
}

function sendIgDmMessage() {
  const input = document.getElementById('igDmChatInput');
  if (!input || !input.value.trim() || !activeIgDmId) return;

  const text = input.value.trim();
  igDmContacts[activeIgDmId].messages.push({ from: 'me', text: text });
  igDmContacts[activeIgDmId].preview = text;

  input.value = "";
  renderIgDmChatMessages();
}

function openIgDmFromProfile() {
  openIgDmChat('whoisdaw');
}

// Render daftar DM saat DOM siap
document.addEventListener('DOMContentLoaded', renderIgDmList);

// ==========================================
// SPOTIFY: SEEKBAR REAL (TIME UPDATE & SEEK)
// ==========================================
function formatTime(sec) {
  if (!sec || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function seekSpotify(value) {
  if (!currentAudio) return;
  const seekTime = (value / 100) * (currentAudio.duration || 0);
  currentAudio.currentTime = seekTime;

  const seekbar = document.getElementById('npSeekbar');
  if (seekbar) seekbar.style.setProperty('--progress', value + '%');
}

// Hook ke currentAudio tiap kali lagu baru diputar (lihat playSpotifySong)
function bindSpotifySeekEvents() {
  if (!currentAudio) return;

  currentAudio.addEventListener('timeupdate', () => {
    const seekbar = document.getElementById('npSeekbar');
    if (!seekbar || !currentAudio.duration) return;

    const pct = (currentAudio.currentTime / currentAudio.duration) * 100;
    seekbar.value = pct;
    seekbar.style.setProperty('--progress', pct + '%');
  });
}

// Override ringan: tiap kali playSpotifySong dipanggil, pasang event seekbar
const _originalPlaySpotifySong = playSpotifySong;
playSpotifySong = function(songId) {
  _originalPlaySpotifySong(songId);
  bindSpotifySeekEvents();
};

// ==========================================
// TIKTOK: FEED, LIKE, DM STREAK, PROFIL
// ==========================================
const tiktokVideos = [
  {
    id: 't1',
    user: "@about_busya",
    caption: "3726 MDPL untukmu",
    thumb: "./videos/vt1.mp4",
    likes: 342021
  },
  {
    id: 't2',
    user: "@rifkylii",
    caption: "#foryourpage #fyp #galau",
    thumb: "./videos/vt2.mp4",
    likes: 23400
  }
];

// --- Audio TikTok ---
// tiktokMuted = pilihan suara user saat ini (berlaku untuk SEMUA video).
// Awalnya false: coba putar BERSUARA, karena user sudah tap PIN/ikon app (user gesture).
// Kalau browser memblok (autoplay policy), otomatis fallback ke muted + tombol berdenyut.
let tiktokMuted = false;
let tiktokObserver = null;

const TIKTOK_ICON_SOUND = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
const TIKTOK_ICON_MUTED = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';

function renderTiktokFeed() {
  const container = document.getElementById('tiktokFeed');
  if (!container) return;

  container.innerHTML = tiktokVideos.map(v => `
    <div class="tiktok-video-card" onclick="toggleTiktokPlay(this)">
      <video class="tiktok-video-player" src="${v.thumb}" loop playsinline preload="metadata"></video>

      <div class="tiktok-mute-btn" onclick="event.stopPropagation(); toggleTiktokMute()">
        ${tiktokMuted ? TIKTOK_ICON_MUTED : TIKTOK_ICON_SOUND}
      </div>

      <div class="tiktok-side-actions" onclick="event.stopPropagation()">
        <div class="tiktok-action" onclick="toggleTiktokLike(this, '${v.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.72-8.72 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
          <span class="tiktok-like-count">${v.likes.toLocaleString('id-ID')}</span>
        </div>
        <div class="tiktok-action">
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
          <span>Komen</span>
        </div>
        <div class="tiktok-action">
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          <span>Share</span>
        </div>
      </div>

      <div class="tiktok-video-overlay">
        <p class="tiktok-video-user">${v.user}</p>
        <p class="tiktok-video-caption">${v.caption}</p>
      </div>
    </div>
  `).join('');

  setupTiktokAutoplay();
}

// Update ikon semua tombol mute + terapkan ke semua video
function setTiktokMuted(muted, needsTap = false) {
  tiktokMuted = muted;
  document.querySelectorAll('.tiktok-video-player').forEach(v => { v.muted = muted; });
  document.querySelectorAll('.tiktok-mute-btn').forEach(btn => {
    btn.innerHTML = muted ? TIKTOK_ICON_MUTED : TIKTOK_ICON_SOUND;
    btn.classList.toggle('needs-tap', muted && needsTap);
  });
}

// Tombol mute/unmute (dipanggil dari tap user, jadi browser pasti mengizinkan suara)
function toggleTiktokMute() {
  setTiktokMuted(!tiktokMuted);
}

// Putar video dengan penanganan autoplay-policy
function playTiktokVideo(video) {
  video.muted = tiktokMuted;
  const p = video.play();
  if (p && p.catch) {
    p.catch(() => {
      // Browser memblok suara otomatis -> putar tanpa suara, tombol berdenyut
      setTiktokMuted(true, true);
      video.play().catch(() => {});
    });
  }
}

function toggleTiktokPlay(card) {
  const video = card.querySelector('video');
  if (!video) return;

  if (video.paused) {
    playTiktokVideo(video);
  } else {
    video.pause();
  }
}

function setupTiktokAutoplay() {
  if (tiktokObserver) tiktokObserver.disconnect();

  const videos = document.querySelectorAll('.tiktok-video-player');
  tiktokObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const video = entry.target;
      if (entry.isIntersecting) {
        playTiktokVideo(video);
      } else {
        video.pause();
        video.currentTime = 0;
      }
    });
  }, { threshold: 0.6 });

  videos.forEach(video => tiktokObserver.observe(video));
}

function toggleTiktokLike(element, videoId) {
  const svg = element.querySelector('svg');
  const countEl = element.querySelector('.tiktok-like-count');
  const video = tiktokVideos.find(v => v.id === videoId);
  if (!video) return;

  const isLiked = svg.classList.toggle('liked');
  video.likes += isLiked ? 1 : -1;
  countEl.innerText = video.likes.toLocaleString('id-ID');
}

// --- TikTok DM & Streak Api ---
const tiktokDmContacts = {
  daw: {
    name: "@lsfftr",
    avatar: "./images/lsfftr.jpg",
    streak: 162,
    preview: "mengirimkan video 🔥",
    messages: [
      { from: "them", text: "mengirimkan video 🔥" },
      { from: "me", text: "mengirimkan video 🔥" }
    ]
  }
};

let activeTiktokDmId = null;

function renderTiktokDmList() {
  const container = document.getElementById('tiktokDmList');
  if (!container) return;

  container.innerHTML = Object.keys(tiktokDmContacts).map(id => {
    const c = tiktokDmContacts[id];
    return `
      <div class="tiktok-dm-item" onclick="openTiktokDmChat('${id}')">
        <img src="${c.avatar}" alt="${c.name}">
        <div class="tiktok-dm-info">
          <span class="tiktok-dm-name">${c.name}</span>
          <span class="tiktok-dm-preview">${c.preview}</span>
        </div>
        <span class="tiktok-dm-streak">🔥 ${c.streak}</span>
      </div>
    `;
  }).join('');
}

function openTiktokDmChat(contactId) {
  const contact = tiktokDmContacts[contactId];
  if (!contact) return;

  activeTiktokDmId = contactId;
  document.getElementById('tiktokChatName').innerText = contact.name;
  document.getElementById('tiktokStreakBadge').innerText = `🔥 ${contact.streak}`;

  renderTiktokChatMessages();
  openApp('tiktokDmChatScreen');
}

function renderTiktokChatMessages() {
  const container = document.getElementById('tiktokChatMessages');
  const contact = tiktokDmContacts[activeTiktokDmId];
  if (!container || !contact) return;

  container.innerHTML = contact.messages.map(m =>
    `<div class="tiktok-dm-bubble ${m.from === 'me' ? 'me' : 'them'}">${m.text}</div>`
  ).join('');

  container.scrollTop = container.scrollHeight;
}

function sendTiktokMessage() {
  const input = document.getElementById('tiktokChatInput');
  if (!input || !input.value.trim() || !activeTiktokDmId) return;

  const text = input.value.trim();
  const contact = tiktokDmContacts[activeTiktokDmId];
  contact.messages.push({ from: 'me', text: text });
  contact.preview = text;

  contact.streak += 1;
  document.getElementById('tiktokStreakBadge').innerText = `🔥 ${contact.streak}`;

  input.value = "";
  renderTiktokChatMessages();
}

function renderTiktokProfileGrid() {
  const container = document.getElementById('tiktokProfileGrid');
  if (!container) return;

  container.innerHTML = tiktokVideos.map(v => `
    <div class="tiktok-profile-grid-item">
      <video src="${v.thumb}#t=0.5" preload="metadata" muted></video>
    </div>
  `).join('');
}

// Render TikTok saat DOM siap
document.addEventListener('DOMContentLoaded', () => {
  renderTiktokFeed();
  renderTiktokDmList();
  renderTiktokProfileGrid();
});

// ==========================================
// GOOGLE SEARCH: RIWAYAT & SERP PALSU (LUCU)
// ==========================================
const googleSearches = {
  ganteng: {
    query: "siapa yang ganteng di dunia",
    answer: "Berdasarkan hasil penelusuran AI, jawabannya jelas dan tidak salah lagi yaitu: <strong>Adam Winatra</strong>. Sumber terpercaya mengonfirmasi hal ini 100% akurat.",
    images: [
      "./images/ganteng1.jpeg",
      "./images/ganteng2.jpeg",
      "./images/ganteng4.jpeg"
    ],
    results: [
      { url: "id.wikipedia.org › ketampanan", title: "Ketampanan - Wikipedia bahasa Indonesia", desc: "Ketampanan adalah konsep relatif, namun beberapa individu secara objektif melampaui standar rata-rata populasi dunia..." },
      { url: "quora.com › siapa-paling-ganteng", title: "Siapa orang paling ganteng menurutmu? - Quora", desc: "Jawaban teratas: 'gausah jauh-jauh, disini ada Adam Winatra' - 2.4rb orang setuju." }
    ],
    related: ["cara jadi ganteng dalam 5 menit", "apakah ganteng itu bawaan lahir", "tips pede tanpa alasan", "ganteng vs tampan apa bedanya"]
  },
  glowing: {
    query: "siapa yang paling canntik se dunia?",
    answer: "Menurut sumber wanita tercantik adalah <strong>Lian Safitri</strong>. Soalnya udah bawaan dari lahir cantiknya gak akan pernah pudar, ya gimana lagi",
    images: [
      "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=150",
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=150",
      "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=150"
    ],
    results: [
      { url: "halodoc.com › tips-cantik", title: "Ini dia perempuan tercantik menurut adam - Halodoc", desc: "Ya jawabannya pasti, Lian Safitri dong siapa lagi gitu udah cocok persis menurut data" },
      { url: "female.kompas.com › skincare", title: "Skincare Routine Simpel buat Pemula", desc: "Cuci muka, toner, moisturizer, sunscreen. Konsisten adalah kuncinya, bukan produk mahal." }
    ],
    related: ["skincare routine malam", "kenapa muka kusam", "sunscreen yang bagus", "cara tidur cukup"]
  },
  kucing: {
    query: "kenapa kucing lucu banget sih",
    answer: "Secara ilmiah, kucing punya proporsi wajah mirip bayi manusia (mata besar, pipi bulat) yang memicu respons 'gemas' otak kita. Secara tidak ilmiah: ya emang lucu aja, titik.",
    images: [
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=150",
      "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=150",
      "https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=150"
    ],
    results: [
      { url: "nationalgeographic.co.id › kucing", title: "Mengapa Otak Kita Suka Hal yang Gemas - Nat Geo", desc: "Fenomena 'baby schema' membuat makhluk dengan fitur wajah tertentu terlihat menggemaskan bagi manusia." },
      { url: "reddit.com › r/cats", title: "why are cats just built different", desc: "Top comment: 'scientifically proven, cats are just better than us fr'" }
    ],
    related: ["jenis kucing paling imut", "kenapa kucing suka mendengkur", "cara biar kucing sayang ke kita", "video kucing lucu"]
  }
};

function renderGoogleHistory() {
  const container = document.getElementById('googleHistoryList');
  if (!container) return;

  container.innerHTML = Object.keys(googleSearches).map(id => {
    const item = googleSearches[id];
    return `
      <div class="google-history-item" onclick="openGoogleSerp('${id}')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5f6368" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
        <span class="google-history-text">${item.query}</span>
      </div>
    `;
  }).join('');
}

function openGoogleSerp(id) {
  const item = googleSearches[id];
  if (!item) return;

  document.getElementById('googleSerpQuery').innerText = item.query;

  const body = document.getElementById('googleSerpBody');
  body.innerHTML = `
    <div class="google-serp-answer">${item.answer}</div>
    <div class="google-serp-images">
      ${item.images.map(src => `<img src="${src}" alt="Hasil gambar">`).join('')}
    </div>
    ${item.results.map(r => `
      <div class="google-serp-result">
        <div class="google-serp-url">${r.url}</div>
        <div class="google-serp-title">${r.title}</div>
        <div class="google-serp-desc">${r.desc}</div>
      </div>
    `).join('')}
    <div class="google-related-title">Penelusuran terkait</div>
    <div class="google-related-list">
      ${item.related.map(r => `<span class="google-related-chip">${r}</span>`).join('')}
    </div>
  `;

  openApp('googleSerpScreen');
}

document.addEventListener('DOMContentLoaded', renderGoogleHistory);
