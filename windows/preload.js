const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('masaustu',{kaydet:(name,text)=>ipcRenderer.invoke('kaydet',name,text)});
