import {useState,type FormEvent} from 'react';
import {Link,Navigate,useLocation,useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {AUTH_T,tx} from '../lib/i18n';
import {
 getProfile,
 normalizeVietnamPhone,
 safeReturnUrl,
 signIn,
 signInWithPhone,
 signOut,
 signUp,
 signUpWithPhone,
 verifyPhoneOtp,
 resendPhoneOtp,
} from '../services/auth';
import {hasSupabase} from '../services/supabaseClient';

type LoginTab='user'|'admin';
type FormMode='signin'|'signup';
type AuthMethod='phone'|'email';
type SignupRole='PASSENGER'|'MERCHANT';

export default function Login(){
 const {lang,profile}=useApp();
 const location=useLocation(),navigate=useNavigate();
 const copy=(key:keyof typeof AUTH_T)=>tx(lang,AUTH_T[key]);
 const locationState=location.state as {returnUrl?:unknown}|null;
 const returnUrl=safeReturnUrl(locationState?.returnUrl??new URLSearchParams(location.search).get('returnUrl'));
 const [tab,setTab]=useState<LoginTab>('user');
 const [mode,setMode]=useState<FormMode>('signin');
 const [method,setMethod]=useState<AuthMethod>('phone');
 const [role,setRole]=useState<SignupRole>('PASSENGER');
 const [email,setEmail]=useState('');
 const [phone,setPhone]=useState('');
 const [otp,setOtp]=useState('');
 const [verifyingPhone,setVerifyingPhone]=useState(false);
 const [password,setPassword]=useState('');
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const roleHome=profile?.role==='ADMIN'?'/admin':profile?.role==='MERCHANT'?'/merchant':'/';
 const emailCallbackUrl=()=>`${window.location.origin}/auth/callback?returnUrl=${encodeURIComponent(returnUrl)}`;
 const destination=(userRole:'PASSENGER'|'MERCHANT'|'ADMIN')=>returnUrl==='/'?(userRole==='ADMIN'?'/admin':userRole==='MERCHANT'?'/merchant':'/'):returnUrl;

 if(profile)return <Navigate to={returnUrl==='/'?roleHome:returnUrl} replace/>;

 const completeLogin=async(userId:string)=>{
  const userProfile=await getProfile(userId);
  if(!userProfile){
   const {error:signOutError}=await signOut();
   if(signOutError)throw signOutError;
   throw new Error(copy('profileMissing'));
  }
  if(tab==='admin'&&userProfile.role!=='ADMIN'){
   const {error:signOutError}=await signOut();
   if(signOutError)throw signOutError;
   throw new Error(copy('adminOnly'));
  }
  navigate(destination(userProfile.role),{replace:true});
 };
 const friendlyError=(cause:unknown)=>{
  const message=cause instanceof Error?cause.message:copy('callbackError');
  const lower=message.toLowerCase();
  if(lower.includes('phone')&&(lower.includes('provider')||lower.includes('disabled')||lower.includes('not enabled')))return copy('phoneProviderMissing');
  return message;
 };
 const submit=async(event:FormEvent)=>{
  event.preventDefault();
  if(busy)return;
  setBusy(true);setError('');setNotice('');
  try{
   if(tab==='user'&&method==='phone'){
    if(verifyingPhone){
     const token=otp.trim();
     if(!/^\d{6}$/.test(token))throw new Error(copy('otpInvalid'));
     const {data,error:otpError}=await verifyPhoneOtp(phone,token);
     if(otpError)throw otpError;
     if(!data.user)throw new Error(copy('callbackError'));
     await completeLogin(data.user.id);
     return;
    }
    const normalized=normalizeVietnamPhone(phone);
    if(!normalized)throw new Error(copy('phoneInvalid'));
    if(mode==='signin'){
     const {data,error:signInError}=await signInWithPhone(normalized,password);
     if(signInError)throw signInError;
     if(!data.user)throw new Error(copy('callbackError'));
     await completeLogin(data.user.id);
     return;
    }
    const {data,error:signUpError}=await signUpWithPhone(normalized,password);
    if(signUpError)throw signUpError;
    if(data.session&&data.user){
     await completeLogin(data.user.id);
     return;
    }
    if(!data.user)throw new Error(copy('callbackError'));
    setPhone(normalized);
    setOtp('');
    setVerifyingPhone(true);
    setNotice(copy('phoneOtpSent'));
    return;
   }

   const result=mode==='signin'
    ?await signIn(email,password)
    :await signUp(email,password,role,emailCallbackUrl());
   if(result.error)throw result.error;
   if(mode==='signup'&&!result.data.session){
    setNotice(copy('checkEmail'));setMode('signin');return;
   }
   if(!result.data.user)throw new Error(copy('profileMissing'));
   await completeLogin(result.data.user.id);
  }catch(cause){
   setError(friendlyError(cause));
  }finally{
   setBusy(false);
  }
 };
 const resendOtp=async()=>{
  if(busy)return;
  setBusy(true);setError('');setNotice('');
  try{
   const {error:resendError}=await resendPhoneOtp(phone);
   if(resendError)throw resendError;
   setNotice(copy('phoneOtpResent'));
  }catch(cause){
   setError(friendlyError(cause));
  }finally{
   setBusy(false);
  }
 };
 const changePhone=()=>{
  setVerifyingPhone(false);setOtp('');setError('');setNotice('');
 };
 const chooseTab=(next:LoginTab)=>{
  setTab(next);setMethod(next==='user'?'phone':'email');setMode('signin');
  setVerifyingPhone(false);setOtp('');setError('');setNotice('');
 };
 const chooseMethod=(next:AuthMethod)=>{
  setMethod(next);setMode('signin');setVerifyingPhone(false);setOtp('');
  setError('');setNotice('');
 };
 const phoneMethod=tab==='user'&&method==='phone';

 return <section className="mx-auto w-full max-w-xl space-y-4">
  <header className="space-y-2 text-center">
   <p className="section-kicker">GateOut Đồng Nai</p>
   <h1 className="page-title">{copy('loginTitle')}</h1>
  </header>
  {!hasSupabase?<div className="card" role="alert">{copy('authConfig')}</div>:<>
   <div className="flex gap-2" role="tablist" aria-label={copy('loginTitle')}>
    <button role="tab" aria-selected={tab==='user'} className={`chip flex-1 ${tab==='user'?'on':''}`} onClick={()=>chooseTab('user')}>{copy('userTab')}</button>
    <button role="tab" aria-selected={tab==='admin'} className={`chip flex-1 ${tab==='admin'?'on':''}`} onClick={()=>chooseTab('admin')}>{copy('adminTab')}</button>
   </div>
   <div className="card space-y-4">
    <h2 className="text-xl font-semibold">{tab==='admin'?copy('adminAccount'):copy('userAccount')}</h2>
    {tab==='user'&&!verifyingPhone&&<div className="flex gap-2" role="group" aria-label={copy('loginMethod')}>
     <button type="button" className={`chip flex-1 ${method==='phone'?'on':''}`} aria-pressed={method==='phone'} onClick={()=>chooseMethod('phone')}>{copy('phoneMethod')}</button>
     <button type="button" className={`chip flex-1 ${method==='email'?'on':''}`} aria-pressed={method==='email'} onClick={()=>chooseMethod('email')}>{copy('emailMethod')}</button>
    </div>}
    {tab==='user'&&method==='phone'&&!verifyingPhone&&<p className="text-center text-sm text-slate-500">{copy('phonePasswordHint')}</p>}
    {tab==='user'&&method==='email'&&<p className="text-center text-sm text-slate-500">{copy('emailLogin')}</p>}
    <form className="space-y-4" onSubmit={event=>void submit(event)}>
     {phoneMethod&&verifyingPhone?<>
      <p className="text-sm text-slate-600">{copy('phoneOtpSent')} <b className="mono">{phone}</b></p>
      <label className="block space-y-1 text-sm font-medium">
       <span>{copy('otp')}</span>
       <input className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2 mono" type="text" inputMode="numeric" autoComplete="one-time-code" required maxLength={6} value={otp} onChange={event=>setOtp(event.target.value.replace(/\D/g,'').slice(0,6))}/>
      </label>
      <div className="flex gap-2">
       <button type="button" className="chip" disabled={busy} onClick={()=>void resendOtp()}>{copy('resendOtp')}</button>
       <button type="button" className="chip" disabled={busy} onClick={changePhone}>{copy('changePhone')}</button>
      </div>
     </>:<>
      <label className="block space-y-1 text-sm font-medium">
       <span>{phoneMethod?copy('phoneMethod'):copy('email')}</span>
       <input
        className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2"
        type={phoneMethod?'tel':'email'}
        inputMode={phoneMethod?'tel':undefined}
        autoComplete={phoneMethod?'tel':'username'}
        placeholder={phoneMethod?copy('phonePlaceholder'):undefined}
        required
        value={phoneMethod?phone:email}
        onChange={event=>phoneMethod?setPhone(event.target.value):setEmail(event.target.value)}
       />
      </label>
      <label className="block space-y-1 text-sm font-medium">
       <span>{copy('password')}</span>
       <input className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2" type="password" required minLength={8} autoComplete={mode==='signin'?'current-password':'new-password'} value={password} onChange={event=>setPassword(event.target.value)}/>
      </label>
      {tab==='user'&&method==='email'&&mode==='signup'&&<label className="block space-y-1 text-sm font-medium">
       <span>{copy('chooseRole')}</span>
       <select className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2" value={role} onChange={event=>setRole(event.target.value as SignupRole)}>
        <option value="PASSENGER">{copy('passengerRole')}</option>
        <option value="MERCHANT">{copy('merchantRole')}</option>
       </select>
      </label>}
     </>}
     {tab==='admin'&&<p className="text-sm text-slate-500">{copy('noAdminSignup')}</p>}
     {error&&<p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
     {notice&&<p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
     <button className="btn on w-full" type="submit" disabled={busy}>{busy?copy('callbackWait'):verifyingPhone?copy('verifyPhone'):mode==='signin'?copy('signin'):copy('signup')}</button>
    </form>
    {tab==='user'&&!verifyingPhone&&<button type="button" className="w-full text-sm underline" onClick={()=>{setMode(mode==='signin'?'signup':'signin');setError('');setNotice('')}}>
     {mode==='signin'?copy('signup'):copy('signin')}
    </button>}
   </div>
  </>}
  <p className="text-center text-sm"><Link className="underline" to="/">{copy('returnHome')}</Link></p>
 </section>;
}
