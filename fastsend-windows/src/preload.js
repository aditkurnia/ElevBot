const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('fastsend', {
  getPathForFile: (file) => webUtils.getPathForFile(file),
  getState: () => ipcRenderer.invoke('fastsend:get-state'),
  updateSettings: (partial) => ipcRenderer.invoke('fastsend:update-settings', partial),
  inspectFiles: (filePaths) => ipcRenderer.invoke('fastsend:inspect-files', filePaths),
  saveShelf: (items) => ipcRenderer.invoke('fastsend:save-shelf', items),
  saveQuickNote: (text) => ipcRenderer.invoke('fastsend:save-note', text),
  saveTodos: (items) => ipcRenderer.invoke('fastsend:save-todos', items),
  trustPeer: (fingerprint, alias) => ipcRenderer.invoke('fastsend:trust-peer', { fingerprint, alias }),
  untrustPeer: (fingerprint) => ipcRenderer.invoke('fastsend:untrust-peer', fingerprint),
  readClipboardText: () => ipcRenderer.invoke('fastsend:read-clipboard'),
  writeClipboardText: (text) => ipcRenderer.invoke('fastsend:write-clipboard', text),
  clearClipboardHistory: () => ipcRenderer.invoke('fastsend:clear-clipboard-history'),
  sendClipboardToPeer: (peerFingerprint, text) => ipcRenderer.invoke('fastsend:send-clipboard', { peerFingerprint, text }),
  mediaControl: (action) => ipcRenderer.invoke('fastsend:media-control', action),
  captureScreenshot: () => ipcRenderer.invoke('fastsend:capture-screenshot'),
  getScreenSourceId: () => ipcRenderer.invoke('fastsend:get-screen-source-id'),
  saveRecording: (arrayBuffer) => ipcRenderer.invoke('fastsend:save-recording', arrayBuffer),
  getConvertTargets: (filePath) => ipcRenderer.invoke('fastsend:convert-targets', filePath),
  canCompressFile: (filePath) => ipcRenderer.invoke('fastsend:can-compress', filePath),
  convertFile: (filePath, targetExt) => ipcRenderer.invoke('fastsend:convert-file', { filePath, targetExt }),
  compressFile: (filePath) => ipcRenderer.invoke('fastsend:compress-file', filePath),
  downloadMedia: (url, format) => ipcRenderer.invoke('fastsend:download-media', { url, format }),
  cancelDownload: () => ipcRenderer.invoke('fastsend:cancel-download'),
  detectPlayingMedia: () => ipcRenderer.invoke('fastsend:detect-playing'),
  installYtDlp: () => ipcRenderer.invoke('fastsend:install-ytdlp'),
  getCapabilities: () => ipcRenderer.invoke('fastsend:get-capabilities'),
  refreshPeers: () => ipcRenderer.invoke('fastsend:refresh-peers'),
  pickFiles: () => ipcRenderer.invoke('fastsend:pick-files'),
  pickSingleFile: () => ipcRenderer.invoke('fastsend:pick-single-file'),
  sendFiles: (peerFingerprint, filePaths) => ipcRenderer.invoke('fastsend:send-files', { peerFingerprint, filePaths }),
  cancelSend: () => ipcRenderer.invoke('fastsend:cancel-send'),
  respondIncoming: (requestId, accept) => ipcRenderer.invoke('fastsend:respond-incoming', { requestId, accept }),
  openDownloads: () => ipcRenderer.invoke('fastsend:open-downloads'),
  openFile: (filePath) => ipcRenderer.invoke('fastsend:open-file', filePath),
  showInFolder: (filePath) => ipcRenderer.invoke('fastsend:show-in-folder', filePath),
  checkUpdate: () => ipcRenderer.invoke('fastsend:check-update'),
  installUpdate: () => ipcRenderer.invoke('fastsend:install-update'),
  openRepo: () => ipcRenderer.invoke('fastsend:open-repo'),
  startDrag: (filePaths) => ipcRenderer.send('fastsend:start-drag', filePaths),
  setInteractiveBounds: (ignore) => ipcRenderer.send('fastsend:set-ignore-mouse', ignore),
  setWindowShape: (rect) => ipcRenderer.send('fastsend:set-window-shape', rect),
  onEvent: (channel, handler) => {
    const allowed = [
      'peers-updated',
      'send-state',
      'incoming-request',
      'incoming-cancelled',
      'receive-progress',
      'receive-complete',
      'receive-error',
      'settings-updated',
      'cursor-pos',
      'tool-progress',
      'clipboard-history-updated',
      'clipboard-received',
      'trigger-greeting',
      'update-status',
      'update-progress',
      'trusted-peers-updated'
    ];
    if (!allowed.includes(channel)) return () => {};
    const listener = (_, payload) => handler(payload);
    ipcRenderer.on(`fastsend:${channel}`, listener);
    return () => ipcRenderer.removeListener(`fastsend:${channel}`, listener);
  }
});
