import {useEffect,useState} from 'react';
import {RolePicker} from './SchoolSetup';

const names={board:'Sınıf tahtası',host:'Ana idare',viewer:'Ek idare'};
function Devices({status,send}){
  const {role,online,authorised,devices,candidates,pending,errors,configurationError}=status;
  const boards=devices.filter(d=>d.role==='board');
  const active=boards.filter(d=>d.online);
  return <section className="panel mb-4 space-y-3">
    <div className="flex flex-wrap gap-3 items-center justify-between">
      <h2 className="text-lg font-bold">Okul ağı · {names[role]}</h2>
      <strong className={online?'text-emerald-700 dark:text-emerald-300':'text-amber-800 dark:text-amber-200'} role="status">
        {configurationError?'Ağ hizmeti başlatılamadı':online?role==='host'?'Bağlantıya hazır':'Ana idareye bağlı':authorised?'Ana idare bağlantısı bekleniyor':'Ana idare aranıyor'}
      </strong>
    </div>
    {role==='board'&&<p>{pending?pending+' ders aktarım bekliyor.':'Bekleyen aktarım yok.'} {errors>0&&<strong>{errors} kayıt için sınıf, yıl, öğrenci numarası veya başka bir tahtayla çakışma kontrol edilmeli.</strong>}</p>}
    {!online&&<p className="text-sm">Ana idarede VarYok açık olmalı. İki cihaz aynı yerel ağda iletişim kurabilmeli. {role==='board'&&'Kaydedilen dersler bağlantı kurulunca gönderilir.'}</p>}
    {status.pairing.map(d=><p key={d.code}>{names[d.role]} · <code className="font-bold">{d.code}</code> · Karşı cihazda aynı kodu onaylayın veya bağlantıyı bekleyin.</p>)}
    {!!candidates.length&&<div className="space-y-2 border-t border-slate-300 pt-3">
      <h3 className="font-bold">Bulunan cihazlar</h3>
      <p className="text-sm">İki ekranda aynı kodu gördüğünüzde iki cihazda da bir kez onaylayın. Tanımadığınız cihazları onaylamayın.</p>
      {candidates.map(d=><div key={d.id} className="flex items-center gap-4 flex-wrap">
        <span>{names[d.role]}</span><code className="font-bold text-lg">{d.code}</code>
        <button className="action" onClick={()=>send('approve',d)}>Bu cihazı onayla</button>
      </div>)}
    </div>}
    {role!=='board'&&<div className="space-y-2">
      <h3 className="font-bold">Aktif istemciler · {active.length} / {boards.length} tahta</h3>
      {!devices.length&&<p className="text-sm">Henüz bağlı cihaz görünmüyor.</p>}
      {devices.map(d=><div key={d.id} className="flex flex-wrap gap-3 items-center border-t border-slate-300 py-2">
        <strong>{d.username||names[d.role]}</strong>
        <span>{d.classes?.join(', ')||names[d.role]} · {d.id.slice(0,6)}</span>
        <span>{d.online?'Çevrimiçi':d.last?'Son bağlantı '+new Date(d.last).toLocaleTimeString('tr-TR'):'Bağlantı bekleniyor'}</span>
        {d.online&&d.role==='board'&&<span>{d.pending} ders bekliyor</span>}
        {role==='host'&&<button className="underline text-sm ml-auto" onClick={()=>{if(window.confirm('Bu cihazın erişimi kaldırılsın mı? Alınmış yoklamalar korunur.'))send('remove',d);}}>Erişimi kaldır</button>}
      </div>)}
      {(boards.some(d=>!d.online||d.pending>0)||!online)&&<p className="font-semibold">Bazı yoklamalar henüz ulaşmamış olabilir. Gün sonunda tekrar kontrol edin.</p>}
    </div>}
  </section>;
}

export default function SchoolLan({request,isAdmin,today,download,localSetup,dirty}){
  const [status,setStatus]=useState(null),[date,setDate]=useState(today||''),[sample,setSample]=useState(null),[loading,setLoading]=useState(false);
  const [profile,setProfile]=useState(''),[message,setMessage]=useState('');
  useEffect(()=>{setDate(previous=>previous||today||'');},[today]);
  useEffect(()=>{
    let active=true;
    const update=async()=>{
      try{
        const r=await request('/api/school-lan/status');
        if(r.ok){const data=await r.json();if(active)setStatus(data);}
      }catch{if(active)setStatus(null);}
    };
    update();const timer=setInterval(update,3500);
    return()=>{active=false;clearInterval(timer);};
  },[request]);
  async function send(action,body){
    setMessage('');
    try{
      const r=await request('/api/school-lan/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(!r.ok)throw Error((await r.json()).message);
      if(action==='profile')return location.reload();
      setStatus(await (await request('/api/school-lan/status')).json());
    }catch(e){setMessage(e.message);}
  }
  if(!status)return null;
  if(status.mode==='off'){
    if(status.configurationError)return <p className="panel mb-4">Okul ağı başlatılamadı. Yerel kayıtları koruyun. Önceki pilot ayarlarını ve ağ izinlerini kontrol edin.</p>;
    if(!localSetup||!isAdmin)return null;
    return <section className="panel space-y-3 mb-4">
      <h2 className="text-lg font-bold">Mevcut hesapla okul ağına geçin</h2>
      <RolePicker value={profile} onChange={setProfile}/>
      <p>Önceki kayıtlar bu cihazda korunur. Ağ üzerinden yeni kaydedilen dersler aktarılır. Tahta seçilirse bu cihazdaki idareci hesapları öğretmene dönüştürülür. Eski şifre dosyalarınızı güvenli bir yere taşıyın.</p>
      <button className="action" disabled={!profile||dirty} onClick={()=>{if(window.confirm(names[profile]+' olarak devam edilsin mi? Bu cihazın görevi kaydedilecek.'))send('profile',{deviceRole:profile});}}>Profili kaydet</button>
      {message&&<p role="alert">{message}</p>}
    </section>;
  }
  const devices=<>{status.automatic&&<Devices status={status} send={send}/>}{message&&<p role="alert">{message}</p>}</>;
  if(status.mode==='board')return status.automatic?devices:<p className="mb-4" role="status">Okul ağı · {status.pending} ders aktarım bekliyor. {status.errors?'Listeyi ve bağlantıyı kontrol edin.':''}</p>;
  if(!isAdmin)return null;
  async function view(){
    setLoading(true);setSample(null);setMessage('');
    try{
      const r=await request('/api/school-lan/day?date='+encodeURIComponent(date));
      const data=await r.json();
      if(!r.ok)throw Error(data.message);
      setSample({date,rows:data.rows});
    }catch(e){setMessage(e.message);}finally{setLoading(false);}
  }
  return <>{devices}<section className="panel mb-5 space-y-3">
    <h2 className="text-lg font-bold">Okul ağı · Gelen yoklamalar</h2>
    {status.configurationError&&<p role="status">Alıcı başlatılamadı. Aktarım ayarları kontrol edilmeli.</p>}
    <p>Her rapor o ana kadar ulaşan dersleri birleştirir. Ara raporlar gün sonu kayıtlarını silmez. “Kayıt yok” devamsızlık anlamına gelmez.</p>
    <div className="flex flex-wrap gap-3 items-center">
      <label className="flex gap-2 items-center">Rapor tarihi <input type="date" value={date} onChange={e=>{setDate(e.target.value);setSample(null);}}/></label>
      <button className="action" disabled={!date||loading} onClick={view}>{loading?'Yükleniyor…':status.automatic?'Toplu yoklamayı görüntüle':'Görüntüle'}</button>
      <button className="action" disabled={!date} onClick={()=>download('/api/school-lan/export?date='+encodeURIComponent(date),'VarYok-Okul-Agi-'+date+'.xlsx')}>Tüm sınıfları Excel indir</button>
    </div>
    {sample?.date===date&&(sample.rows.length?<div className="overflow-x-auto"><table className="w-full text-sm" aria-label="Gelen yoklamalar">
      <thead><tr>{['Sınıf','Öğrenci No',...Array.from({length:8},(_,i)=>(i+1)+'. Ders')].map(title=><th key={title} scope="col" className="p-2 text-left">{title}</th>)}</tr></thead>
      <tbody>{sample.rows.map(({className,number,periods})=><tr key={className+':'+number}>{[className,number,...periods].map((v,i)=><td className="p-2" key={i}>{v}</td>)}</tr>)}</tbody>
    </table></div>:<p>Bu tarihte ulaşan kayıt yok.</p>)}
  </section></>;
}
