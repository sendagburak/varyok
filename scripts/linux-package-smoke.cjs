const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {bundledNodePath,startBackend} = require('../desktop/backend-process.cjs');

async function verify(deb) {
  assert.ok(deb, 'Kullanım: node scripts/linux-package-smoke.cjs paket.deb');
  assert.equal(execFileSync('dpkg-deb',['-f',deb,'Architecture'], {encoding:'utf8'}).trim(), 'amd64');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'varyok-etap-smoke-'));
  let service;
  try {
    execFileSync('dpkg-deb',['-x',deb,dir]);
    const opt=path.join(dir,'opt');
    const appDir=fs.readdirSync(opt).map(name=>path.join(opt,name)).find(d=>fs.existsSync(path.join(d,'resources','dersteyim')));
    assert.ok(appDir,'Paketlenmiş uygulama içeriği bulunamadı');
    const root=path.join(appDir,'resources','dersteyim');
    const nodeBinary=bundledNodePath(root,'linux');
    fs.accessSync(nodeBinary,fs.constants.X_OK);
    assert.match(execFileSync(nodeBinary,['--version'],{encoding:'utf8'}),/^v24\./);
    const user=path.join(dir,'synthetic-profile');
    fs.mkdirSync(user);
    service=await startBackend({nodeBinary,root,dataDir:path.join(user,'data'),extraEnv:{
      DERSTEYIM_DOCUMENTS_DIR:path.join(user,'Documents'),DERSTEYIM_DESKTOP_DIR:path.join(user,'Desktop')
    }});
    const health=await fetch(service.url+'/api/health');
    assert.equal(health.status,200);
    assert.equal((await health.json()).database.status,'HEALTHY');
    assert.equal((await (await fetch(service.url+'/api/setup/status')).json()).activated,false);
    const page=await fetch(service.url+'/');
    assert.equal(page.status,200);
    assert.match(await page.text(),/<title>[^<]*VarYok/i);
    await service.stop();
    await assert.rejects(fetch(service.url+'/api/health',{signal:AbortSignal.timeout(500)}));
    service=null;
    console.log('amd64 .deb, paket içi Node 24, SQLite, kurulum, arayüz ve servis kapanışı doğrulandı.');
  } finally {
    if(service)await service.stop();
    fs.rmSync(dir,{recursive:true,force:true});
  }
}
verify(process.argv[2]).catch(error=>{console.error(error);process.exitCode=1});
