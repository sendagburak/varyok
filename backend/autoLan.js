const wire=require('./autoWire');
const lan=require('./schoolLan');
const {encryptSensitiveData:seal,decryptSensitiveData:open}=require('./kvkk');
const {formatTurkeyDateOnly:today}=require('./config');
const fail=(message,status=409)=>{throw Object.assign(Error(message),{status});};
const live=t=>Date.now()-t<16000;

function start(db,role,options={}) {
  const host=role==='host';
  lan.prepare(db);
  db.exec(`CREATE TABLE IF NOT EXISTS auto_identity (singleton INTEGER PRIMARY KEY CHECK(singleton=1), material TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS auto_peers (id TEXT PRIMARY KEY, role TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS auto_classes (class_key TEXT PRIMARY KEY, device TEXT NOT NULL);`);
  const saved=db.prepare('SELECT material FROM auto_identity').get();
  const material=saved&&JSON.parse(open(saved.material));
  if(saved&&!material?.d)throw Error('Kimlik okunamadı.');
  const keys=wire.identity(material);
  if(!saved)db.prepare('INSERT INTO auto_identity VALUES(1,?)').run(seal(JSON.stringify(keys.jwk)));
  const known=()=>db.prepare('SELECT * FROM auto_peers').all();
  const lookup=id=>db.prepare('SELECT * FROM auto_peers WHERE id=?').get(id);
  const seen=new Map(), active=new Map();
  const accept=lan.createAcceptor(db);
  let user,connected=0,remote=[],busy,stopped=false,problem=false;
  const error=()=>{problem=true;};
  const mode=role==='board'?'board':'receiver';
  const queue=()=>db.prepare('SELECT count(*) AS n FROM lan_outbox WHERE sent=0').get().n;
  function receive({id,role:other},address) {
    const trusted=lookup(id);
    if(trusted && other!==trusted.role)return;
    if(!trusted && !host && known().length)return;
    if(!seen.has(id)&&!trusted&&seen.size>=256)return;
    const code=keys.derive(id,host?other:role).code;
    seen.set(id,{id,role:other,address,code,time:Date.now()});
  }
  function approve(id,code) {
    const peer=seen.get(id);
    if(!peer||!live(peer.time)||code!==peer.code)fail('Cihaz bulunamadı. İki ekrandaki kodu kontrol edin.');
    if(lookup(id))return;
    if(!host && known().length)fail('Bu cihaz zaten bir ana idareye bağlı.');
    if(host && peer.role==='viewer' && known().filter(x=>x.role==='viewer').length>=2)
      fail('Ana idare dahil en fazla üç idare bilgisayarı kullanılabilir.');
    db.prepare('INSERT INTO auto_peers VALUES(?,?)').run(id,peer.role);
    tick();
  }
  function remove(id) {
    if(!host)fail('Yetkiyi ana idare kaldırabilir.',403);
    db.prepare('DELETE FROM auto_peers WHERE id=?').run(id);
    active.delete(id);
    seen.delete(id);
  }
  function devices() {
    return known().map(({id,role})=>{
      const last=active.get(id);
      return {id,role,online:!!last && live(last.time),last:last?.time,
        username:last?.username,pending:last?.pending,classes:last?.classes};
    });
  }
  function handle(peer,req) {
    if(req.type==='ping'){
      if(typeof req.username!=='string'||!req.username.length||req.username.length>80||
         !Array.isArray(req.classes)||req.classes.length>100||!req.classes.every(s=>typeof s==='string'&&s.length<=24)||
         !Number.isSafeInteger(req.pending)||req.pending<0)return {ok:false};
      active.set(peer.id,{time:Date.now(),username:req.username,classes:req.classes,pending:req.pending});
      return {ok:true,devices:peer.role==='viewer'?devices():undefined};
    }
    if(peer.role==='viewer'&&req.type==='day'&&lan.validDate(req.date))
      return {ok:true,rows:lan.listDay(db,req.date)};
    if(peer.role!=='board'||req.type!=='lesson')return {ok:false};
    const e=lan.payload(req.event);
    if(e.date>today())return {ok:false};
    // A second board may never silently replace a class, even in another period.
    db.prepare('INSERT OR IGNORE INTO auto_classes VALUES(?,?)').run(e.classKey,peer.id);
    const owner=db.prepare('SELECT device FROM auto_classes WHERE class_key=?').get(e.classKey);
    if(owner.device!==peer.id||!accept(e,peer.id))return {ok:false,conflict:true};
    return {ok:true,revision:e.revision};
  }
  async function request(body) {
    const target=known()[0], peer=target && seen.get(target.id);
    if(!peer)fail('Ana idare bulunamadı. VarYok açıkken tekrar deneyin.',503);
    try {
      const reply=await wire.call({...options,keys,role,id:target.id,address:peer.address},body);
      connected=Date.now();
      return reply;
    } catch {connected=0;fail('Ana idareye bağlanılamadı. Bağlantı ve cihaz onayını kontrol edin.',503);}
  }
  async function sync() {
    if(!known().length||!seen.has(known()[0].id))return;
    if(role==='board'){
      const rows=db.prepare("SELECT * FROM lan_outbox WHERE sent=0 AND error<>'Yerel listeyi kontrol edin' ORDER BY attempted,day,period LIMIT 24").all();
      for(const row of rows){
        if(stopped)return;
        const reply=await request({type:'lesson',event:JSON.parse(open(row.content))});
        const success=reply.ok===true && reply.revision===row.revision;
        db.prepare('UPDATE lan_outbox SET sent=?, error=?, attempted=? WHERE class_key=? AND day=? AND period=? AND revision=?')
          .run(Number(success),success?'':'Çakışma',Date.now(),row.class_key,row.day,row.period,row.revision);
      }
    }
    if(!stopped&&user&&live(user.time)){
      const classes=role==='board'?db.prepare('SELECT name FROM classes ORDER BY name LIMIT 100').all().map(x=>x.name):[];
      const reply=await request({type:'ping',username:user.name,pending:queue(),classes});
      if(reply.ok && role==='viewer')remote=reply.devices;
    }
  }
  function tick() {
    for(const [id,v] of seen)if(!live(v.time)&&!lookup(id))seen.delete(id);
    if(stopped||busy||host)return;
    busy=sync().catch(()=>{connected=0;}).finally(()=>{busy=null;});
  }
  function status() {
    const trusted=known(), authorised=host||trusted.length>0;
    const candidates=host||!authorised?[...seen.values()].filter(x=>live(x.time)&&!lookup(x.id))
      .map(({id,role,code})=>({id,role,code})):[];
    const online=host?!problem:live(connected);
    const pairing=trusted.filter(p=>host?!active.has(p.id):!online).map(p=>({
      role:p.role,code:keys.derive(p.id,host?p.role:role).code
    }));
    return {mode,role,automatic:true,online,authorised,candidates,pairing,configurationError:problem,
      pending:queue(),errors:db.prepare("SELECT count(*) AS n FROM lan_outbox WHERE sent=0 AND error<>''").get().n,
      devices:host?devices():online?remote:[]};
  }
  const closeServer=host?wire.listen({...options,keys,lookup,handle,error}):null;
  const closeUdp=wire.discover({...options,host,id:keys.id,role,receive,error});
  const timer=setInterval(tick,options.interval||3000);
  return {mode,role,automatic:true,approve,remove,status,tick,
    present(name){user=name?{name,time:Date.now()}:null;},
    async day(date){
      if(role==='board')fail('Yalnızca idare rapor alabilir.',403);
      if(host)return lan.listDay(db,date);
      const response=await request({type:'day',date});
      if(!response.ok)fail('Rapor alınamadı.',503);
      return response.rows;
    },
    async stop(){stopped=true;clearInterval(timer);closeUdp();closeServer?.();await busy;}
  };
}
module.exports={start};
