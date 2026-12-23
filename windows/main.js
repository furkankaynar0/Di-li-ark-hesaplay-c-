// Windows penceresi. --deneme=<klasör> ile açılırsa bütün türleri dener, sonucu klasöre yazar ve kapanır.
const {app,BrowserWindow,ipcMain,dialog,shell,Menu}=require('electron'),fs=require('fs'),path=require('path');
const test=(process.argv.find(a=>a.startsWith('--deneme='))||'').slice(9);
if(test)app.setPath('userData',path.join(test,'profil'));
let last=null;
ipcMain.handle('kaydet',async(e,name,text)=>{
  if(typeof name!=='string'||!(typeof text==='string'||text instanceof Uint8Array)||!/^[\w.-]+\.(step|dxf|pdf)$/.test(name))throw Error('Geçersiz dosya');
  let file;
  if(test)file=path.join(test,name);
  else{const ext=path.extname(name).slice(1),r=await dialog.showSaveDialog(BrowserWindow.fromWebContents(e.sender),{title:'Dosyayı kaydet',defaultPath:path.join(last||app.getPath('documents'),name),filters:[{name:ext.toUpperCase()+' dosyası',extensions:[ext]}]});if(r.canceled)return null;file=r.filePath}
  await fs.promises.writeFile(file,text,'utf8');last=path.dirname(file);return file;
});
app.whenReady().then(async()=>{
  Menu.setApplicationMenu(null);
  const w=new BrowserWindow({width:1280,height:900,minWidth:380,minHeight:560,show:!test,backgroundColor:'#eef1f5',title:'Dişli Çark Hesaplayıcı',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,offscreen:!!test}});
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https:/.test(url))shell.openExternal(url);return{action:'deny'}});
  w.webContents.on('will-navigate',e=>e.preventDefault());
  const errs=[];w.webContents.on('console-message',e=>{if(e.level==='error')errs.push(e.message)});
  await w.loadFile(path.join(__dirname,'web','index.html'));
  if(!test)return;
  const o={};try{
    const js=s=>w.webContents.executeJavaScript(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
    o.turler=await js('deneme()');o.foto=await js('denemeFoto()');
    for(const k of['step','dxf','pdf']){await js(`document.getElementById('${k}').click()`);await wait(1500);o[k]=await js(`document.getElementById('note').textContent`)}
    await js(`document.querySelector('[data-k=konik]').click();document.querySelector('[data-p="2"]').click();document.getElementById('v3').click()`);await wait(4000);
    o.ucboyut=await js(`!!document.querySelector('#three canvas')&&!document.getElementById('three').hidden`);
    fs.writeFileSync(path.join(test,'ekran.png'),(await w.webContents.capturePage()).toPNG());
    o.hatalar=errs;o.pdfTamam=fs.readdirSync(test).some(f=>f.endsWith('.pdf')&&fs.readFileSync(path.join(test,f)).subarray(0,5).toString()==='%PDF-');o.tamam=o.pdfTamam&&o.turler.length===11&&o.ucboyut&&!errs.length;
  }catch(e){o.tamam=false;o.hata=String(e&&e.stack||e);o.hatalar=errs}
  fs.writeFileSync(path.join(test,'sonuc.json'),JSON.stringify(o,null,1));app.exit(o.tamam?0:1);
});
app.on('window-all-closed',()=>app.quit());
