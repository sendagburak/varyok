const {app,BrowserWindow,dialog,session}=require('electron');
const path=require('node:path');const {bundledNodePath,startBackend}=require('./backend-process.cjs');const {schoolDataPath}=require('./data-path.cjs');
const {installCloseConfirmation}=require('./close-confirmation.cjs');
app.setName('VarYok');
// Allows an isolated synthetic profile in automated Windows package tests.
if(process.env.DERSTEYIM_TEST_PROFILE_DIR)app.setPath('userData',path.resolve(process.env.DERSTEYIM_TEST_PROFILE_DIR));
let mainWindow,service,quitting=false;
const gotLock=app.requestSingleInstanceLock();
if(!gotLock)app.quit();
else {
 app.on('second-instance',()=>{if(mainWindow){if(mainWindow.isMinimized())mainWindow.restore();mainWindow.focus();}});
 app.whenReady().then(async()=>{
  const root=app.isPackaged?path.join(process.resourcesPath,'dersteyim'):path.resolve(__dirname,'..');
  const nodeBinary=process.env.DERSTEYIM_NODE||(app.isPackaged||process.platform==='win32'?bundledNodePath(root):'node');
  const legacyUserData=process.env.DERSTEYIM_TEST_PROFILE_DIR?null:path.join(app.getPath('appData'),'Dersteyim');
  const dataDir=schoolDataPath(app.getPath('userData'),legacyUserData);
  service=await startBackend({nodeBinary,root,dataDir});
  const origin=service.url;
  session.defaultSession.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
  session.defaultSession.webRequest.onBeforeRequest((details,callback)=>{
   const allowed=details.url.startsWith(origin+'/')||details.url.startsWith('blob:')||details.url.startsWith('data:');callback({cancel:!allowed});
  });
  mainWindow=new BrowserWindow({width:1280,height:820,minWidth:800,minHeight:600,show:process.platform==='linux',autoHideMenuBar:true,title:'VarYok',backgroundColor:'#f8fafc',icon:path.join(root,'assets',process.platform==='win32'?'varyok.ico':'varyok-square.png'),webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,devTools:!app.isPackaged}});
  installCloseConfirmation(mainWindow,dialog);
  mainWindow.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  mainWindow.webContents.on('will-navigate',(event,url)=>{if(!url.startsWith(origin+'/'))event.preventDefault();});
  // Native Wayland can wait for the window to map before producing the first frame.
  // Linux maps immediately with a matching background; Windows keeps the first-paint behavior.
  if(process.platform!=='linux')mainWindow.once('ready-to-show',()=>mainWindow.show());
  mainWindow.on('closed',()=>{mainWindow=null;});
  await mainWindow.loadURL(origin+'/');
 }).catch(error=>{dialog.showErrorBox('VarYok açılamadı',`${error.message}\n\nUygulama verilerindeki dersteyim.log dosyasını kontrol edin.`);app.quit();});
 app.on('window-all-closed',()=>app.quit());
 app.on('before-quit',event=>{if(quitting||!service)return;event.preventDefault();quitting=true;service.stop().catch(()=>{}).finally(()=>app.quit());});
}
