
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('parkLite', {

    appName: 'ParkLite',

    version: '1.0.0',

    parking: {

        registerEntry: (data) =>
            ipcRenderer.invoke(
                'parking:register-entry',
                data
            ),

        listActive: () =>
            ipcRenderer.invoke(
                'parking:list-active'
            ),

        getSummary: () =>
            ipcRenderer.invoke(
                'parking:get-summary'
            )
    }

});
