const { initializeDatabase } = require('./database');
const { app, BrowserWindow } = require('electron');
const { registerParkingHandlers } = require('./ipc/parking');
const path = require('path');

function createWindow() {
    const window = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 1000,
        minHeight: 650,
        title: 'ParkLite',

        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    window.loadFile(
        path.join(__dirname, '../src/index.html')
    );
}

app.whenReady().then(() => {
    initializeDatabase();
    registerParkingHandlers();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
