// Opt-in school-only transport. The existing web UI never listens on the LAN.
const fs=require('node:fs'), path=require('node:path'), https=require('node:https');
const {createHash,timingSafeEqual}=require('node:crypto');
const ExcelJS=require('exceljs');
const {encryptSensitiveData:encrypt,decryptSensitiveData:decrypt}=require('./kvkk');
const STATUS={GELDI:'Geldi',GELMEDI:'Gelmedi',GEC:'Geç',IZINLI:'İzinli'};
const FILE='okul-agi.json', ROUTE='/varyok/v1/lesson';
const hex=/^[a-f0-9]{64}$/;
const deviceId=/^[a-z0-9][a-z0-9-]{2,31}$/;
const classKey=/^[0-9]{4}-[0-9]{4}:[A-Z0-9ÇĞİÖŞÜ-]{1,20}$/u;
const sha=s=>createHash('sha256').update(s).digest('hex');
const yearFor=s=>{const y=Number(s.slice(0,4))-(Number(s.slice(5,7))<9?1:0);return y+'-'+(y+1);};
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function privateIP(s) {
  if(typeof s!=='string'||!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(s))return false;
  const [a,b,...rest]=s.split('.').map(Number);
  return [a,b,...rest].every(n=>n>=0&&n<=255)&&(a===10||(a===172&&b>=16&&b<=31)||(a===192&&b===168)||s==='127.0.0.1');
}
function readSettings(dir) {
  let raw;
  try{raw=fs.readFileSync(path.join(dir,FILE),'utf8');}catch(e){if(e.code==='ENOENT')return null;throw e;}
  const cfg=JSON.parse(raw);
  const material=name=>{if(typeof name!=='string'||!/^[-_.a-zA-Z0-9]+\.pem$/.test(name))throw new Error('TLS dosya adı geçersiz.');const p=path.join(dir,name);if(!fs.lstatSync(p).isFile()||fs.statSync(p).size>131072)throw new Error('TLS dosyası geçersiz.');return fs.readFileSync(p);};
  if(cfg.mode==='board'){
    const url=new URL(cfg.receiver);
    if(url.protocol!=='https:'||!privateIP(url.hostname)||url.username||url.password||url.pathname!=='/'||url.search||url.hash||!deviceId.test(cfg.deviceId||'')||!hex.test(cfg.token||'')||!Array.isArray(cfg.classes)||!cfg.classes.length||!cfg.classes.every(x=>classKey.test(x)))throw new Error('Tahta ayarlarını kontrol edin.');
    return {mode:'board',url,deviceId:cfg.deviceId,token:cfg.token,classes:new Set(cfg.classes),ca:material(cfg.ca)};
  }
  if(cfg.mode==='receiver'){
    if(!privateIP(cfg.bind)||!Number.isInteger(cfg.port)||cfg.port<1024||cfg.port>65535||!Array.isArray(cfg.devices)||!cfg.devices.length)throw new Error('İdare alıcısı ayarlarını kontrol edin.');
    const devices=new Map(), classes=new Set();
    for(const d of cfg.devices){
      if(!deviceId.test(d.id||'')||devices.has(d.id)||!hex.test(d.tokenSha256||'')||[...devices.values()].some(x=>x.hash===d.tokenSha256)||!Array.isArray(d.classes)||!d.classes.length)throw new Error('Tahta eşleştirmesi geçersiz.');
      for(const c of d.classes){if(!classKey.test(c)||classes.has(c))throw new Error('Her sınıf yalnızca bir tahtaya eşleştirilebilir.');classes.add(c);}
      devices.set(d.id,{hash:d.tokenSha256,classes:new Set(d.classes)});
    }
    return {mode:'receiver',host:cfg.bind,port:cfg.port,devices,cert:material(cfg.cert),key:material(cfg.key)};
  }
  throw new Error('Okul ağı kipi geçersiz.');
}
function prepare(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS lan_outbox(
      class_key TEXT NOT NULL, day TEXT NOT NULL, period INTEGER NOT NULL, revision INTEGER NOT NULL,
      content TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0, error TEXT NOT NULL DEFAULT '', attempted INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY(class_key,day,period)
    );
    CREATE TABLE IF NOT EXISTS lan_inbox(
      class_key TEXT NOT NULL, day TEXT NOT NULL, period INTEGER NOT NULL, revision INTEGER NOT NULL,
      device TEXT NOT NULL, content TEXT NOT NULL, digest TEXT NOT NULL,
      PRIMARY KEY(class_key,day,period)
    );`);
}
function payload(input){
  if(!input||!classKey.test(input.classKey)||!validDate(input.date)||!input.classKey.startsWith(yearFor(input.date)+':')||
     !Number.isInteger(input.period)||input.period<1||input.period>8||!Number.isSafeInteger(input.revision)||input.revision<1||
     !Array.isArray(input.records)||!input.records.length||input.records.length>2000)throw new Error('Yoklama paketi geçersiz.');
  const seen=new Set(), records=[];
  for(const row of input.records){
    if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||!/^\d{1,30}$/.test(row[0])||typeof row[1]!=='string'||!Object.hasOwn(STATUS,row[1])||seen.has(row[0]))throw new Error('Öğrenci numarası veya durum geçersiz.');
    seen.add(row[0]);records.push([row[0],row[1]]);
  }
  records.sort((a,b)=>a[0].localeCompare(b[0]));
  return {classKey:input.classKey,date:input.date,period:input.period,revision:input.revision,records};
}
function enqueue(db,settings,c,date,period,pupils,records){
  if(settings?.mode!=='board')return;
  const key=c.academic_year+':'+c.name;
  if(!settings.automatic&&!settings.classes.has(key))return;
  const old=db.prepare('SELECT revision FROM lan_outbox WHERE class_key=? AND day=? AND period=?').get(key,date,period);
  const revision=(old?.revision??0)+1;
  let data, error='';
  try{data=payload({classKey:key,date,period,revision,records:pupils.map(p=>[String(p.student_no),records[p.id]])});}
  catch{error='Yerel listeyi kontrol edin';}
  // The classroom record remains authoritative even if a roster needs repair.
  db.prepare(`INSERT INTO lan_outbox(class_key,day,period,revision,content,error) VALUES(?,?,?,?,?,?)
    ON CONFLICT(class_key,day,period) DO UPDATE SET revision=excluded.revision,content=excluded.content,sent=0,error=excluded.error,attempted=0`)
    .run(key,date,period,revision,encrypt(JSON.stringify(data??null)),error);
}
function send(settings,event){
  const body=Buffer.from(JSON.stringify(event));
  return new Promise((resolve,reject)=>{
    const req=https.request(new URL(ROUTE,settings.url),{
      method:'POST',ca:settings.ca,minVersion:'TLSv1.2',agent:false,headers:{
        'Content-type':'application/json','Content-length':body.length,'X-VarYok-Device':settings.deviceId,
        Authorization:'Bearer '+settings.token
      }
    },res=>{
      // An exact receipt is needed; a gateway's generic 200 cannot clear an outbox.
      const chunks=[];let bytes=0;
      res.on('data',b=>{bytes+=b.length;if(bytes>1024)req.destroy(new Error('Yanıt çok büyük'));else chunks.push(b);});
      res.on('error',reject);
      res.on('end',()=>{
        if(res.statusCode!==200)return resolve({status:res.statusCode});
        try {const reply=JSON.parse(Buffer.concat(chunks));resolve({status:reply.ok===true&&reply.revision===event.revision?200:502});}
        catch{resolve({status:502});}
      });
    });
    const deadline=setTimeout(()=>req.destroy(new Error('Zaman aşımı')),2500);
    req.once('close',()=>clearTimeout(deadline));req.on('error',reject);req.end(body);
  });
}
function startSender(db,settings){
  let pending,stopped=false;
  const tick=()=>{
    if(pending||stopped)return pending;
    pending=(async()=>{
      const rows=db.prepare("SELECT * FROM lan_outbox WHERE sent=0 AND error<>'Yerel listeyi kontrol edin' ORDER BY attempted,day,period,class_key LIMIT 30").all();
      for(const r of rows){
        if(stopped)break;
        let result;
        try {result=await send(settings,JSON.parse(decrypt(r.content)));}
        catch {result={status:0};}
        // Keep the stopping point only on connection failure. A conflict stays
        // visible without blocking unrelated lessons in the same batch.
        const where=[r.class_key,r.day,r.period,r.revision];
        if(result.status===200)db.prepare("UPDATE lan_outbox SET sent=1,error='' WHERE class_key=? AND day=? AND period=? AND revision=?").run(...where);
        else db.prepare('UPDATE lan_outbox SET error=?,attempted=? WHERE class_key=? AND day=? AND period=? AND revision=?').run(
          result.status===409?'Çakışma':result.status===401||result.status===403?'Eşleştirme reddedildi':'Bağlantı bekleniyor',Date.now(),...where);
        if(!result.status)break;
      }
    })().catch(()=>console.error('Okul ağı kuyruğu işlenemedi.')).finally(()=>{pending=null;});
    return pending;
  };
  const timer=setInterval(tick,15000);timer.unref();tick();
  return {tick,stop:async()=>{stopped=true;clearInterval(timer);await pending;}};
}
function createAcceptor(db){
  return db.transaction((event,id)=>{
    const {classKey:k,date,period,revision}=event;
    const text=JSON.stringify(event), digest=sha(text);
    const old=db.prepare('SELECT device,revision,digest FROM lan_inbox WHERE class_key=? AND day=? AND period=?').get(k,date,period);
    if(old&&(old.device!==id||old.revision>revision||(old.revision===revision&&old.digest!==digest)))return false;
    if(!old||old.revision<revision)db.prepare(`INSERT INTO lan_inbox VALUES(?,?,?,?,?,?,?)
      ON CONFLICT(class_key,day,period) DO UPDATE SET content=excluded.content,revision=excluded.revision,digest=excluded.digest`)
        .run(k,date,period,revision,id,encrypt(text),digest);
    return true;
  });
}
function receiver(db,settings){
  const accept=createAcceptor(db);
  const server=https.createServer({key:settings.key,cert:settings.cert,minVersion:'TLSv1.2',headersTimeout:4000,requestTimeout:7000},(req,res)=>{
    const end=(status,body={ok:false})=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','Connection':'close'});res.end(JSON.stringify(body));};
    req.setTimeout(3500,()=>req.destroy());
    if(req.method!=='POST'||req.url!==ROUTE)return end(404);
    const id=req.headers['x-varyok-device'], auth=req.headers.authorization, device=settings.devices.get(id);
    if(!device||typeof auth!=='string'||!/^Bearer [a-f0-9]{64}$/.test(auth)||!timingSafeEqual(Buffer.from(sha(auth.slice(7)),'hex'),Buffer.from(device.hash,'hex')))return end(401);
    const size=Number(req.headers['content-length']);
    if(req.headers['content-type']!=='application/json'||!Number.isInteger(size)||size<1||size>131072)return end(413);
    let bytes=0;const data=[];
    req.on('error',()=>{});req.on('data',b=>{bytes+=b.length;if(bytes>size)req.destroy();else data.push(b);});
    req.on('end',()=>{
      let event;try{if(bytes!==size)throw new Error();event=payload(JSON.parse(Buffer.concat(data)));}catch{return end(400);}
      if(!device.classes.has(event.classKey))return end(403);
      try{return accept(event,id)?end(200,{ok:true,revision:event.revision}):end(409);}catch{return end(500);}
    });
  });
  server.maxConnections=40;
  return server;
}
function listDay(db,date){
  if(!validDate(date))throw Object.assign(new Error('Geçersiz rapor tarihi.'),{status:400});
  const rows=db.prepare('SELECT content FROM lan_inbox WHERE day=? ORDER BY class_key,period').all(date);
  const grouped=new Map();
  for(const {content} of rows){
    const e=JSON.parse(decrypt(content)), name=e.classKey.split(':')[1];
    if(!grouped.has(name))grouped.set(name,new Map());
    for(const [number,status] of e.records){
      const g=grouped.get(name);
      if(!g.has(number))g.set(number,Array(8).fill('Kayıt yok'));
      g.get(number)[e.period-1]=STATUS[status];
    }
  }
  return [...grouped].flatMap(([className,pupils])=>[...pupils].map(([number,periods])=>({className,number,periods})));
}
function report(db,date,rows=listDay(db,date)){
  const book=new ExcelJS.Workbook(), sheet=book.addWorksheet('Okul ağı yoklaması');
  sheet.columns=[{header:'Sınıf',width:15},{header:'Öğrenci No',width:16},...Array.from({length:8},(_,i)=>({header:`${i+1}. Ders`,width:13}))];
  sheet.views=[{state:'frozen',xSplit:2,ySplit:1}];sheet.autoFilter='A1:J1';sheet.getRow(1).font={bold:true};
  for(const row of rows)sheet.addRow([row.className,row.number,...row.periods]);
  return book;
}
module.exports={privateIP,createAcceptor,payload,validDate,readSettings,prepare,enqueue,startSender,receiver,listDay,report};
