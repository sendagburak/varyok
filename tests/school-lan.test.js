const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const net=require('node:net'),https=require('node:https');
const {execFileSync}=require('node:child_process');
const {randomBytes,createHash}=require('node:crypto');
const {setTimeout:wait}=require('node:timers/promises');
const {DatabaseSync}=require('node:sqlite');
const ExcelJS=require('exceljs');
const {startBackend}=require('../desktop/backend-process.cjs');
const root=path.resolve(__dirname,'..');
const date='2026-12-01', year='2026-2027';
const pass='Yalnizca-Sentetik-Test-44';

async function port(){
  const s=net.createServer();
  await new Promise((res,reject)=>s.once('error',reject).listen(0,'127.0.0.1',res));
  const p=s.address().port;await new Promise(r=>s.close(r));return p;
}
async function request(x,url,body,token=x.token){
  return fetch(x.app.url+url,{method:body===undefined?'GET':'POST',headers:{
    ...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})
  },body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(5000)});
}
async function login(x){
  const auth=await request(x,'/api/auth/login',{usernameOrEmail:'pilot.idare',password:pass},null);
  assert.equal(auth.status,200);
  x.token=(await auth.json()).token;
}
async function start(x){
  x.app=await startBackend({nodeBinary:process.execPath,root,dataDir:x.data,extraEnv:{
    DERSTEYIM_DOCUMENTS_DIR:path.join(x.home,'Documents'),DERSTEYIM_DESKTOP_DIR:path.join(x.home,'Desktop')
  }});
}
async function create(x){
  await start(x);
  assert.equal((await request(x,'/api/setup/local',{username:'pilot.idare',password:pass},null)).status,201);
  await login(x);
}
async function createClass(x,section,number){
  assert.equal((await request(x,'/api/classes',{grade_level:6,section,academic_year:year})).status,201);
  const {classes}=await (await request(x,'/api/classes')).json();
  const c=classes.find(c=>c.name==='6-'+section);
  assert.equal((await request(x,'/api/students',{class_id:c.id,student_no:number,full_name:'Tamamen Sentetik Öğrenci',parent_name:'Örnek Kişi'})).status,201);
  const db=new DatabaseSync(path.join(x.data,'eyoklama.db'), {readOnly:true});let s;
  try{s=db.prepare('SELECT id FROM students WHERE class_id=?').get(c.id).id;}finally{db.close();}
  return {classId:c.id,student:s};
}
function tlsMessage(port,cert,id,token,event){
  const str=JSON.stringify(event);
  return new Promise((resolve,reject)=>{
    const r=https.request({hostname:'127.0.0.1',port,path:'/varyok/v1/lesson',method:'POST',ca:cert,headers:{
      'X-VarYok-Device':id,Authorization:'Bearer '+token,'Content-Type':'application/json','Content-Length':Buffer.byteLength(str)
    }},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));});
    r.setTimeout(3000,()=>r.destroy(new Error('timeout')));r.on('error',reject);r.end(str);
  });
}
async function save(x,{classId,student},period,status,expectedSavedTimestamp){
  const r=await request(x,'/api/attendance/save',{date,classId,period,records:{[student]:status},expectedSavedTimestamp});
  const value=await r.json();assert.equal(r.status,200,JSON.stringify(value));return value;
}
test('two boards retain offline lessons and independently transfer to authenticated Windows/Pardus-compatible collector', {timeout:65000},async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'varyok-lan-test-'));
  const made=['a','b','receiver'].map(n=>{const home=path.join(dir,n);return {home,data:path.join(home,'data')};});
  const [a,b,office]=made;
  try {
    execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=127.0.0.1',
      '-addext','subjectAltName=IP:127.0.0.1','-keyout',path.join(dir,'key.pem'),'-out',path.join(dir,'cert.pem')],{stdio:'ignore'});
    const cert=fs.readFileSync(path.join(dir,'cert.pem')), key=fs.readFileSync(path.join(dir,'key.pem'));
    const p=await port(), tokens=[randomBytes(32).toString('hex'),randomBytes(32).toString('hex')];
    await Promise.all(made.map(create));
    const [sixA,sixB]=await Promise.all([createClass(a,'A','101'),createClass(b,'B','102')]);
    await Promise.all(made.map(x=>x.app.stop()));
    const ids=['board-6a','board-6b'],classes=[[year+':6-A'],[year+':6-B']];
    [a,b].forEach((x,i)=>{
      fs.writeFileSync(path.join(x.data,'ca.pem'),cert);
      fs.writeFileSync(path.join(x.data,'okul-agi.json'),JSON.stringify({mode:'board',receiver:'https://127.0.0.1:'+p,deviceId:ids[i],token:tokens[i],classes:classes[i],ca:'ca.pem'}));
    });
    fs.writeFileSync(path.join(office.data,'cert.pem'),cert);
    fs.writeFileSync(path.join(office.data,'key.pem'),key,{mode:0o600});
    fs.writeFileSync(path.join(office.data,'okul-agi.json'),JSON.stringify({mode:'receiver',bind:'127.0.0.1',port:p,cert:'cert.pem',key:'key.pem',devices:ids.map((id,i)=>({id,classes:classes[i],tokenSha256:createHash('sha256').update(tokens[i]).digest('hex')}))}));
    await Promise.all([start(a),start(b)]);
    assert.equal((await (await request(a,'/api/school-lan/status')).json()).mode,'board');
    const one=await save(a,sixA,1,'GELMEDI');
    await save(a,sixA,4,'GELDI');
    await save(a,sixA,1,'GEC',one.saved_timestamp);
    await save(b,sixB,3,'IZINLI');
    assert.equal((await (await request(a,'/api/school-lan/status')).json()).pending,2);
    // The receiving machine was down and the board process itself restarts.
    await a.app.stop();await start(a);
    assert.equal((await (await request(a,'/api/school-lan/status')).json()).pending,2);
    await start(office);
    const event={classKey:year+':6-A',date,period:1,revision:2,records:[['101','GEC']]};
    assert.equal(await tlsMessage(p,cert,ids[0],randomBytes(32).toString('hex'),event),401);
    assert.equal(await tlsMessage(p,cert,ids[1],tokens[1],event),403);
    const deadline=Date.now()+33000;let rows;
    do{
      const r=await request(office,'/api/school-lan/day?date='+date);
      assert.equal(r.status,200);rows=(await r.json()).rows;
      if(rows.length===2&&rows[0].periods[0]==='Geç'&&rows[0].periods[3]==='Geldi'&&rows[1].periods[2]==='İzinli')break;
      await wait(250);
    }while(Date.now()<deadline);
    assert.deepEqual(rows,[
      {className:'6-A',number:'101',periods:['Geç','Kayıt yok','Kayıt yok','Geldi',...Array(4).fill('Kayıt yok')]},
      {className:'6-B',number:'102',periods:['Kayıt yok','Kayıt yok','İzinli',...Array(5).fill('Kayıt yok')]}
    ]);
    assert.equal(await tlsMessage(p,cert,ids[0],tokens[0],event),200,'same revision receipt is idempotent');
    assert.equal(await tlsMessage(p,cert,ids[0],tokens[0],{...event,revision:1}),409,'older revision');
    assert.equal(await tlsMessage(p,cert,ids[0],tokens[0],{...event,records:[['101','GELDI']]}),409,'same revision conflicting record');
    assert.equal((await request(office,'/api/school-lan/day?date='+date,undefined,null)).status,401);
    const exported=await request(office,'/api/school-lan/export?date='+date);
    assert.equal(exported.status,200);
    const book=new ExcelJS.Workbook();await book.xlsx.load(Buffer.from(await exported.arrayBuffer()));
    const sheet=book.worksheets[0];
    assert.deepEqual(sheet.getRow(2).values.slice(1,7),['6-A','101','Geç','Kayıt yok','Kayıt yok','Geldi']);
    assert.equal(sheet.getRow(3).getCell(5).value,'İzinli');
    assert.doesNotMatch(JSON.stringify(sheet.getSheetValues()),/Sentetik|Örnek Kişi/);
    const db=new DatabaseSync(path.join(office.data,'eyoklama.db'),{readOnly:true});
    try{assert.ok(db.prepare('SELECT content FROM lan_inbox').all().every(({content})=>!content.includes('GEC')&&content.split(':').length===3));}finally{db.close();}
  }finally{
    await Promise.allSettled(made.map(x=>x.app?.stop()));
    fs.rmSync(dir,{recursive:true,force:true});
  }
});
