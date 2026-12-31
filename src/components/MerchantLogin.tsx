/* Lucian UX/UI Prompt #062 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#062 */
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {useApp} from '../context/AppContext';
import {AUTH_T,tx} from '../lib/i18n';
import {hasSupabase} from '../services/supabaseClient';
import {signIn,signUp} from '../services/auth';
import styles from './MerchantLogin.module.css';

const EMAIL_PATTERN=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function MerchantLogin({reason,onSuccess,onDone}:{reason:'signedOut'|'noRole';onSuccess:()=>void;onDone:()=>void}){
 const {lang,profile}=useApp(),at=(k:keyof typeof AUTH_T)=>tx(lang,AUTH_T[k]);
 const [email,setEmail]=useState(''),[fullName,setFullName]=useState(''),[pw,setPw]=useState(''),[mode,setMode]=useState<'in'|'up'>('in');
 const [err,setErr]=useState(''),[busy,setBusy]=useState(false),[ok,setOk]=useState(false),[isIn,setIsIn]=useState(false);
 const [showPw,setShowPw]=useState(false),[caps,setCaps]=useState(false),[bad,setBad]=useState(false),[left,setLeft]=useState(3);
 const root=useRef<HTMLDivElement>(null),pwRef=useRef<HTMLInputElement>(null),backRef=useRef<HTMLButtonElement>(null);
 const submit=async(e:FormEvent)=>{
  e.preventDefault();if(busy)return;
  setBusy(true);setErr('');setBad(false);
  const normalizedEmail=email.trim().toLowerCase();
  if(!EMAIL_PATTERN.test(normalizedEmail)){setErr(at('emailInvalid'));setBusy(false);return}
  if(pw.length<6){setErr(at('passwordMin'));setBusy(false);return}
  if(mode==='up'&&!fullName.trim()){setErr(at('fullNameRequired'));setBusy(false);return}
  if(!hasSupabase){
   const demoProfile={
    id:`demo-merchant-${normalizedEmail}`,
    email:normalizedEmail,
    full_name:fullName.trim()||normalizedEmail.split('@')[0],
    role:'MERCHANT',
    merchant_id:`merchant-${normalizedEmail}`,
   };
   localStorage.setItem('aeropulse_profile',JSON.stringify(demoProfile));
   setOk(true);
   setTimeout(()=>{setIsIn(true);onSuccess();onDone();backRef.current?.focus({preventScroll:true})},650);
   setBusy(false);
   return;
  }
  const started=Date.now();
  const result=mode==='in'
   ?await signIn(normalizedEmail,pw)
   :await signUp(normalizedEmail,pw,fullName,`${window.location.origin}/auth/callback`);
  const {error}=result;
  const wait=Math.max(0,1100-(Date.now()-started));await new Promise(r=>setTimeout(r,wait));
  setBusy(false);
  if(error){
   const invalid=error.message.toLowerCase().includes('password')||error.message.toLowerCase().includes('credentials')||error.message.toLowerCase().includes('invalid');
   setLeft(x=>invalid?Math.max(0,x-1):x);
   setErr(invalid?(left>1?`${at('badPassword')} · ${left-1} ${at('triesLeft')}`:at('tryLater')):error.message);
   setBad(true);root.current?.classList.remove(styles.shake);void root.current?.offsetWidth;root.current?.classList.add(styles.shake);
   pwRef.current?.select();return;
  }
  if(mode==='up'&&!result.data.session){setErr(at('checkEmail'));setMode('in');return}
  setOk(true);onSuccess();
  setTimeout(()=>{setIsIn(true);onDone();backRef.current?.focus({preventScroll:true})},650);
 };
 useEffect(()=>{if(!bad)return;const id=setTimeout(()=>setBad(false),500);return()=>clearTimeout(id)},[bad]);
 return <div ref={root} className={`${styles.ux} ${styles.u062} ${isIn?styles.isIn:''}`}>
  <form className={`${styles.pane} ${styles.login}`} noValidate onSubmit={submit}>
   <span className={styles.logo} aria-hidden="true"/>
   <h3>{mode==='in'?at('login'):at('signup')}</h3>
   <p>{mode==='in'?at('merchantLoginHint'):at('createAccountHint')}</p>
   {reason==='noRole'&&<p className={styles.noRole}>{at('you')}: {profile?.email} ({at('role')}: {profile?.role}). {at('noAccess')}</p>}
   {mode==='up'&&<div className={styles.field}><label htmlFor="merchant-name">{at('fullName')}</label><div className={styles.box}><input id="merchant-name" type="text" required value={fullName} onChange={e=>setFullName(e.target.value)} autoComplete="name" placeholder={at('fullName')}/></div></div>}
   <div className={styles.field}><label htmlFor="merchant-email">{at('email')}</label><div className={styles.box}><input id="merchant-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" placeholder={at('emailPlaceholder')}/></div></div>
   <div className={`${styles.field} ${styles.password} ${bad?styles.bad:''}`}>
    <label htmlFor="merchant-password">{at('password')}</label><span className={`${styles.caps} ${caps?styles.on:''}`}>{at('caps')}</span>
    <div className={styles.box}><input ref={pwRef} id="merchant-password" type={showPw?'text':'password'} value={pw} onChange={e=>{setPw(e.target.value);setBad(false);setErr('')}} onKeyUp={e=>setCaps(e.getModifierState?.('CapsLock')??false)} autoComplete={mode==='in'?'current-password':'new-password'} placeholder={at('password')} minLength={6} required aria-invalid={bad} aria-describedby={err?'merchant-password-error':undefined}/>
     <button className={styles.eye} type="button" aria-pressed={showPw} aria-label={showPw?at('hidePassword'):at('showPassword')} onClick={()=>setShowPw(!showPw)}><svg viewBox="0 0 24 24"><g className={styles.lid}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></g><path className={styles.slash} d="M4 4l16 16"/></svg></button>
    </div>
    <div className={styles.error}><span id="merchant-password-error" role="alert">{err}</span></div>
   </div>
   <div className={styles.row}><button type="button" onClick={()=>setErr(at('forgotHint'))}>{at('forgot')}</button></div>
   <button className={`${styles.go} ${busy?styles.busy:''} ${ok?styles.ok:''}`} type="submit" disabled={busy}><span>{mode==='in'?at('signin'):at('signup')}</span><i aria-hidden="true"/><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M6 13.5l4.5 4.5L20 8.5"/></svg></button>
   <button className={styles.switch} type="button" onClick={()=>{setMode(mode==='in'?'up':'in');setErr('');setBad(false)}}>{mode==='in'?at('firstOrSignin'):at('signin')}</button>
   <p className={styles.roleNote}>{at('roleNote')}</p>
  </form>
  <div className={`${styles.pane} ${styles.hi}`} aria-hidden={!isIn}>
   <span className={styles.avatar} aria-hidden="true"/>
   <h3>{mode==='in'?at('welcomeIn'):at('accountCreated')}</h3>
   <p>{email}</p>
   <button ref={backRef} type="button" tabIndex={isIn?0:-1} onClick={()=>{setIsIn(false);setOk(false);setPw('');setErr('');setLeft(3);setMode('in');setTimeout(()=>pwRef.current?.focus(),0)}}>{at('useAnother')}</button>
  </div>
 </div>;
}
