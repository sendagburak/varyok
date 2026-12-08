const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const os=require('node:os');const path=require('node:path');
test('Windows ve Pardus paketleri kendi çalışma ortamını kullanır',()=>{
 const {bundledNodePath}=require('../desktop/backend-process.cjs');
 assert.equal(bundledNodePath('/opt/varyok','linux'),path.join('/opt/varyok','bin','node'));
 assert.equal(bundledNodePath('/opt/varyok','win32'),path.join('/opt/varyok','bin','node.exe'));
});
test('desktop backend starts on loopback, answers, and shuts down without opening a browser',async()=>{
 const {startBackend}=require('../desktop/backend-process.cjs');const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dersteyim-window-'));
 let service;
 try{service=await startBackend({nodeBinary:process.execPath,root:path.resolve(__dirname,'..'),dataDir:path.join(dir,'data'),extraEnv:{DERSTEYIM_DOCUMENTS_DIR:path.join(dir,'Documents'),DERSTEYIM_DESKTOP_DIR:path.join(dir,'Desktop')}});
  assert.match(service.url,/^http:\/\/127\.0\.0\.1:\d+$/);const h=await (await fetch(service.url+'/api/health')).json();assert.equal(h.application,'dersteyim');assert.equal(h.instanceId,service.instanceId);
  const s=await (await fetch(service.url+'/api/setup/status')).json();assert.equal(s.activated,false);await service.stop();await assert.rejects(()=>fetch(service.url+'/api/health',{signal:AbortSignal.timeout(500)}));service=null;
 }finally{if(service)await service.stop();fs.rmSync(dir,{recursive:true,force:true});}
});
test('a leftover service for the same data is stopped before a new one starts',async()=>{
 const {startBackend}=require('../desktop/backend-process.cjs');const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dersteyim-restart-'));const opts={nodeBinary:process.execPath,root:path.resolve(__dirname,'..'),dataDir:path.join(dir,'data')};let old,next;
 try{old=await startBackend(opts);next=await startBackend(opts);assert.notEqual(old.instanceId,next.instanceId);await assert.rejects(()=>fetch(old.url+'/api/health',{signal:AbortSignal.timeout(500)}));const r=await fetch(next.url+'/api/health');assert.equal(r.status,200);}
 finally{if(next)await next.stop();if(old)await old.stop();fs.rmSync(dir,{recursive:true,force:true});}
});
test('desktop package contains the public key needed to read existing signed school records',()=>{
 const config=require('../desktop/package.json');const resource=config.build.extraResources.find(entry=>entry.to==='dersteyim/resources');assert.ok(resource,'Windows package must include legacy public verification key');
 const packageRoot=fs.mkdtempSync(path.join(os.tmpdir(),'dersteyim-layout-'));try{const from=path.resolve(__dirname,'../desktop',resource.from);fs.cpSync(from,path.join(packageRoot,'resources'),{recursive:true});const key=require('../backend/activationProtocol').issuerPublic(packageRoot);assert.equal(require('node:crypto').createPublicKey(key).asymmetricKeyType,'ed25519');}finally{fs.rmSync(packageRoot,{recursive:true,force:true});}
});

test('Linux maps its window without a first-paint event; Windows continues to wait for it', async()=>{
 const vm=require('node:vm'),{EventEmitter}=require('node:events');
 const source=fs.readFileSync(path.resolve(__dirname,'../desktop/main.cjs'),'utf8');
 for(const platform of ['linux','win32']){
  const app=new EventEmitter();
  Object.assign(app,{setName(){},requestSingleInstanceLock:()=>true,whenReady:()=>Promise.resolve(),getPath:()=>'/demo',isPackaged:true});
  let window;
  class FakeWindow extends EventEmitter{
   constructor(o){super();window=this;this.visible=o.show;this.webContents=new EventEmitter();this.webContents.setWindowOpenHandler=()=>{};}
   show(){this.visible=true;}
   async loadURL(){this.navigated=true;}
  }
  let err;
  const mocked={
   electron:{app,BrowserWindow:FakeWindow,dialog:{showErrorBox:(_t,msg)=>{err=msg;}},session:{defaultSession:{setPermissionRequestHandler(){},webRequest:{onBeforeRequest(){}}}}},
   './backend-process.cjs':{bundledNodePath:()=>'/demo/node',startBackend:async()=>({url:'http://127.0.0.1:5050'})},
   './data-path.cjs':{schoolDataPath:()=>'/demo/data'},'./close-confirmation.cjs':{installCloseConfirmation(){}}
  };
  vm.runInNewContext(source,{require:m=>mocked[m]||require(m), process:{platform,resourcesPath:'/demo',env:{}},__dirname:'/demo'});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(err,undefined);
  assert.equal(window.navigated,true);
  assert.equal(window.visible,platform==='linux');
  window.emit('ready-to-show');assert.equal(window.visible,true);
 }
});
