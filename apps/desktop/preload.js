// Narrow allowlisted preload bridge. Never exposes ipcRenderer, Node require, or filesystem/shell access.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sollyDesktop', {
  listCaptureSources: () => ipcRenderer.invoke('capture:list-sources'),
  startCapture: (sourceId) => ipcRenderer.invoke('capture:start', sourceId),
  stopCapture: () => ipcRenderer.invoke('capture:stop'),
});
