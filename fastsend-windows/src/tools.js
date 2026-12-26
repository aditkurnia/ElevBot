const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const { execFile, spawn } = require('child_process');
const { BrowserWindow } = require('electron');

const VIDEO_EXTS = new Set(['.mp4', '.mkv', '.mov', '.avi', '.webm', '.flv', '.wmv', '.m4v', '.ts']);
const AUDIO_EXTS = new Set(['.mp3', '.wav', '.m4a', '.aac', '.flac', '.ogg', '.opus', '.wma']);
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif', '.tiff', '.ico']);
const DOC_EXTS = new Set(['.txt', '.md', '.html', '.htm', '.json', '.csv', '.log']);

function findBinary(name) {
  return new Promise((resolve) => {
    if (process.platform === 'linux') {
      const localBin = path.join(process.env.HOME || '', '.local', 'bin', name);
      if (localBin && fs.existsSync(localBin)) {
        resolve(localBin);
        return;
      }
    }
    const cmd = process.platform === 'win32' ? 'where' : 'which';
    execFile(cmd, [name], { windowsHide: true }, (err, stdout) => {
      if (!err && stdout) {
        const first = stdout.trim().split(/\r?\n/)[0];
        if (first && fs.existsSync(first)) {
          resolve(first);
          return;
        }
      }
      resolve(null);
    });
  });
}

function uniquePath(dir, baseName) {
  fs.mkdirSync(dir, { recursive: true });
  const ext = path.extname(baseName);
  const stem = path.basename(baseName, ext);
  let candidate = path.join(dir, baseName);
  let i = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.join(dir, `${stem} (${i})${ext}`);
    i += 1;
  }
  return candidate;
}

function getConvertTargets(filePath) {
  const ext = path.extname(filePath || '').toLowerCase();
  if (VIDEO_EXTS.has(ext)) {
    return ['mp4', 'mp3', 'wav', 'm4a', 'mkv', 'webm', 'gif'].filter((t) => `.${t}` !== ext);
  }
  if (AUDIO_EXTS.has(ext)) {
    return ['mp3', 'wav', 'm4a', 'flac', 'ogg'].filter((t) => `.${t}` !== ext);
  }
  if (IMAGE_EXTS.has(ext)) {
    return ['png', 'jpg', 'webp', 'bmp', 'pdf', 'ico'].filter((t) => `.${t}` !== ext);
  }
  if (DOC_EXTS.has(ext)) {
    const base = ['pdf', 'txt', 'html'].filter((t) => `.${t}` !== ext);
    return base;
  }
  return [];
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function convertTextOrImageToPdf(inputPath, outputPath) {
  const ext = path.extname(inputPath).toLowerCase();
  let html = '';

  if (IMAGE_EXTS.has(ext)) {
    const data = fs.readFileSync(inputPath).toString('base64');
    const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : `image/${ext.slice(1)}`;
    html = `<!DOCTYPE html><html><body style="margin:0;display:flex;align-items:center;justify-content:center;background:#fff;">
      <img src="data:${mime};base64,${data}" style="max-width:100%;max-height:100vh;object-fit:contain;" />
    </body></html>`;
  } else if (ext === '.html' || ext === '.htm') {
    html = fs.readFileSync(inputPath, 'utf8');
  } else {
    const raw = fs.readFileSync(inputPath, 'utf8');
    html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
      body { font-family: "Segoe UI", sans-serif; padding: 32px; color: #111; line-height: 1.55; white-space: pre-wrap; word-wrap: break-word; font-size: 12px; }
    </style></head><body>${escapeHtml(raw)}</body></html>`;
  }

  const win = new BrowserWindow({
    show: false,
    width: 794,
    height: 1123,
    webPreferences: { sandbox: true, contextIsolation: true }
  });
  try {
    await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    const pdfBuf = await win.webContents.printToPDF({ printBackground: true });
    fs.writeFileSync(outputPath, pdfBuf);
  } finally {
    win.destroy();
  }
}

async function convertFileOffline(inputPath, targetExt, outputDir, onProgress) {
  if (!inputPath || !fs.existsSync(inputPath)) {
    throw new Error('File sumber tidak ditemukan');
  }
  const srcExt = path.extname(inputPath).toLowerCase();
  const fmt = String(targetExt || '').replace(/^\./, '').toLowerCase();
  const stem = path.basename(inputPath, path.extname(inputPath));
  const outPath = uniquePath(outputDir, `${stem}.${fmt}`);

  if (onProgress) onProgress({ percent: 15, status: `Mengubah ke .${fmt.toUpperCase()}...` });

  // Built-in offline PDF rendering for documents & images
  if (fmt === 'pdf' && (DOC_EXTS.has(srcExt) || IMAGE_EXTS.has(srcExt))) {
    await convertTextOrImageToPdf(inputPath, outPath);
    if (onProgress) onProgress({ percent: 100, status: 'Selesai' });
    return outPath;
  }

  // Simple offline doc <-> txt/html conversions
  if (DOC_EXTS.has(srcExt) && (fmt === 'txt' || fmt === 'html')) {
    const raw = fs.readFileSync(inputPath, 'utf8');
    if (fmt === 'txt') {
      const stripped = raw.replace(/<[^>]+>/g, '');
      fs.writeFileSync(outPath, stripped, 'utf8');
    } else {
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(stem)}</title></head><body><pre style="font-family:Segoe UI,sans-serif;white-space:pre-wrap;">${escapeHtml(raw)}</pre></body></html>`;
      fs.writeFileSync(outPath, html, 'utf8');
    }
    if (onProgress) onProgress({ percent: 100, status: 'Selesai' });
    return outPath;
  }

  // Video / Audio / Image conversion via local FFmpeg (100% offline)
  const ffmpeg = await findBinary('ffmpeg');
  if (!ffmpeg) {
    throw new Error('FFmpeg tidak ditemukan di PC. Install FFmpeg untuk konversi media offline.');
  }

  const args = ['-y', '-i', inputPath];
  if (fmt === 'mp3') {
    args.push('-vn', '-codec:a', 'libmp3lame', '-q:a', '2');
  } else if (fmt === 'm4a') {
    args.push('-vn', '-codec:a', 'aac', '-b:a', '192k');
  } else if (fmt === 'wav') {
    args.push('-vn', '-codec:a', 'pcm_s16le');
  } else if (fmt === 'flac') {
    args.push('-vn', '-codec:a', 'flac');
  } else if (fmt === 'ogg') {
    args.push('-vn', '-codec:a', 'libvorbis', '-q:a', '4');
  } else if (fmt === 'mp4') {
    args.push('-codec:v', 'libx264', '-preset', 'fast', '-crf', '23', '-codec:a', 'aac', '-movflags', '+faststart');
  } else if (fmt === 'webm') {
    args.push('-codec:v', 'libvpx-vp9', '-crf', '32', '-b:v', '0', '-codec:a', 'libopus');
  } else if (fmt === 'gif') {
    args.push('-vf', 'fps=12,scale=480:-1:flags=lanczos');
  } else if (fmt === 'ico') {
    args.push('-vf', 'scale=256:256:force_original_aspect_ratio=decrease');
  }
  args.push(outPath);

  await new Promise((resolve, reject) => {
    const proc = spawn(ffmpeg, args, { windowsHide: true });
    let stderr = '';
    proc.stderr.on('data', (d) => {
      stderr += d.toString();
      if (onProgress && stderr.includes('time=')) {
        onProgress({ percent: 60, status: `Memproses .${fmt.toUpperCase()}...` });
      }
    });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0 && fs.existsSync(outPath)) {
        resolve();
      } else {
        reject(new Error(`Konversi gagal (kode ${code})`));
      }
    });
  });

  if (onProgress) onProgress({ percent: 100, status: 'Selesai' });
  return outPath;
}

let activeDownloadCancel = null;

function cancelActiveDownload() {
  if (typeof activeDownloadCancel === 'function') {
    activeDownloadCancel();
    activeDownloadCancel = null;
  }
}

function fmtSpeed(bps) {
  if (!bps || bps <= 0) return '0 KB/s';
  if (bps >= 1024 * 1024) return `${(bps / (1024 * 1024)).toFixed(1)} MB/s`;
  return `${Math.round(bps / 1024)} KB/s`;
}

function fmtSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function isDirectMediaUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return /\.(mp4|mp3|webm|m4a|wav|mov|mkv|png|jpg|jpeg|webp|gif|pdf|zip|rar|7z|iso|exe|msi|apk)$/i.test(u.pathname);
  } catch (_) {
    return false;
  }
}

function resolveFinalUrl(rawUrl, method = 'HEAD', depth = 0) {
  return new Promise((resolve, reject) => {
    if (depth > 5) {
      reject(new Error('Terlalu banyak redirect'));
      return;
    }
    const u = new URL(rawUrl);
    const mod = u.protocol === 'https:' ? https : http;
    const req = mod.request(
      {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port || undefined,
        path: `${u.pathname}${u.search}`,
        method,
        timeout: 10000,
        headers: { 'User-Agent': 'Mozilla/5.0 ElevBot/1.2.3' }
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          const next = new URL(res.headers.location, rawUrl).toString();
          resolveFinalUrl(next, method, depth + 1).then(resolve).catch(reject);
          return;
        }
        res.resume();
        resolve({
          url: rawUrl,
          statusCode: res.statusCode || 0,
          contentLength: Number(res.headers['content-length']) || 0,
          acceptRanges: String(res.headers['accept-ranges'] || '').toLowerCase().includes('bytes')
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('Timeout memeriksa tautan')));
    req.on('error', reject);
    req.end();
  });
}

function downloadSingleStream(rawUrl, outPath, onProgress) {
  return new Promise((resolve, reject) => {
    let cancelled = false;
    let activeReq = null;
    activeDownloadCancel = () => {
      cancelled = true;
      if (activeReq) activeReq.destroy(new Error('Dibatalkan'));
    };

    const start = (targetUrl, depth = 0) => {
      if (depth > 5) { reject(new Error('Terlalu banyak redirect')); return; }
      const u = new URL(targetUrl);
      const mod = u.protocol === 'https:' ? https : http;
      const req = mod.get(targetUrl, { headers: { 'User-Agent': 'Mozilla/5.0 ElevBot/1.2.3' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          start(new URL(res.headers.location, targetUrl).toString(), depth + 1);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`Gagal mengunduh (HTTP ${res.statusCode})`));
          return;
        }
        const total = Number(res.headers['content-length']) || 0;
        let received = 0;
        const t0 = Date.now();
        let lastEmit = 0;
        const ws = fs.createWriteStream(outPath);

        res.on('data', (chunk) => {
          if (cancelled) return;
          received += chunk.length;
          const now = Date.now();
          if (onProgress && now - lastEmit >= 120) {
            lastEmit = now;
            const elapsed = Math.max(0.1, (now - t0) / 1000);
            const speed = received / elapsed;
            const pct = total > 0 ? Math.min(99, Math.round((received / total) * 100)) : 50;
            onProgress({
              percent: pct,
              threads: 1,
              speedText: fmtSpeed(speed),
              sizeText: total > 0 ? `${fmtSize(received)} / ${fmtSize(total)}` : fmtSize(received),
              status: `1 koneksi · ${fmtSpeed(speed)} · ${pct}%`
            });
          }
        });
        res.pipe(ws);
        ws.on('finish', () => {
          activeDownloadCancel = null;
          if (cancelled) {
            try { fs.unlinkSync(outPath); } catch (_) {}
            reject(new Error('Dibatalkan'));
            return;
          }
          if (onProgress) onProgress({ percent: 100, threads: 1, status: 'Selesai' });
          resolve(outPath);
        });
        ws.on('error', reject);
      });
      activeReq = req;
      req.on('error', reject);
    };

    start(rawUrl);
  });
}

async function downloadDirectUrl(rawUrl, outputDir, onProgress, connections = 8) {
  let meta;
  try {
    meta = await resolveFinalUrl(rawUrl, 'HEAD');
  } catch (_) {
    meta = { url: rawUrl, contentLength: 0, acceptRanges: false };
  }

  const finalUrl = meta.url || rawUrl;
  const u = new URL(finalUrl);
  const rawName = decodeURIComponent(path.basename(u.pathname) || `download-${Date.now()}`);
  const outPath = uniquePath(outputDir, rawName);

  // Use IDM-style multi-connection segmented download when server supports byte ranges & size >= 512 KB
  if (!meta.acceptRanges || meta.contentLength < 512 * 1024) {
    return downloadSingleStream(finalUrl, outPath, onProgress);
  }

  const total = meta.contentLength;
  const numParts = Math.min(connections, Math.max(2, Math.floor(total / (256 * 1024))));
  const chunkSize = Math.ceil(total / numParts);
  const partPaths = [];
  const activeReqs = [];
  let cancelled = false;
  let totalReceived = 0;
  const t0 = Date.now();
  let lastEmit = 0;

  activeDownloadCancel = () => {
    cancelled = true;
    for (const r of activeReqs) {
      try { r.destroy(new Error('Dibatalkan')); } catch (_) {}
    }
  };

  const emitProgress = (force = false) => {
    if (!onProgress) return;
    const now = Date.now();
    if (!force && now - lastEmit < 120) return;
    lastEmit = now;
    const elapsed = Math.max(0.1, (now - t0) / 1000);
    const speed = totalReceived / elapsed;
    const pct = Math.min(99, Math.round((totalReceived / total) * 100));
    onProgress({
      percent: pct,
      threads: numParts,
      speedText: fmtSpeed(speed),
      sizeText: `${fmtSize(totalReceived)} / ${fmtSize(total)}`,
      status: `IDM ${numParts}x · ${fmtSpeed(speed)} · ${pct}%`
    });
  };

  const downloadPart = (index) =>
    new Promise((resolve, reject) => {
      const startByte = index * chunkSize;
      const endByte = Math.min(total - 1, startByte + chunkSize - 1);
      if (startByte > endByte) {
        resolve(null);
        return;
      }
      const partPath = `${outPath}.part${index}`;
      partPaths[index] = partPath;
      const mod = u.protocol === 'https:' ? https : http;
      const req = mod.request(
        {
          protocol: u.protocol,
          hostname: u.hostname,
          port: u.port || undefined,
          path: `${u.pathname}${u.search}`,
          method: 'GET',
          headers: {
            'User-Agent': 'Mozilla/5.0 ElevBot/1.2.3',
            Range: `bytes=${startByte}-${endByte}`
          }
        },
        (res) => {
          if (res.statusCode !== 206 && res.statusCode !== 200) {
            reject(new Error(`Segmen ${index + 1} gagal (HTTP ${res.statusCode})`));
            return;
          }
          const ws = fs.createWriteStream(partPath);
          res.on('data', (chunk) => {
            if (cancelled) return;
            totalReceived += chunk.length;
            emitProgress();
          });
          res.pipe(ws);
          ws.on('finish', () => resolve(partPath));
          ws.on('error', reject);
        }
      );
      activeReqs.push(req);
      req.on('error', reject);
      req.end();
    });

  try {
    await Promise.all(Array.from({ length: numParts }, (_, idx) => downloadPart(idx)));
    if (cancelled) throw new Error('Dibatalkan');

    if (onProgress) onProgress({ percent: 99, threads: numParts, status: 'Menggabungkan segmen...' });
    await new Promise((resolve, reject) => {
      const outWs = fs.createWriteStream(outPath);
      outWs.on('error', reject);
      outWs.on('finish', resolve);
      const appendNext = (idx) => {
        if (idx >= partPaths.length) {
          outWs.end();
          return;
        }
        const pp = partPaths[idx];
        if (!pp || !fs.existsSync(pp)) {
          appendNext(idx + 1);
          return;
        }
        const rs = fs.createReadStream(pp);
        rs.on('error', reject);
        rs.on('end', () => appendNext(idx + 1));
        rs.pipe(outWs, { end: false });
      };
      appendNext(0);
    });

    if (onProgress) onProgress({ percent: 100, threads: numParts, status: `Selesai (${numParts} koneksi)` });
    return outPath;
  } finally {
    activeDownloadCancel = null;
    for (const pp of partPaths) {
      if (pp && fs.existsSync(pp)) {
        try { fs.unlinkSync(pp); } catch (_) {}
      }
    }
  }
}

async function downloadMedia(rawUrl, format, outputDir, onProgress) {
  const input = String(rawUrl || '').trim();
  const isSearch = input.startsWith('ytsearch');
  if (!isSearch && !/^https?:\/\//i.test(input)) {
    throw new Error('Masukkan tautan http/https yang valid');
  }
  fs.mkdirSync(outputDir, { recursive: true });

  if (!isSearch && isDirectMediaUrl(input)) {
    return downloadDirectUrl(input, outputDir, onProgress, 8);
  }

  const ytdlp = await findBinary('yt-dlp');
  if (!ytdlp) {
    const err = new Error('YTDLP_MISSING');
    err.code = 'YTDLP_MISSING';
    throw err;
  }

  const ffmpeg = await findBinary('ffmpeg');
  const args = [
    '--newline',
    '--no-playlist',
    '--concurrent-fragments', '8',
    '--print', 'after_move:filepath',
    '-o',
    path.join(outputDir, '%(title).80s.%(ext)s')
  ];
  if (ffmpeg) args.push('--ffmpeg-location', path.dirname(ffmpeg));
  if (format === 'mp3') {
    args.push('-x', '--audio-format', 'mp3', '--audio-quality', '0');
  } else {
    args.push('-f', 'bv*+ba/b', '--merge-output-format', 'mp4');
  }
  const cleanTarget = isSearch
    ? input.replace(/^ytsearch\d*:/i, (m) => m).replace(/[^\p{L}\p{N}\s:.\-_#'!?]/gu, ' ').replace(/\s+/g, ' ').trim()
    : input;
  args.push(cleanTarget);

  const beforeFiles = new Set(fs.readdirSync(outputDir));
  let lastFile = null;
  let printedPath = null;
  await new Promise((resolve, reject) => {
    const proc = spawn(ytdlp, args, { windowsHide: true });
    activeDownloadCancel = () => {
      try { proc.kill('SIGKILL'); } catch (_) {}
    };
    let errText = '';
    proc.stdout.on('data', (d) => {
      const text = d.toString();
      const pctMatch = text.match(/(\d+(?:\.\d+)?)%/);
      const speedMatch = text.match(/at\s+([\d.]+\s*[KMG]?i?B\/s)/i);
      if (pctMatch && onProgress) {
        const speedStr = speedMatch ? ` · ${speedMatch[1]}` : '';
        onProgress({
          percent: Math.round(parseFloat(pctMatch[1])),
          threads: 8,
          status: `IDM 8x${speedStr} · ${pctMatch[1]}%`
        });
      }
      const destMatch = text.match(/Destination:\s*(.+)/);
      if (destMatch) lastFile = destMatch[1].trim();
      const mergeMatch = text.match(/Merging formats into "(.+)"/);
      if (mergeMatch) lastFile = mergeMatch[1].trim();
      for (const line of text.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (trimmed && path.isAbsolute(trimmed) && fs.existsSync(trimmed)) {
          printedPath = trimmed;
        }
      }
    });
    proc.stderr.on('data', (d) => {
      errText += d.toString();
    });
    proc.on('error', reject);
    proc.on('close', (code) => {
      activeDownloadCancel = null;
      if (code === 0) resolve();
      else reject(new Error(errText.trim().split(/\r?\n/).pop() || `yt-dlp gagal (${code})`));
    });
  });

  // Verify a real file was actually created (yt-dlp ytsearch1 exits 0 even with 0 matches!)
  let savedFile = printedPath && fs.existsSync(printedPath) ? printedPath : null;
  if (!savedFile && lastFile && fs.existsSync(lastFile) && !lastFile.endsWith('.part')) {
    savedFile = lastFile;
  }
  if (!savedFile) {
    const newFiles = fs
      .readdirSync(outputDir)
      .filter((f) => !beforeFiles.has(f) && !f.endsWith('.part') && !f.endsWith('.ytdl'));
    if (newFiles.length > 0) {
      savedFile = path.join(outputDir, newFiles[0]);
    }
  }
  if (!savedFile) {
    throw new Error('Video tidak ditemukan otomatis. Salin & tempel link videonya langsung.');
  }

  if (onProgress) onProgress({ percent: 100, threads: 8, status: 'Selesai' });
  return savedFile;
}

function detectNowPlayingMedia() {
  return new Promise((resolve) => {
    if (process.platform === 'linux') {
      execFile(
        'playerctl',
        ['metadata', '--format', '{{title}}|||{{artist}}|||{{playerName}}|||{{status}}'],
        { timeout: 3000 },
        (err, stdout) => {
          if (err || !stdout) {
            resolve(null);
            return;
          }
          const parts = String(stdout).trim().split('|||');
          if (parts[0]) {
            resolve({
              title: parts[0],
              artist: parts[1] || '',
              app: parts[2] || 'Linux Media',
              status: parts[3] || 'Playing'
            });
            return;
          }
          resolve(null);
        }
      );
      return;
    }
    if (process.platform !== 'win32') {
      resolve(null);
      return;
    }
    const psScript = `
      try {
        Add-Type -AssemblyName System.Runtime.WindowsRuntime
        $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
        function Await($op, $type) {
          $asTask = $asTaskGeneric.MakeGenericMethod($type)
          $netTask = $asTask.Invoke($null, @($op))
          $netTask.Wait(-1) | Out-Null
          $netTask.Result
        }
        [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime] | Out-Null
        $mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
        $session = $mgr.GetCurrentSession()
        if ($null -eq $session) { Write-Output 'NONE'; exit }
        $props = Await ($session.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
        $info = $session.GetPlaybackInfo()
        $obj = @{
          title = [string]$props.Title
          artist = [string]$props.Artist
          app = [string]$session.SourceAppUserModelId
          status = [string]$info.PlaybackStatus
        }
        $obj | ConvertTo-Json -Compress
      } catch {
        Write-Output 'NONE'
      }
    `;
    execFile(
      'powershell',
      ['-NoProfile', '-NonInteractive', '-Command', psScript],
      { windowsHide: true, timeout: 4000 },
      (err, stdout) => {
        if (err || !stdout) {
          resolve(null);
          return;
        }
        const trimmed = stdout.trim();
        if (!trimmed || trimmed === 'NONE') {
          resolve(null);
          return;
        }
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed && parsed.title) {
            resolve(parsed);
            return;
          }
        } catch (_) {}
        resolve(null);
      }
    );
  });
}

function installYtDlpViaWinget(onProgress) {
  return new Promise((resolve, reject) => {
    if (process.platform === 'linux') {
      const localDir = path.join(process.env.HOME || '', '.local', 'bin');
      const target = path.join(localDir, 'yt-dlp');
      try { fs.mkdirSync(localDir, { recursive: true }); } catch (_) {}
      if (onProgress) onProgress({ percent: 30, status: 'Mengunduh yt-dlp untuk Linux...' });
      const proc = spawn(
        'sh',
        ['-c', `curl -fsSL https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o "${target}" && chmod 0755 "${target}"`],
        {}
      );
      proc.on('error', reject);
      proc.on('close', (code) => {
        if (code === 0 && fs.existsSync(target)) {
          if (onProgress) onProgress({ percent: 100, status: 'yt-dlp terpasang di ~/.local/bin!' });
          resolve(true);
        } else {
          reject(new Error(`Instalasi Linux gagal (kode ${code})`));
        }
      });
      return;
    }
    if (onProgress) onProgress({ percent: 25, status: 'Memasang yt-dlp via WinGet...' });
    const proc = spawn(
      'winget',
      ['install', '-e', '--id', 'yt-dlp.yt-dlp', '--accept-source-agreements', '--accept-package-agreements'],
      { windowsHide: true }
    );
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) {
        if (onProgress) onProgress({ percent: 100, status: 'yt-dlp terpasang!' });
        resolve(true);
      } else {
        reject(new Error(`Instalasi gagal (kode ${code})`));
      }
    });
  });
}

async function getToolCapabilities() {
  const [ffmpeg, ytdlp] = await Promise.all([findBinary('ffmpeg'), findBinary('yt-dlp')]);
  return {
    hasFfmpeg: Boolean(ffmpeg),
    hasYtDlp: Boolean(ytdlp)
  };
}

function sendMediaControl(action) {
  return new Promise((resolve) => {
    if (process.platform === 'linux') {
      const map = { playpause: 'play-pause', next: 'next', prev: 'previous' };
      const cmd = map[action];
      if (!cmd) { resolve(false); return; }
      execFile('playerctl', [cmd], { timeout: 3000 }, (err) => resolve(!err));
      return;
    }
    if (process.platform !== 'win32') { resolve(false); return; }
    const methodMap = {
      playpause: 'TryTogglePlayPauseAsync',
      next: 'TrySkipNextAsync',
      prev: 'TrySkipPreviousAsync'
    };
    const method = methodMap[action];
    if (!method) { resolve(false); return; }
    const psScript = `
      try {
        Add-Type -AssemblyName System.Runtime.WindowsRuntime
        $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
        function Await($op, $type) {
          $asTask = $asTaskGeneric.MakeGenericMethod($type)
          $netTask = $asTask.Invoke($null, @($op))
          $netTask.Wait(-1) | Out-Null
          $netTask.Result
        }
        [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime] | Out-Null
        $mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
        $session = $mgr.GetCurrentSession()
        if ($null -ne $session) {
          Await ($session.${method}()) ([Boolean]) | Out-Null
          Write-Output 'OK'
        } else {
          Write-Output 'NONE'
        }
      } catch {
        Write-Output 'ERR'
      }
    `;
    execFile('powershell', ['-NoProfile', '-NonInteractive', '-Command', psScript], { windowsHide: true, timeout: 4000 }, (err, stdout) => {
      resolve(!err && String(stdout || '').trim() === 'OK');
    });
  });
}

async function compressFileOffline(inputPath, outputDir, onProgress) {
  if (!inputPath || !fs.existsSync(inputPath)) {
    throw new Error('File sumber tidak ditemukan');
  }
  const srcExt = path.extname(inputPath).toLowerCase();
  const stem = path.basename(inputPath, srcExt);
  const ffmpeg = await findBinary('ffmpeg');
  if (!ffmpeg) {
    throw new Error('FFmpeg tidak ditemukan di PC.');
  }

  let outPath = '';
  let args = ['-y', '-i', inputPath];

  if (VIDEO_EXTS.has(srcExt)) {
    outPath = uniquePath(outputDir, `${stem}_kompres.mp4`);
    args.push(
      '-vf', "scale='min(1280,iw)':-2",
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '28',
      '-c:a', 'aac', '-b:a', '128k',
      '-movflags', '+faststart',
      outPath
    );
  } else if (IMAGE_EXTS.has(srcExt)) {
    outPath = uniquePath(outputDir, `${stem}_kompres.jpg`);
    args.push(
      '-vf', "scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease",
      '-q:v', '5',
      outPath
    );
  } else if (AUDIO_EXTS.has(srcExt)) {
    outPath = uniquePath(outputDir, `${stem}_kompres.mp3`);
    args.push('-vn', '-c:a', 'libmp3lame', '-b:a', '128k', outPath);
  } else {
    throw new Error('Kompresi offline mendukung file Video, Gambar, dan Audio.');
  }

  if (onProgress) onProgress({ percent: 25, status: 'Mengompres file secara offline...' });

  await new Promise((resolve, reject) => {
    const proc = spawn(ffmpeg, args, { windowsHide: true });
    let stderr = '';
    proc.stderr.on('data', (d) => {
      stderr += d.toString();
      if (onProgress && stderr.includes('time=')) {
        onProgress({ percent: 65, status: 'Memperkecil ukuran file...' });
      }
    });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0 && fs.existsSync(outPath)) resolve();
      else reject(new Error(`Kompresi gagal (kode ${code})`));
    });
  });

  const beforeSize = fs.statSync(inputPath).size;
  const afterSize = fs.statSync(outPath).size;
  const savedPct = beforeSize > 0 ? Math.max(0, Math.round(((beforeSize - afterSize) / beforeSize) * 100)) : 0;
  if (onProgress) onProgress({ percent: 100, status: `Hemat ${savedPct}% (${fmtSize(beforeSize)} -> ${fmtSize(afterSize)})` });
  return { outputPath: outPath, beforeSize, afterSize, savedPct };
}

function canCompressFile(filePath) {
  const ext = path.extname(filePath || '').toLowerCase();
  return VIDEO_EXTS.has(ext) || IMAGE_EXTS.has(ext) || AUDIO_EXTS.has(ext);
}

module.exports = {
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
};
