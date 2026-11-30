// Solly Desktop companion (Electron security baseline: contextIsolation, sandbox, no nodeIntegration).
// Requires installing Electron in apps/desktop before packaging native Windows/macOS/Linux builds.
const { app, BrowserWindow, desktopCapturer, ipcMain } = require('electron');
const path = require('node:path');

let activeSourceId = null;

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.loadURL(process.env.SOLLY_WEB_URL || 'http://localhost:3000');
}

ipcMain.handle('capture:list-sources', async () => {
  const sources = await desktopCapturer.getSources({ types: ['window', 'screen'], thumbnailSize: { width: 240, height: 150 } });
  return sources.map(s => ({ id: s.id, name: s.name }));
});

ipcMain.handle('capture:start', async (_event, sourceId) => {
  if (typeof sourceId !== 'string' || !sourceId.trim()) throw new Error('Invalid sourceId');
  activeSourceId = sourceId.trim();
  return { ok: true, sourceId: activeSourceId };
});

ipcMain.handle('capture:stop', async () => {
  activeSourceId = null;
  return { ok: true };
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  activeSourceId = null;
  if (process.platform !== 'darwin') app.quit();
});
