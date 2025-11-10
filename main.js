const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');

const dataPath = path.join(__dirname, 'data.json');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true
    }
  });

  win.loadFile('index.html');
}

app.whenReady().then(createWindow);

// ================= DATA HANDLER =================
ipcMain.handle('read-data', async () => {
  try {
    if (!fs.existsSync(dataPath)) return [];
    const data = JSON.parse(fs.readFileSync(dataPath));
    return data;
  } catch (err) {
    console.error(err);
    return [];
  }
});

ipcMain.handle('save-data', async (event, data) => {
  try {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// ================= EKSPOR EXCEL =================
ipcMain.handle('export-excel', async () => {
  try {
    if (!fs.existsSync(dataPath)) return { success: false, error: 'Data kosong' };
    const data = JSON.parse(fs.readFileSync(dataPath));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data Siswa');

    const { filePath } = await dialog.showSaveDialog({
      title: 'Simpan File Excel',
      defaultPath: 'data-siswa.xlsx',
      filters: [{ name: 'Excel Files', extensions: ['xlsx'] }]
    });

    if (!filePath) return { success: false, error: 'Dibatalkan pengguna' };

    XLSX.writeFile(wb, filePath);
    return { success: true, path: filePath };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// ================= IMPOR EXCEL =================
ipcMain.handle('import-excel', async () => {
  try {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      title: 'Pilih File Excel',
      filters: [{ name: 'Excel Files', extensions: ['xlsx', 'xls'] }],
      properties: ['openFile']
    });

    if (canceled) return { success: false, error: 'Dibatalkan pengguna' };

    const workbook = XLSX.readFile(filePaths[0]);
    const sheetName = workbook.SheetNames[0];
    const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
});
