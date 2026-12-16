import {useState} from 'react';
import Guide from './Guide';

export function RolePicker({value,onChange}){
  return <label className="grid gap-1 text-sm font-semibold">Bu bilgisayarı nasıl kullanacaksınız?
    <select required value={value} onChange={e=>onChange(e.target.value)}>
      <option value="">Profil seçin</option>
      <option value="board">Öğretmen · Sınıf tahtası</option>
      <option value="host">İdareci · Ana bilgisayar</option>
      <option value="viewer">İdareci · Ek bilgisayar</option>
    </select>
    <span className="font-normal">{value==='board'?'Sınıf listenizi bu cihaza yükleyin. Yoklamalar idareye gönderilir.':value==='viewer'?'Ana idareye bağlanıp aynı raporları alabilirsiniz.':'Her okulda bir ana idare ve en fazla iki ek idare bilgisayarı kullanın.'}</span>
  </label>;
}

export default function SchoolSetup({status,onActivated,onCancel}) {
  const extra=!!onCancel;
  const [message,setMessage]=useState(status.message||''),[busy,setBusy]=useState(false);
  const [deviceRole,setRole]=useState(''),[guideOpen,setGuideOpen]=useState(false);
  const [recovery,setRecovery]=useState('');
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  async function submit(e){
    e.preventDefault();
    const fields=Object.fromEntries(new FormData(e.currentTarget));
    if(fields.password!==fields.repeat)return setMessage('Şifreler eşleşmiyor.');
    delete fields.repeat;
    if(!extra)fields.deviceRole=deviceRole;
    setBusy(true);setMessage('');
    try{
      const r=await fetch(extra?'/api/auth/add-local':'/api/setup/local',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)});
      const data=await r.json();
      if(!r.ok)throw new Error(data.message);
      if(data.recovery)setRecovery(data.recovery);
      else await onActivated();
    }catch(err){setMessage(err.message||'Hesap oluşturulamadı.');}finally{setBusy(false);}
  }
  if(guideOpen)return <main className="p-4 max-w-4xl mx-auto"><button className="action mb-4" onClick={()=>setGuideOpen(false)}>Kuruluma dön</button><Guide/></main>;
  return <main className="min-h-screen bg-slate-100 dark:bg-slate-950 p-4 text-slate-900 dark:text-slate-100">
    <section className="panel max-w-xl mx-auto my-6">
      <img src="/varyok-icon.png" alt="VarYok" className="w-16 h-16 object-contain"/>
      <h1 className="text-2xl font-bold my-3">{recovery?'Hesabınız hazır':extra?'Yeni kullanıcı oluştur':'VarYok ilk kurulum'}</h1>
      {recovery?<div className="grid gap-4">
        <p>Şifrenizi unutursanız aşağıdaki kurtarma kodunu kullanın. Kodu şimdi güvenli bir yere not edin. Bu kod yalnızca bir kez gösterilir.</p>
        <code className="font-bold text-xl select-all break-all">{recovery}</code>
        <button className="action" onClick={onActivated}>Kodu kaydettim · Girişe dön</button>
      </div>:(!local||status.legacyData||status.blocked)?<p role="alert">{status.message||'Önceki verilerinizi silmeden mevcut okul profilini açın.'}</p>:
      <form onSubmit={submit} className="grid gap-4 text-sm">
        {extra?<><p>Mevcut kayıtlar korunur. Bu cihazın ilk kullanıcısı veya bir idareci yeni hesabı onaylamalıdır.</p>
          <label>Yetkili kullanıcı adı<input name="owner" required autoComplete="off"/></label>
          <label>Yetkili şifresi<input name="ownerPassword" type="password" required autoComplete="off"/></label>
          <label>Yeni kullanıcının görevi<select name="role"><option value="teacher">Öğretmen</option>{status.deviceRole!=='board'&&<option value="admin">İdareci</option>}</select></label></>
        :<RolePicker value={deviceRole} onChange={setRole}/>}
        <label>Kullanıcı adı<input name="username" required minLength={3} maxLength={80} autoComplete="username"/></label>
        <label>Şifre (en az 12 karakter)<input name="password" required type="password" minLength={12} maxLength={128} autoComplete="new-password"/></label>
        <label>Şifre tekrar<input name="repeat" required type="password" minLength={12} maxLength={128} autoComplete="new-password"/></label>
        <button className="action" disabled={busy}>{busy?'Hesap oluşturuluyor…':'Hesabı oluştur'}</button>
      </form>}
      {message&&<p role="alert" className="mt-4">{message}</p>}
      {!recovery&&<div className="mt-4 flex gap-4 text-sm">{extra&&<button className="underline" onClick={onCancel}>Mevcut kullanıcıyla devam et</button>}
        <button className="underline" onClick={()=>setGuideOpen(true)}>Kullanım kılavuzu</button></div>}
    </section>
  </main>;
}
