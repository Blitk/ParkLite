
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('parkLite', {
    appName: 'ParkLite',
    version: '1.0.0'
});
