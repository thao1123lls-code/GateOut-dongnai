import {useCallback,useEffect,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {AUTH_T,tx} from '../lib/i18n';
import {getCurrentSession,getProfile,safeReturnUrl,signOut} from '../services/auth';

export default function AuthCallback(){
 const {lang}=useApp(),location=useLocation(),navigate=useNavigate();
 const copy=useCallback((key:keyof typeof AUTH_T)=>tx(lang,AUTH_T[key]),[lang]);
 const returnUrl=safeReturnUrl(new URLSearchParams(location.search).get('returnUrl'));
 const [error,setError]=useState('');
 useEffect(()=>{
  let active=true;
  const finish=async()=>{
   try{
    const params=new URLSearchParams(location.search);
    const providerError=params.get('error_description')??params.get('error');
    if(providerError)throw new Error(providerError);
    const session=await getCurrentSession();
    if(!session)throw new Error(copy('callbackError'));
    const profile=await getProfile(session.user.id);
    if(!profile){
     const {error:signOutError}=await signOut();
     if(signOutError)throw signOutError;
     throw new Error(copy('profileMissing'));
    }
    if(active)navigate(returnUrl==='/'?(profile.role==='ADMIN'?'/admin':profile.role==='MERCHANT'?'/merchant':'/'):returnUrl,{replace:true});
   }catch(cause){
    if(active)setError(cause instanceof Error?cause.message:copy('callbackError'));
   }
  };
  void finish();
  return()=>{active=false};
 },[copy,location.search,navigate,returnUrl]);
 return <div className="mx-auto max-w-xl card space-y-3 text-center">
  <h1 className="text-xl font-semibold">{error?copy('callbackError'):copy('callbackWait')}</h1>
  {error&&<><p role="alert" className="text-sm text-red-700">{error}</p><Link className="btn inline-block" to="/login">{copy('signin')}</Link></>}
 </div>;
}
