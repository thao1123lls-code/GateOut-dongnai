import {useEffect,useState,type FormEvent} from 'react';
import {Link,Navigate,useLocation,useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {AUTH_T,tx} from '../lib/i18n';
import {getProfile,safeReturnUrl,signIn,signOut,signUp} from '../services/auth';
import {hasSupabase} from '../services/supabaseClient';

type LoginTab='user'|'merchant'|'admin';
type FormMode='signin'|'signup';
const EMAIL_PATTERN=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login(){
 const {lang,profile}=useApp();
 const location=useLocation(),navigate=useNavigate();
 const copy=(key:keyof typeof AUTH_T)=>tx(lang,AUTH_T[key]);
 const locationState=location.state as {returnUrl?:unknown}|null;
 const returnUrl=safeReturnUrl(locationState?.returnUrl??new URLSearchParams(location.search).get('returnUrl'));
 const [tab,setTab]=useState<LoginTab>('user');
 const [mode,setMode]=useState<FormMode>('signin');
 const [email,setEmail]=useState('');
 const [fullName,setFullName]=useState('');
 const [shopName,setShopName]=useState('');
 const [shopAddress,setShopAddress]=useState('');
 const [shopPhone,setShopPhone]=useState('');
 const [password,setPassword]=useState('');
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const roleHome=profile?.role==='ADMIN'?'/admin':profile?.role==='MERCHANT'?'/merchant':'/explore';
 const emailCallbackUrl=()=>`${window.location.origin}/auth/callback?returnUrl=${encodeURIComponent(returnUrl)}`;
 const destination=(role:'PASSENGER'|'MERCHANT'|'ADMIN')=>returnUrl==='/'?(role==='ADMIN'?'/admin':role==='MERCHANT'?'/merchant':'/explore'):returnUrl;

 useEffect(()=>{
  if(new URLSearchParams(location.search).get('authError')!=='callback')return;
  setError(copy('callbackError'));
  navigate('/login',{replace:true,state:{returnUrl}});
 },[copy,location.search,navigate,returnUrl]);

 if(profile)return <Navigate to={returnUrl==='/'?roleHome:returnUrl} replace/>;

 const completeLogin=async(userId:string)=>{
  let userProfile=await getProfile(userId);
  if(!userProfile){
   await new Promise(resolve=>window.setTimeout(resolve,300));
   userProfile=await getProfile(userId);
  }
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
  if(tab==='merchant'&&userProfile.role!=='MERCHANT'){
   await signOut();
   throw new Error(copy('merchantOnly'));
  }
  if(tab==='user'&&userProfile.role==='ADMIN'){
   await signOut();
   throw new Error(copy('passengerOnly'));
  }
  navigate(destination(userProfile.role),{replace:true});
 };

 const submit=async(event:FormEvent)=>{
  event.preventDefault();
  if(busy)return;
  setBusy(true);setError('');setNotice('');
  try{
   const normalizedEmail=email.trim().toLowerCase();
   if(!EMAIL_PATTERN.test(normalizedEmail))throw new Error(copy('emailInvalid'));
   if(password.length<6)throw new Error(copy('passwordMin'));
   if(tab==='user'&&mode==='signup'&&!fullName.trim())throw new Error(copy('fullNameRequired'));
   if(tab==='merchant'&&mode==='signup'&&(!fullName.trim()||!shopName.trim()||!shopAddress.trim()||!shopPhone.trim())){
    if(!fullName.trim())throw new Error(copy('fullNameRequired'));
    if(!shopName.trim())throw new Error(copy('shopRequired'));
    if(!shopAddress.trim())throw new Error(copy('addressRequired'));
    throw new Error(copy('phoneRequired'));
   }
   if(!hasSupabase){
    const role: 'PASSENGER'|'MERCHANT'|'ADMIN'=tab==='admin'?'ADMIN':tab==='merchant'?'MERCHANT':'PASSENGER';
    const demoProfile={
     id:`demo-${normalizedEmail}`,
     email:normalizedEmail,
     full_name:fullName.trim()||normalizedEmail.split('@')[0],
     role,
     merchant_id:role==='MERCHANT'?`merchant-${normalizedEmail}`:null,
     phone:shopPhone.trim()||null,
     shop_name:shopName.trim()||null,
     shop_address:shopAddress.trim()||null,
     shop_phone:shopPhone.trim()||null,
     is_shop_open:true,
    };
    localStorage.setItem('aeropulse_profile',JSON.stringify(demoProfile));
    window.location.assign(destination(role));
    return;
   }
   const result=mode==='signin'
    ?await signIn(normalizedEmail,password)
    :await signUp(
      normalizedEmail,
      password,
      fullName,
      emailCallbackUrl(),
      tab==='merchant'?{
       requestedRole:'MERCHANT',
       shopName:shopName.trim(),
       shopAddress:shopAddress.trim(),
       phone:shopPhone.trim(),
      }:undefined
     );
   if(result.error)throw result.error;
   if(mode==='signup'&&!result.data.session){
    setNotice(copy('checkEmail'));setMode('signin');setPassword('');return;
   }
   if(!result.data.user)throw new Error(copy('profileMissing'));
   await completeLogin(result.data.user.id);
  }catch(cause){
   const message=cause instanceof Error?cause.message.toLowerCase():'';
   if(message.includes('invalid login credentials')||message.includes('invalid credentials')){
    setError(copy('invalidCredentials'));
   }else if(message.includes('auth session missing')||message.includes('session missing')){
    setError(copy('authSessionMissing'));
   }else{
    setError(cause instanceof Error?cause.message:copy('callbackError'));
   }
  }finally{
   setBusy(false);
  }
 };

 const chooseTab=(next:LoginTab)=>{
  setTab(next);setMode('signin');setError('');setNotice('');
 };

 return <section className="mx-auto w-full max-w-xl space-y-4">
  <header className="space-y-2 text-center">
   <p className="section-kicker">GateOut Đồng Nai</p>
   <h1 className="page-title">{copy('loginTitle')}</h1>
  </header>
   <div className="flex gap-2" role="tablist" aria-label={copy('loginTitle')}>
    <button role="tab" aria-selected={tab==='user'} className={`chip flex-1 ${tab==='user'?'on':''}`} onClick={()=>chooseTab('user')}>{copy('userTab')}</button>
    <button role="tab" aria-selected={tab==='merchant'} className={`chip flex-1 ${tab==='merchant'?'on':''}`} onClick={()=>chooseTab('merchant')}>{copy('merchantTab')}</button>
    <button role="tab" aria-selected={tab==='admin'} className={`chip flex-1 ${tab==='admin'?'on':''}`} onClick={()=>chooseTab('admin')}>{copy('adminTab')}</button>
   </div>
   <div className="card space-y-4">
<<<<<<< HEAD
    <h2 className="text-xl font-semibold">{tab==='admin'?copy('adminAccount'):copy('userAccount')}</h2>
=======
    <h2 className="text-xl font-semibold">{tab==='admin'?copy('adminAccount'):tab==='merchant'?copy('merchantTab'):copy('userAccount')}</h2>
    <p className="text-center text-sm text-slate-500">{tab==='merchant'&&mode==='signup'?copy('merchantSignupHint'):copy('emailLogin')}</p>
>>>>>>> e63e8ea601f9d698d1f6e0270ec3c1b7f0fb0ff6
    <form className="space-y-4" noValidate onSubmit={event=>void submit(event)}>
     {(tab==='user'||tab==='merchant')&&mode==='signup'&&<label className="block space-y-1 text-sm font-medium">
      <span>{copy('fullName')}</span>
      <input
       className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2"
       type="text"
       autoComplete="name"
       required
       value={fullName}
       onChange={event=>setFullName(event.target.value)}
      />
     </label>}
     {tab==='merchant'&&mode==='signup'&&<>
      <label className="block space-y-1 text-sm font-medium">
       <span>{copy('shopName')}</span>
       <input className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2" type="text" required value={shopName} onChange={e=>setShopName(e.target.value)} placeholder="Vườn Bưởi Tân Triều - Hộ ông Năm"/>
      </label>
      <label className="block space-y-1 text-sm font-medium">
       <span>{copy('shopAddress')}</span>
       <input className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2" type="text" required value={shopAddress} onChange={e=>setShopAddress(e.target.value)} placeholder="Xã Tân Triều, Đồng Nai"/>
      </label>
      <label className="block space-y-1 text-sm font-medium">
       <span>{copy('shopPhone')}</span>
       <input className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2" type="tel" required value={shopPhone} onChange={e=>setShopPhone(e.target.value)} placeholder="0912 345 678"/>
      </label>
     </>}
     <label className="block space-y-1 text-sm font-medium">
      <span>{copy('email')}</span>
      <input
       className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2"
       type="email"
       inputMode="email"
       autoComplete="username"
       placeholder={copy('emailPlaceholder')}
       required
       value={email}
       onChange={event=>setEmail(event.target.value)}
      />
     </label>
     <label className="block space-y-1 text-sm font-medium">
      <span>{copy('password')}</span>
      <input
       className="w-full rounded-lg border border-[#E5E4DF] bg-white px-3 py-2"
       type="password"
       required
       minLength={6}
       autoComplete={mode==='signin'?'current-password':'new-password'}
       value={password}
       onChange={event=>setPassword(event.target.value)}
      />
     </label>
     {tab==='admin'&&<p className="text-sm text-slate-500">{copy('noAdminSignup')}</p>}
     {error&&<p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
     {notice&&<p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
     <button className="btn on w-full" type="submit" disabled={busy}>{busy?copy('callbackWait'):mode==='signin'?copy('signin'):copy('signup')}</button>
    </form>
    {(tab==='user'||tab==='merchant')&&<button type="button" className="w-full text-sm underline" onClick={()=>{setMode(mode==='signin'?'signup':'signin');setError('');setNotice('')}}>
     {mode==='signin'?copy('signup'):copy('signin')}
    </button>}
   </div>
  {!hasSupabase&&<p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-center text-sm text-amber-800" role="status">
   Chế độ demo: đăng nhập cục bộ để thử nghiệm, không cần Supabase.
  </p>}
  <p className="text-center text-sm"><Link className="underline" to="/">{copy('returnHome')}</Link></p>
 </section>;
}
