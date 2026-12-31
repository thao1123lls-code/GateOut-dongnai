import {useCallback,useEffect} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {AUTH_T,tx} from '../lib/i18n';
import {getCurrentSession,getProfile,safeReturnUrl,signOut} from '../services/auth';
import {supabase} from '../services/supabaseClient';

const waitForProfile=async(userId:string)=>{
 for(let attempt=0;attempt<8;attempt++){
  const profile=await getProfile(userId);
  if(profile)return profile;
  if(attempt<7)await new Promise(resolve=>window.setTimeout(resolve,250));
 }
 return null;
};

export default function AuthCallback(){
 const {lang}=useApp(),location=useLocation(),navigate=useNavigate();
 const copy=useCallback((key:keyof typeof AUTH_T)=>tx(lang,AUTH_T[key]),[lang]);
 useEffect(()=>{
  let active=true;
  const finish=async()=>{
   const params=new URLSearchParams(location.search);
   const returnUrl=safeReturnUrl(params.get('returnUrl'));
   const redirectToLogin=(showError=false)=>{
    const query=showError?`?authError=callback&returnUrl=${encodeURIComponent(returnUrl)}`:'';
    navigate(`/login${query}`,{replace:true,state:{returnUrl}});
   };

   if(params.has('error')||params.has('error_description')){
    redirectToLogin(true);
    return;
   }

   try{
    if(!supabase)throw new Error(copy('authConfig'));
    let session;
    const code=params.get('code');
    if(code){
     const {data,error}=await supabase.auth.exchangeCodeForSession(code);
     if(error)throw error;
     session=data.session;
    }else{
     session=await getCurrentSession();
    }
    if(!session){redirectToLogin();return}
    const profile=await waitForProfile(session.user.id);
    if(!profile){
     const {error}=await signOut();
     if(error)throw error;
     throw new Error(copy('profileMissing'));
    }
    if(!active)return;
    const destination=profile.role==='ADMIN'?'/admin':profile.role==='MERCHANT'?'/merchant':returnUrl==='/'?'/explore':returnUrl;
    navigate(destination,{replace:true});
   }catch{
    if(active)redirectToLogin(true);
   }
  };
  void finish();
  return()=>{active=false};
 },[copy,location.search,navigate]);
 return <div className="mx-auto max-w-xl card space-y-3 text-center" role="status">
  <h1 className="text-xl font-semibold">{copy('callbackWait')}</h1>
 </div>;
}
