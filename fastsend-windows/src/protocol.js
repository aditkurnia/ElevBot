const dgram = require('dgram');
const http = require('http');
const https = require('https');
const net = require('net');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { EventEmitter } = require('events');

const MULTICAST_ADDR = '224.0.0.167';
const DEFAULT_PORT = 53317;
const PROTOCOL_VERSION = '2.1';

const MIME_MAP = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.mkv': 'video/x-matroska',
  '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
  '.rar': 'application/vnd.rar',
  '.7z': 'application/x-7z-compressed',
  '.txt': 'text/plain',
  '.json': 'application/json',
  '.apk': 'application/vnd.android.package-archive',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
};

function guessMimeType(fileName) {
  const ext = path.extname(fileName || '').toLowerCase();
  return MIME_MAP[ext] || 'application/octet-stream';
}

function getLocalIPv4Addresses() {
  const interfaces = os.networkInterfaces();
  const addrs = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addrs.push(iface.address);
      }
    }
  }
  return addrs;
}

function sanitizeFileName(name) {
  const base = path.basename(name || 'file');
  return base.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_') || 'file';
}

function uniqueFilePath(dir, fileName) {
  const safe = sanitizeFileName(fileName);
  const ext = path.extname(safe);
  const stem = path.basename(safe, ext);
  let candidate = path.join(dir, safe);
  let counter = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.join(dir, `${stem} (${counter})${ext}`);
    counter += 1;
  }
  return candidate;
}

class FastSendProtocol extends EventEmitter {
  constructor(options = {}) {
    super();
    this.alias = options.alias || `${os.hostname()} (FastSend)`;
    this.port = options.port || DEFAULT_PORT;
    this.fingerprint = options.fingerprint || crypto.randomUUID().replace(/-/g, '');
    this.downloadDir = options.downloadDir || path.join(os.homedir(), 'Downloads', 'FastSend');
    this.knownPeersFile = options.knownPeersFile || null;
    this.knownEndpoints = new Map(); // "ip:port" -> { ip, port, protocol }
    this.peers = new Map(); // fingerprint -> peer object
    this.incomingSessions = new Map(); // sessionId -> session state
    this.pendingDecisions = new Map(); // requestId -> { resolve, reject, timer, info, files }
    this.activeSendController = null;
    this.server = null;
    this.udpSocket = null;
    this.cleanupTimer = null;
    this.announceTimer = null;
    this.isScanningSubnet = false;
  }

  getDeviceInfo(announce = false) {
    return {
      alias: this.alias,
      version: PROTOCOL_VERSION,
      deviceModel: 'Windows',
      deviceType: 'desktop',
      fingerprint: this.fingerprint,
      port: this.port,
      protocol: 'http',
      download: false,
      announce
    };
  }

  async start() {
    fs.mkdirSync(this.downloadDir, { recursive: true });
    this.loadKnownEndpoints();
    await this.startHttpServer();
    await this.startUdpDiscovery();
    this.announce();
    this.probeKnownEndpoints();
    this.scanLanSubnet();

    this.announceTimer = setInterval(() => {
      this.announce();
      this.probeKnownEndpoints();
    }, 6000);
    this.cleanupTimer = setInterval(() => this.pruneStalePeers(), 10000);
  }

  loadKnownEndpoints() {
    if (!this.knownPeersFile) return;
    try {
      const raw = fs.readFileSync(this.knownPeersFile, 'utf8');
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        for (const item of list) {
          if (item && item.ip && item.port) {
            this.knownEndpoints.set(`${item.ip}:${item.port}`, {
              ip: item.ip,
              port: item.port,
              protocol: item.protocol || 'http'
            });
          }
        }
      }
    } catch (_) {}
  }

  saveKnownEndpoints() {
    if (!this.knownPeersFile) return;
    try {
      fs.mkdirSync(path.dirname(this.knownPeersFile), { recursive: true });
      const list = Array.from(this.knownEndpoints.values()).slice(-20);
      fs.writeFileSync(this.knownPeersFile, JSON.stringify(list, null, 2), 'utf8');
    } catch (_) {}
  }

  async probeSingleEndpoint(ip, port = DEFAULT_PORT, protocol = 'http', timeoutMs = 1800) {
    try {
      const res = await this.httpJsonRequest({
        ip,
        port,
        protocol,
        method: 'POST',
        urlPath: '/api/localsend/v2/register',
        body: JSON.stringify(this.getDeviceInfo(false)),
        timeoutMs
      });
      if (res.statusCode === 200 && res.data && res.data.fingerprint && res.data.fingerprint !== this.fingerprint) {
        this.upsertPeer({
          alias: res.data.alias || 'Unknown Device',
          version: res.data.version || '2.1',
          deviceModel: res.data.deviceModel || 'Device',
          deviceType: res.data.deviceType || 'mobile',
          fingerprint: res.data.fingerprint,
          ip,
          port: res.data.port || port,
          protocol: res.data.protocol || protocol,
          lastSeen: Date.now()
        });
        return true;
      }
    } catch (_) {}
    return false;
  }

  probeKnownEndpoints() {
    for (const ep of this.knownEndpoints.values()) {
      this.probeSingleEndpoint(ep.ip, ep.port, ep.protocol, 2000);
    }
  }

  tcpPortOpen(ip, port, timeoutMs = 280) {
    return new Promise((resolve) => {
      const sock = new net.Socket();
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        sock.destroy();
        resolve(ok);
      };
      sock.setTimeout(timeoutMs);
      sock.once('connect', () => finish(true));
      sock.once('timeout', () => finish(false));
      sock.once('error', () => finish(false));
      sock.connect(port, ip);
    });
  }

  async scanLanSubnet() {
    if (this.isScanningSubnet) return;
    this.isScanningSubnet = true;
    try {
      const localAddrs = getLocalIPv4Addresses();
      const myIps = new Set(localAddrs);
      const candidates = [];

      for (const addr of localAddrs) {
        const parts = addr.split('.');
        if (parts.length !== 4) continue;
        const prefix = `${parts[0]}.${parts[1]}.${parts[2]}`;
        for (let host = 1; host <= 254; host++) {
          const ip = `${prefix}.${host}`;
          if (!myIps.has(ip)) candidates.push(ip);
        }
      }

      const batchSize = 64;
      for (let i = 0; i < candidates.length; i += batchSize) {
        const batch = candidates.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (ip) => {
            const open = await this.tcpPortOpen(ip, DEFAULT_PORT, 300);
            if (open) {
              const okHttp = await this.probeSingleEndpoint(ip, DEFAULT_PORT, 'http', 1500);
              if (!okHttp) {
                await this.probeSingleEndpoint(ip, DEFAULT_PORT, 'https', 1500);
              }
            }
          })
        );
      }
    } finally {
      this.isScanningSubnet = false;
    }
  }

  async stop() {
    if (this.announceTimer) clearInterval(this.announceTimer);
    if (this.cleanupTimer) clearInterval(this.cleanupTimer);
    if (this.udpSocket) {
      try { this.udpSocket.close(); } catch (_) {}
      this.udpSocket = null;
    }
    if (this.server) {
      await new Promise((resolve) => this.server.close(() => resolve()));
      this.server = null;
    }
  }

  startHttpServer() {
    return new Promise((resolve, reject) => {
      const server = http.createServer((req, res) => this.handleHttpRequest(req, res));

      const tryListen = (port) => {
        server.once('error', (err) => {
          if (err.code === 'EADDRINUSE' && port < DEFAULT_PORT + 20) {
            tryListen(port + 1);
          } else {
            reject(err);
          }
        });
        server.listen(port, '0.0.0.0', () => {
          this.port = port;
          this.server = server;
          resolve();
        });
      };

      tryListen(this.port);
    });
  }

  startUdpDiscovery() {
    return new Promise((resolve) => {
      const socket = dgram.createSocket({ type: 'udp4', reuseAddr: true });

      socket.on('error', (err) => {
        this.emit('log', `UDP error: ${err.message}`);
      });

      socket.on('message', (msg, rinfo) => {
        try {
          const data = JSON.parse(msg.toString('utf8'));
          if (!data || !data.fingerprint || data.fingerprint === this.fingerprint) return;

          this.upsertPeer({
            alias: data.alias || 'Unknown Device',
            version: data.version || '2.1',
            deviceModel: data.deviceModel || 'Device',
            deviceType: data.deviceType || 'mobile',
            fingerprint: data.fingerprint,
            ip: rinfo.address,
            port: data.port || DEFAULT_PORT,
            protocol: data.protocol || 'http',
            lastSeen: Date.now()
          });

          if (data.announce === true) {
            this.respondToPeer(rinfo.address, data.port || DEFAULT_PORT, data.protocol || 'http');
          }
        } catch (_) {
          // Ignore malformed UDP datagrams
        }
      });

      socket.bind(DEFAULT_PORT, () => {
        try {
          socket.setBroadcast(true);
          socket.setMulticastTTL(128);
          socket.setMulticastLoopback(false);
          const localAddrs = getLocalIPv4Addresses();
          if (localAddrs.length === 0) {
            socket.addMembership(MULTICAST_ADDR);
          } else {
            for (const addr of localAddrs) {
              try {
                socket.addMembership(MULTICAST_ADDR, addr);
              } catch (_) {}
            }
          }
        } catch (err) {
          this.emit('log', `Multicast join warning: ${err.message}`);
        }
        this.udpSocket = socket;
        resolve();
      });
    });
  }

  announce() {
    if (!this.udpSocket) return;
    const payload = Buffer.from(JSON.stringify(this.getDeviceInfo(true)), 'utf8');
    const localAddrs = getLocalIPv4Addresses();

    const sendOnInterface = (ifaceAddr) => {
      try {
        if (ifaceAddr) this.udpSocket.setMulticastInterface(ifaceAddr);
      } catch (_) {}
      this.udpSocket.send(payload, 0, payload.length, DEFAULT_PORT, MULTICAST_ADDR, () => {});
    };

    if (localAddrs.length === 0) {
      sendOnInterface(null);
    } else {
      for (const addr of localAddrs) {
        sendOnInterface(addr);
      }
    }
    // Also send LAN broadcast fallback for routers/phones that sleep multicast
    try {
      this.udpSocket.send(payload, 0, payload.length, DEFAULT_PORT, '255.255.255.255', () => {});
    } catch (_) {}
  }

  respondToPeer(ip, port, protocol = 'http') {
    const body = JSON.stringify(this.getDeviceInfo(false));
    this.httpJsonRequest({
      ip,
      port,
      protocol,
      method: 'POST',
      urlPath: '/api/localsend/v2/register',
      body,
      timeoutMs: 3000
    }).catch(() => {
      // Fallback: UDP multicast response
      if (!this.udpSocket) return;
      const payload = Buffer.from(JSON.stringify(this.getDeviceInfo(false)), 'utf8');
      this.udpSocket.send(payload, 0, payload.length, DEFAULT_PORT, MULTICAST_ADDR, () => {});
    });
  }

  upsertPeer(peer) {
    this.peers.set(peer.fingerprint, peer);
    if (peer.ip && peer.port) {
      const key = `${peer.ip}:${peer.port}`;
      if (!this.knownEndpoints.has(key)) {
        this.knownEndpoints.set(key, { ip: peer.ip, port: peer.port, protocol: peer.protocol || 'http' });
        this.saveKnownEndpoints();
      }
    }
    this.emit('peers-updated', this.getPeers());
  }

  pruneStalePeers() {
    const now = Date.now();
    let changed = false;
    for (const [fp, peer] of this.peers.entries()) {
      if (now - peer.lastSeen > 60000) {
        // Verify via direct unicast TCP before dropping (sleeping Android phones drop UDP multicast)
        this.probeSingleEndpoint(peer.ip, peer.port, peer.protocol, 2000).then((alive) => {
          if (!alive && Date.now() - (this.peers.get(fp)?.lastSeen || 0) > 60000) {
            this.peers.delete(fp);
            this.emit('peers-updated', this.getPeers());
          }
        });
      }
    }
    if (changed) {
      this.emit('peers-updated', this.getPeers());
    }
  }

  getPeers() {
    return Array.from(this.peers.values()).sort((a, b) => a.alias.localeCompare(b.alias));
  }

  async handleHttpRequest(req, res) {
    const parsedUrl = new URL(req.url, `http://127.0.0.1:${this.port}`);
    const pathname = parsedUrl.pathname;

    if (req.method === 'GET' && pathname === '/api/localsend/v2/info') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(this.getDeviceInfo(false)));
      return;
    }

    if (req.method === 'POST' && pathname === '/api/localsend/v2/register') {
      try {
        const body = await this.readJsonBody(req);
        const remoteIp = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
        if (body && body.fingerprint && body.fingerprint !== this.fingerprint) {
          this.upsertPeer({
            alias: body.alias || 'Unknown Device',
            version: body.version || '2.1',
            deviceModel: body.deviceModel || 'Device',
            deviceType: body.deviceType || 'mobile',
            fingerprint: body.fingerprint,
            ip: remoteIp,
            port: body.port || DEFAULT_PORT,
            protocol: body.protocol || 'http',
            lastSeen: Date.now()
          });
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(this.getDeviceInfo(false)));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: err.message }));
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/localsend/v2/prepare-upload') {
      try {
        const body = await this.readJsonBody(req);
        if (!body || !body.info || !body.files) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'Invalid prepare-upload payload' }));
          return;
        }

        const requestId = crypto.randomUUID();
        const fileList = Object.values(body.files);
        const totalBytes = fileList.reduce((acc, f) => acc + (Number(f.size) || 0), 0);

        const accepted = await new Promise((resolve) => {
          const timer = setTimeout(() => {
            this.pendingDecisions.delete(requestId);
            this.emit('incoming-cancelled', { requestId, reason: 'timeout' });
            resolve(false);
          }, 45000);

          this.pendingDecisions.set(requestId, {
            resolve: (decision) => {
              clearTimeout(timer);
              this.pendingDecisions.delete(requestId);
              resolve(decision);
            }
          });

          req.on('close', () => {
            if (this.pendingDecisions.has(requestId)) {
              clearTimeout(timer);
              this.pendingDecisions.delete(requestId);
              this.emit('incoming-cancelled', { requestId, reason: 'sender-closed' });
              resolve(false);
            }
          });

          this.emit('incoming-request', {
            requestId,
            sender: body.info,
            files: fileList,
            totalBytes
          });
        });

        if (!accepted) {
          if (!res.writableEnded) {
            res.writeHead(403, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Rejected by user' }));
          }
          return;
        }

        const sessionId = crypto.randomUUID();
        const tokens = {};
        const fileMetaMap = new Map();
        for (const [fid, meta] of Object.entries(body.files)) {
          const tok = crypto.randomUUID().replace(/-/g, '');
          tokens[fid] = tok;
          fileMetaMap.set(fid, { ...meta, token: tok, received: false });
        }

        this.incomingSessions.set(sessionId, {
          sessionId,
          sender: body.info,
          files: fileMetaMap,
          totalBytes,
          receivedBytes: 0,
          savedPaths: []
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ sessionId, files: tokens }));
      } catch (err) {
        if (!res.writableEnded) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: err.message }));
        }
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/localsend/v2/upload') {
      const sessionId = parsedUrl.searchParams.get('sessionId');
      const fileId = parsedUrl.searchParams.get('fileId');
      const token = parsedUrl.searchParams.get('token');

      const session = this.incomingSessions.get(sessionId);
      if (!session) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Invalid session' }));
        return;
      }

      const fileMeta = session.files.get(fileId);
      if (!fileMeta || fileMeta.token !== token) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Invalid token' }));
        return;
      }

      fs.mkdirSync(this.downloadDir, { recursive: true });
      const destPath = uniqueFilePath(this.downloadDir, fileMeta.fileName);
      const writeStream = fs.createWriteStream(destPath);

      req.on('data', (chunk) => {
        session.receivedBytes += chunk.length;
        this.emit('receive-progress', {
          sessionId,
          senderAlias: session.sender.alias,
          fileName: fileMeta.fileName,
          receivedBytes: session.receivedBytes,
          totalBytes: session.totalBytes,
          percent: session.totalBytes > 0 ? Math.min(100, Math.round((session.receivedBytes / session.totalBytes) * 100)) : 100
        });
      });

      req.pipe(writeStream);

      writeStream.on('finish', () => {
        fileMeta.received = true;
        session.savedPaths.push(destPath);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok' }));

        const allDone = Array.from(session.files.values()).every((f) => f.received);
        if (allDone) {
          this.incomingSessions.delete(sessionId);
          this.emit('receive-complete', {
            sessionId,
            senderAlias: session.sender.alias,
            fileCount: session.savedPaths.length,
            savedPaths: session.savedPaths,
            downloadDir: this.downloadDir
          });
        }
      });

      writeStream.on('error', (err) => {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: err.message }));
        this.emit('receive-error', { sessionId, message: err.message });
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/fastsend/v1/clipboard') {
      try {
        const body = await this.readJsonBody(req);
        if (body && typeof body.text === 'string' && body.text.length > 0) {
          this.emit('clipboard-received', {
            senderAlias: body.senderAlias || 'Android',
            text: body.text
          });
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true }));
        } else {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'Empty text' }));
        }
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: err.message }));
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/localsend/v2/cancel') {
      const sessionId = parsedUrl.searchParams.get('sessionId');
      if (sessionId && this.incomingSessions.has(sessionId)) {
        this.incomingSessions.delete(sessionId);
        this.emit('incoming-cancelled', { sessionId, reason: 'sender-cancelled' });
      }
      res.writeHead(200);
      res.end();
      return;
    }

    res.writeHead(404);
    res.end();
  }

  respondIncomingDecision(requestId, accept) {
    const pending = this.pendingDecisions.get(requestId);
    if (pending) {
      pending.resolve(Boolean(accept));
    }
  }

  readJsonBody(req) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let total = 0;
      req.on('data', (c) => {
        total += c.length;
        if (total > 5 * 1024 * 1024) {
          reject(new Error('Body too large'));
          req.destroy();
          return;
        }
        chunks.push(c);
      });
      req.on('end', () => {
        try {
          const text = Buffer.concat(chunks).toString('utf8');
          resolve(text ? JSON.parse(text) : {});
        } catch (err) {
          reject(err);
        }
      });
      req.on('error', reject);
    });
  }

  httpJsonRequest({ ip, port, protocol = 'http', method = 'POST', urlPath, body, timeoutMs = 48000 }) {
    return new Promise((resolve, reject) => {
      const mod = protocol === 'https' ? https : http;
      const options = {
        hostname: ip,
        port,
        path: urlPath,
        method,
        timeout: timeoutMs,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body || '')
        }
      };
      if (protocol === 'https') {
        options.rejectUnauthorized = false;
      }

      const req = mod.request(options, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = raw ? JSON.parse(raw) : null; } catch (_) {}
          resolve({ statusCode: res.statusCode, data: json, raw });
        });
      });

      req.on('timeout', () => {
        req.destroy(new Error('Koneksi timeout'));
      });
      req.on('error', reject);
      if (body) req.write(body);
      req.end();
    });
  }

  async sendFiles(peerFingerprint, filePaths) {
    const peer = this.peers.get(peerFingerprint);
    if (!peer) {
      throw new Error('Perangkat tujuan tidak ditemukan di jaringan');
    }

    const validFiles = [];
    for (const fp of filePaths) {
      const stat = fs.statSync(fp);
      if (stat.isFile()) {
        const id = crypto.randomUUID().slice(0, 8);
        const fileName = path.basename(fp);
        validFiles.push({
          id,
          path: fp,
          fileName,
          size: stat.size,
          fileType: guessMimeType(fileName)
        });
      }
    }

    if (validFiles.length === 0) {
      throw new Error('Tidak ada file valid yang dipilih');
    }

    const totalBytes = validFiles.reduce((sum, f) => sum + f.size, 0);
    const filesMap = {};
    for (const f of validFiles) {
      filesMap[f.id] = {
        id: f.id,
        fileName: f.fileName,
        size: f.size,
        fileType: f.fileType,
        sha256: null,
        preview: null
      };
    }

    let cancelled = false;
    let activeReq = null;
    let activeSessionId = null;

    this.activeSendController = {
      cancel: () => {
        cancelled = true;
        if (activeReq) {
          try { activeReq.destroy(new Error('Dibatalkan')); } catch (_) {}
        }
        if (activeSessionId) {
          this.httpJsonRequest({
            ip: peer.ip,
            port: peer.port,
            protocol: peer.protocol,
            method: 'POST',
            urlPath: `/api/localsend/v2/cancel?sessionId=${encodeURIComponent(activeSessionId)}`,
            body: '',
            timeoutMs: 3000
          }).catch(() => {});
        }
      }
    };

    this.emit('send-state', {
      status: 'waiting-approval',
      peerAlias: peer.alias,
      fileCount: validFiles.length,
      firstName: validFiles[0].fileName,
      totalBytes,
      sentBytes: 0,
      percent: 0
    });

    try {
      const prepPayload = JSON.stringify({
        info: this.getDeviceInfo(false),
        files: filesMap
      });

      const prepRes = await this.httpJsonRequest({
        ip: peer.ip,
        port: peer.port,
        protocol: peer.protocol,
        method: 'POST',
        urlPath: '/api/localsend/v2/prepare-upload',
        body: prepPayload,
        timeoutMs: 50000
      });

      if (cancelled) {
        throw new Error('Pengiriman dibatalkan');
      }
      if (prepRes.statusCode === 403) {
        throw new Error(`Ditolak oleh ${peer.alias}`);
      }
      if (prepRes.statusCode !== 200 || !prepRes.data || !prepRes.data.sessionId) {
        throw new Error(`Gagal memulai transfer (HTTP ${prepRes.statusCode})`);
      }

      const { sessionId, files: fileTokens } = prepRes.data;
      activeSessionId = sessionId;

      let sentBytes = 0;
      const startTime = Date.now();

      for (let i = 0; i < validFiles.length; i += 1) {
        if (cancelled) throw new Error('Pengiriman dibatalkan');
        const file = validFiles[i];
        const token = fileTokens[file.id];
        if (!token) continue;

        await new Promise((resolve, reject) => {
          const mod = peer.protocol === 'https' ? https : http;
          const urlPath = `/api/localsend/v2/upload?sessionId=${encodeURIComponent(sessionId)}&fileId=${encodeURIComponent(file.id)}&token=${encodeURIComponent(token)}`;
          const options = {
            hostname: peer.ip,
            port: peer.port,
            path: urlPath,
            method: 'POST',
            headers: {
              'Content-Type': 'application/octet-stream',
              'Content-Length': file.size
            }
          };
          if (peer.protocol === 'https') {
            options.rejectUnauthorized = false;
          }

          const req = mod.request(options, (res) => {
            res.resume();
            res.on('end', () => {
              if (res.statusCode >= 200 && res.statusCode < 300) {
                resolve();
              } else {
                reject(new Error(`Upload gagal untuk ${file.fileName} (HTTP ${res.statusCode})`));
              }
            });
          });
          activeReq = req;
          req.on('error', reject);

          const readStream = fs.createReadStream(file.path, { highWaterMark: 256 * 1024 });
          readStream.on('data', (chunk) => {
            sentBytes += chunk.length;
            const elapsedSec = Math.max(0.1, (Date.now() - startTime) / 1000);
            const speedBps = sentBytes / elapsedSec;
            this.emit('send-state', {
              status: 'sending',
              peerAlias: peer.alias,
              fileCount: validFiles.length,
              currentIndex: i + 1,
              currentName: file.fileName,
              totalBytes,
              sentBytes,
              speedBps,
              percent: totalBytes > 0 ? Math.min(100, Math.round((sentBytes / totalBytes) * 100)) : 100
            });
          });
          readStream.on('error', (err) => {
            req.destroy(err);
            reject(err);
          });
          readStream.pipe(req);
        });
      }

      this.emit('send-state', {
        status: 'done',
        peerAlias: peer.alias,
        fileCount: validFiles.length,
        firstName: validFiles[0].fileName,
        sentPaths: validFiles.map((f) => f.path),
        totalBytes,
        sentBytes: totalBytes,
        percent: 100
      });
    } catch (err) {
      this.emit('send-state', {
        status: 'error',
        peerAlias: peer.alias,
        message: err.message
      });
      throw err;
    } finally {
      this.activeSendController = null;
    }
  }

  async sendClipboardText(peerFingerprint, text) {
    const peer = this.peers.get(peerFingerprint);
    if (!peer) {
      throw new Error('Perangkat tujuan tidak ditemukan di jaringan');
    }
    const res = await this.httpJsonRequest({
      ip: peer.ip,
      port: peer.port,
      protocol: peer.protocol,
      method: 'POST',
      urlPath: '/api/fastsend/v1/clipboard',
      body: JSON.stringify({ senderAlias: this.alias, text: String(text || '') }),
      timeoutMs: 6000
    });
    if (res.statusCode !== 200) {
      throw new Error(`Gagal kirim clipboard (HTTP ${res.statusCode})`);
    }
    return { peerAlias: peer.alias };
  }

  cancelActiveSend() {
    if (this.activeSendController) {
      this.activeSendController.cancel();
    }
  }
}

module.exports = { FastSendProtocol, DEFAULT_PORT, MULTICAST_ADDR };
