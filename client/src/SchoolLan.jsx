import React,{useEffect,useState} from 'react';

export default function SchoolLan({request,isAdmin,today,download}){
  const [status,setStatus]=useState(null), [date,setDate]=useState(today||''), [sample,setSample]=useState(null), [loading,setLoading]=useState(false);
  useEffect(()=>{setDate(previous=>previous||today||'');},[today]);
  useEffect(()=>{
    let active=true;
    const update=()=>request('/api/school-lan/status').then(async r=>{if(r.ok&&active){const d=await r.json();if(active)setStatus(d);}}).catch(()=>{});
    update();const timer=setInterval(update,15000);
    return()=>{active=false;clearInterval(timer);};
  },[request]);
  if(!status||status.mode==='off'&&!status.configurationError)return null;
  if(status.mode==='off')return <p className="mb-4 text-sm" role="status">Okul ağı ayarları geçersiz. Yerel yoklama kullanılabilir; aktarım durumu için idareye başvurun.</p>;
  if(status.mode==='board')return <p className="mb-4 text-sm" role="status">Okul ağı · {status.pending? `${status.pending} ders aktarım bekliyor`:'Bekleyen aktarım yok'}.{status.errors?' Liste, eşleştirme veya çakışma için idareye başvurun.':''}</p>;
  if(!isAdmin)return null;
  async function view(){
    setLoading(true);
    try{
      const r=await request('/api/school-lan/day?date='+encodeURIComponent(date));
      if(r.ok)setSample({date,rows:(await r.json()).rows});
    }catch{}finally{setLoading(false);}
  }
  return <section className="panel mb-5 space-y-3">
    <h2 className="text-lg font-bold">Okul ağı · Gelen yoklamalar</h2>
    {status.configurationError&&<p role="status">Alıcı başlatılamadı. Aktarım ayarları kontrol edilmeli.</p>}
    <p>Yalnızca ulaşan kayıtlar görünür. “Kayıt yok” devamsızlık anlamına gelmez.</p>
    <div className="flex flex-wrap gap-3 items-center">
      <label className="flex gap-2 items-center">Rapor tarihi <input type="date" value={date} onChange={e=>{setDate(e.target.value);setSample(null);}}/></label>
      <button className="action" disabled={!date||loading} onClick={view}>{loading?'Yükleniyor…':'Görüntüle'}</button>
      <button className="action" disabled={!date} onClick={()=>download('/api/school-lan/export?date='+encodeURIComponent(date),'VarYok-Okul-Agi-'+date+'.xlsx')}>Tüm sınıfları Excel indir</button>
    </div>
    {sample?.date===date&&(sample.rows.length?<div className="overflow-x-auto"><table className="w-full text-sm" aria-label="Gelen yoklamalar">
      <thead><tr>{['Sınıf','Öğrenci No',...Array.from({length:8},(_,i)=>(i+1)+'. Ders')].map(title=><th key={title} scope="col" className="p-2 text-left">{title}</th>)}</tr></thead>
      <tbody>{sample.rows.map(({className,number,periods})=><tr key={className+':'+number}>{[className,number,...periods].map((v,i)=><td className="p-2" key={i}>{v}</td>)}</tr>)}</tbody>
    </table></div>:<p>Bu tarihte ulaşan kayıt yok.</p>)}
  </section>;
}
