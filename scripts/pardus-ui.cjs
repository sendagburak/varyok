// Runs the installed production Electron package on an isolated X11 display.
const A=require('node:assert/strict'), fs=require('node:fs'), os=require('node:os'), p=require('node:path');
const {spawn,execFileSync}=require('node:child_process'), {randomBytes,createHash}=require('node:crypto');
const {setTimeout:wait}=require('node:timers/promises'), net=require('node:net'), https=require('node:https');
const [app,out]=process.argv.slice(2), tmp=fs.mkdtempSync(p.join(os.tmpdir(),'varyok-gui-'));
const password=randomBytes(22).toString('hex'), username='deneme.idare';
const current=new Intl.DateTimeFormat('sv-SE',{ timeZone:'Europe/Istanbul' }).format(new Date());
const y=Number(current.slice(0,4))-(Number(current.slice(5,7))<9?1:0), year=y+'-'+(y+1);
const packaged=p.join(app,'resources','dersteyim');
const Excel=require(p.join(packaged,'node_modules','exceljs'));
function freePort(){return new Promise((res,rej)=>{const s=net.createServer();s.once('error',rej).listen(0,'127.0.0.1',()=>{const x=s.address().port;s.close(()=>res(x));});});}
async function until(fn,label,n=110){for(let i=0;i<n;i++){try{const v=await fn();if(v)return v;}catch{} await wait(200);}throw Error('Zaman aşımı: '+label);}
async function api(x,route,body,auth=x.token,raw=false){
 const r=await fetch(x.base+route,{method:body===undefined?'GET':'POST',headers:{...(auth&&{Authorization:'Bearer '+auth}),...(body!==undefined&&{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(4500)});
 const data=raw?await r.arrayBuffer():await r.json();
 A.ok(r.ok,route+' HTTP '+r.status);return data;
}
async function cdp(url){
 const ws=new WebSocket(url);await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no;});
 let id=0;const reqs=new Map();ws.onmessage=e=>{const msg=JSON.parse(e.data);if(reqs.has(msg.id)){const [ok,no,t]=reqs.get(msg.id);reqs.delete(msg.id);clearTimeout(t);msg.error?no(Error(msg.error.message)):ok(msg.result);}};
 const send=(method,params={})=>new Promise((ok,no)=>{const seq=++id;reqs.set(seq,[ok,no,setTimeout(()=>{reqs.delete(seq);no(Error(method+' timed out'));},6000)]);ws.send(JSON.stringify({id:seq,method,params}));});
 return {send,close:()=>ws.close(),async evaluate(fn,...args){const r=await send('Runtime.evaluate',{expression:'('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')',returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}};
}
let running;
async function start(){
 const port=await freePort(), profile=p.join(tmp,'profile'), data=p.join(profile,'okul-verileri');
 const log=fs.openSync(p.join(tmp,'electron.log'),'a');
 const child=spawn(p.join(app,'varyok-desktop'),['--no-sandbox',...(process.env.CI_OZONE==='wayland'?[]:process.env.CI_OZONE?['--ozone-platform='+process.env.CI_OZONE]:['--disable-gpu']),'--disable-dev-shm-usage','--remote-debugging-address=127.0.0.1','--remote-debugging-port='+port,'--lang=tr'],{env:{...process.env,DERSTEYIM_TEST_PROFILE_DIR:profile,DERSTEYIM_DOCUMENTS_DIR:p.join(tmp,'Belgeler'),DERSTEYIM_DESKTOP_DIR:p.join(tmp,'Masaustu')},stdio:['ignore',log,log]});
 fs.closeSync(log);child.on('error',e=>console.error(e.message));
 const x={child,data};running=x;
 const ctrl=await until(()=>JSON.parse(fs.readFileSync(p.join(data,'server-control.json'),'utf-8')),'yerel VarYok servisi');
 x.base='http://127.0.0.1:'+ctrl.port;
 const target=await until(async()=> (await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page'&&t.url.startsWith(x.base+'/')),'Electron arayüzü');
 x.ui=await cdp(target.webSocketDebuggerUrl);await x.ui.send('Page.enable');
 // Native app window, no HTML substitution or CSS overrides.
 return x;
}
async function stop(x){
 if(!x)return;
 x.ui?.close();
 if(x.child.exitCode===null&&x.child.signalCode===null){
  x.child.kill('SIGTERM');await until(()=>x.child.exitCode!==null||x.child.signalCode!==null,'Electron kapanışı',30).catch(()=>x.child.kill('SIGKILL'));
 }
 running=null;
}
async function see(x,text){await until(()=>x.ui.evaluate(s=>document.body.innerText.includes(s),text),text);}
async function click(x,text){
 A.equal(await x.ui.evaluate(text=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===text&&!e.disabled);if(!b)return false;b.click();return true;},text),true,text);
}
async function screenshot(x,name){
 console.log('Pencere ekranı: '+name);
 await x.ui.evaluate(()=>{window.scrollTo(0,0);return true;});await wait(400);
 if(process.env.CI_OZONE==='wayland'){
  const shot=execFileSync('xwd',['-root','-silent'],{env:{...process.env,DISPLAY:process.env.CI_PARENT_DISPLAY},timeout:4000,maxBuffer:16*1024*1024});
  const filename=p.join(out,'GNOME_'+name+'.png');
  execFileSync('convert',['xwd:-',filename],{input:shot,timeout:5000});
  const word=name.startsWith('01_')?/v *a *r *y *o *k|giriş\s+yap/i:name.startsWith('04_')?/gelen\s+yoklamalar|tüm\s+sınıfları\s+excel/i:/ders\s+saatleri|öğrenciler\s*\(2\)|günlük\s+excel/i;
  const scan=mode=>execFileSync('tesseract',[filename,'stdout','-l','tur+eng','--psm',mode],{timeout:14000,encoding:'utf8'});
  const t=scan('11');
  A.match(word.test(t)?t:t+'\n'+scan('3'),word,'Metin GNOME ekranında görünmedi: '+name+' '+t.trim());
 }
 const {data}=await x.ui.send('Page.captureScreenshot',{format:'png',fromSurface:true});const bytes=Buffer.from(data,'base64');
 A.ok(bytes.length>22000);fs.writeFileSync(p.join(out,name+'.png'),bytes);
}
async function signIn(x){
 await until(()=>x.ui.evaluate(()=>/Giriş Yap|Yoklama Al/.test(document.body.innerText)),'giriş veya mevcut oturum');
 if(await x.ui.evaluate(()=>document.body.innerText.includes('Yoklama Al'))) return;
 await x.ui.evaluate((u,p)=>{for(const [query,value] of [['input[autocomplete=username]',u],['input[type=password]',p]]){const i=document.querySelector(query);Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,value);i.dispatchEvent(new Event('input',{bubbles:true}));}},username,password);
 await click(x,'Giriş Yap');await see(x,'Yoklama Al');
}
async function scenario(){
 let x=await start();
 const health=await api(x,'/api/health');A.equal(health.database.status,'HEALTHY');
 await see(x,'VarYok ilk kurulum');
 await x.ui.evaluate((u,p)=>{
   const form=document.querySelector('form');
   form.querySelector('select').value='board';
   form.querySelector('select').dispatchEvent(new Event('change',{bubbles:true}));
   for(const [field,value] of [['username',u],['password',p],['repeat',p]])form.elements[field].value=value;
 },username,password);
 await click(x,'Hesabı oluştur');await see(x,'Kodu kaydettim');
 await click(x,'Kodu kaydettim · Girişe dön');await see(x,'Yeni kullanıcı oluştur');
 await click(x,'Yeni kullanıcı oluştur');await see(x,'Yetkili kullanıcı adı');
 await click(x,'Mevcut kullanıcıyla devam et');
 await x.ui.send('Page.reload');await see(x,'Giriş Yap');await screenshot(x,'01_VarYok_Giris');
 x.token=(await api(x,'/api/auth/login',{usernameOrEmail:username,password})).token;
 await api(x,'/api/classes',{grade_level:6,section:'A',academic_year:year});
 const {id}= (await api(x,'/api/classes')).classes.find(c=>c.name==='6-A');
 await api(x,'/api/students',{class_id:id,student_no:'901',full_name:'Deneme Öğrenci A'});
 await api(x,'/api/students',{class_id:id,student_no:'902',full_name:'Deneme Öğrenci B'});
 await signIn(x);await see(x,'Öğrenciler (2)');
 A.equal(await x.ui.evaluate(()=>{const items=document.querySelectorAll('.attendance-period-checkbox');if(items.length!==8||items[1].disabled)return false;items[1].click();return true;}),true);
 A.equal(await x.ui.evaluate(()=>{const grp=(n,i)=>document.querySelector('[aria-label="'+n+' numaralı öğrenci '+i+'. ders durumu"]');const keys=[[901,1,'Gelmedi'],[901,2,'Geldi'],[902,1,'Geç'],[902,2,'İzinli']];for(const [n,i,k] of keys){const b=[...(grp(n,i)?.querySelectorAll('button')||[])].find(e=>e.textContent===k);if(!b||b.disabled)return false;b.click();}return true;}),true);
 await screenshot(x,'02_VarYok_Ders_Ders_Yoklama');
 await click(x,'Seçili derslerin yoklamasını kaydet');
 await until(()=>x.ui.evaluate(()=>document.querySelector('[aria-label="901 günlük ders durumları"]')?.innerText.includes('1: Gelmedi')&&!document.querySelector('.attendance-period-checkbox').checked),'yoklamanın kaydedilmesi');
 await screenshot(x,'03_VarYok_Kaydedilen_Yoklama');
 await click(x,'Günlük Excel’i indir');
 const book=new Excel.Workbook();await book.xlsx.load(Buffer.from(await api(x,`/api/attendance/export?classId=${id}&start=${current}&end=${current}`,undefined,x.token,true)));
 A.deepEqual(book.worksheets[0].getRow(2).values.slice(3,6),['Gelmedi','Geldi','Kayıt yok']);
 A.deepEqual(book.worksheets[0].getRow(3).values.slice(3,6),['Geç','İzinli','Kayıt yok']);
 console.log('Electron açıldı: giriş, iki bağımsız ders saati, farklı öğrenci durumları ve günlük Excel doğrulandı.');
 const data=x.data;await stop(x);
 fs.renameSync(data,data+'-tahta');
 x=await start();
 await api(x,'/api/setup/local',{username,password});
 await stop(x);
 const port=await freePort(), devices=['deneme-6a','deneme-6b'].map((id,i)=>({id,token:randomBytes(32).toString('hex'),classes:[year+':6-'+(i?'B':'A')]}));
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1','-keyout',p.join(data,'key.pem'),'-out',p.join(data,'cert.pem')],{stdio:'ignore'});
 fs.writeFileSync(p.join(data,'okul-agi.json'),JSON.stringify({mode:'receiver',bind:'127.0.0.1',port,cert:'cert.pem',key:'key.pem',devices:devices.map(({id,token,classes})=>({id,classes,tokenSha256:createHash('sha256').update(token).digest('hex')}))}));
 const ca=fs.readFileSync(p.join(data,'cert.pem'));
 x=await start();await signIn(x);await see(x,'Gelen yoklamalar');
 const send=(d,period,records)=>new Promise((resolve,reject)=>{
  const body=JSON.stringify({classKey:d.classes[0],date:current,period,revision:1,records});
  const r=https.request({hostname:'127.0.0.1',port,path:'/varyok/v1/lesson',method:'POST',ca,headers:{'X-VarYok-Device':d.id,Authorization:'Bearer '+d.token,'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},s=>{s.resume();s.on('end',()=>resolve(s.statusCode));});
  r.setTimeout(4000,()=>r.destroy(Error('yerel TLS bekleme süresi')));r.on('error',reject);r.end(body);
 });
 A.equal(await send(devices[0],1,[['901','GELMEDI'],['902','GEC']]),200);
 A.equal(await send(devices[0],2,[['901','GELDI'],['902','IZINLI']]),200);
 A.equal(await send(devices[1],1,[['801','GELDI'],['802','GELMEDI']]),200);
 await click(x,'Görüntüle');
 await until(()=>x.ui.evaluate(()=>document.querySelectorAll('table[aria-label="Gelen yoklamalar"] tbody tr').length===4),'idare tablosu');
 await screenshot(x,'04_VarYok_Idare_Gelen_Yoklamalar');
 x.token=(await api(x,'/api/auth/login',{usernameOrEmail:username,password})).token;
 await click(x,'Tüm sınıfları Excel indir');
 const collected=new Excel.Workbook();await collected.xlsx.load(Buffer.from(await api(x,'/api/school-lan/export?date='+current,undefined,x.token,true)));
 A.deepEqual(collected.worksheets[0].getRow(2).values.slice(1,6),['6-A','901','Gelmedi','Geldi','Kayıt yok']);
 A.equal(collected.worksheets[0].rowCount,5);
 console.log('Yerel TLS ile iki örnek sınıftan idare ekranına gelen kayıtlar ve birleşik Excel doğrulandı.');
}
scenario().catch(e=>{console.error(e.stack);try{console.error(fs.readFileSync(p.join(tmp,'electron.log'),'utf8').slice(-4800));}catch{}process.exitCode=1;}).finally(async()=>{await stop(running);fs.rmSync(tmp,{force:true,recursive:true});});
