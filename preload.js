const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  readData: () => ipcRenderer.invoke('read-data'),
  saveData: (data) => ipcRenderer.invoke('save-data', data),
  exportExcel: () => ipcRenderer.invoke('export-excel'),
  importExcel: () => ipcRenderer.invoke('import-excel')
});
