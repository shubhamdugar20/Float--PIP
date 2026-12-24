import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('pip', {
  listSources: () => ipcRenderer.invoke('sources:list'),
  open: (sourceId: string) => ipcRenderer.invoke('pip:open', sourceId),
  showPicker: () => ipcRenderer.send('pip:show-picker'),
  close: () => ipcRenderer.send('pip:close'),
  minimize: () => ipcRenderer.send('pip:minimize'),
  toggleSize: () => ipcRenderer.send('pip:toggle-size'),
  resize: (width: number, height: number) => ipcRenderer.send('pip:resize', width, height),
  openScreenRecordingSettings: () => ipcRenderer.send('permissions:open-screen-recording'),
  openAccessibilitySettings: () => ipcRenderer.send('permissions:open-accessibility'),
});
