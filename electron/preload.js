
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('parkLite', {

    appName: 'ParkLite',

    version: '1.0.0',

    parking: {
        registerEntry: (data) =>
            ipcRenderer.invoke(
                'parking:register-entry',
                data
            )
    }

});

