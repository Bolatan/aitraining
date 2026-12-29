'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Box, Field, Submit, field } from '@/components/LmsUi';
export default function AccountPage() {
  const [mode,setMode]=useState('request-reset'), [token,setToken]=useState(''), [email,setEmail]=useState(''), [status,setStatus]=useState(''), [busy,setBusy]=useState(false);
  useEffect(()=> {
    const params=new URLSearchParams(window.location.search), fragment=new URLSearchParams(window.location.hash.slice(1)), t=fragment.get('token')||'';
    const requested=params.get('mode')||'';
    setMode(['verify','reset','request-verification','request-reset'].includes(requested) ? requested : 'request-reset');
    setToken(previous=>t||previous);
    if(t) window.history.replaceState(null,'',window.location.pathname + window.location.search);
    fetch('/api/account').then(r=>r.json()).then(d=>setEmail(d.email||'')).catch(()=>{});
  },[]);
  const confirm=mode==='verify'||mode==='reset';
  return <div className="min-h-screen bg-[#0F172A] text-slate-100"><Navbar/><main className="mx-auto max-w-lg px-4 py-12"><Box title={mode==='verify'?'Verify email':mode==='reset'?'Set a new password':mode==='request-verification'?'Request verification email':'Recover your account'}>
    <form className="space-y-4" onSubmit={async e=>{e.preventDefault();const data=new FormData(e.currentTarget);setBusy(true);setStatus('');try {const r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:mode,token,email,password:data.get('password')})});const result=await r.json();setStatus(result.message||result.error||'Request failed.');if(r.ok&&confirm){setToken('');window.dispatchEvent(new Event('user-updated'));}}catch{setStatus('Request failed. Try again.');}finally{setBusy(false);}}}>
      {!confirm&&<Field label="Email address"><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className={field}/></Field>}
      {mode==='reset'&&<Field label="New password"><input required type="password" autoComplete="new-password" minLength={10} maxLength={72} name="password" className={field}/></Field>}
      <Submit busy={busy||(confirm&&!token)}>{confirm?'Confirm':'Send email'}</Submit>
    </form>
    {status&&<p role="status" className="text-sm text-indigo-200">{status}</p>}
    <p className="text-sm"><Link className="text-indigo-300" href="/login">Sign in</Link> · <Link className="text-indigo-300" href="/learning">Learning hub</Link> · <button className="text-indigo-300" onClick={()=>setMode('request-verification')}>Resend verification</button> · <button className="text-indigo-300" onClick={()=>setMode('request-reset')}>Request reset</button></p>
  </Box></main></div>;
}
