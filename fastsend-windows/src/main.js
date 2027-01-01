const { app, BrowserWindow, ipcMain, screen, dialog, shell, clipboard, desktopCapturer, powerMonitor, Tray, Menu, nativeImage } = require('electron');
const { execFileSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const zlib = require('zlib');
const { FastSendProtocol } = require('./protocol');
const {
  GITHUB_REPO,
  checkForUpdate,
  downloadUpdateAsset,
  launchPortableSelfUpdate,
  launchLinuxDebUpdate
} = require('./updater');
const {
  getConvertTargets,
  canCompressFile,
  convertFileOffline,
  compressFileOffline,
  downloadMedia,
  cancelActiveDownload,
  detectNowPlayingMedia,
  sendMediaControl,
  installYtDlpViaWinget,
  getToolCapabilities
} = require('./tools');

const RUN_REG_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
const RUN_VALUE_NAME = 'ElevBot';

const BASE_WINDOW_WIDTH = 460;
const BASE_WINDOW_HEIGHT = 340;

let mainWindow = null;
let tray = null;
let protocol = null;
let lastLogicalShape = { x: 172, y: 2, width: 116, height: 36 };
let settings = {
  autoStart: false,
  compactMode: 'auto', // 'auto' | 'clock' | 'eyes'
  clockInterval: '1m', // '1m' | '5m' | '10s'
  sleepEnabled: true,
  sleepStartHour: 22,
  sleepEndHour: 6,
  uiScale: 100, // 75 - 130 (%)
  pillHeight: process.platform === 'linux' ? 26 : 34, // 20 - 52 (px)
  dockInTopBar: true, // On Linux (Kali XFCE / Ubuntu GNOME), sit inside the top taskbar
  userNickname: 'Tuan',
  greetingEnabled: true,
  idleMoodsEnabled: true,
  autoUpdateEnabled: true,
  alias: `${os.hostname()} (ElevBot)`
};
let lastGreetingTriggerAt = 0;
let updateCheckTimer = null;
let latestUpdateInfo = null;
let isInstallingUpdate = false;
let cursorTrackTimer = null;
let clipboardWatchTimer = null;
let linuxUnlockProc = null;
let clipboardHistory = [];
let lastObservedClipboard = '';

function getClipboardHistoryPath() {
  return path.join(app.getPath('userData'), 'clipboard-history.json');
}

function loadClipboardHistory() {
  try {
    const raw = fs.readFileSync(getClipboardHistoryPath(), 'utf8');
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) clipboardHistory = arr.slice(0, 15);
  } catch (_) {}
}

function saveClipboardHistory() {
  try {
    fs.mkdirSync(path.dirname(getClipboardHistoryPath()), { recursive: true });
    fs.writeFileSync(getClipboardHistoryPath(), JSON.stringify(clipboardHistory.slice(0, 15), null, 2), 'utf8');
  } catch (_) {}
}

function pushClipboardEntry(text) {
  const clean = String(text || '').trim();
  if (!clean) return false;
  if (clipboardHistory[0] && clipboardHistory[0].text === clean) return false;
  clipboardHistory = [
    { text: clean, ts: Date.now() },
    ...clipboardHistory.filter((item) => item.text !== clean)
  ].slice(0, 15);
  saveClipboardHistory();
  forwardEvent('clipboard-history-updated', clipboardHistory);
  return true;
}

function startClipboardWatcher() {
  loadClipboardHistory();
  try { lastObservedClipboard = clipboard.readText() || ''; } catch (_) {}
  if (clipboardWatchTimer) clearInterval(clipboardWatchTimer);
  clipboardWatchTimer = setInterval(() => {
    try {
      const current = clipboard.readText() || '';
      if (current && current !== lastObservedClipboard) {
        lastObservedClipboard = current;
        pushClipboardEntry(current);
      }
    } catch (_) {}
  }, 1200);
}

function getPortableExePath() {
  if (process.platform === 'linux') {
    return process.env.APPIMAGE || process.execPath;
  }
  return process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
}

function getLinuxAutostartPath() {
  const xdgConfig = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
  return path.join(xdgConfig, 'autostart', 'elevbot.desktop');
}

function isAutoStartRegistered() {
  if (process.platform === 'linux') {
    try {
      return fs.existsSync(getLinuxAutostartPath());
    } catch (_) {
      return false;
    }
  }
  if (process.platform !== 'win32') return false;
  try {
    const out = execFileSync('reg', ['query', RUN_REG_KEY, '/v', RUN_VALUE_NAME], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    });
    const exePath = getPortableExePath().toLowerCase();
    return out.toLowerCase().includes(exePath);
  } catch (_) {
    return false;
  }
}

function setWindowsAutoStart(enable) {
  if (process.platform === 'linux') {
    const desktopPath = getLinuxAutostartPath();
    try {
      if (enable) {
        const execPath = getPortableExePath();
        const quoted = execPath.includes(' ') ? `"${execPath}"` : execPath;
        const desktopEntry = [
          '[Desktop Entry]',
          'Type=Application',
          'Name=ElevBot',
          'Comment=ElevBot Dynamic Island Productivity Hub (Semesta Project)',
          `Exec=${quoted}`,
          'Terminal=false',
          'X-GNOME-Autostart-enabled=true',
          'Categories=Utility;'
        ].join('\n');
        fs.mkdirSync(path.dirname(desktopPath), { recursive: true });
        fs.writeFileSync(desktopPath, desktopEntry + '\n', 'utf8');
      } else if (fs.existsSync(desktopPath)) {
        fs.unlinkSync(desktopPath);
      }
    } catch (_) {}
    return;
  }
  if (process.platform !== 'win32') return;
  // Clean up any stale entries written by older portable builds
  for (const stale of ['electron.app.Electron', 'FastSend']) {
    try {
      execFileSync('reg', ['delete', RUN_REG_KEY, '/v', stale, '/f'], {
        stdio: 'ignore'
      });
    } catch (_) {}
  }

  try {
    if (enable) {
      const exePath = getPortableExePath();
      execFileSync(
        'reg',
        ['add', RUN_REG_KEY, '/v', RUN_VALUE_NAME, '/t', 'REG_SZ', '/d', `"${exePath}"`, '/f'],
        { stdio: 'ignore' }
      );
    } else {
      execFileSync('reg', ['delete', RUN_REG_KEY, '/v', RUN_VALUE_NAME, '/f'], {
        stdio: 'ignore'
      });
    }
  } catch (_) {}
}

function getShelfPath() {
  return path.join(app.getPath('userData'), 'shelf-files.json');
}

function getQuickNotePath() {
  return path.join(app.getPath('userData'), 'quick-note.txt');
}

function getTodosPath() {
  return path.join(app.getPath('userData'), 'todos.json');
}

function loadTodos() {
  try {
    const raw = fs.readFileSync(getTodosPath(), 'utf8');
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((t) => t && typeof t.text === 'string').slice(0, 100) : [];
  } catch (_) {
    return [];
  }
}

function saveTodos(items) {
  try {
    fs.mkdirSync(path.dirname(getTodosPath()), { recursive: true });
    fs.writeFileSync(getTodosPath(), JSON.stringify(Array.isArray(items) ? items.slice(0, 100) : [], null, 2), 'utf8');
  } catch (_) {}
}

// =========================================================================
// RESOLUSI 2027 SYNC (Local JSON + Secret GitHub Gist)
// =========================================================================
const RESOLUSI_GIST_ID = '69a6913e0fb5c1d9732fa26c55ff7b8d';
const RESOLUSI_RAW_URL = `https://gist.githubusercontent.com/aditkurnia/${RESOLUSI_GIST_ID}/raw/resolusi2027.json`;
const RESOLUSI_WEB_URL = 'https://aditkurnia.my.id/resolusi2027.html';

function getResolusiPath() {
  return path.join(app.getPath('userData'), 'resolusi2027.json');
}

function loadResolusiData() {
  try {
    const raw = fs.readFileSync(getResolusiPath(), 'utf8').replace(/^\uFEFF/, '').trim() || '{}';
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) {
    return {};
  }
}

function saveResolusiLocal(data) {
  try {
    fs.mkdirSync(path.dirname(getResolusiPath()), { recursive: true });
    fs.writeFileSync(getResolusiPath(), JSON.stringify(data && typeof data === 'object' ? data : {}, null, 2), 'utf8');
  } catch (_) {}
}

function mergeResolusiData(base, incoming) {
  const out = JSON.parse(JSON.stringify(base && typeof base === 'object' ? base : {}));
  if (!incoming || typeof incoming !== 'object') return out;
  for (const key of Object.keys(incoming)) {
    const inc = incoming[key];
    if (!inc || typeof inc !== 'object') continue;
    const cur = out[key] && typeof out[key] === 'object' ? out[key] : { statuses: {}, customTasks: [], isDemo: false, holidayOverride: null };
    const mergedStatuses = { ...(cur.statuses || {}) };
    if (inc.statuses && typeof inc.statuses === 'object') {
      for (const taskId of Object.keys(inc.statuses)) {
        const curVal = mergedStatuses[taskId];
        const incVal = inc.statuses[taskId];
        // Permanent lock: never revert success/fail back to pending
        if ((curVal === 'success' || curVal === 'fail')) continue;
        if (incVal === 'success' || incVal === 'fail') {
          mergedStatuses[taskId] = incVal;
        }
      }
    }
    const mergedCustomMap = new Map();
    for (const ct of (Array.isArray(cur.customTasks) ? cur.customTasks : [])) {
      if (ct && ct.id) mergedCustomMap.set(ct.id, { ...ct });
    }
    for (const ct of (Array.isArray(inc.customTasks) ? inc.customTasks : [])) {
      if (!ct || !ct.id) continue;
      const existing = mergedCustomMap.get(ct.id);
      if (!existing) {
        mergedCustomMap.set(ct.id, { ...ct });
      } else if (existing.status !== 'success' && existing.status !== 'fail' && (ct.status === 'success' || ct.status === 'fail')) {
        existing.status = ct.status;
      }
    }
    out[key] = {
      statuses: mergedStatuses,
      customTasks: Array.from(mergedCustomMap.values()),
      isDemo: Boolean(cur.isDemo && inc.isDemo),
      holidayOverride: typeof inc.holidayOverride === 'boolean' ? inc.holidayOverride : (typeof cur.holidayOverride === 'boolean' ? cur.holidayOverride : null)
    };
  }
  return out;
}

function pullResolusiFromGist() {
  return new Promise((resolve, reject) => {
    const https = require('https');
    const url = `${RESOLUSI_RAW_URL}?t=${Date.now()}`;
    const req = https.get(url, { timeout: 8000, headers: { 'Cache-Control': 'no-cache' } }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          return reject(new Error(`HTTP ${res.statusCode}`));
        }
        try {
          const cleanBody = String(body || '{}').replace(/^\uFEFF/, '').trim() || '{}';
          const parsed = JSON.parse(cleanBody);
          resolve(parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {});
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('Timeout')); });
  });
}

function pushResolusiToGist(data) {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      files: {
        'resolusi2027.json': {
          content: JSON.stringify(data, null, 2)
        }
      }
    });
    const ghBin = process.platform === 'win32' ? 'gh.exe' : 'gh';
    const child = spawn(ghBin, ['api', '-X', 'PATCH', `gists/${RESOLUSI_GIST_ID}`, '--input', '-'], {
      stdio: ['pipe', 'ignore', 'pipe'],
      windowsHide: true
    });
    let stderr = '';
    child.stderr.on('data', (c) => { stderr += c.toString(); });
    child.on('error', (err) => resolve({ ok: false, error: err.message }));
    child.on('close', (code) => {
      if (code === 0) resolve({ ok: true });
      else resolve({ ok: false, error: stderr.trim() || `gh exit ${code}` });
    });
    child.stdin.write(payload);
    child.stdin.end();
  });
}

function getTrustedPeersPath() {
  return path.join(app.getPath('userData'), 'trusted-peers.json');
}

function loadTrustedPeers() {
  try {
    const raw = fs.readFileSync(getTrustedPeersPath(), 'utf8');
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((p) => p && p.fingerprint) : [];
  } catch (_) {
    return [];
  }
}

function saveTrustedPeers(list) {
  try {
    fs.mkdirSync(path.dirname(getTrustedPeersPath()), { recursive: true });
    fs.writeFileSync(getTrustedPeersPath(), JSON.stringify(list || [], null, 2), 'utf8');
  } catch (_) {}
}

function isPeerTrusted(fingerprint) {
  if (!fingerprint) return false;
  return loadTrustedPeers().some((p) => p.fingerprint === fingerprint);
}

function addTrustedPeer(fingerprint, alias) {
  if (!fingerprint) return loadTrustedPeers();
  const list = loadTrustedPeers().filter((p) => p.fingerprint !== fingerprint);
  list.unshift({
    fingerprint: String(fingerprint),
    alias: String(alias || 'Perangkat').slice(0, 60),
    addedAt: Date.now()
  });
  saveTrustedPeers(list);
  return list;
}

function removeTrustedPeer(fingerprint) {
  const list = loadTrustedPeers().filter((p) => p.fingerprint !== fingerprint);
  saveTrustedPeers(list);
  return list;
}

function loadShelfItems() {
  try {
    const raw = fs.readFileSync(getShelfPath(), 'utf8');
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((item) => item && item.path && fs.existsSync(item.path));
  } catch (_) {
    return [];
  }
}

function saveShelfItems(items) {
  try {
    fs.mkdirSync(path.dirname(getShelfPath()), { recursive: true });
    fs.writeFileSync(getShelfPath(), JSON.stringify(items || [], null, 2), 'utf8');
  } catch (_) {}
}

function loadQuickNote() {
  try {
    return fs.readFileSync(getQuickNotePath(), 'utf8');
  } catch (_) {
    return '';
  }
}

function getSettingsPath() {
  return path.join(app.getPath('userData'), 'fastsend-settings.json');
}

function loadSettings() {
  try {
    const raw = fs.readFileSync(getSettingsPath(), 'utf8');
    const parsed = JSON.parse(raw);
    settings = { ...settings, ...parsed };
  } catch (_) {}
  if (process.platform === 'win32') {
    if (settings.autoStart && !isAutoStartRegistered()) {
      // Repair broken temp-path registration automatically
      setWindowsAutoStart(true);
    }
    settings.autoStart = isAutoStartRegistered();
  } else if (process.platform === 'linux') {
    settings.autoStart = isAutoStartRegistered();
  }
}

function getScaleFactor() {
  const num = Number(settings.uiScale);
  const clamped = Number.isFinite(num) ? Math.max(75, Math.min(130, num)) : 100;
  return clamped / 100;
}

function getWindowDimensions() {
  const scale = getScaleFactor();
  return {
    width: Math.round(BASE_WINDOW_WIDTH * scale),
    height: Math.round(BASE_WINDOW_HEIGHT * scale),
    scale
  };
}

function applyScaledShape(rect) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (!rect) {
    try { mainWindow.setShape([]); } catch (_) {}
    return;
  }
  lastLogicalShape = rect;
  const scale = getScaleFactor();
  try {
    mainWindow.setShape([
      {
        x: Math.max(0, Math.round(rect.x * scale)),
        y: Math.max(0, Math.round(rect.y * scale)),
        width: Math.max(1, Math.round(rect.width * scale)),
        height: Math.max(1, Math.round(rect.height * scale))
      }
    ]);
  } catch (_) {}
}

function applyWindowScale() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const { width, height, scale } = getWindowDimensions();
  mainWindow.setMinimumSize(width, height);
  mainWindow.setMaximumSize(width, height);
  mainWindow.setSize(width, height, false);
  mainWindow.webContents.setZoomFactor(scale);
  positionTopCenter(mainWindow);
  applyScaledShape(lastLogicalShape);
}

function saveSettings(partial) {
  settings = { ...settings, ...partial };
  if (typeof partial.uiScale !== 'undefined') {
    const num = Number(partial.uiScale);
    settings.uiScale = Number.isFinite(num) ? Math.max(75, Math.min(130, Math.round(num))) : 100;
    applyWindowScale();
  }
  if (typeof partial.pillHeight !== 'undefined') {
    const h = Number(partial.pillHeight);
    settings.pillHeight = Number.isFinite(h) ? Math.max(20, Math.min(52, Math.round(h))) : 34;
  }
  if (typeof partial.dockInTopBar === 'boolean') {
    settings.dockInTopBar = partial.dockInTopBar;
    if (mainWindow && !mainWindow.isDestroyed()) positionTopCenter(mainWindow);
  }
  if (typeof partial.userNickname === 'string') {
    settings.userNickname = partial.userNickname.trim().slice(0, 24) || 'Tuan';
  }
  try {
    fs.mkdirSync(path.dirname(getSettingsPath()), { recursive: true });
    fs.writeFileSync(getSettingsPath(), JSON.stringify(settings, null, 2), 'utf8');
  } catch (_) {}

  if (typeof partial.autoStart === 'boolean') {
    setWindowsAutoStart(partial.autoStart);
    settings.autoStart = isAutoStartRegistered();
  }

  if (typeof partial.alias === 'string' && protocol) {
    const clean = partial.alias.trim() || `${os.hostname()} (ElevBot)`;
    settings.alias = clean;
    protocol.alias = clean;
    protocol.announce();
  }

  return settings;
}

// Build a valid RGBA PNG buffer in pure Node so nativeImage is NEVER empty on Windows
function buildSolidPngBuffer(size, rgbaFill, rgbaBorder) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const isBorder = x < 2 || y < 2 || x >= size - 2 || y >= size - 2;
      const c = isBorder ? rgbaBorder : rgbaFill;
      raw[idx] = c[0];
      raw[idx + 1] = c[1];
      raw[idx + 2] = c[2];
      raw[idx + 3] = c[3];
    }
  }

  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[n] = c >>> 0;
  }
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const typeBuf = Buffer.from(type, 'ascii');
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
  };

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

let cachedDragIcon = null;

function createTrayIcon() {
  return nativeImage.createFromBuffer(
    buildSolidPngBuffer(16, [13, 14, 18, 255], [16, 185, 129, 255])
  );
}

function createDragFileIcon() {
  if (!cachedDragIcon || cachedDragIcon.isEmpty()) {
    cachedDragIcon = nativeImage.createFromBuffer(
      buildSolidPngBuffer(32, [13, 14, 18, 235], [16, 185, 129, 255])
    );
  }
  return cachedDragIcon;
}

function positionTopCenter(win) {
  const display = screen.getPrimaryDisplay();
  const { x, y, width } = display.bounds;
  const workArea = display.workArea || display.bounds;
  const { width: winWidth } = getWindowDimensions();
  const winX = Math.round(x + (width - winWidth) / 2);
  let winY = y + 6;
  if (process.platform === 'linux') {
    if (settings.dockInTopBar !== false) {
      // Sit directly inside the Kali XFCE / Ubuntu GNOME top taskbar (y = 0)
      winY = y;
    } else {
      winY = Math.max(y + 6, workArea.y + 4);
    }
  }
  win.setPosition(winX, winY, false);
}

function createWindow() {
  const { width: winW, height: winH, scale } = getWindowDimensions();
  const winOptions = {
    width: winW,
    height: winH,
    minWidth: winW,
    maxWidth: winW,
    minHeight: winH,
    maxHeight: winH,
    title: '',
    frame: false,
    transparent: true,
    resizable: true,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    roundedCorners: false,
    alwaysOnTop: true,
    focusable: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      zoomFactor: scale
    }
  };
  if (process.platform === 'linux') {
    // Allow window to sit at y = 0 inside the top panel on XFCE (Kali) & GNOME (Ubuntu)
    winOptions.type = 'dock';
  }
  mainWindow = new BrowserWindow(winOptions);

  mainWindow.setMenu(null);
  mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
  if (process.platform === 'linux') {
    try { mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); } catch (_) {}
  }
  mainWindow.webContents.setZoomFactor(scale);
  positionTopCenter(mainWindow);

  // Generous clip margin around the pill so rounded corners are never clipped at any scale/DPI
  applyScaledShape({ x: 172, y: 2, width: 116, height: 36 });

  // Re-apply zoom & window size after navigation completes (Chromium resets zoomFactor on loadFile)
  mainWindow.webContents.on('did-finish-load', () => {
    applyWindowScale();
  });

  mainWindow.once('ready-to-show', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      applyWindowScale();
      mainWindow.showInactive();
      mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
      if (process.platform === 'linux') {
        positionTopCenter(mainWindow);
        setTimeout(() => {
          if (mainWindow && !mainWindow.isDestroyed()) positionTopCenter(mainWindow);
        }, 150);
      }
      if (settings.greetingEnabled !== false) {
        setTimeout(() => {
          lastGreetingTriggerAt = Date.now();
          forwardEvent('trigger-greeting', { reason: 'boot' });
        }, 700);
      }
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  startCursorTracker();
  startClipboardWatcher();

  screen.on('display-metrics-changed', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      positionTopCenter(mainWindow);
    }
  });
}

function startCursorTracker() {
  if (cursorTrackTimer) clearInterval(cursorTrackTimer);
  cursorTrackTimer = setInterval(() => {
    if (!mainWindow || mainWindow.isDestroyed() || !mainWindow.isVisible()) return;
    try {
      const pt = screen.getCursorScreenPoint();
      const bounds = mainWindow.getBounds();
      const scale = getScaleFactor();
      const shape = lastLogicalShape || { x: 0, y: 0, width: BASE_WINDOW_WIDTH, height: BASE_WINDOW_HEIGHT };
      const rx = bounds.x + shape.x * scale;
      const ry = bounds.y + shape.y * scale;
      const rw = shape.width * scale;
      const rh = shape.height * scale;
      const inside = pt.x >= rx - 8 && pt.x <= rx + rw + 8 && pt.y >= ry - 4 && pt.y <= ry + rh + 8;

      const centerX = bounds.x + bounds.width / 2;
      const centerY = bounds.y + 19 * scale;
      const dx = pt.x - centerX;
      const dy = pt.y - centerY;
      const dist = Math.hypot(dx, dy);
      // Normalize to [-1, 1] for smooth eye tracking
      const nx = Math.max(-1, Math.min(1, dx / 420));
      const ny = Math.max(-1, Math.min(1, dy / 320));
      forwardEvent('cursor-pos', { nx, ny, dist, inside });
    } catch (_) {}
  }, 90);
}

function createTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip(`ElevBot v${app.getVersion()} — Dynamic Island`);

  const updateMenu = () => {
    const peerCount = protocol ? protocol.getPeers().length : 0;
    const contextMenu = Menu.buildFromTemplate([
      { label: `ElevBot v${app.getVersion()} (${peerCount} perangkat aktif)`, enabled: false },
      { type: 'separator' },
      {
        label: 'Jalankan Otomatis Saat Startup',
        type: 'checkbox',
        checked: settings.autoStart,
        click: (item) => {
          const updated = saveSettings({ autoStart: item.checked });
          forwardEvent('settings-updated', updated);
        }
      },
      {
        label: 'Refresh Perangkat',
        click: () => protocol && protocol.announce()
      },
      {
        label: 'Buka Folder Unduhan',
        click: () => protocol && shell.openPath(protocol.downloadDir)
      },
      {
        label: mainWindow && mainWindow.isVisible() ? 'Sembunyikan Island' : 'Tampilkan Island',
        click: () => {
          if (!mainWindow) return;
          if (mainWindow.isVisible()) {
            mainWindow.hide();
          } else {
            mainWindow.showInactive();
            mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
          }
          updateMenu();
        }
      },
      { type: 'separator' },
      { label: 'Keluar', click: () => app.quit() }
    ]);
    tray.setContextMenu(contextMenu);
  };

  updateMenu();
  if (protocol) {
    protocol.on('peers-updated', updateMenu);
  }
}

function forwardEvent(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(`fastsend:${channel}`, payload);
  }
}

async function initProtocol() {
  protocol = new FastSendProtocol({
    alias: settings.alias,
    knownPeersFile: path.join(app.getPath('userData'), 'known-peers.json')
  });
  await protocol.start();

  protocol.on('peers-updated', (peers) => forwardEvent('peers-updated', peers));
  protocol.on('send-state', (state) => forwardEvent('send-state', state));
  protocol.on('incoming-request', (req) => {
    const senderFp = req.sender && req.sender.fingerprint;
    if (senderFp && isPeerTrusted(senderFp)) {
      if (mainWindow && !mainWindow.isDestroyed()) {
        if (!mainWindow.isVisible()) mainWindow.showInactive();
        mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
      }
      protocol.respondIncomingDecision(req.requestId, true);
      forwardEvent('receive-progress', {
        senderAlias: (req.sender && req.sender.alias) || 'Perangkat Tepercaya',
        fileName: req.files && req.files[0] ? req.files[0].fileName : 'File',
        receivedBytes: 0,
        totalBytes: req.totalBytes || 0,
        percent: 0
      });
      return;
    }
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (!mainWindow.isVisible()) mainWindow.showInactive();
      mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
    }
    forwardEvent('incoming-request', req);
  });
  protocol.on('incoming-cancelled', (info) => forwardEvent('incoming-cancelled', info));
  protocol.on('receive-progress', (prog) => forwardEvent('receive-progress', prog));
  protocol.on('receive-complete', (info) => forwardEvent('receive-complete', info));
  protocol.on('receive-error', (err) => forwardEvent('receive-error', err));
  protocol.on('clipboard-received', ({ senderAlias, text }) => {
    try {
      lastObservedClipboard = text;
      clipboard.writeText(text);
      pushClipboardEntry(text);
    } catch (_) {}
    forwardEvent('clipboard-received', { senderAlias, text });
  });
}

function registerIpc() {
  ipcMain.on('fastsend:set-ignore-mouse', (_, ignore) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (ignore) {
      mainWindow.setIgnoreMouseEvents(true, { forward: true });
    } else {
      mainWindow.setIgnoreMouseEvents(false);
    }
  });

  ipcMain.on('fastsend:set-window-shape', (_, rect) => {
    applyScaledShape(rect);
  });

  ipcMain.on('fastsend:start-drag', (event, filePaths) => {
    const valid = (Array.isArray(filePaths) ? filePaths : [filePaths]).filter(
      (p) => typeof p === 'string' && fs.existsSync(p)
    );
    if (valid.length === 0) return;
    const dragIcon = createDragFileIcon();
    if (valid.length === 1) {
      event.sender.startDrag({ file: valid[0], icon: dragIcon });
    } else {
      event.sender.startDrag({ files: valid, icon: dragIcon });
    }
  });

  ipcMain.handle('fastsend:get-state', async () => ({
    platform: process.platform,
    deviceInfo: protocol.getDeviceInfo(false),
    peers: protocol.getPeers(),
    downloadDir: protocol.downloadDir,
    settings,
    shelf: loadShelfItems(),
    clipboardHistory,
    quickNote: loadQuickNote(),
    todos: loadTodos(),
    resolusiData: loadResolusiData(),
    trustedPeers: loadTrustedPeers(),
    capabilities: await getToolCapabilities()
  }));

  ipcMain.handle('fastsend:clear-clipboard-history', () => {
    clipboardHistory = [];
    saveClipboardHistory();
    forwardEvent('clipboard-history-updated', clipboardHistory);
    return { ok: true };
  });

  ipcMain.handle('fastsend:send-clipboard', async (_, { peerFingerprint, text }) => {
    try {
      const res = await protocol.sendClipboardText(peerFingerprint, text);
      return { ok: true, peerAlias: res.peerAlias };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('fastsend:media-control', (_, action) => sendMediaControl(action));

  ipcMain.handle('fastsend:can-compress', (_, filePath) => canCompressFile(filePath));

  ipcMain.handle('fastsend:compress-file', async (_, filePath) => {
    try {
      const outDir = path.join(protocol.downloadDir, 'Compressed');
      const res = await compressFileOffline(filePath, outDir, (prog) => {
        forwardEvent('tool-progress', { tool: 'convert', ...prog });
      });
      return { ok: true, ...res };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('fastsend:get-screen-source-id', async () => {
    try {
      const sources = await desktopCapturer.getSources({ types: ['screen'] });
      return sources[0] ? sources[0].id : null;
    } catch (_) {
      return null;
    }
  });

  ipcMain.handle('fastsend:save-recording', async (_, arrayBuffer) => {
    try {
      const recDir = path.join(protocol.downloadDir, 'Recordings');
      fs.mkdirSync(recDir, { recursive: true });
      const now = new Date();
      const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
      const fileName = `ElevBot-Rec-${stamp}.webm`;
      const outPath = path.join(recDir, fileName);
      fs.writeFileSync(outPath, Buffer.from(arrayBuffer));
      const stat = fs.statSync(outPath);
      return { ok: true, item: { path: outPath, name: fileName, size: stat.size } };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('fastsend:capture-screenshot', async () => {
    try {
      const display = screen.getPrimaryDisplay();
      const { width, height } = display.size;
      const scale = display.scaleFactor || 1;
      const wasVisible = mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible();
      if (wasVisible) mainWindow.hide();
      await new Promise((r) => setTimeout(r, 180));

      const sources = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: { width: Math.round(width * scale), height: Math.round(height * scale) }
      });

      if (wasVisible && mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.showInactive();
        mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
      }

      const primary = sources[0];
      if (!primary || primary.thumbnail.isEmpty()) {
        return { ok: false, error: 'Gagal menangkap layar' };
      }

      const shotDir = path.join(protocol.downloadDir, 'Screenshots');
      fs.mkdirSync(shotDir, { recursive: true });
      const now = new Date();
      const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
      const fileName = `ElevBot-Shot-${stamp}.png`;
      const outPath = path.join(shotDir, fileName);
      fs.writeFileSync(outPath, primary.thumbnail.toPNG());
      clipboard.writeImage(primary.thumbnail);

      const stat = fs.statSync(outPath);
      return { ok: true, item: { path: outPath, name: fileName, size: stat.size } };
    } catch (err) {
      if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) {
        mainWindow.showInactive();
      }
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('fastsend:save-shelf', (_, items) => {
    saveShelfItems(items);
    return { ok: true };
  });

  ipcMain.handle('fastsend:save-note', (_, text) => {
    try {
      fs.mkdirSync(path.dirname(getQuickNotePath()), { recursive: true });
      fs.writeFileSync(getQuickNotePath(), String(text || ''), 'utf8');
    } catch (_) {}
    return { ok: true };
  });

  ipcMain.handle('fastsend:save-todos', (_, items) => {
    saveTodos(items);
    return { ok: true };
  });

  ipcMain.handle('fastsend:trust-peer', (_, { fingerprint, alias }) => {
    const updated = addTrustedPeer(fingerprint, alias);
    forwardEvent('trusted-peers-updated', updated);
    return updated;
  });

  ipcMain.handle('fastsend:untrust-peer', (_, fingerprint) => {
    const updated = removeTrustedPeer(fingerprint);
    forwardEvent('trusted-peers-updated', updated);
    return updated;
  });

  ipcMain.handle('fastsend:read-clipboard', () => {
    try {
      return clipboard.readText() || '';
    } catch (_) {
      return '';
    }
  });

  ipcMain.handle('fastsend:write-clipboard', (_, text) => {
    try {
      clipboard.writeText(String(text || ''));
    } catch (_) {}
    return { ok: true };
  });

  ipcMain.handle('fastsend:get-capabilities', () => getToolCapabilities());

  ipcMain.handle('fastsend:convert-targets', (_, filePath) => getConvertTargets(filePath));

  ipcMain.handle('fastsend:convert-file', async (_, { filePath, targetExt }) => {
    try {
      const outDir = path.join(protocol.downloadDir, 'Converted');
      const outPath = await convertFileOffline(filePath, targetExt, outDir, (prog) => {
        forwardEvent('tool-progress', { tool: 'convert', ...prog });
      });
      return { ok: true, outputPath: outPath };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('fastsend:download-media', async (_, { url, format }) => {
    try {
      const outDir = path.join(protocol.downloadDir, 'Media');
      const outPath = await downloadMedia(url, format, outDir, (prog) => {
        forwardEvent('tool-progress', { tool: 'download', ...prog });
      });
      return { ok: true, outputPath: outPath };
    } catch (err) {
      return { ok: false, code: err.code || null, error: err.message };
    }
  });

  ipcMain.handle('fastsend:install-ytdlp', async () => {
    try {
      await installYtDlpViaWinget((prog) => {
        forwardEvent('tool-progress', { tool: 'download', ...prog });
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('fastsend:cancel-download', () => {
    cancelActiveDownload();
    return { ok: true };
  });

  ipcMain.handle('fastsend:detect-playing', () => detectNowPlayingMedia());

  ipcMain.handle('fastsend:pick-single-file', async () => {
    if (mainWindow) mainWindow.setIgnoreMouseEvents(false);
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Pilih file untuk dikonversi',
      properties: ['openFile']
    });
    return result.canceled ? '' : (result.filePaths[0] || '');
  });

  ipcMain.handle('fastsend:show-in-folder', (_, filePath) => {
    if (filePath && fs.existsSync(filePath)) {
      shell.showItemInFolder(filePath);
    } else if (protocol) {
      shell.openPath(protocol.downloadDir);
    }
    return { ok: true };
  });

  ipcMain.handle('fastsend:update-settings', (_, partial) => {
    const updated = saveSettings(partial || {});
    forwardEvent('settings-updated', updated);
    return updated;
  });

  ipcMain.handle('fastsend:inspect-files', (_, filePaths) => {
    const items = [];
    for (const fp of filePaths || []) {
      try {
        const stat = fs.statSync(fp);
        if (stat.isFile()) {
          items.push({
            path: fp,
            name: path.basename(fp),
            size: stat.size
          });
        }
      } catch (_) {}
    }
    return items;
  });

  ipcMain.handle('fastsend:refresh-peers', () => {
    protocol.announce();
    protocol.probeKnownEndpoints();
    protocol.scanLanSubnet();
    return protocol.getPeers();
  });

  ipcMain.handle('fastsend:pick-files', async () => {
    if (mainWindow) mainWindow.setIgnoreMouseEvents(false);
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Pilih file untuk ElevBot',
      properties: ['openFile', 'multiSelections']
    });
    return result.canceled ? [] : result.filePaths;
  });

  ipcMain.handle('fastsend:send-files', async (_, { peerFingerprint, filePaths }) => {
    try {
      await protocol.sendFiles(peerFingerprint, filePaths);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('fastsend:cancel-send', () => {
    protocol.cancelActiveSend();
    return { ok: true };
  });

  ipcMain.handle('fastsend:respond-incoming', (_, { requestId, accept }) => {
    protocol.respondIncomingDecision(requestId, accept);
    return { ok: true };
  });

  ipcMain.handle('fastsend:open-downloads', async () => {
    await shell.openPath(protocol.downloadDir);
    return { ok: true };
  });

  ipcMain.handle('fastsend:open-file', async (_, filePath) => {
    if (filePath && fs.existsSync(filePath)) {
      await shell.openPath(filePath);
    }
    return { ok: true };
  });

  ipcMain.handle('fastsend:check-update', async () => {
    try {
      const info = await checkForUpdate(app.getVersion());
      latestUpdateInfo = info;
      forwardEvent('update-status', info);
      return info;
    } catch (err) {
      return { ok: false, error: err.message, currentVersion: app.getVersion(), repo: GITHUB_REPO };
    }
  });

  ipcMain.handle('fastsend:install-update', async () => {
    if (isInstallingUpdate) return { ok: false, error: 'Update sedang diproses' };
    try {
      const info = latestUpdateInfo && latestUpdateInfo.available
        ? latestUpdateInfo
        : await checkForUpdate(app.getVersion());
      latestUpdateInfo = info;
      if (!info.available || !info.asset) {
        return { ok: false, error: 'Sudah versi terbaru' };
      }
      if (!app.isPackaged) {
        await shell.openExternal(info.releaseUrl);
        return { ok: false, error: 'Mode dev: membuka halaman rilis GitHub' };
      }
      isInstallingUpdate = true;
      forwardEvent('update-progress', { stage: 'downloading', percent: 0, version: info.latestVersion });
      const dl = await downloadUpdateAsset(info.asset, app.getVersion(), (prog) => {
        forwardEvent('update-progress', { stage: 'downloading', percent: prog.percent, received: prog.received, total: prog.total, version: info.latestVersion });
      });
      forwardEvent('update-progress', { stage: 'applying', percent: 100, version: info.latestVersion });
      if (process.platform === 'linux' && !process.env.APPIMAGE && /\.deb$/i.test(info.asset.name || '')) {
        launchLinuxDebUpdate({
          downloadedDebPath: dl.destPath,
          pid: process.pid,
          restartBin: process.execPath
        });
      } else {
        launchPortableSelfUpdate({
          currentExePath: getPortableExePath(),
          downloadedExePath: dl.destPath,
          targetFileName: info.asset.name,
          pid: process.pid
        });
      }
      setTimeout(() => {
        app.quit();
      }, 450);
      return { ok: true, version: info.latestVersion };
    } catch (err) {
      isInstallingUpdate = false;
      forwardEvent('update-progress', { stage: 'error', error: err.message });
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('fastsend:open-repo', async () => {
    await shell.openExternal(`https://github.com/${GITHUB_REPO}`);
    return { ok: true };
  });

  ipcMain.handle('fastsend:save-resolusi', async (_, data) => {
    const merged = mergeResolusiData(loadResolusiData(), data);
    saveResolusiLocal(merged);
    const pushRes = await pushResolusiToGist(merged);
    forwardEvent('resolusi-updated', merged);
    return { ok: true, synced: pushRes.ok, syncError: pushRes.error || '', data: merged };
  });

  ipcMain.handle('fastsend:sync-resolusi', async () => {
    const local = loadResolusiData();
    try {
      const remote = await pullResolusiFromGist();
      const merged = mergeResolusiData(remote, local);
      saveResolusiLocal(merged);
      const localChangedRemote = JSON.stringify(merged) !== JSON.stringify(remote);
      let synced = true;
      if (localChangedRemote) {
        const pushRes = await pushResolusiToGist(merged);
        synced = pushRes.ok;
      }
      forwardEvent('resolusi-updated', merged);
      return { ok: true, synced, data: merged };
    } catch (err) {
      return { ok: false, error: err.message, data: local };
    }
  });

  ipcMain.handle('fastsend:open-resolusi-web', async () => {
    await shell.openExternal(RESOLUSI_WEB_URL);
    return { ok: true };
  });
}

if (process.platform === 'linux') {
  app.commandLine.appendSwitch('enable-transparent-visuals');
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      positionTopCenter(mainWindow);
      mainWindow.show();
      mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
      mainWindow.focus();
      forwardEvent('trigger-greeting', { reason: 'relaunch' });
    }
  });
  app.whenReady().then(async () => {
    loadSettings();
    await initProtocol();
    registerIpc();
    createWindow();
    createTray();

    const triggerWakeGreeting = (reason) => {
      if (settings.greetingEnabled === false) return;
      const now = Date.now();
      if (now - lastGreetingTriggerAt < 8000) return;
      lastGreetingTriggerAt = now;
      setTimeout(() => {
        forwardEvent('trigger-greeting', { reason });
      }, 900);
    };
    powerMonitor.on('resume', () => triggerWakeGreeting('resume'));
    powerMonitor.on('unlock-screen', () => triggerWakeGreeting('unlock'));

    if (process.platform === 'linux') {
      try {
        linuxUnlockProc = spawn(
          'dbus-monitor',
          [
            '--session',
            "type='signal',interface='org.xfce.ScreenSaver',member='ActiveChanged'",
            "type='signal',interface='org.gnome.ScreenSaver',member='ActiveChanged'",
            "type='signal',interface='org.freedesktop.ScreenSaver',member='ActiveChanged'"
          ],
          { stdio: ['ignore', 'pipe', 'ignore'] }
        );
        let sawSignal = false;
        let buffer = '';
        linuxUnlockProc.stdout.on('data', (chunk) => {
          buffer += chunk.toString('utf8');
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (line.includes('ActiveChanged')) {
              sawSignal = true;
            } else if (sawSignal && line.includes('boolean false')) {
              sawSignal = false;
              triggerWakeGreeting('linux-unlock');
            } else if (sawSignal && line.includes('boolean true')) {
              sawSignal = false;
            }
          }
        });
        linuxUnlockProc.on('error', () => { linuxUnlockProc = null; });
      } catch (_) {}
    }

    const runAutoUpdateCheck = async () => {
      if (settings.autoUpdateEnabled === false) return;
      try {
        const info = await checkForUpdate(app.getVersion());
        latestUpdateInfo = info;
        if (info.available) {
          forwardEvent('update-status', info);
        }
      } catch (_) {}
    };
    setTimeout(runAutoUpdateCheck, 15000);
    updateCheckTimer = setInterval(runAutoUpdateCheck, 6 * 60 * 60 * 1000);
  });

  app.on('before-quit', async () => {
    if (cursorTrackTimer) clearInterval(cursorTrackTimer);
    if (clipboardWatchTimer) clearInterval(clipboardWatchTimer);
    if (updateCheckTimer) clearInterval(updateCheckTimer);
    if (linuxUnlockProc) {
      try { linuxUnlockProc.kill(); } catch (_) {}
      linuxUnlockProc = null;
    }
    if (protocol) await protocol.stop();
  });

  app.on('window-all-closed', () => {
    // Keep alive in tray
  });
}
