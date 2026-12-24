import { app, BrowserWindow, desktopCapturer, ipcMain, screen, session, shell, systemPreferences } from 'electron';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

let pickerWindow: BrowserWindow | null = null;
let pipWindow: BrowserWindow | null = null;
const execFileAsync = promisify(execFile);
let selectedWindowName = '';
let selectedAppName = '';
let visibilityTimer: NodeJS.Timeout | null = null;
app.setName('Float');

async function resolveSourceApp(sourceName: string) {
  if (process.platform !== 'darwin' || !sourceName) return '';
  const escapedName = sourceName.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const script = `tell application "System Events"\nset targetName to "${escapedName}"\nrepeat with p in (application processes whose background only is false)\ntry\nrepeat with w in windows of p\nif (name of w as text) is targetName then return name of p\nend repeat\nend try\nend repeat\nrepeat with p in (application processes whose background only is false)\ntry\nif (name of p as text) is targetName then return name of p\nend try\nend repeat\nreturn ""\nend tell`;
  try {
    const { stdout } = await execFileAsync('osascript', ['-e', script]);
    return stdout.trim().toLowerCase();
  } catch {
    return '';
  }
}

async function updatePipVisibility() {
  if (!pipWindow || pipWindow.isDestroyed() || !selectedWindowName || process.platform !== 'darwin') return;
  try {
    const script = 'tell application "System Events"\nset frontProcess to first application process whose frontmost is true\nreturn (name of frontProcess) & "||" & (name of front window of frontProcess)\nend tell';
    const { stdout } = await execFileAsync('osascript', ['-e', script]);
    const [frontApp, frontTitle] = stdout.trim().toLowerCase().split('||');
    const selected = selectedWindowName.trim().toLowerCase();
    const matchesSelected = frontTitle === selected || Boolean(selectedAppName && frontApp === selectedAppName);
    if (matchesSelected) pipWindow.hide();
    else pipWindow.showInactive();
  } catch {
    // Accessibility permission is needed for front-window tracking; keep PiP visible if unavailable.
    pipWindow.showInactive();
  }
}

function createPickerWindow() {
  pickerWindow = new BrowserWindow({
    width: 460,
    height: 660,
    minWidth: 400,
    minHeight: 560,
    title: 'Float — Picture in Picture',
    backgroundColor: '#0c0d10',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  pickerWindow.loadFile(path.join(__dirname, '../src/renderer/index.html'));
  pickerWindow.on('closed', () => { pickerWindow = null; });
}

function createPipWindow() {
  const display = screen.getPrimaryDisplay();
  const width = 360;
  const height = 240;
  pipWindow = new BrowserWindow({
    width,
    height,
    minWidth: 240,
    minHeight: 160,
    x: display.workArea.x + display.workArea.width - width - 24,
    y: display.workArea.y + display.workArea.height - height - 24,
    frame: false,
    transparent: true,
    resizable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  pipWindow.setAlwaysOnTop(true, 'floating');
  pipWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  void pipWindow.loadFile(path.join(__dirname, '../src/renderer/pip.html'));
  pipWindow.on('closed', () => { pipWindow = null; });
}

ipcMain.handle('sources:list', async () => {
  const screenAccess = process.platform === 'darwin'
    ? systemPreferences.getMediaAccessStatus('screen')
    : 'granted';
  try {
    const sources = await desktopCapturer.getSources({
      types: ['window', 'screen'],
      thumbnailSize: { width: 320, height: 180 },
      fetchWindowIcons: true,
    });
    return {
      sources: sources.map((source) => ({
        id: source.id,
        name: source.name,
        thumbnail: source.thumbnail.toDataURL(),
        appIcon: source.appIcon?.toDataURL() ?? null,
      })),
      screenAccess,
      error: null,
    };
  } catch (error) {
    return { sources: [], screenAccess, error: error instanceof Error ? error.message : String(error) };
  }
});

ipcMain.on('permissions:open-screen-recording', () => {
  void shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture');
});
ipcMain.on('permissions:open-accessibility', () => {
  void shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility');
});

ipcMain.handle('pip:open', async (_event, sourceId: string) => {
  if (typeof sourceId !== 'string' || sourceId.length === 0) {
    throw new Error('A valid screen or window source must be selected.');
  }
  const available = await desktopCapturer.getSources({ types: ['window', 'screen'], thumbnailSize: { width: 0, height: 0 } });
  selectedWindowName = available.find((source) => source.id === sourceId)?.name ?? '';
  selectedAppName = await resolveSourceApp(selectedWindowName);

  if (!pipWindow || pipWindow.isDestroyed()) {
    createPipWindow();
  }

  const currentWindow = pipWindow!;
  if (currentWindow.webContents.isLoading()) {
    await new Promise<void>((resolve, reject) => {
      currentWindow.webContents.once('did-finish-load', () => resolve());
      currentWindow.webContents.once('did-fail-load', (_event, errorCode, errorDescription) => {
        reject(new Error(`Could not load the PiP window (${errorCode}): ${errorDescription}`));
      });
    });
  }

  await currentWindow.webContents.executeJavaScript(
    `window.startCapture(${JSON.stringify(sourceId)})`,
  );
  currentWindow.showInactive();
  if (visibilityTimer) clearInterval(visibilityTimer);
  visibilityTimer = setInterval(() => { void updatePipVisibility(); }, 600);
  pickerWindow?.hide();
  return true;
});

ipcMain.on('pip:show-picker', () => {
  if (!pickerWindow) createPickerWindow();
  pickerWindow?.show();
  pickerWindow?.focus();
});

ipcMain.on('pip:close', () => {
  pipWindow?.close();
  if (!pickerWindow || pickerWindow.isDestroyed()) createPickerWindow();
  pickerWindow?.show();
  pickerWindow?.focus();
});
ipcMain.on('pip:minimize', () => pipWindow?.minimize());
ipcMain.on('pip:toggle-size', () => {
  if (!pipWindow) return;
  const [width] = pipWindow.getSize();
  pipWindow.setSize(width > 400 ? 360 : 520, width > 400 ? 240 : 350, true);
});
ipcMain.on('pip:resize', (_event, width: number, height: number) => {
  if (!pipWindow || !Number.isFinite(width) || !Number.isFinite(height)) return;
  pipWindow.setSize(Math.max(240, Math.min(900, Math.round(width))), Math.max(160, Math.min(700, Math.round(height))), true);
});

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    const isLocalAppPage = webContents.getURL().startsWith('file://');
    callback(isLocalAppPage && permission === 'display-capture');
  });
  createPickerWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createPickerWindow(); });
});

app.on('before-quit', () => { if (visibilityTimer) clearInterval(visibilityTimer); });
app.on('window-all-closed', () => app.quit());
