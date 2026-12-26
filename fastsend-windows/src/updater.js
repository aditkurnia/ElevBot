const https = require('https');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const GITHUB_REPO = 'aditkurnia/ElevBot';
const RELEASE_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
const RUN_REG_KEY = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
const RUN_VALUE_NAME = 'ElevBot';

function parseSemver(ver) {
  const clean = String(ver || '').trim().replace(/^v/i, '').split('-')[0];
  const parts = clean.split('.').map((n) => parseInt(n, 10) || 0);
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

function isNewerVersion(remoteVer, currentVer) {
  const r = parseSemver(remoteVer);
  const c = parseSemver(currentVer);
  for (let i = 0; i < 3; i += 1) {
    if (r[i] > c[i]) return true;
    if (r[i] < c[i]) return false;
  }
  return false;
}

function httpGetJson(url, userAgent, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    if (redirectsLeft < 0) {
      reject(new Error('Terlalu banyak redirect'));
      return;
    }
    const client = url.startsWith('http://') ? http : https;
    const req = client.get(
      url,
      {
        headers: {
          'User-Agent': userAgent,
          Accept: 'application/vnd.github+json'
        },
        timeout: 15000
      },
      (res) => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
          res.resume();
          resolve(httpGetJson(res.headers.location, userAgent, redirectsLeft - 1));
          return;
        }
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => {
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`GitHub HTTP ${res.statusCode}`));
            return;
          }
          try {
            resolve(JSON.parse(body));
          } catch (err) {
            reject(new Error('Respons GitHub tidak valid'));
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Koneksi ke GitHub timeout'));
    });
    req.on('error', reject);
  });
}

function downloadFileWithProgress(url, destPath, userAgent, onProgress, redirectsLeft = 6) {
  return new Promise((resolve, reject) => {
    if (redirectsLeft < 0) {
      reject(new Error('Terlalu banyak redirect saat mengunduh'));
      return;
    }
    const client = url.startsWith('http://') ? http : https;
    const req = client.get(
      url,
      {
        headers: {
          'User-Agent': userAgent,
          Accept: 'application/octet-stream'
        },
        timeout: 60000
      },
      (res) => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
          res.resume();
          resolve(downloadFileWithProgress(res.headers.location, destPath, userAgent, onProgress, redirectsLeft - 1));
          return;
        }
        if (res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          reject(new Error(`Gagal mengunduh (HTTP ${res.statusCode})`));
          return;
        }

        const total = parseInt(res.headers['content-length'] || '0', 10) || 0;
        let received = 0;
        let lastEmit = 0;
        const fileStream = fs.createWriteStream(destPath);

        res.on('data', (chunk) => {
          received += chunk.length;
          const now = Date.now();
          if (onProgress && (now - lastEmit > 150 || received === total)) {
            lastEmit = now;
            const percent = total > 0 ? Math.min(100, Math.round((received / total) * 100)) : 0;
            onProgress({ received, total, percent });
          }
        });

        res.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close(() => resolve({ destPath, received, total }));
        });
        fileStream.on('error', (err) => {
          try { fs.unlinkSync(destPath); } catch (_) {}
          reject(err);
        });
        res.on('error', (err) => {
          fileStream.destroy();
          try { fs.unlinkSync(destPath); } catch (_) {}
          reject(err);
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Unduhan update timeout'));
    });
    req.on('error', reject);
  });
}

async function checkForUpdate(currentVersion) {
  const userAgent = `ElevBot/${currentVersion}`;
  const release = await httpGetJson(RELEASE_API_URL, userAgent);
  const tagName = String(release.tag_name || '').trim();
  const latestVersion = tagName.replace(/^v/i, '');
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const exeAsset = process.platform === 'linux'
    ? (process.env.APPIMAGE
        ? (assets.find((a) => /^ElevBot-.*linux.*\.AppImage$/i.test(a.name || '')) ||
           assets.find((a) => /\.AppImage$/i.test(a.name || '')))
        : (assets.find((a) => /^ElevBot-.*linux.*\.deb$/i.test(a.name || '')) ||
           assets.find((a) => /\.deb$/i.test(a.name || '')) ||
           assets.find((a) => /\.AppImage$/i.test(a.name || ''))))
    : (assets.find((a) => /^ElevBot-.*windows.*\.exe$/i.test(a.name || '')) ||
       assets.find((a) => /\.exe$/i.test(a.name || '')));

  const available = Boolean(latestVersion && isNewerVersion(latestVersion, currentVersion) && exeAsset && exeAsset.browser_download_url);

  return {
    ok: true,
    repo: GITHUB_REPO,
    currentVersion,
    latestVersion: latestVersion || currentVersion,
    available,
    releaseUrl: release.html_url || `https://github.com/${GITHUB_REPO}/releases`,
    notes: String(release.body || '').trim(),
    asset: exeAsset
      ? {
          name: exeAsset.name,
          size: exeAsset.size || 0,
          downloadUrl: exeAsset.browser_download_url
        }
      : null
  };
}

function escapePsSingle(str) {
  return String(str || '').replace(/'/g, "''");
}

function launchPortableSelfUpdate({ currentExePath, downloadedExePath, targetFileName, pid }) {
  if (process.platform === 'linux') {
    const targetDir = path.dirname(currentExePath);
    const safeName = targetFileName && /\.AppImage$/i.test(targetFileName) ? path.basename(targetFileName) : path.basename(currentExePath);
    const targetPath = path.join(targetDir, safeName);
    const scriptPath = path.join(os.tmpdir(), 'elevbot-apply-update.sh');
    const lines = [
      '#!/bin/sh',
      `OLD_PID=${Number(pid) || 0}`,
      `SRC='${escapePsSingle(downloadedExePath)}'`,
      `OLD_BIN='${escapePsSingle(currentExePath)}'`,
      `NEW_BIN='${escapePsSingle(targetPath)}'`,
      'i=0',
      'while [ "$OLD_PID" -gt 0 ] && kill -0 "$OLD_PID" 2>/dev/null && [ $i -lt 30 ]; do sleep 0.3; i=$((i+1)); done',
      'cp -f "$SRC" "$NEW_BIN" && chmod +x "$NEW_BIN"',
      'if [ "$OLD_BIN" != "$NEW_BIN" ] && [ -f "$OLD_BIN" ]; then rm -f "$OLD_BIN"; fi',
      'rm -f "$SRC" "$0"',
      'nohup "$NEW_BIN" >/dev/null 2>&1 &'
    ];
    fs.writeFileSync(scriptPath, lines.join('\n') + '\n', { mode: 0o755 });
    const child = spawn('sh', [scriptPath], { detached: true, stdio: 'ignore' });
    child.unref();
    return targetPath;
  }
  const targetDir = path.dirname(currentExePath);
  const safeName = targetFileName && /\.exe$/i.test(targetFileName) ? path.basename(targetFileName) : path.basename(currentExePath);
  const targetExePath = path.join(targetDir, safeName);
  const scriptPath = path.join(os.tmpdir(), 'elevbot-apply-update.ps1');

  const lines = [
    '$ErrorActionPreference = "SilentlyContinue"',
    `$oldPid = ${Number(pid) || 0}`,
    `$src = '${escapePsSingle(downloadedExePath)}'`,
    `$oldExe = '${escapePsSingle(currentExePath)}'`,
    `$newExe = '${escapePsSingle(targetExePath)}'`,
    '$deadline = (Get-Date).AddSeconds(20)',
    'while ($oldPid -gt 0 -and (Get-Process -Id $oldPid -ErrorAction SilentlyContinue) -and (Get-Date) -lt $deadline) {',
    '  Start-Sleep -Milliseconds 300',
    '}',
    'if ($oldPid -gt 0 -and (Get-Process -Id $oldPid -ErrorAction SilentlyContinue)) {',
    '  Stop-Process -Id $oldPid -Force -ErrorAction SilentlyContinue',
    '  Start-Sleep -Milliseconds 500',
    '}',
    'Copy-Item -Path $src -Destination $newExe -Force',
    `if ((Get-ItemProperty -Path '${RUN_REG_KEY}' -Name '${RUN_VALUE_NAME}' -ErrorAction SilentlyContinue).${RUN_VALUE_NAME}) {`,
    `  Set-ItemProperty -Path '${RUN_REG_KEY}' -Name '${RUN_VALUE_NAME}' -Value ('"' + $newExe + '"')`,
    '}',
    'if ($oldExe -ne $newExe -and (Test-Path -LiteralPath $oldExe)) {',
    '  Start-Sleep -Milliseconds 300',
    '  Remove-Item -LiteralPath $oldExe -Force -ErrorAction SilentlyContinue',
    '}',
    'Start-Process -FilePath $newExe',
    'Remove-Item -LiteralPath $src -Force -ErrorAction SilentlyContinue',
    'Remove-Item -LiteralPath $PSCommandPath -Force -ErrorAction SilentlyContinue'
  ];

  fs.writeFileSync(scriptPath, lines.join('\r\n'), 'utf8');

  const child = spawn(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', scriptPath],
    {
      detached: true,
      stdio: 'ignore',
      windowsHide: true
    }
  );
  child.unref();
  return targetExePath;
}

function launchLinuxDebUpdate({ downloadedDebPath, pid, restartBin }) {
  const scriptPath = path.join(os.tmpdir(), 'elevbot-apply-deb.sh');
  const bin = restartBin || 'elevbot';
  const lines = [
    '#!/bin/sh',
    `OLD_PID=${Number(pid) || 0}`,
    `DEB='${escapePsSingle(downloadedDebPath)}'`,
    `BIN='${escapePsSingle(bin)}'`,
    'i=0',
    'while [ "$OLD_PID" -gt 0 ] && kill -0 "$OLD_PID" 2>/dev/null && [ $i -lt 30 ]; do sleep 0.3; i=$((i+1)); done',
    'pkexec dpkg -i "$DEB" || true',
    'rm -f "$DEB" "$0"',
    'nohup "$BIN" >/dev/null 2>&1 &'
  ];
  fs.writeFileSync(scriptPath, lines.join('\n') + '\n', { mode: 0o755 });
  const child = spawn('sh', [scriptPath], { detached: true, stdio: 'ignore' });
  child.unref();
}

async function downloadUpdateAsset(asset, currentVersion, onProgress) {
  if (!asset || !asset.downloadUrl) {
    throw new Error('Asset update tidak ditemukan di release');
  }
  const ext = process.platform === 'linux'
    ? (/\.deb$/i.test(asset.name || '') ? '.deb' : '.AppImage')
    : '.exe';
  const destPath = path.join(os.tmpdir(), `ElevBot-update-${Date.now()}${ext}`);
  const result = await downloadFileWithProgress(
    asset.downloadUrl,
    destPath,
    `ElevBot/${currentVersion}`,
    onProgress
  );
  try { fs.chmodSync(destPath, 0o644); } catch (_) {}
  const stat = fs.statSync(destPath);
  if (!stat.size || stat.size < 1024 * 1024) {
    try { fs.unlinkSync(destPath); } catch (_) {}
    throw new Error('File update tidak lengkap');
  }
  return { destPath, size: stat.size, received: result.received };
}

module.exports = {
  GITHUB_REPO,
  checkForUpdate,
  downloadUpdateAsset,
  launchPortableSelfUpdate,
  launchLinuxDebUpdate
};
