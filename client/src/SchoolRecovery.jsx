import {useState} from 'react';
export default function SchoolRecovery(){
  const [message,setMessage]=useState(''),[expanded,expand]=useState(false);
  async function call(path,body){
    try{
      const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const d=await r.json();
      setMessage(d.recovery?'Şifre yenilendi. Yeni tek kullanımlık kurtarma kodunuzu saklayın. '+d.recovery:d.message);
    }catch{setMessage('İşlem tamamlanamadı. Tekrar deneyin.');}
  }
  return <div className="mt-4 text-sm">
    <button type="button" className="underline" aria-expanded={expanded} onClick={()=>{expand(!expanded);setMessage('');}}>Şifremi unuttum</button>
    {expanded&&<form className="panel mt-3 grid gap-3" onSubmit={e=>{
      e.preventDefault();const form=e.currentTarget;
      void call('/api/auth/recover',Object.fromEntries(new FormData(form)));form.reset();
    }}>
      <label>Kullanıcı adı<input name="username" required autoComplete="username"/></label>
      <label>Kurtarma kodu<input name="code" required autoComplete="off"/></label>
      <label>Yeni şifre<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password"/></label>
      <button className="action">Şifreyi yenile</button>
      <button type="button" className="underline" onClick={()=>call('/api/setup/open-credentials',{})}>Eski sürümün TXT klasörünü aç</button>
      {message&&<p role="status" className="break-words select-text">{message}</p>}
    </form>}
  </div>;
}
