const island = document.getElementById('island');
const sensor = document.getElementById('sensor');

const faceClock = document.getElementById('faceClock');
const faceEyes = document.getElementById('faceEyes');
const robotEyes = document.getElementById('robotEyes');
const greetingBubble = document.getElementById('greetingBubble');
const greetingTitle = document.getElementById('greetingTitle');
const greetingSub = document.getElementById('greetingSub');
const islandEdgeRing = document.getElementById('islandEdgeRing');
const edgeRingTrack = document.getElementById('edgeRingTrack');
const edgeRingFill = document.getElementById('edgeRingFill');
const clockTime = document.getElementById('clockTime');
const headerClock = document.getElementById('headerClock');

// Tools hub buttons
const toolDownload = document.getElementById('toolDownload');
const toolConvert = document.getElementById('toolConvert');
const toolShelf = document.getElementById('toolShelf');
const toolSend = document.getElementById('toolSend');
const toolClipboard = document.getElementById('toolClipboard');
const toolNotes = document.getElementById('toolNotes');
const toolTimer = document.getElementById('toolTimer');
const toolCapture = document.getElementById('toolCapture');
const toolShelfBadge = document.getElementById('toolShelfBadge');
const toolPeerBadge = document.getElementById('toolPeerBadge');
const toolTodoBadge = document.getElementById('toolTodoBadge');

// Mini media controller
const miniMediaBar = document.getElementById('miniMediaBar');
const mmTitle = document.getElementById('mmTitle');
const btnMediaPrev = document.getElementById('btnMediaPrev');
const btnMediaPlayPause = document.getElementById('btnMediaPlayPause');
const btnMediaNext = document.getElementById('btnMediaNext');

// Clipboard & Capture
const btnCloseClipboard = document.getElementById('btnCloseClipboard');
const btnClipClear = document.getElementById('btnClipClear');
const clipList = document.getElementById('clipList');
const btnCloseCapture = document.getElementById('btnCloseCapture');
const btnTakeScreenshot = document.getElementById('btnTakeScreenshot');
const btnToggleRecord = document.getElementById('btnToggleRecord');
const recCardTitle = document.getElementById('recCardTitle');
const recCardSub = document.getElementById('recCardSub');
const btnPickColor = document.getElementById('btnPickColor');
const captureStatusBar = document.getElementById('captureStatusBar');
const colorSwatch = document.getElementById('colorSwatch');
const captureStatusText = document.getElementById('captureStatusText');
const btnCaptureOpenShelf = document.getElementById('btnCaptureOpenShelf');

// Drop & Shelf
const dropSend = document.getElementById('dropSend');
const dropShelf = document.getElementById('dropShelf');
const sendBoxTitle = document.getElementById('sendBoxTitle');
const sendBoxSub = document.getElementById('sendBoxSub');
const shelfEmptyTrigger = document.getElementById('shelfEmptyTrigger');
const shelfFolderPreview = document.getElementById('shelfFolderPreview');
const folderMiniGrid = document.getElementById('folderMiniGrid');
const folderCountTitle = document.getElementById('folderCountTitle');
const peerStrip = document.getElementById('peerStrip');
const btnCloseDrop = document.getElementById('btnCloseDrop');

const shelfViewTitle = document.getElementById('shelfViewTitle');
const shelfGroupGrid = document.getElementById('shelfGroupGrid');
const btnShelfAdd = document.getElementById('btnShelfAdd');
const btnShelfSendAll = document.getElementById('btnShelfSendAll');
const btnShelfClear = document.getElementById('btnShelfClear');
const btnCloseShelf = document.getElementById('btnCloseShelf');

// Converter
const btnCloseConverter = document.getElementById('btnCloseConverter');
const btnConvPick = document.getElementById('btnConvPick');
const convFileName = document.getElementById('convFileName');
const convFileSub = document.getElementById('convFileSub');
const convTargets = document.getElementById('convTargets');
const convStatusBar = document.getElementById('convStatusBar');
const convStatusText = document.getElementById('convStatusText');
const btnConvOpen = document.getElementById('btnConvOpen');

// Downloader
const btnCloseDownloader = document.getElementById('btnCloseDownloader');
const nowPlayingBar = document.getElementById('nowPlayingBar');
const npTitle = document.getElementById('npTitle');
const btnDownloadPlaying = document.getElementById('btnDownloadPlaying');
const dlUrlInput = document.getElementById('dlUrlInput');
const btnDlPaste = document.getElementById('btnDlPaste');
const dlFmtButtons = Array.from(document.querySelectorAll('.dl-fmt-btn'));
const btnDlStart = document.getElementById('btnDlStart');
const btnDlCancel = document.getElementById('btnDlCancel');
const dlProgressTrack = document.getElementById('dlProgressTrack');
const dlProgressFill = document.getElementById('dlProgressFill');
const dlStatusText = document.getElementById('dlStatusText');
const btnInstallYtDlp = document.getElementById('btnInstallYtDlp');
const btnDlOpen = document.getElementById('btnDlOpen');

// To-Do & Notes & Resolusi 2027
const btnCloseNotes = document.getElementById('btnCloseNotes');
const tabResolusi = document.getElementById('tabResolusi');
const tabTodo = document.getElementById('tabTodo');
const tabNote = document.getElementById('tabNote');
const resolusiPane = document.getElementById('resolusiPane');
const btnResHoliday = document.getElementById('btnResHoliday');
const btnResSync = document.getElementById('btnResSync');
const btnResWeb = document.getElementById('btnResWeb');
const resDonutGreen = document.getElementById('resDonutGreen');
const resDonutRed = document.getElementById('resDonutRed');
const resDonutPct = document.getElementById('resDonutPct');
const resDateTitle = document.getElementById('resDateTitle');
const resHolidayChip = document.getElementById('resHolidayChip');
const resCountOk = document.getElementById('resCountOk');
const resCountFail = document.getElementById('resCountFail');
const resCountPend = document.getElementById('resCountPend');
const resSyncStatus = document.getElementById('resSyncStatus');
const resList = document.getElementById('resList');
const todoPane = document.getElementById('todoPane');
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const todoSummary = document.getElementById('todoSummary');
const btnTodoClearDone = document.getElementById('btnTodoClearDone');
const btnNoteCopy = document.getElementById('btnNoteCopy');
const btnNoteClear = document.getElementById('btnNoteClear');
const noteTextarea = document.getElementById('noteTextarea');

// Pomodoro Timer
const btnCloseTimer = document.getElementById('btnCloseTimer');
const pomoSessionText = document.getElementById('pomoSessionText');
const pomoModeButtons = Array.from(document.querySelectorAll('.pomo-mode-btn'));
const pomoDots = Array.from(document.querySelectorAll('.pomo-dot'));
const timerDisplay = document.getElementById('timerDisplay');
const timerPresetButtons = Array.from(document.querySelectorAll('.timer-preset'));
const btnTimerToggle = document.getElementById('btnTimerToggle');
const btnTimerSkip = document.getElementById('btnTimerSkip');
const btnTimerReset = document.getElementById('btnTimerReset');

// Header / Settings
const btnRefresh = document.getElementById('btnRefresh');
const btnDownloads = document.getElementById('btnDownloads');
const btnSettings = document.getElementById('btnSettings');
const btnCloseSettings = document.getElementById('btnCloseSettings');
const chkAutoStart = document.getElementById('chkAutoStart');
const chkSleepEnabled = document.getElementById('chkSleepEnabled');
const inputSleepStart = document.getElementById('inputSleepStart');
const inputSleepEnd = document.getElementById('inputSleepEnd');
const inputUiScale = document.getElementById('inputUiScale');
const uiScaleValue = document.getElementById('uiScaleValue');
const inputPillHeight = document.getElementById('inputPillHeight');
const pillHeightValue = document.getElementById('pillHeightValue');
const chkDockInTopBar = document.getElementById('chkDockInTopBar');
const chkGreetingEnabled = document.getElementById('chkGreetingEnabled');
const inputNickname = document.getElementById('inputNickname');
const btnSaveNickname = document.getElementById('btnSaveNickname');
const btnTestGreeting = document.getElementById('btnTestGreeting');
const chkIdleMoodsEnabled = document.getElementById('chkIdleMoodsEnabled');
const chkAutoUpdate = document.getElementById('chkAutoUpdate');
const updateStatusText = document.getElementById('updateStatusText');
const updateDetailText = document.getElementById('updateDetailText');
const btnCheckUpdate = document.getElementById('btnCheckUpdate');
const btnInstallUpdate = document.getElementById('btnInstallUpdate');
const inputAlias = document.getElementById('inputAlias');
const btnSaveAlias = document.getElementById('btnSaveAlias');
const segButtons = Array.from(document.querySelectorAll('.seg-btn[data-mode]'));
const intervalButtons = Array.from(document.querySelectorAll('.interval-btn[data-interval]'));

// Picker / Incoming / Progress / Result
const pickerSummary = document.getElementById('pickerSummary');
const pickerList = document.getElementById('pickerList');
const btnCancelPick = document.getElementById('btnCancelPick');
const incomingSender = document.getElementById('incomingSender');
const incomingFile = document.getElementById('incomingFile');
const incomingSize = document.getElementById('incomingSize');
const btnDecline = document.getElementById('btnDecline');
const btnAccept = document.getElementById('btnAccept');
const btnAcceptTrust = document.getElementById('btnAcceptTrust');
const trustedPeersList = document.getElementById('trustedPeersList');
const progressTitle = document.getElementById('progressTitle');
const progressDetail = document.getElementById('progressDetail');
const progressPct = document.getElementById('progressPct');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const progressSpeed = document.getElementById('progressSpeed');
const btnCancelTransfer = document.getElementById('btnCancelTransfer');
const resultEyes = document.getElementById('resultEyes');
const resultTitle = document.getElementById('resultTitle');
const resultDetail = document.getElementById('resultDetail');
const btnResultFolder = document.getElementById('btnResultFolder');
const btnResultClose = document.getElementById('btnResultClose');

// State
let uiState = 'collapsed';
let peers = [];
let shelfFiles = [];
let clipboardItems = [];
let hasActiveMedia = false;
let batteryFlashText = '';
let batteryFlashTimer = null;
let settings = {
  autoStart: false,
  compactMode: 'auto',
  clockInterval: '1m',
  sleepEnabled: true,
  sleepStartHour: 22,
  sleepEndHour: 6,
  uiScale: 100,
  pillHeight: 34,
  dockInTopBar: true,
  userNickname: 'Tuan',
  greetingEnabled: true,
  idleMoodsEnabled: true,
  autoUpdateEnabled: true,
  alias: ''
};
let pendingUpdateInfo = null;
const IDLE_MOODS = [
  'mood-bored',
  'mood-chill',
  'mood-curious',
  'mood-sad',
  'mood-angry',
  'mood-surprised',
  'mood-wink'
];
let isGreetingActive = false;
let greetingTimers = [];
let lastGreetingIdx = -1;
let activeIdleMood = '';
let lastIdleMood = '';
let idleMoodTimer = null;
let showingEyes = true;
let lastClockMinute = new Date().getMinutes();
let clockFlashTimer = null;
let cursorTrackingActive = false;
let lastCursorToggle = Date.now();
let pendingDropFiles = [];
let currentIncomingRequestId = null;
let currentIncomingSender = null;
let trustedPeers = [];
let collapseTimer = null;
let collapseScheduled = false;
let resultTimer = null;
let shapeTimer = null;
let isPointerInside = false;
let isDraggingFile = false;
let isGhostPassThrough = false;
let hostPlatform = 'win32';
let lastDraggedShelfPath = null;

// Tools state
let convFilePath = '';
let lastConvOutput = '';
let dlFormat = 'mp4';
let lastDlOutput = '';
let detectedPlayingQuery = '';
let isDownloadingActive = false;
let isRecordingActive = false;
let mediaRecorder = null;
let recordedChunks = [];
let recordStream = null;
let recordSeconds = 0;
let recordTickTimer = null;
let noteSaveTimer = null;

// To-Do & Pomodoro & Resolusi 2027 state
let todoItems = [];
let resolusiData = {};
let activeNotesTab = 'resolusi';
const POMO_DURATIONS = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
let pomoMode = 'focus';
let pomoCompletedFocus = 0;
let timerDurationSec = POMO_DURATIONS.focus;
let timerRemainingSec = POMO_DURATIONS.focus;
let timerRunning = false;
let timerTickHandle = null;

const VIEW_IDS = {
  collapsed: 'viewCollapsed',
  tools: 'viewTools',
  drop: 'viewDrop',
  shelf: 'viewShelf',
  clipboard: 'viewClipboard',
  capture: 'viewCapture',
  converter: 'viewConverter',
  downloader: 'viewDownloader',
  notes: 'viewNotes',
  timer: 'viewTimer',
  settings: 'viewSettings',
  picker: 'viewPicker',
  incoming: 'viewIncoming',
  progress: 'viewProgress',
  result: 'viewResult'
};

const SHAPES = {
  collapsed: { x: 172, y: 2, width: 116, height: 38 },
  tools: { x: 68, y: 2, width: 324, height: 164 },
  toolsMedia: { x: 68, y: 2, width: 324, height: 206 },
  drop: { x: 12, y: 2, width: 436, height: 220 },
  shelf: { x: 12, y: 2, width: 436, height: 290 },
  clipboard: { x: 12, y: 2, width: 436, height: 274 },
  capture: { x: 12, y: 2, width: 436, height: 218 },
  converter: { x: 12, y: 2, width: 436, height: 262 },
  downloader: { x: 12, y: 2, width: 436, height: 280 },
  notes: { x: 12, y: 2, width: 436, height: 274 },
  timer: { x: 12, y: 2, width: 436, height: 250 },
  settings: { x: 12, y: 2, width: 436, height: 310 },
  picker: { x: 12, y: 2, width: 436, height: 230 },
  incoming: { x: 12, y: 2, width: 436, height: 120 },
  progress: { x: 12, y: 2, width: 436, height: 120 },
  result: { x: 12, y: 2, width: 436, height: 90 }
};

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function fileExtBadge(fileName) {
  const idx = (fileName || '').lastIndexOf('.');
  if (idx <= 0 || idx === fileName.length - 1) return 'FILE';
  return fileName.slice(idx + 1, idx + 5).toUpperCase();
}

function formatTimer(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function isSleepTimeNow() {
  if (!settings.sleepEnabled) return false;
  const hour = new Date().getHours();
  const start = Number.isFinite(Number(settings.sleepStartHour)) ? Number(settings.sleepStartHour) : 22;
  const end = Number.isFinite(Number(settings.sleepEndHour)) ? Number(settings.sleepEndHour) : 6;
  if (start === end) return false;
  return start > end ? (hour >= start || hour < end) : (hour >= start && hour < end);
}

function updateClock() {
  const now = new Date();
  const text = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  clockTime.textContent = batteryFlashText || (isRecordingActive ? formatTimer(recordSeconds) : (timerRunning ? formatTimer(timerRemainingSec) : text));
  headerClock.textContent = text;
  robotEyes.classList.toggle('sleepy', isSleepTimeNow() && !isGreetingActive && !activeIdleMood);

  const currentMin = now.getMinutes();
  if (currentMin !== lastClockMinute) {
    lastClockMinute = currentMin;
    if (settings.compactMode === 'auto' && uiState === 'collapsed' && !timerRunning) {
      if (settings.clockInterval === '1m' || (settings.clockInterval === '5m' && currentMin % 5 === 0)) {
        flashClockBriefly(4500);
      }
    }
  }
}

function setEdgeRingProgress(percent) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  edgeRingFill.style.strokeDashoffset = String(100 - clamped);
}

function applyCompactFace() {
  if (batteryFlashText || isRecordingActive) {
    showingEyes = false;
  } else if (isGreetingActive || isDownloadingActive) {
    showingEyes = true;
  } else if (timerRunning) {
    showingEyes = false;
  } else if (settings.compactMode === 'clock') {
    showingEyes = false;
  } else if (settings.compactMode === 'eyes') {
    showingEyes = true;
  }
  faceClock.classList.toggle('active', !showingEyes);
  faceEyes.classList.toggle('active', showingEyes);
  robotEyes.classList.toggle('downloading', isDownloadingActive && !batteryFlashText && !isRecordingActive);
  if (isDownloadingActive) {
    clearIdleMood();
    robotEyes.classList.remove('blink', 'sleepy', 'nod', 'happy', 'closed');
    robotEyes.style.transform = '';
  }
  island.classList.toggle('is-downloading', isDownloadingActive && !batteryFlashText && !isRecordingActive);
  island.classList.toggle('is-recording', isRecordingActive);
  islandEdgeRing.classList.toggle('active', (isDownloadingActive && !isRecordingActive) || Boolean(batteryFlashText) || timerRunning);
  if (uiState === 'collapsed') {
    updateWindowShapeForState('collapsed');
  }
}

function flashClockBriefly(durationMs = 4500) {
  if (settings.compactMode !== 'auto' || uiState !== 'collapsed' || timerRunning) return;
  clearTimeout(clockFlashTimer);
  showingEyes = false;
  applyCompactFace();
  clockFlashTimer = setTimeout(() => {
    if (settings.compactMode === 'auto' && !timerRunning) {
      showingEyes = true;
      applyCompactFace();
    }
  }, durationMs);
}

function flashHappyEyes() {
  showingEyes = true;
  applyCompactFace();
  robotEyes.classList.add('happy');
  setTimeout(() => {
    robotEyes.classList.remove('happy');
    if (settings.compactMode === 'clock') {
      showingEyes = false;
      applyCompactFace();
    }
  }, 2600);
}

function clearIdleMood() {
  clearTimeout(idleMoodTimer);
  activeIdleMood = '';
  robotEyes.classList.remove(...IDLE_MOODS);
}

function pickGreetingDialog() {
  const name = (settings.userNickname || 'Tuan').trim() || 'Tuan';
  const hour = new Date().getHours();
  let pool;
  if (hour >= 4 && hour < 11) {
    pool = [
      { title: `Halo ${name}, Selamat Pagi`, sub: 'Mau mulai aktivitas apa hari ini?' },
      { title: `Selamat Pagi, ${name}`, sub: 'Semua alat produktivitas sudah siap.' },
      { title: `Pagi ${name}, semangat hari ini`, sub: 'Ada rencana seru apa hari ini?' },
      { title: `Halo ${name}, pagi yang cerah`, sub: 'Aku siap bantu kirim atau olah file.' }
    ];
  } else if (hour >= 11 && hour < 15) {
    pool = [
      { title: `Halo ${name}, Selamat Siang`, sub: 'Ada yang bisa dibantu siang ini?' },
      { title: `Selamat Siang, ${name}`, sub: 'Jangan lupa istirahat sebentar ya.' },
      { title: `Siang ${name}, lanjut produktif`, sub: 'Mau kerjakan apa sekarang?' }
    ];
  } else if (hour >= 15 && hour < 19) {
    pool = [
      { title: `Halo ${name}, Selamat Sore`, sub: 'Mau bereskan apa sore ini?' },
      { title: `Selamat Sore, ${name}`, sub: 'Hampir selesai hari ini, tetap fokus.' },
      { title: `Sore ${name}, masih semangat?`, sub: 'Siap bantu apa pun yang dibutuhkan.' }
    ];
  } else {
    pool = [
      { title: `Halo ${name}, Selamat Malam`, sub: 'Mau apa malam ini?' },
      { title: `Selamat Malam, ${name}`, sub: 'Jangan lupa jaga mata dan istirahat.' },
      { title: `Malam ${name}, masih lembur?`, sub: 'Santai saja, aku temani di atas sini.' }
    ];
  }
  let idx = Math.floor(Math.random() * pool.length);
  if (pool.length > 1 && idx === lastGreetingIdx) idx = (idx + 1) % pool.length;
  lastGreetingIdx = idx;
  return pool[idx];
}

function dismissGreeting() {
  for (const id of greetingTimers) clearTimeout(id);
  greetingTimers = [];
  isGreetingActive = false;
  greetingBubble.classList.remove('visible');
  greetingBubble.setAttribute('aria-hidden', 'true');
  robotEyes.classList.remove('closed', 'happy');
  if (uiState === 'collapsed') {
    applyCompactFace();
    updateWindowShapeForState('collapsed');
  }
}

function playWakeGreeting(force = false) {
  if (!force && (settings.greetingEnabled === false || isDownloadingActive || isRecordingActive || uiState !== 'collapsed')) {
    return;
  }
  dismissGreeting();
  clearIdleMood();
  if (uiState !== 'collapsed') setState('collapsed');

  isGreetingActive = true;
  showingEyes = true;
  robotEyes.style.transform = '';
  robotEyes.classList.remove('sleepy', 'nod', 'blink', 'happy');
  robotEyes.classList.add('closed');
  applyCompactFace();

  const pillH = Math.max(20, Math.min(52, Math.round(Number(settings.pillHeight) || 34)));
  window.fastsend.setWindowShape({ x: 56, y: 2, width: 348, height: pillH + 86 });

  const dialog = pickGreetingDialog();
  greetingTitle.textContent = dialog.title;
  greetingSub.textContent = dialog.sub;

  greetingTimers.push(setTimeout(() => {
    if (!isGreetingActive) return;
    robotEyes.classList.remove('closed');
  }, 420));

  greetingTimers.push(setTimeout(() => {
    if (!isGreetingActive) return;
    robotEyes.classList.add('blink');
  }, 1100));

  greetingTimers.push(setTimeout(() => {
    if (!isGreetingActive) return;
    robotEyes.classList.remove('blink');
  }, 1260));

  greetingTimers.push(setTimeout(() => {
    if (!isGreetingActive) return;
    robotEyes.classList.add('happy');
    greetingBubble.setAttribute('aria-hidden', 'false');
    greetingBubble.classList.add('visible');
  }, 1480));

  greetingTimers.push(setTimeout(() => {
    if (!isGreetingActive) return;
    greetingBubble.classList.remove('visible');
    greetingBubble.setAttribute('aria-hidden', 'true');
    robotEyes.classList.remove('happy');
  }, 6300));

  greetingTimers.push(setTimeout(() => {
    dismissGreeting();
  }, 6850));
}

function startRobotEyesLoop() {
  const scheduleBlink = () => {
    const sleepy = isSleepTimeNow();
    setTimeout(() => {
      if (uiState === 'collapsed' && showingEyes && !isDownloadingActive && !isGreetingActive && !activeIdleMood) {
        robotEyes.classList.add('blink');
        setTimeout(() => robotEyes.classList.remove('blink'), sleepy ? 440 : 150);
      }
      scheduleBlink();
    }, sleepy ? 3400 + Math.random() * 3800 : 2600 + Math.random() * 3400);
  };

  const scheduleGlanceOrNod = () => {
    setTimeout(() => {
      if (uiState === 'collapsed' && showingEyes && !isDownloadingActive && !isGreetingActive && !activeIdleMood && !robotEyes.classList.contains('happy')) {
        if (isSleepTimeNow()) {
          robotEyes.style.transform = '';
          robotEyes.classList.add('nod');
          setTimeout(() => robotEyes.classList.remove('nod'), 1700);
        } else if (!cursorTrackingActive) {
          const pick = [0, -6, 6, 0][Math.floor(Math.random() * 4)];
          robotEyes.style.transform = pick ? `translate(${pick}px, 0px)` : '';
          setTimeout(() => { if (!cursorTrackingActive && !isDownloadingActive && !activeIdleMood) robotEyes.style.transform = ''; }, 1400);
        }
      }
      scheduleGlanceOrNod();
    }, 4200 + Math.random() * 4500);
  };

  const scheduleIdleMood = () => {
    setTimeout(() => {
      if (
        settings.idleMoodsEnabled !== false &&
        uiState === 'collapsed' &&
        showingEyes &&
        !isDownloadingActive &&
        !isRecordingActive &&
        !isGreetingActive &&
        !isSleepTimeNow() &&
        !robotEyes.classList.contains('happy')
      ) {
        const candidates = IDLE_MOODS.filter((m) => m !== lastIdleMood);
        const mood = candidates[Math.floor(Math.random() * candidates.length)];
        lastIdleMood = mood;
        activeIdleMood = mood;
        robotEyes.classList.remove(...IDLE_MOODS);
        robotEyes.classList.add(mood);

        if (mood === 'mood-bored') {
          robotEyes.style.transform = 'translate(5px, 1px)';
        } else if (mood === 'mood-curious') {
          robotEyes.style.transform = 'translate(4px, -1px)';
        } else if (mood === 'mood-sad') {
          robotEyes.style.transform = 'translate(0px, 2px)';
        } else {
          robotEyes.style.transform = '';
        }

        const holdMs = mood === 'mood-wink' || mood === 'mood-surprised' ? 2800 : 4200;
        clearTimeout(idleMoodTimer);
        idleMoodTimer = setTimeout(() => {
          clearIdleMood();
          if (!cursorTrackingActive) robotEyes.style.transform = '';
        }, holdMs);
      }
      scheduleIdleMood();
    }, 18000 + Math.random() * 16000);
  };

  setInterval(() => {
    const now = Date.now();
    const elapsed = now - lastCursorToggle;
    if (cursorTrackingActive && elapsed > 6000) {
      cursorTrackingActive = false;
      lastCursorToggle = now;
      if (!activeIdleMood) robotEyes.style.transform = '';
    } else if (!cursorTrackingActive && elapsed > 7000) {
      cursorTrackingActive = true;
      lastCursorToggle = now;
    }
  }, 1500);

  setInterval(() => {
    if (settings.compactMode === 'auto' && settings.clockInterval === '10s' && uiState === 'collapsed' && !isGreetingActive) {
      flashClockBriefly(4200);
    }
  }, 10000);

  scheduleBlink();
  scheduleGlanceOrNod();
  scheduleIdleMood();
}

function updateWindowShapeForState(stateName) {
  clearTimeout(shapeTimer);
  if (stateName === 'collapsed' && isGreetingActive) {
    const pillH = Math.max(20, Math.min(52, Math.round(Number(settings.pillHeight) || 34)));
    window.fastsend.setWindowShape({ x: 56, y: 2, width: 348, height: pillH + 86 });
    return;
  }
  const key = stateName === 'tools' && hasActiveMedia ? 'toolsMedia' : stateName;
  const rect = SHAPES[key] || SHAPES.tools;
  if (stateName === 'collapsed') {
    shapeTimer = setTimeout(() => {
      if (uiState === 'collapsed' && !isGreetingActive) window.fastsend.setWindowShape(rect);
    }, 580);
  } else {
    window.fastsend.setWindowShape(rect);
  }
}

function setState(nextState) {
  uiState = nextState;
  island.className = `island state-${nextState}`;
  if (nextState === 'tools' && hasActiveMedia) island.classList.add('has-media');
  if (isDownloadingActive) island.classList.add('is-downloading');
  if (isRecordingActive) island.classList.add('is-recording');
  if (isDraggingFile && nextState === 'drop') island.classList.add('drag-over');
  updateWindowShapeForState(nextState);
  for (const [key, id] of Object.entries(VIEW_IDS)) {
    const el = document.getElementById(id);
    if (el) el.setAttribute('aria-hidden', key === nextState ? 'false' : 'true');
  }
  window.fastsend.setInteractiveBounds(false);
}

function scheduleCollapse(delayMs = 460) {
  clearTimeout(collapseTimer);
  collapseScheduled = true;
  collapseTimer = setTimeout(() => {
    collapseScheduled = false;
    if (isPointerInside || isDraggingFile) return;
    if (uiState === 'collapsed' || uiState === 'incoming' || uiState === 'progress' || uiState === 'picker') return;
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') && !isDownloadingActive) {
      return;
    }
    setState('collapsed');
    if (isDownloadingActive) {
      robotEyes.style.transform = '';
      applyCompactFace();
    }
  }, delayMs);
}

function renderPeers() {
  const count = peers.length;
  toolPeerBadge.hidden = count === 0;
  toolPeerBadge.textContent = String(count);
  toolSend.title = count === 0 ? 'Kirim File (Belum ada perangkat)' : count === 1 ? `Kirim File (${peers[0].alias})` : `Kirim File (${count} perangkat)`;
  if (count === 0) {
    sendBoxTitle.textContent = 'Kirim ke Perangkat';
    sendBoxSub.textContent = 'Belum ada perangkat Wi-Fi';
    peerStrip.innerHTML = '<span class="peer-empty">Menunggu FastSend Android di Wi-Fi yang sama...</span>';
  } else if (count === 1) {
    sendBoxTitle.textContent = `Kirim ke ${peers[0].alias}`;
    sendBoxSub.textContent = 'Drop file langsung terkirim';
    peerStrip.innerHTML = `<button type="button" class="peer-chip"><span class="peer-chip-dot"></span><span>${escapeHtml(peers[0].alias)}</span></button>`;
    peerStrip.querySelector('.peer-chip').addEventListener('click', () => pickAndSendTo(peers[0].fingerprint));
  } else {
    sendBoxTitle.textContent = `Kirim (${count} perangkat)`;
    sendBoxSub.textContent = 'Drop lalu pilih tujuan';
    peerStrip.innerHTML = '';
    for (const p of peers) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'peer-chip';
      chip.innerHTML = `<span class="peer-chip-dot"></span><span>${escapeHtml(p.alias)}</span>`;
      chip.addEventListener('click', () => pickAndSendTo(p.fingerprint));
      peerStrip.appendChild(chip);
    }
  }
}

function persistShelf() {
  window.fastsend.saveShelf(shelfFiles);
}

function renderShelf() {
  const count = shelfFiles.length;
  toolShelfBadge.hidden = count === 0;
  toolShelfBadge.textContent = String(count);
  toolShelf.title = `Rak File (${count} file tersimpan)`;
  shelfViewTitle.textContent = `Rak File (${count})`;

  // Drop box 2x2 Android-folder-style preview
  if (count === 0) {
    shelfEmptyTrigger.hidden = false;
    shelfFolderPreview.hidden = true;
  } else {
    shelfEmptyTrigger.hidden = true;
    shelfFolderPreview.hidden = false;
    folderCountTitle.textContent = `${count} file`;
    folderMiniGrid.innerHTML = '';
    const previewItems = shelfFiles.slice(0, 4);
    for (const item of previewItems) {
      const cell = document.createElement('div');
      cell.className = 'folder-mini-cell';
      cell.textContent = fileExtBadge(item.name);
      folderMiniGrid.appendChild(cell);
    }
    if (count > 4) {
      folderMiniGrid.lastElementChild.textContent = `+${count - 3}`;
    }
  }

  // Full grouped shelf grid (unlimited scrollable files)
  shelfGroupGrid.innerHTML = '';
  if (count === 0) {
    shelfGroupGrid.innerHTML = '<div class="shelf-empty-msg">Belum ada file di rak. Drop file ke sini atau klik + Tambah.</div>';
    return;
  }

  for (const item of shelfFiles) {
    const tile = document.createElement('div');
    tile.className = 'shelf-file-tile';
    tile.draggable = true;
    tile.title = `${item.name} (${formatBytes(item.size)}) — Drag ke Windows atau klik dua kali untuk buka`;
    tile.innerHTML = `
      <span class="shelf-file-glyph">${escapeHtml(fileExtBadge(item.name))}</span>
      <span class="shelf-file-name">${escapeHtml(item.name)}</span>
      <button type="button" class="shelf-file-rm" aria-label="Hapus ${escapeHtml(item.name)}">&times;</button>
    `;

    tile.addEventListener('dragstart', (e) => {
      e.preventDefault();
      lastDraggedShelfPath = item.path;
      setTimeout(() => { if (lastDraggedShelfPath === item.path) lastDraggedShelfPath = null; }, 8000);
      window.fastsend.startDrag([item.path]);
    });

    tile.addEventListener('dblclick', () => window.fastsend.openFile(item.path));

    tile.querySelector('.shelf-file-rm').addEventListener('click', (e) => {
      e.stopPropagation();
      shelfFiles = shelfFiles.filter((f) => f.path !== item.path);
      persistShelf();
      renderShelf();
    });

    shelfGroupGrid.appendChild(tile);
  }
}

async function addFilesToShelf(filePaths) {
  const inspected = await window.fastsend.inspectFiles(filePaths);
  if (!inspected || inspected.length === 0) return;
  const existing = new Set(shelfFiles.map((f) => f.path));
  for (const item of inspected) {
    if (!existing.has(item.path)) {
      shelfFiles.push(item);
      existing.add(item.path);
    }
  }
  persistShelf();
  renderShelf();
}

function applyPillHeight(heightPx) {
  const h = Math.max(20, Math.min(52, Math.round(Number(heightPx) || 34)));
  const r = h / 2;
  document.documentElement.style.setProperty('--pill-h', `${h}px`);
  document.documentElement.style.setProperty('--pill-r', `${r}px`);
  SHAPES.collapsed.height = h + 4;

  // Keep SVG perimeter progress ring hugged cleanly to the custom pill height
  const inset = 1;
  const xEnd = 112 - inset;
  const yBot = h - inset;
  const rr = Math.max(4, r - inset);
  const pathD = `M 56 ${inset} H ${xEnd - rr} A ${rr} ${rr} 0 0 1 ${xEnd - rr} ${yBot} H ${inset + rr} A ${rr} ${rr} 0 0 1 ${inset + rr} ${inset} H 56 Z`;
  islandEdgeRing.setAttribute('viewBox', `0 0 112 ${h}`);
  edgeRingTrack.setAttribute('d', pathD);
  edgeRingFill.setAttribute('d', pathD);
  if (uiState === 'collapsed') {
    updateWindowShapeForState('collapsed');
  }
}

function renderSettingsUi() {
  chkAutoStart.checked = Boolean(settings.autoStart);
  chkSleepEnabled.checked = settings.sleepEnabled !== false;
  inputSleepStart.value = String(settings.sleepStartHour ?? 22);
  inputSleepEnd.value = String(settings.sleepEndHour ?? 6);
  const scaleVal = Number(settings.uiScale) || 100;
  inputUiScale.value = String(scaleVal);
  uiScaleValue.textContent = `${scaleVal}%`;
  const pillH = Number(settings.pillHeight) || 34;
  inputPillHeight.value = String(pillH);
  pillHeightValue.textContent = `${pillH}px`;
  applyPillHeight(pillH);
  chkDockInTopBar.checked = settings.dockInTopBar !== false;
  chkGreetingEnabled.checked = settings.greetingEnabled !== false;
  inputNickname.value = settings.userNickname || 'Tuan';
  chkIdleMoodsEnabled.checked = settings.idleMoodsEnabled !== false;
  chkAutoUpdate.checked = settings.autoUpdateEnabled !== false;
  inputAlias.value = settings.alias || '';
  for (const btn of segButtons) btn.classList.toggle('active', btn.dataset.mode === settings.compactMode);
  for (const btn of intervalButtons) btn.classList.toggle('active', btn.dataset.interval === (settings.clockInterval || '1m'));
  robotEyes.classList.toggle('sleepy', isSleepTimeNow() && !isGreetingActive && !activeIdleMood);
  applyCompactFace();
}

function extractDroppedPaths(dataTransfer) {
  return Array.from(dataTransfer ? dataTransfer.files : [])
    .map((f) => {
      try { return window.fastsend.getPathForFile(f); } catch (_) { return f.path || ''; }
    })
    .filter(Boolean);
}

async function pickAndSendTo(fingerprint) {
  const paths = await window.fastsend.pickFiles();
  if (paths && paths.length > 0) await startSend(fingerprint, paths);
}

async function handleSendFiles(filePaths) {
  if (!filePaths || filePaths.length === 0) return;
  if (peers.length === 0) {
    showResult('Tidak ada perangkat', 'Pastikan FastSend Android aktif di Wi-Fi yang sama', true, false);
    return;
  }
  if (peers.length === 1) {
    await startSend(peers[0].fingerprint, filePaths);
    return;
  }
  pendingDropFiles = filePaths;
  pickerSummary.textContent = filePaths.length === 1 ? '1 file siap dikirim' : `${filePaths.length} file siap dikirim`;
  pickerList.innerHTML = '';
  for (const p of peers) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'picker-item';
    btn.innerHTML = `<span class="picker-item-name">${escapeHtml(p.alias)}</span><span class="picker-item-ip">${escapeHtml(p.ip)}</span>`;
    btn.addEventListener('click', () => {
      const files = pendingDropFiles.slice();
      pendingDropFiles = [];
      startSend(p.fingerprint, files);
    });
    pickerList.appendChild(btn);
  }
  setState('picker');
}

async function startSend(peerFingerprint, filePaths) {
  btnCancelTransfer.hidden = false;
  progressTitle.textContent = 'Menghubungkan...';
  progressDetail.textContent = 'Menunggu konfirmasi di perangkat tujuan';
  progressPct.textContent = '0%';
  progressFill.style.width = '0%';
  progressSpeed.textContent = '';
  setState('progress');
  const res = await window.fastsend.sendFiles(peerFingerprint, filePaths);
  if (!res.ok) showResult('Pengiriman gagal', res.error || 'Terjadi kesalahan jaringan', true, false);
}

function showResult(title, detail, isError = false, showFolderBtn = false) {
  clearTimeout(resultTimer);
  resultEyes.className = isError ? 'mini-eyes sad' : 'mini-eyes happy';
  resultTitle.textContent = title;
  resultTitle.classList.toggle('is-error', isError);
  resultDetail.textContent = detail;
  btnResultFolder.hidden = !showFolderBtn;
  setState('result');
  resultTimer = setTimeout(() => {
    if (uiState === 'result') {
      setState(isPointerInside ? 'tools' : 'collapsed');
      if (!isError) flashHappyEyes();
    }
  }, isError ? 4500 : 3800);
}

// Ghost pass-through (Shift + hover) — disabled on Linux since pill sits inside top taskbar
function enterGhostPassThrough() {
  if (hostPlatform === 'linux') return;
  if (isGhostPassThrough) return;
  isGhostPassThrough = true;
  clearTimeout(collapseTimer);
  if (uiState !== 'collapsed' && uiState !== 'incoming' && uiState !== 'progress') setState('collapsed');
  island.classList.add('ghost-pass');
  window.fastsend.setInteractiveBounds(true);
}

function exitGhostPassThrough() {
  if (!isGhostPassThrough) return;
  isGhostPassThrough = false;
  island.classList.remove('ghost-pass');
  window.fastsend.setInteractiveBounds(false);
}

async function refreshMiniMediaBar() {
  const playing = await window.fastsend.detectPlayingMedia();
  if (playing && playing.title) {
    hasActiveMedia = true;
    mmTitle.textContent = playing.artist ? `${playing.title} · ${playing.artist}` : playing.title;
    miniMediaBar.hidden = false;
  } else {
    hasActiveMedia = false;
    miniMediaBar.hidden = true;
  }
  if (uiState === 'tools') {
    island.classList.toggle('has-media', hasActiveMedia);
    updateWindowShapeForState('tools');
  }
}

function handleEnter(e) {
  if (e && e.shiftKey) { enterGhostPassThrough(); return; }
  if (isGhostPassThrough) return;
  if (isGreetingActive) dismissGreeting();
  clearIdleMood();
  isPointerInside = true;
  clearTimeout(collapseTimer);
  collapseScheduled = false;
  window.fastsend.setInteractiveBounds(false);
  if (uiState === 'collapsed') {
    if (isRecordingActive) {
      setState('capture');
    } else if (isDownloadingActive) {
      setState('downloader');
    } else {
      window.fastsend.refreshPeers();
      setState('tools');
      refreshMiniMediaBar();
    }
  }
}

function handleLeave() {
  isPointerInside = false;
  if (isGhostPassThrough) { exitGhostPassThrough(); return; }
  if (isDraggingFile) return;
  if (uiState === 'tools' || uiState === 'drop') {
    scheduleCollapse(460);
  } else if (uiState !== 'collapsed' && uiState !== 'incoming' && uiState !== 'progress' && uiState !== 'picker') {
    scheduleCollapse(isDownloadingActive ? 1400 : 2200);
  }
}

sensor.addEventListener('mouseenter', handleEnter);
island.addEventListener('mouseenter', handleEnter);
island.addEventListener('mouseleave', handleLeave);

window.addEventListener('mousemove', (e) => {
  if (e.shiftKey) enterGhostPassThrough();
  else if (isGhostPassThrough) exitGhostPassThrough();
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'Shift' && isGhostPassThrough) exitGhostPassThrough();
});
window.addEventListener('blur', () => {
  if (isGhostPassThrough && !isPointerInside) exitGhostPassThrough();
});

// Drag detection switches straight to dual drop mode (unless inside converter/shelf)
window.addEventListener('dragenter', (e) => {
  e.preventDefault();
  isDraggingFile = true;
  clearTimeout(collapseTimer);
  collapseScheduled = false;
  window.fastsend.setInteractiveBounds(false);
  if (uiState === 'collapsed' || uiState === 'tools' || uiState === 'result') {
    setState('drop');
  }
  island.classList.add('drag-over');
});

window.addEventListener('dragover', (e) => {
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
});

window.addEventListener('dragleave', (e) => {
  if (e.relatedTarget === null) {
    isDraggingFile = false;
    island.classList.remove('drag-over');
    dropSend.classList.remove('is-target');
    dropShelf.classList.remove('is-target');
    if (uiState === 'drop' && !isPointerInside) scheduleCollapse(300);
  }
});

window.addEventListener('drop', (e) => {
  e.preventDefault();
  isDraggingFile = false;
  island.classList.remove('drag-over');
  dropSend.classList.remove('is-target');
  dropShelf.classList.remove('is-target');
  const paths = extractDroppedPaths(e.dataTransfer);
  if (uiState === 'shelf' && paths.length > 0) addFilesToShelf(paths);
  if (uiState === 'converter' && paths.length > 0) selectConverterFile(paths[0]);
});

// Tools Hub navigation
toolDownload.addEventListener('click', async () => {
  setState('downloader');
  nowPlayingBar.hidden = true;
  detectedPlayingQuery = '';
  const clip = await window.fastsend.readClipboardText();
  if (clip && /^https?:\/\//i.test(clip.trim()) && !dlUrlInput.value) {
    dlUrlInput.value = clip.trim();
  }
  const [caps, playing] = await Promise.all([
    window.fastsend.getCapabilities(),
    window.fastsend.detectPlayingMedia()
  ]);
  btnInstallYtDlp.hidden = caps.hasYtDlp;
  if (playing && playing.title) {
    const query = playing.artist ? `${playing.artist} ${playing.title}` : playing.title;
    detectedPlayingQuery = `ytsearch1:${query}`;
    npTitle.textContent = playing.artist ? `${playing.title} — ${playing.artist}` : playing.title;
    nowPlayingBar.hidden = false;
  }
});
toolConvert.addEventListener('click', () => setState('converter'));
toolShelf.addEventListener('click', () => { renderShelf(); setState('shelf'); });
toolSend.addEventListener('click', () => setState('drop'));
toolClipboard.addEventListener('click', () => { renderClipboardHistory(); setState('clipboard'); });
toolNotes.addEventListener('click', () => { renderTodos(); renderResolusi(); setNotesTab(activeNotesTab); setState('notes'); });
toolTimer.addEventListener('click', () => setState('timer'));
toolCapture.addEventListener('click', () => { captureStatusBar.hidden = true; setState('capture'); });

btnMediaPrev.addEventListener('click', async () => { await window.fastsend.mediaControl('prev'); setTimeout(refreshMiniMediaBar, 350); });
btnMediaPlayPause.addEventListener('click', async () => { await window.fastsend.mediaControl('playpause'); setTimeout(refreshMiniMediaBar, 250); });
btnMediaNext.addEventListener('click', async () => { await window.fastsend.mediaControl('next'); setTimeout(refreshMiniMediaBar, 350); });

btnCloseClipboard.addEventListener('click', () => setState('tools'));
btnClipClear.addEventListener('click', () => window.fastsend.clearClipboardHistory());
btnCloseCapture.addEventListener('click', () => setState('tools'));
btnCaptureOpenShelf.addEventListener('click', () => { renderShelf(); setState('shelf'); });

function renderClipboardHistory() {
  clipList.innerHTML = '';
  if (!clipboardItems || clipboardItems.length === 0) {
    clipList.innerHTML = '<div class="shelf-empty-msg">Belum ada riwayat salinan. Tekan Ctrl+C untuk merekam.</div>';
    return;
  }
  for (const item of clipboardItems) {
    const row = document.createElement('div');
    row.className = 'clip-item';
    const textBtn = document.createElement('button');
    textBtn.type = 'button';
    textBtn.className = 'clip-text-btn';
    textBtn.textContent = item.text;
    textBtn.title = 'Klik untuk salin ulang ke clipboard PC';
    textBtn.addEventListener('click', async () => {
      await window.fastsend.writeClipboardText(item.text);
      const prev = textBtn.textContent;
      textBtn.textContent = 'Tersalin ke clipboard PC';
      setTimeout(() => { textBtn.textContent = prev; }, 1000);
    });

    const sendBtn = document.createElement('button');
    sendBtn.type = 'button';
    sendBtn.className = 'mini-btn accent';
    sendBtn.textContent = 'Ke HP';
    sendBtn.title = 'Kirim teks ini langsung ke clipboard Android';
    sendBtn.addEventListener('click', async () => {
      if (peers.length === 0) {
        sendBtn.textContent = 'HP offline';
        setTimeout(() => { sendBtn.textContent = 'Ke HP'; }, 1400);
        return;
      }
      sendBtn.textContent = '...';
      const res = await window.fastsend.sendClipboardToPeer(peers[0].fingerprint, item.text);
      sendBtn.textContent = res.ok ? 'Terkirim' : 'Gagal';
      setTimeout(() => { sendBtn.textContent = 'Ke HP'; }, 1400);
    });

    row.appendChild(textBtn);
    row.appendChild(sendBtn);
    clipList.appendChild(row);
  }
}

btnTakeScreenshot.addEventListener('click', async () => {
  captureStatusBar.hidden = false;
  colorSwatch.hidden = true;
  btnCaptureOpenShelf.hidden = true;
  captureStatusText.textContent = 'Menangkap layar...';
  const res = await window.fastsend.captureScreenshot();
  if (res.ok && res.item) {
    await addFilesToShelf([res.item.path]);
    captureStatusText.textContent = `Masuk Rak: ${res.item.name}`;
    btnCaptureOpenShelf.hidden = false;
  } else {
    captureStatusText.textContent = `Gagal: ${res.error || 'tidak diketahui'}`;
  }
});

async function stopScreenRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
}

btnToggleRecord.addEventListener('click', async () => {
  if (isRecordingActive) {
    await stopScreenRecording();
    return;
  }

  captureStatusBar.hidden = false;
  colorSwatch.hidden = true;
  btnCaptureOpenShelf.hidden = true;
  captureStatusText.textContent = 'Memulai rekaman layar...';

  try {
    const sourceId = await window.fastsend.getScreenSourceId();
    if (!sourceId) throw new Error('Sumber layar tidak ditemukan');

    recordStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        mandatory: {
          chromeMediaSource: 'desktop',
          chromeMediaSourceId: sourceId,
          maxFrameRate: 30
        }
      }
    });

    recordedChunks = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    mediaRecorder = new MediaRecorder(recordStream, { mimeType });

    mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
    };

    mediaRecorder.onstop = async () => {
      clearInterval(recordTickTimer);
      recordTickTimer = null;
      isRecordingActive = false;
      btnToggleRecord.classList.remove('is-recording');
      recCardTitle.textContent = 'Rekam Layar';
      recCardSub.textContent = 'WebM 30fps';
      if (recordStream) {
        recordStream.getTracks().forEach((t) => t.stop());
        recordStream = null;
      }
      updateClock();
      applyCompactFace();

      const blob = new Blob(recordedChunks, { type: mimeType });
      const buf = await blob.arrayBuffer();
      const res = await window.fastsend.saveRecording(buf);
      captureStatusBar.hidden = false;
      if (res.ok && res.item) {
        await addFilesToShelf([res.item.path]);
        captureStatusText.textContent = `Tersimpan: ${res.item.name}`;
        btnCaptureOpenShelf.hidden = false;
        flashHappyEyes();
      } else {
        captureStatusText.textContent = `Gagal simpan: ${res.error || 'error'}`;
      }
    };

    mediaRecorder.start(500);
    isRecordingActive = true;
    recordSeconds = 0;
    btnToggleRecord.classList.add('is-recording');
    recCardTitle.textContent = 'Stop Rekaman';
    recCardSub.textContent = '00:00';
    captureStatusText.textContent = 'Merekam layar... Hover pil untuk stop';
    updateClock();
    applyCompactFace();

    recordTickTimer = setInterval(() => {
      recordSeconds += 1;
      recCardSub.textContent = formatTimer(recordSeconds);
      updateClock();
    }, 1000);
  } catch (err) {
    isRecordingActive = false;
    btnToggleRecord.classList.remove('is-recording');
    captureStatusText.textContent = `Gagal rekam: ${err.message}`;
  }
});

btnPickColor.addEventListener('click', async () => {
  captureStatusBar.hidden = false;
  btnCaptureOpenShelf.hidden = true;
  if (typeof window.EyeDropper !== 'function') {
    captureStatusText.textContent = 'EyeDropper tidak didukung di sistem ini.';
    return;
  }
  try {
    const picker = new window.EyeDropper();
    const { sRGBHex } = await picker.open();
    const hex = String(sRGBHex || '').toUpperCase();
    await window.fastsend.writeClipboardText(hex);
    colorSwatch.style.background = hex;
    colorSwatch.hidden = false;
    captureStatusText.textContent = `${hex} tersalin ke clipboard`;
  } catch (_) {
    captureStatusText.textContent = 'Pengambilan warna dibatalkan.';
  }
});

btnRefresh.addEventListener('click', () => window.fastsend.refreshPeers());
btnDownloads.addEventListener('click', () => window.fastsend.openDownloads());
btnSettings.addEventListener('click', () => { renderSettingsUi(); setState('settings'); });
btnCloseSettings.addEventListener('click', () => setState('tools'));
btnCloseDrop.addEventListener('click', () => setState('tools'));
btnCloseShelf.addEventListener('click', () => setState('tools'));
btnCloseConverter.addEventListener('click', () => setState('tools'));
btnCloseDownloader.addEventListener('click', () => setState('tools'));
btnCloseNotes.addEventListener('click', () => setState('tools'));
btnCloseTimer.addEventListener('click', () => setState('tools'));

// Dual Drop Zone actions
dropSend.addEventListener('dragover', (e) => { e.preventDefault(); dropSend.classList.add('is-target'); dropShelf.classList.remove('is-target'); });
dropSend.addEventListener('dragleave', () => dropSend.classList.remove('is-target'));
dropSend.addEventListener('drop', (e) => {
  e.preventDefault(); e.stopPropagation();
  isDraggingFile = false; island.classList.remove('drag-over'); dropSend.classList.remove('is-target');
  let paths = extractDroppedPaths(e.dataTransfer);
  if (paths.length === 0 && lastDraggedShelfPath) paths = [lastDraggedShelfPath];
  lastDraggedShelfPath = null;
  handleSendFiles(paths);
});
dropSend.addEventListener('click', async () => handleSendFiles(await window.fastsend.pickFiles()));

dropShelf.addEventListener('dragover', (e) => { e.preventDefault(); dropShelf.classList.add('is-target'); dropSend.classList.remove('is-target'); });
dropShelf.addEventListener('dragleave', () => dropShelf.classList.remove('is-target'));
dropShelf.addEventListener('drop', (e) => {
  e.preventDefault(); e.stopPropagation();
  isDraggingFile = false; island.classList.remove('drag-over'); dropShelf.classList.remove('is-target');
  addFilesToShelf(extractDroppedPaths(e.dataTransfer));
});
dropShelf.addEventListener('click', () => { renderShelf(); setState('shelf'); });

// Grouped Shelf actions
btnShelfAdd.addEventListener('click', async () => addFilesToShelf(await window.fastsend.pickFiles()));
btnShelfSendAll.addEventListener('click', () => {
  if (shelfFiles.length > 0) handleSendFiles(shelfFiles.map((f) => f.path));
});
btnShelfClear.addEventListener('click', () => {
  shelfFiles = [];
  persistShelf();
  renderShelf();
});

// Offline Converter actions
async function selectConverterFile(fp) {
  if (!fp) return;
  convFilePath = fp;
  const name = fp.split(/[\\/]/).pop();
  convFileName.textContent = name;
  convFileSub.textContent = 'Pilih format tujuan di bawah';
  convStatusBar.hidden = true;
  btnConvOpen.hidden = true;
  const [targets, compressible] = await Promise.all([
    window.fastsend.getConvertTargets(fp),
    window.fastsend.canCompressFile(fp)
  ]);
  convTargets.innerHTML = '';
  if (compressible) {
    const compBtn = document.createElement('button');
    compBtn.type = 'button';
    compBtn.className = 'conv-chip compress-chip';
    compBtn.textContent = 'Kompres Ringan';
    compBtn.addEventListener('click', async () => {
      convStatusBar.hidden = false;
      btnConvOpen.hidden = true;
      convStatusText.textContent = 'Mengompres file secara offline...';
      const res = await window.fastsend.compressFile(convFilePath);
      if (res.ok) {
        lastConvOutput = res.outputPath;
        convStatusText.textContent = `Hemat ${res.savedPct}% · ${res.outputPath.split(/[\\/]/).pop()}`;
        btnConvOpen.hidden = false;
      } else {
        convStatusText.textContent = `Gagal: ${res.error}`;
      }
    });
    convTargets.appendChild(compBtn);
  }
  if (!targets || targets.length === 0) {
    if (!compressible) {
      convTargets.innerHTML = '<span class="peer-empty">Ekstensi file belum didukung untuk konversi offline.</span>';
    }
    return;
  }
  for (const fmt of targets) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'conv-chip';
    btn.textContent = `.${fmt.toUpperCase()}`;
    btn.addEventListener('click', async () => {
      convStatusBar.hidden = false;
      btnConvOpen.hidden = true;
      convStatusText.textContent = `Mengubah ke .${fmt.toUpperCase()}...`;
      const res = await window.fastsend.convertFile(convFilePath, fmt);
      if (res.ok) {
        lastConvOutput = res.outputPath;
        convStatusText.textContent = `Selesai: ${res.outputPath.split(/[\\/]/).pop()}`;
        btnConvOpen.hidden = false;
      } else {
        convStatusText.textContent = `Gagal: ${res.error}`;
      }
    });
    convTargets.appendChild(btn);
  }
}

btnConvPick.addEventListener('click', async () => selectConverterFile(await window.fastsend.pickSingleFile()));
btnConvOpen.addEventListener('click', () => window.fastsend.showInFolder(lastConvOutput));

// Media Downloader actions
for (const btn of dlFmtButtons) {
  btn.addEventListener('click', () => {
    dlFormat = btn.dataset.fmt;
    for (const b of dlFmtButtons) b.classList.toggle('active', b === btn);
  });
}

btnDlPaste.addEventListener('click', async () => {
  dlUrlInput.value = (await window.fastsend.readClipboardText()).trim();
});

async function runDownloadTarget(target) {
  if (!target) { dlStatusText.textContent = 'Tempel tautan terlebih dahulu.'; return; }
  isDownloadingActive = true;
  setEdgeRingProgress(4);
  robotEyes.style.transform = '';
  applyCompactFace();

  btnDlOpen.hidden = true;
  btnInstallYtDlp.hidden = true;
  btnDlCancel.hidden = false;
  dlProgressTrack.hidden = false;
  dlProgressFill.style.width = '4%';
  dlStatusText.textContent = 'Menyiapkan koneksi multi-segmen (8x)...';
  const res = await window.fastsend.downloadMedia(target, dlFormat);

  isDownloadingActive = false;
  btnDlCancel.hidden = true;
  applyCompactFace();

  if (res.ok) {
    lastDlOutput = res.outputPath;
    const savedName = res.outputPath ? res.outputPath.split(/[\\/]/).pop() : '';
    dlProgressFill.style.width = '100%';
    setEdgeRingProgress(100);
    dlStatusText.textContent = savedName ? `Selesai: ${savedName}` : 'Selesai · Tersimpan di FastSend/Media';
    btnDlOpen.hidden = false;
    flashHappyEyes();
  } else if (res.code === 'YTDLP_MISSING') {
    dlProgressTrack.hidden = true;
    dlStatusText.textContent = 'Situs ini butuh yt-dlp. Pasang sekali klik:';
    btnInstallYtDlp.hidden = false;
  } else {
    dlProgressTrack.hidden = true;
    dlStatusText.textContent = `Gagal: ${res.error}`;
  }
}

btnDlStart.addEventListener('click', () => runDownloadTarget(dlUrlInput.value.trim()));
btnDownloadPlaying.addEventListener('click', () => {
  if (detectedPlayingQuery) runDownloadTarget(detectedPlayingQuery);
});
btnDlCancel.addEventListener('click', () => {
  window.fastsend.cancelDownload();
  isDownloadingActive = false;
  btnDlCancel.hidden = true;
  applyCompactFace();
  dlStatusText.textContent = 'Unduhan dibatalkan.';
});

btnInstallYtDlp.addEventListener('click', async () => {
  btnInstallYtDlp.hidden = true;
  dlStatusText.textContent = 'Memasang yt-dlp via WinGet...';
  const res = await window.fastsend.installYtDlp();
  dlStatusText.textContent = res.ok ? 'yt-dlp siap dipakai! Klik Unduh lagi.' : `Gagal memasang: ${res.error}`;
});

btnDlOpen.addEventListener('click', () => window.fastsend.showInFolder(lastDlOutput));

// To-Do List, Quick Notes & Resolusi 2027 actions
const RES_HOLIDAYS_2027 = {
  '2027-01-01': 'Tahun Baru 2027',
  '2027-01-05': 'Isra Mikraj',
  '2027-02-05': 'Cuti Imlek',
  '2027-02-06': 'Imlek 2578',
  '2027-03-08': 'Nyepi',
  '2027-03-09': 'Cuti Idulfitri',
  '2027-03-10': 'Idulfitri 1448H',
  '2027-03-11': 'Idulfitri 1448H',
  '2027-03-12': 'Cuti Idulfitri',
  '2027-03-15': 'Cuti Idulfitri',
  '2027-03-25': 'Cuti Wafat Yesus',
  '2027-03-26': 'Wafat Yesus Kristus',
  '2027-03-28': 'Paskah',
  '2027-05-01': 'Hari Buruh',
  '2027-05-06': 'Kenaikan Yesus',
  '2027-05-17': 'Iduladha 1448H',
  '2027-05-18': 'Cuti Iduladha',
  '2027-05-19': 'Cuti Waisak',
  '2027-05-20': 'Waisak 2571 BE',
  '2027-06-01': 'Hari Lahir Pancasila',
  '2027-06-06': 'Tahun Baru Islam',
  '2027-08-15': 'Maulid Nabi',
  '2027-08-17': 'Hari Kemerdekaan RI',
  '2027-12-24': 'Cuti Natal',
  '2027-12-25': 'Natal',
  '2027-12-26': 'Isra Mikraj'
};

function resTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getResDayRecord(dateKey) {
  const rec = resolusiData[dateKey];
  if (!rec || typeof rec !== 'object') return { statuses: {}, customTasks: [], isDemo: false, holidayOverride: null };
  return {
    statuses: rec.statuses && typeof rec.statuses === 'object' ? { ...rec.statuses } : {},
    customTasks: Array.isArray(rec.customTasks) ? rec.customTasks.slice() : [],
    isDemo: Boolean(rec.isDemo),
    holidayOverride: typeof rec.holidayOverride === 'boolean' ? rec.holidayOverride : null
  };
}

function getResHolidayInfo(dateKey, record) {
  const officialName = RES_HOLIDAYS_2027[dateKey] || '';
  const override = record && typeof record.holidayOverride === 'boolean' ? record.holidayOverride : null;
  const isHoliday = override !== null ? override : Boolean(officialName);
  return { isHoliday, officialName, override };
}

function getResCoreTasks(dayIndex, isHoliday) {
  let nightDesc = 'Sab/Min: Proyek Besar & MTK/Gambar';
  if (isHoliday) nightDesc = 'Libur: Proyek Besar & MTK/Gambar';
  else if (dayIndex === 1 || dayIndex === 3 || dayIndex === 5) nightDesc = 'Sen/Rab/Jum: Ngoding & Game Dev';
  else if (dayIndex === 2 || dayIndex === 4) nightDesc = 'Sel/Kam: Cybersecurity & Magang';

  return [
    { id: 't1', time: '05.00 – 05.30', title: 'Bangun, Ibadah Subuh & Air Putih', unlockMin: 5 * 60 + 30, unlockLabel: '05.30' },
    { id: 't2', time: '05.30 – 06.15', title: 'Belajar MTK & tanpa sarapan', unlockMin: 6 * 60 + 15, unlockLabel: '06.15' },
    { id: 't3', time: '12.00 – 13.00', title: 'Ibadah Dzuhur & Makan Pertama', unlockMin: 13 * 60, unlockLabel: '13.00' },
    { id: 't4', time: '15.00 – 15.45', title: isHoliday ? 'Ibadah Ashar & istirahat tanpa HP' : 'Pulang sekolah, Ashar & tanpa HP', unlockMin: 15 * 60 + 45, unlockLabel: '15.45' },
    { id: 't5', time: '15.45 – 16.30', title: 'Olahraga di kamar 30–45 menit', unlockMin: 16 * 60 + 30, unlockLabel: '16.30' },
    { id: 't6', time: '16.30 – 17.30', title: 'Makan Kedua (porsi terkontrol)', unlockMin: 17 * 60 + 30, unlockLabel: '17.30' },
    { id: 't7', time: '17.30 – 19.15', title: 'Maghrib, Isya & bantu orang tua', unlockMin: 19 * 60 + 15, unlockLabel: '19.15' },
    { id: 't8', time: '19.15 – 20.00', title: nightDesc, unlockMin: 20 * 60, unlockLabel: '20.00' },
    { id: 't9', time: '20.00 – 20.45', title: 'Belajar Gambar (30–45 menit)', unlockMin: 20 * 60 + 45, unlockLabel: '20.45' },
    { id: 't10', time: '20.45 – 21.30', title: 'Sikat gigi, HP jauh, Baca Buku', unlockMin: 21 * 60 + 30, unlockLabel: '21.30' },
    { id: 't11', time: '21.30 – 22.00', title: 'Stop PMO & Stop Doom Scrolling', unlockMin: 22 * 60, unlockLabel: '22.00' }
  ];
}

function setResSyncBadge(text, color, title) {
  if (!resSyncStatus) return;
  resSyncStatus.textContent = text;
  resSyncStatus.style.color = color || '#94a3b8';
  resSyncStatus.title = title || '';
}

async function saveResolusiAndSync(dateKey, record) {
  resolusiData[dateKey] = record;
  renderResolusi();
  setResSyncBadge('Sync...', '#38bdf8');
  try {
    const res = await window.fastsend.saveResolusi(resolusiData);
    if (res && res.data) resolusiData = res.data;
    if (res && res.synced) setResSyncBadge('Tersinkron', '#4ade80');
    else setResSyncBadge('Lokal', '#fbbf24', res && res.syncError ? res.syncError : 'Belum tersinkron ke Gist');
    renderResolusi();
  } catch (err) {
    setResSyncBadge('Lokal', '#fbbf24', err && err.message ? err.message : '');
  }
}

function renderResolusi() {
  if (!resList) return;
  const dateKey = resTodayKey();
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const record = getResDayRecord(dateKey);
  const holidayInfo = getResHolidayInfo(dateKey, record);
  const tasks = getResCoreTasks(now.getDay(), holidayInfo.isHoliday);

  const dateLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }).format(now);
  resDateTitle.textContent = `Hari Ini · ${dateLabel}`;

  if (holidayInfo.isHoliday) {
    resHolidayChip.hidden = false;
    resHolidayChip.textContent = holidayInfo.officialName || 'Libur';
    btnResHoliday.classList.add('holiday-active');
    btnResHoliday.textContent = 'Libur ✓';
  } else {
    resHolidayChip.hidden = true;
    btnResHoliday.classList.remove('holiday-active');
    btnResHoliday.textContent = 'Libur';
  }

  let ok = 0;
  let fail = 0;
  for (const t of tasks) {
    const st = record.statuses[t.id];
    if (st === 'success') ok++;
    else if (st === 'fail') fail++;
  }
  const total = tasks.length;
  const pend = total - ok - fail;
  const pct = total === 0 ? 0 : Math.round((ok / total) * 100);

  resCountOk.textContent = String(ok);
  resCountFail.textContent = String(fail);
  resCountPend.textContent = String(pend);
  resDonutPct.textContent = `${pct}%`;

  const C = 2 * Math.PI * 24;
  const greenLen = (ok / total) * C;
  const redLen = (fail / total) * C;
  resDonutGreen.setAttribute('stroke-dasharray', `${greenLen.toFixed(2)} ${C.toFixed(2)}`);
  resDonutGreen.setAttribute('stroke-dashoffset', '0');
  resDonutRed.setAttribute('stroke-dasharray', `${redLen.toFixed(2)} ${C.toFixed(2)}`);
  resDonutRed.setAttribute('stroke-dashoffset', `${(-greenLen).toFixed(2)}`);

  const lockSvg = '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>';
  const checkSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>';
  const xSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>';

  resList.innerHTML = '';
  for (const task of tasks) {
    const st = record.statuses[task.id] || 'pending';
    const isDecided = st === 'success' || st === 'fail';
    const isTimeLocked = !isDecided && nowMin < task.unlockMin;

    const row = document.createElement('div');
    row.className = `res-item${st === 'success' ? ' is-success' : st === 'fail' ? ' is-fail' : isTimeLocked ? ' is-locked-time' : ''}`;

    const badgeHtml = isDecided
      ? `<span class="res-tag-lock ${st === 'success' ? 'done-ok' : 'done-fail'}">${lockSvg} Terkunci</span>`
      : isTimeLocked
      ? `<span class="res-tag-lock">Buka ${task.unlockLabel}</span>`
      : '';

    const meta = document.createElement('div');
    meta.className = 'res-meta';
    meta.innerHTML = `<div class="res-top"><span>${task.time}</span>${badgeHtml}</div><div class="res-title" title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</div>`;

    const actions = document.createElement('div');
    actions.className = 'res-actions';

    const btnOk = document.createElement('button');
    btnOk.type = 'button';
    btnOk.className = `res-circle-btn ok${st === 'success' ? ' active-ok' : ''}`;
    btnOk.disabled = isDecided || isTimeLocked;
    btnOk.title = isDecided ? 'Sudah terkunci' : isTimeLocked ? `Buka pukul ${task.unlockLabel}` : 'Tandai Berhasil';
    btnOk.innerHTML = checkSvg;
    btnOk.addEventListener('click', () => {
      if (isDecided || isTimeLocked) return;
      const next = getResDayRecord(dateKey);
      if (next.statuses[task.id] === 'success' || next.statuses[task.id] === 'fail') return;
      next.statuses[task.id] = 'success';
      next.isDemo = false;
      saveResolusiAndSync(dateKey, next);
    });

    const btnNo = document.createElement('button');
    btnNo.type = 'button';
    btnNo.className = `res-circle-btn fail${st === 'fail' ? ' active-fail' : ''}`;
    btnNo.disabled = isDecided || isTimeLocked;
    btnNo.title = isDecided ? 'Sudah terkunci' : isTimeLocked ? `Buka pukul ${task.unlockLabel}` : 'Tandai Gagal';
    btnNo.innerHTML = xSvg;
    btnNo.addEventListener('click', () => {
      if (isDecided || isTimeLocked) return;
      const next = getResDayRecord(dateKey);
      if (next.statuses[task.id] === 'success' || next.statuses[task.id] === 'fail') return;
      next.statuses[task.id] = 'fail';
      next.isDemo = false;
      saveResolusiAndSync(dateKey, next);
    });

    actions.appendChild(btnOk);
    actions.appendChild(btnNo);
    row.appendChild(meta);
    row.appendChild(actions);
    resList.appendChild(row);
  }
}

function setNotesTab(tab) {
  activeNotesTab = tab === 'note' ? 'note' : tab === 'todo' ? 'todo' : 'resolusi';
  const isRes = activeNotesTab === 'resolusi';
  const isTodo = activeNotesTab === 'todo';
  const isNote = activeNotesTab === 'note';

  tabResolusi.classList.toggle('active', isRes);
  tabResolusi.setAttribute('aria-selected', isRes ? 'true' : 'false');
  tabTodo.classList.toggle('active', isTodo);
  tabTodo.setAttribute('aria-selected', isTodo ? 'true' : 'false');
  tabNote.classList.toggle('active', isNote);
  tabNote.setAttribute('aria-selected', isNote ? 'true' : 'false');

  resolusiPane.hidden = !isRes;
  btnResHoliday.hidden = !isRes;
  btnResSync.hidden = !isRes;
  btnResWeb.hidden = !isRes;

  todoPane.hidden = !isTodo;
  btnTodoClearDone.hidden = !isTodo;

  noteTextarea.hidden = !isNote;
  btnNoteCopy.hidden = !isNote;
  btnNoteClear.hidden = !isNote;
}

tabResolusi.addEventListener('click', () => { renderResolusi(); setNotesTab('resolusi'); });
btnResHoliday.addEventListener('click', () => {
  const dateKey = resTodayKey();
  const next = getResDayRecord(dateKey);
  const current = getResHolidayInfo(dateKey, next);
  const nextVal = !current.isHoliday;
  next.holidayOverride = nextVal === Boolean(current.officialName) ? null : nextVal;
  saveResolusiAndSync(dateKey, next);
});
btnResSync.addEventListener('click', async () => {
  setResSyncBadge('Sync...', '#38bdf8');
  const res = await window.fastsend.syncResolusi();
  if (res && res.data) resolusiData = res.data;
  if (res && res.ok) setResSyncBadge('Tersinkron', '#4ade80');
  else setResSyncBadge('Offline', '#f87171', res && res.error ? res.error : 'Gagal terhubung ke Gist');
  renderResolusi();
});
btnResWeb.addEventListener('click', () => {
  window.fastsend.openResolusiWeb();
});

function persistTodos() {
  window.fastsend.saveTodos(todoItems);
}

function renderTodos() {
  const remaining = todoItems.filter((t) => !t.done).length;
  toolTodoBadge.hidden = remaining === 0;
  toolTodoBadge.textContent = String(remaining);
  toolNotes.title = remaining > 0 ? `To-Do (${remaining} tersisa) & Catatan` : 'To-Do List & Catatan Cepat';
  todoSummary.textContent = remaining === 0 ? (todoItems.length ? 'Semua tugas selesai!' : '0 tugas tersisa') : `${remaining} tugas tersisa`;

  todoList.innerHTML = '';
  if (todoItems.length === 0) {
    todoList.innerHTML = '<div class="todo-empty">Belum ada tugas. Tambah di atas lalu tekan Enter.</div>';
    return;
  }

  for (const item of todoItems) {
    const row = document.createElement('div');
    row.className = `todo-item${item.done ? ' done' : ''}`;

    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.className = 'todo-check';
    chk.checked = Boolean(item.done);
    chk.setAttribute('aria-label', `Selesai: ${item.text}`);
    chk.addEventListener('change', () => {
      item.done = chk.checked;
      persistTodos();
      renderTodos();
    });

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = item.text;
    text.title = item.text;
    text.addEventListener('click', () => {
      item.done = !item.done;
      persistTodos();
      renderTodos();
    });

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'todo-del';
    del.textContent = '×';
    del.setAttribute('aria-label', `Hapus ${item.text}`);
    del.addEventListener('click', () => {
      todoItems = todoItems.filter((t) => t.id !== item.id);
      persistTodos();
      renderTodos();
    });

    row.appendChild(chk);
    row.appendChild(text);
    row.appendChild(del);
    todoList.appendChild(row);
  }
}

tabTodo.addEventListener('click', () => setNotesTab('todo'));
tabNote.addEventListener('click', () => setNotesTab('note'));

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const clean = todoInput.value.trim();
  if (!clean) return;
  todoItems.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: clean, done: false });
  todoInput.value = '';
  persistTodos();
  renderTodos();
});

btnTodoClearDone.addEventListener('click', () => {
  todoItems = todoItems.filter((t) => !t.done);
  persistTodos();
  renderTodos();
});

noteTextarea.addEventListener('input', () => {
  clearTimeout(noteSaveTimer);
  noteSaveTimer = setTimeout(() => window.fastsend.saveQuickNote(noteTextarea.value), 350);
});
btnNoteCopy.addEventListener('click', async () => {
  await window.fastsend.writeClipboardText(noteTextarea.value);
  btnNoteCopy.textContent = 'Tersalin';
  setTimeout(() => { btnNoteCopy.textContent = 'Salin'; }, 1200);
});
btnNoteClear.addEventListener('click', () => {
  noteTextarea.value = '';
  window.fastsend.saveQuickNote('');
});

// Pomodoro Timer actions
function setPomoMode(mode, keepStopped = true) {
  if (keepStopped) stopTimer();
  pomoMode = POMO_DURATIONS[mode] ? mode : 'focus';
  timerDurationSec = POMO_DURATIONS[pomoMode];
  timerRemainingSec = timerDurationSec;
  updateTimerUi();
}

function advancePomoPhase(completedNaturally = false) {
  stopTimer();
  if (pomoMode === 'focus') {
    if (completedNaturally) pomoCompletedFocus += 1;
    const isLongBreak = pomoCompletedFocus > 0 && pomoCompletedFocus % 4 === 0;
    setPomoMode(isLongBreak ? 'long' : 'short', false);
    if (completedNaturally) {
      flashHappyEyes();
      showResult(
        isLongBreak ? 'Sesi fokus selesai!' : 'Fokus selesai!',
        isLongBreak ? 'Waktunya istirahat panjang 15 menit' : 'Waktunya istirahat sejenak 5 menit',
        false,
        false
      );
    }
  } else {
    setPomoMode('focus', false);
    if (completedNaturally) {
      flashHappyEyes();
      showResult('Istirahat selesai!', 'Siap lanjut sesi fokus berikutnya?', false, false);
    }
  }
}

function updateTimerUi() {
  const txt = formatTimer(timerRemainingSec);
  const modeLabel = pomoMode === 'focus' ? 'Fokus' : (pomoMode === 'short' ? 'Istirahat' : 'Istirahat Panjang');
  timerDisplay.textContent = txt;
  toolTimer.title = timerRunning ? `Pomodoro ${modeLabel} (${txt})` : `Pomodoro (${txt})`;
  btnTimerToggle.textContent = timerRunning ? 'Jeda' : 'Mulai';
  const cyclePos = (pomoCompletedFocus % 4);
  pomoSessionText.textContent = pomoMode === 'focus' ? `Sesi ${cyclePos + 1}/4` : modeLabel;
  for (const btn of pomoModeButtons) {
    btn.classList.toggle('active', btn.dataset.pomoMode === pomoMode);
  }
  pomoDots.forEach((dot, idx) => {
    dot.classList.toggle('filled', idx < (pomoMode !== 'focus' && cyclePos === 0 ? 4 : cyclePos));
  });
  if (timerRunning && timerDurationSec > 0) {
    const pct = Math.round(((timerDurationSec - timerRemainingSec) / timerDurationSec) * 100);
    setEdgeRingProgress(pct);
  }
}

function stopTimer() {
  timerRunning = false;
  if (timerTickHandle) { clearInterval(timerTickHandle); timerTickHandle = null; }
  applyCompactFace();
  updateTimerUi();
}

for (const btn of pomoModeButtons) {
  btn.addEventListener('click', () => setPomoMode(btn.dataset.pomoMode, true));
}

for (const btn of timerPresetButtons) {
  btn.addEventListener('click', () => {
    stopTimer();
    timerDurationSec = Number(btn.dataset.min) * 60;
    timerRemainingSec = timerDurationSec;
    updateTimerUi();
  });
}

btnTimerToggle.addEventListener('click', () => {
  if (timerRunning) { stopTimer(); return; }
  timerRunning = true;
  applyCompactFace();
  updateTimerUi();
  timerTickHandle = setInterval(() => {
    timerRemainingSec -= 1;
    if (timerRemainingSec <= 0) {
      advancePomoPhase(true);
      return;
    }
    updateTimerUi();
  }, 1000);
});

btnTimerSkip.addEventListener('click', () => advancePomoPhase(false));

btnTimerReset.addEventListener('click', () => {
  stopTimer();
  timerRemainingSec = timerDurationSec;
  if (!isDownloadingActive) setEdgeRingProgress(0);
  updateTimerUi();
});

// Settings controls
chkAutoStart.addEventListener('change', async () => {
  settings = await window.fastsend.updateSettings({ autoStart: chkAutoStart.checked });
  renderSettingsUi();
});

for (const btn of segButtons) {
  btn.addEventListener('click', async () => {
    settings = await window.fastsend.updateSettings({ compactMode: btn.dataset.mode });
    if (btn.dataset.mode === 'auto') showingEyes = true;
    renderSettingsUi();
  });
}

for (const btn of intervalButtons) {
  btn.addEventListener('click', async () => {
    settings = await window.fastsend.updateSettings({ clockInterval: btn.dataset.interval });
    renderSettingsUi();
  });
}

async function saveSleepSettings() {
  settings = await window.fastsend.updateSettings({
    sleepEnabled: chkSleepEnabled.checked,
    sleepStartHour: Math.max(0, Math.min(23, parseInt(inputSleepStart.value, 10) || 0)),
    sleepEndHour: Math.max(0, Math.min(23, parseInt(inputSleepEnd.value, 10) || 0))
  });
  renderSettingsUi();
}
chkSleepEnabled.addEventListener('change', saveSleepSettings);
inputSleepStart.addEventListener('change', saveSleepSettings);
inputSleepEnd.addEventListener('change', saveSleepSettings);

inputUiScale.addEventListener('input', () => {
  uiScaleValue.textContent = `${inputUiScale.value}%`;
});
inputUiScale.addEventListener('change', async () => {
  const uiScale = Math.max(75, Math.min(130, parseInt(inputUiScale.value, 10) || 100));
  settings = await window.fastsend.updateSettings({ uiScale });
  renderSettingsUi();
});

inputPillHeight.addEventListener('input', () => {
  const h = Math.max(20, Math.min(52, parseInt(inputPillHeight.value, 10) || 34));
  pillHeightValue.textContent = `${h}px`;
  applyPillHeight(h);
});
inputPillHeight.addEventListener('change', async () => {
  const pillHeight = Math.max(20, Math.min(52, parseInt(inputPillHeight.value, 10) || 34));
  settings = await window.fastsend.updateSettings({ pillHeight });
  renderSettingsUi();
});

chkDockInTopBar.addEventListener('change', async () => {
  settings = await window.fastsend.updateSettings({ dockInTopBar: chkDockInTopBar.checked });
  renderSettingsUi();
});

btnSaveAlias.addEventListener('click', async () => {
  settings = await window.fastsend.updateSettings({ alias: inputAlias.value });
  renderSettingsUi();
  btnSaveAlias.textContent = 'Tersimpan';
  setTimeout(() => { btnSaveAlias.textContent = 'Simpan'; }, 1400);
});

chkGreetingEnabled.addEventListener('change', async () => {
  settings = await window.fastsend.updateSettings({ greetingEnabled: chkGreetingEnabled.checked });
  renderSettingsUi();
});

chkIdleMoodsEnabled.addEventListener('change', async () => {
  settings = await window.fastsend.updateSettings({ idleMoodsEnabled: chkIdleMoodsEnabled.checked });
  if (!chkIdleMoodsEnabled.checked) clearIdleMood();
  renderSettingsUi();
});

chkAutoUpdate.addEventListener('change', async () => {
  settings = await window.fastsend.updateSettings({ autoUpdateEnabled: chkAutoUpdate.checked });
  renderSettingsUi();
});

function applyUpdateStatusUi(info) {
  if (!info || !info.ok) {
    updateDetailText.textContent = info && info.error ? `Gagal cek: ${info.error}` : 'Tidak dapat terhubung ke GitHub';
    btnInstallUpdate.hidden = true;
    return;
  }
  if (info.available) {
    pendingUpdateInfo = info;
    updateStatusText.textContent = `Versi baru v${info.latestVersion} tersedia`;
    updateDetailText.textContent = `Terpasang v${info.currentVersion} -> v${info.latestVersion}`;
    btnInstallUpdate.textContent = `Update v${info.latestVersion}`;
    btnInstallUpdate.hidden = false;
  } else {
    pendingUpdateInfo = null;
    updateStatusText.textContent = 'Cek rilis terbaru dari aditkurnia/ElevBot';
    updateDetailText.textContent = `Sudah versi terbaru (v${info.currentVersion})`;
    btnInstallUpdate.hidden = true;
  }
}

btnCheckUpdate.addEventListener('click', async () => {
  btnCheckUpdate.disabled = true;
  btnCheckUpdate.textContent = 'Mengecek...';
  updateDetailText.textContent = 'Menghubungi GitHub Releases...';
  const info = await window.fastsend.checkUpdate();
  btnCheckUpdate.disabled = false;
  btnCheckUpdate.textContent = 'Cek Update';
  applyUpdateStatusUi(info);
});

btnInstallUpdate.addEventListener('click', async () => {
  btnInstallUpdate.disabled = true;
  btnCheckUpdate.disabled = true;
  updateDetailText.textContent = 'Menyiapkan unduhan update...';
  const res = await window.fastsend.installUpdate();
  if (!res || !res.ok) {
    btnInstallUpdate.disabled = false;
    btnCheckUpdate.disabled = false;
    updateDetailText.textContent = res && res.error ? res.error : 'Gagal memasang update';
  }
});

btnSaveNickname.addEventListener('click', async () => {
  const clean = inputNickname.value.trim() || 'Tuan';
  settings = await window.fastsend.updateSettings({ userNickname: clean });
  renderSettingsUi();
  btnSaveNickname.textContent = 'Tersimpan';
  setTimeout(() => { btnSaveNickname.textContent = 'Simpan'; }, 1400);
});

btnTestGreeting.addEventListener('click', async () => {
  const clean = inputNickname.value.trim() || 'Tuan';
  if (clean !== settings.userNickname) {
    settings = await window.fastsend.updateSettings({ userNickname: clean });
  }
  isPointerInside = false;
  setState('collapsed');
  setTimeout(() => playWakeGreeting(true), 320);
});

greetingBubble.addEventListener('click', () => {
  dismissGreeting();
});

// Transfer / Incoming / Result controls
btnCancelPick.addEventListener('click', () => { pendingDropFiles = []; setState('drop'); });
function renderTrustedPeers() {
  if (!trustedPeersList) return;
  trustedPeersList.innerHTML = '';
  if (!trustedPeers || trustedPeers.length === 0) {
    trustedPeersList.innerHTML = '<span class="trusted-empty">Belum ada perangkat tepercaya.</span>';
    return;
  }
  for (const peer of trustedPeers) {
    const row = document.createElement('div');
    row.className = 'trusted-item';
    const name = document.createElement('span');
    name.textContent = peer.alias || 'Perangkat';
    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'mini-btn';
    rm.textContent = 'Hapus';
    rm.addEventListener('click', async () => {
      trustedPeers = await window.fastsend.untrustPeer(peer.fingerprint);
      renderTrustedPeers();
    });
    row.appendChild(name);
    row.appendChild(rm);
    trustedPeersList.appendChild(row);
  }
}

btnAccept.addEventListener('click', () => {
  if (!currentIncomingRequestId) return;
  window.fastsend.respondIncoming(currentIncomingRequestId, true);
  currentIncomingRequestId = null;
  currentIncomingSender = null;
  btnCancelTransfer.hidden = true;
  progressTitle.textContent = 'Menerima file...';
  progressDetail.textContent = 'Menyiapkan penyimpanan';
  progressPct.textContent = '0%';
  progressFill.style.width = '0%';
  setState('progress');
});
btnAcceptTrust.addEventListener('click', async () => {
  if (!currentIncomingRequestId) return;
  if (currentIncomingSender && currentIncomingSender.fingerprint) {
    trustedPeers = await window.fastsend.trustPeer(currentIncomingSender.fingerprint, currentIncomingSender.alias);
    renderTrustedPeers();
  }
  window.fastsend.respondIncoming(currentIncomingRequestId, true);
  currentIncomingRequestId = null;
  currentIncomingSender = null;
  btnCancelTransfer.hidden = true;
  progressTitle.textContent = 'Menerima (Tepercaya)...';
  progressDetail.textContent = 'Perangkat disimpan agar otomatis diterima';
  progressPct.textContent = '0%';
  progressFill.style.width = '0%';
  setState('progress');
});
btnDecline.addEventListener('click', () => {
  if (!currentIncomingRequestId) return;
  window.fastsend.respondIncoming(currentIncomingRequestId, false);
  currentIncomingRequestId = null;
  currentIncomingSender = null;
  setState(isPointerInside ? 'tools' : 'collapsed');
});
btnCancelTransfer.addEventListener('click', () => window.fastsend.cancelSend());
btnResultFolder.addEventListener('click', () => window.fastsend.openDownloads());
btnResultClose.addEventListener('click', () => { clearTimeout(resultTimer); setState(isPointerInside ? 'tools' : 'collapsed'); });

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (uiState === 'incoming' && currentIncomingRequestId) btnDecline.click();
    else if (uiState === 'collapsed') return;
    else if (uiState === 'tools' || uiState === 'result') setState('collapsed');
    else setState('tools');
  } else if (e.key === 'Enter' && uiState === 'incoming' && currentIncomingRequestId) {
    btnAccept.click();
  }
});

// IPC Events
window.fastsend.onEvent('peers-updated', (updated) => { peers = updated || []; renderPeers(); });
window.fastsend.onEvent('settings-updated', (updated) => { if (updated) { settings = updated; renderSettingsUi(); } });
window.fastsend.onEvent('cursor-pos', ({ nx, ny, dist, inside }) => {
  if (isGhostPassThrough && (inside === false || dist > 90)) exitGhostPassThrough();

  // Global cursor watchdog: recovers whenever native modals (EyeDropper, File Dialog, Screenshot) swallow mouseleave
  if (typeof inside === 'boolean') {
    if (!inside) {
      if (isPointerInside) isPointerInside = false;
      if (
        !isDraggingFile &&
        !collapseScheduled &&
        uiState !== 'collapsed' &&
        uiState !== 'incoming' &&
        uiState !== 'progress' &&
        uiState !== 'picker'
      ) {
        const delay = uiState === 'tools' || uiState === 'drop' ? 480 : (isDownloadingActive ? 1400 : 2000);
        scheduleCollapse(delay);
      }
    } else if (inside && collapseScheduled && uiState !== 'collapsed') {
      isPointerInside = true;
      clearTimeout(collapseTimer);
      collapseScheduled = false;
    }
  }

  if (uiState !== 'collapsed' || !showingEyes || isDownloadingActive || isGreetingActive || activeIdleMood || robotEyes.classList.contains('happy')) return;
  if (!(cursorTrackingActive || dist < 300)) return;
  const sleepy = isSleepTimeNow();
  robotEyes.style.transform = `translate(${(nx * (sleepy ? 3.5 : 7.5)).toFixed(1)}px, ${(ny * (sleepy ? 1.5 : 3.2)).toFixed(1)}px)`;
});
window.fastsend.onEvent('tool-progress', ({ tool, status, percent }) => {
  if (tool === 'convert') convStatusText.textContent = status;
  if (tool === 'download') {
    dlStatusText.textContent = status;
    if (typeof percent === 'number') {
      const clamped = Math.max(0, Math.min(100, percent));
      dlProgressTrack.hidden = false;
      dlProgressFill.style.width = `${clamped}%`;
      setEdgeRingProgress(clamped);
    }
  }
});
window.fastsend.onEvent('send-state', (state) => {
  if (state.status === 'waiting-approval') {
    btnCancelTransfer.hidden = false;
    progressTitle.textContent = `Menunggu ${state.peerAlias}`;
    progressDetail.textContent = state.fileCount === 1 ? state.firstName : `${state.fileCount} file (${formatBytes(state.totalBytes)})`;
    progressPct.textContent = '...';
    progressFill.style.width = '18%';
    progressSpeed.textContent = 'Konfirmasi di layar Android';
    setState('progress');
  } else if (state.status === 'sending') {
    btnCancelTransfer.hidden = false;
    progressTitle.textContent = `Mengirim ke ${state.peerAlias}`;
    progressDetail.textContent = state.fileCount > 1 ? `(${state.currentIndex}/${state.fileCount}) ${state.currentName}` : state.currentName;
    progressPct.textContent = `${state.percent}%`;
    progressFill.style.width = `${state.percent}%`;
    progressSpeed.textContent = state.speedBps ? `${formatBytes(state.speedBps)}/s` : '';
    setState('progress');
  } else if (state.status === 'done') {
    if (Array.isArray(state.sentPaths) && state.sentPaths.length > 0) {
      addFilesToShelf(state.sentPaths);
    }
    showResult(`Terkirim ke ${state.peerAlias}`, state.fileCount === 1 ? `${state.firstName} · Tersimpan di Rak` : `${state.fileCount} file · Tersimpan di Rak`, false, false);
  } else if (state.status === 'error') {
    showResult('Gagal mengirim', state.message || 'Transfer dibatalkan', true, false);
  }
});
window.fastsend.onEvent('incoming-request', (req) => {
  currentIncomingRequestId = req.requestId;
  currentIncomingSender = req.sender || null;
  incomingSender.textContent = `${req.sender.alias || 'Perangkat'} ingin mengirim`;
  incomingFile.textContent = req.files.length === 1 ? req.files[0].fileName : `${req.files.length} file`;
  incomingSize.textContent = formatBytes(req.totalBytes);
  setState('incoming');
});
window.fastsend.onEvent('trusted-peers-updated', (list) => {
  trustedPeers = Array.isArray(list) ? list : [];
  renderTrustedPeers();
});
window.fastsend.onEvent('resolusi-updated', (data) => {
  if (data && typeof data === 'object') {
    resolusiData = data;
    renderResolusi();
  }
});
window.fastsend.onEvent('incoming-cancelled', () => {
  currentIncomingRequestId = null;
  if (uiState === 'incoming' || uiState === 'progress') showResult('Transfer dibatalkan', 'Pengirim membatalkan permintaan', true, false);
});
window.fastsend.onEvent('receive-progress', (prog) => {
  btnCancelTransfer.hidden = true;
  progressTitle.textContent = `Menerima dari ${prog.senderAlias}`;
  progressDetail.textContent = prog.fileName;
  progressPct.textContent = `${prog.percent}%`;
  progressFill.style.width = `${prog.percent}%`;
  progressSpeed.textContent = `${formatBytes(prog.receivedBytes)} / ${formatBytes(prog.totalBytes)}`;
  setState('progress');
});
window.fastsend.onEvent('receive-complete', (info) => {
  showResult('File diterima', `${info.fileCount} file dari ${info.senderAlias}`, false, true);
});
window.fastsend.onEvent('receive-error', (err) => {
  showResult('Gagal menerima', err.message || 'Kesalahan penyimpanan', true, false);
});
window.fastsend.onEvent('clipboard-history-updated', (items) => {
  clipboardItems = items || [];
  if (uiState === 'clipboard') renderClipboardHistory();
});
window.fastsend.onEvent('clipboard-received', ({ senderAlias, text }) => {
  showResult(`Clipboard dari ${senderAlias}`, text.slice(0, 60), false, false);
});
window.fastsend.onEvent('trigger-greeting', () => {
  playWakeGreeting(false);
});
window.fastsend.onEvent('update-status', (info) => {
  applyUpdateStatusUi(info);
  if (info && info.available && uiState === 'collapsed') {
    isGreetingActive = false;
    greetingTitle.textContent = `Update ElevBot v${info.latestVersion} tersedia`;
    greetingSub.textContent = 'Buka Pengaturan untuk update otomatis.';
    const pillH = Math.max(20, Math.min(52, Math.round(Number(settings.pillHeight) || 34)));
    window.fastsend.setWindowShape({ x: 56, y: 2, width: 348, height: pillH + 86 });
    greetingBubble.setAttribute('aria-hidden', 'false');
    greetingBubble.classList.add('visible');
    setTimeout(() => {
      if (!isGreetingActive) {
        greetingBubble.classList.remove('visible');
        greetingBubble.setAttribute('aria-hidden', 'true');
        if (uiState === 'collapsed') updateWindowShapeForState('collapsed');
      }
    }, 5200);
  }
});
window.fastsend.onEvent('update-progress', (prog) => {
  if (prog.stage === 'downloading') {
    btnInstallUpdate.textContent = `${prog.percent || 0}%`;
    updateDetailText.textContent = `Mengunduh v${prog.version}... ${prog.percent || 0}%`;
  } else if (prog.stage === 'applying') {
    updateDetailText.textContent = 'Memasang & restart ElevBot...';
  } else if (prog.stage === 'error') {
    btnInstallUpdate.disabled = false;
    btnCheckUpdate.disabled = false;
    btnInstallUpdate.textContent = pendingUpdateInfo ? `Update v${pendingUpdateInfo.latestVersion}` : 'Update';
    updateDetailText.textContent = `Gagal: ${prog.error || 'Kesalahan unduhan'}`;
  }
});

// Battery & Charging Reaction on Compact Pill
function flashBatteryReaction(pct, isCharging) {
  clearTimeout(batteryFlashTimer);
  batteryFlashText = isCharging ? `⚡ ${pct}%` : `${pct}%`;
  edgeRingFill.classList.toggle('low-batt', !isCharging && pct <= 20);
  setEdgeRingProgress(pct);
  updateClock();
  applyCompactFace();
  batteryFlashTimer = setTimeout(() => {
    batteryFlashText = '';
    edgeRingFill.classList.remove('low-batt');
    updateClock();
    applyCompactFace();
    if (isCharging) flashHappyEyes();
  }, 3200);
}

function initBatteryMonitor() {
  if (typeof navigator.getBattery !== 'function') return;
  navigator.getBattery().then((batt) => {
    let prevCharging = batt.charging;
    let warnedLow = false;
    batt.addEventListener('chargingchange', () => {
      const pct = Math.round(batt.level * 100);
      if (batt.charging && !prevCharging) {
        warnedLow = false;
        flashBatteryReaction(pct, true);
      }
      prevCharging = batt.charging;
    });
    batt.addEventListener('levelchange', () => {
      const pct = Math.round(batt.level * 100);
      if (!batt.charging && pct <= 20 && !warnedLow) {
        warnedLow = true;
        flashBatteryReaction(pct, false);
      }
    });
  }).catch(() => {});
}

// Init
updateClock();
setInterval(updateClock, 1000);
startRobotEyesLoop();
initBatteryMonitor();
updateTimerUi();

window.fastsend.getState().then((state) => {
  if (state.platform) hostPlatform = state.platform;
  peers = state.peers || [];
  shelfFiles = state.shelf || [];
  clipboardItems = state.clipboardHistory || [];
  if (state.settings) settings = state.settings;
  if (typeof state.quickNote === 'string') noteTextarea.value = state.quickNote;
  if (Array.isArray(state.todos)) todoItems = state.todos;
  if (state.resolusiData && typeof state.resolusiData === 'object') resolusiData = state.resolusiData;
  if (Array.isArray(state.trustedPeers)) trustedPeers = state.trustedPeers;
  renderSettingsUi();
  renderPeers();
  renderShelf();
  renderTodos();
  renderResolusi();
  renderTrustedPeers();
  setState('collapsed');

  // Background pull from secret Gist on startup
  window.fastsend.syncResolusi().then((res) => {
    if (res && res.data) {
      resolusiData = res.data;
      renderResolusi();
      if (res.ok) setResSyncBadge('Tersinkron', '#4ade80');
    }
  }).catch(() => {});

  setInterval(() => {
    if (uiState === 'notes' && activeNotesTab === 'resolusi') {
      renderResolusi();
    }
  }, 60000);
});
