import {useEffect,useRef,useState} from 'react';
import {Bar,BarChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {useApp} from '../context/AppContext';
import {PRODUCTS} from '../data/mockData';
import {AUTH_T} from '../lib/i18n';
import {tx} from '../lib/i18n';
import {supabase,hasSupabase} from '../services/supabaseClient';
import {signIn,signUp,signOut} from '../services/auth';
import {simulate} from '../lib/spilloverModel';
import {VoiceBridgeModal} from '../components/VoiceBridgeModal';
import type {Order} from '../context/AppContext';

function LoginGate({reason}:{reason:'signedOut'|'noRole'}){
 const {lang,t,profile}=useApp();
 const at=(k:keyof typeof AUTH_T)=>tx(lang,AUTH_T[k]);
 const [email,setEmail]=useState(''),[pw,setPw]=useState(''),[mode,setMode]=useState<'in'|'up'>('in'),[err,setErr]=useState('');
 const submit=async()=>{
  setErr('');
  const {error}=mode==='in'?await signIn(email,pw):await signUp(email,pw);
  if(error)setErr(error.message);
 };
 if(!hasSupabase)return <div className="card">⚠️ Chưa cấu hình Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).</div>;
 return <div className="card max-w-sm mx-auto space-y-3">
  <h2 className="font-bold text-lg">{at('login')}</h2>
  {reason==='noRole'&&<p className="text-sm text-amber-700">{at('you')}: {profile?.email} ({t('role' as any)??'Vai trò'}: {profile?.role}). {at('noAccess')}</p>}
  <input className="border rounded p-2 w-full" placeholder={at('email')} value={email} onChange={e=>setEmail(e.target.value)}/>
  <input className="border rounded p-2 w-full" type="password" placeholder={at('password')} value={pw} onChange={e=>setPw(e.target.value)}/>
  {err&&<p className="text-red-600 text-sm">{err}</p>}
  <div className="flex gap-2">
   <button className="btn" onClick={submit}>{mode==='in'?at('signin'):at('signup')}</button>
   <button className="chip" onClick={()=>setMode(mode==='in'?'up':'in')}>{mode==='in'?at('firstOrSignin'):at('signin')}</button>
  </div>
  <p className="text-xs text-slate-500">{at('roleNote')}</p>
 </div>;
}

function SpilloverPanel(){
 const {t,lang}=useApp();
 const [retention,setRetention]=useState(4),[spend,setSpend]=useState(70);
 const r=simulate(retention,spend);
 const kpi=[[t('customers'),r.customers],[t('revenue'),'$'+r.revenueUSD.toLocaleString('en-US')+' ('+r.revenueVND.toLocaleString('vi-VN')+' ₫)'],[t('households'),r.households],[t('saved'),r.co2kg]];
 return <>
 <div className="card space-y-4">
  <label className="block">{t('retention')}: <b>{retention}%</b><input type="range" min={1} max={10} value={retention} onChange={e=>setRetention(+e.target.value)} className="w-full"/></label>
  <label className="block">{t('spend')}: <b>${spend}</b><input type="range" min={35} max={120} value={spend} onChange={e=>setSpend(+e.target.value)} className="w-full"/></label>
 </div>
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{kpi.map(([k,v])=><div key={k} className="card"><p className="text-sm">{k}</p><b className="text-xl">{v}</b></div>)}</div>
 <div className="card h-72"><b>{t('spilloverByCluster')}</b><ResponsiveContainer height="90%"><BarChart data={r.byCluster.map(c=>({name:tx(lang,c.name),v:c.value}))}><XAxis dataKey="name" fontSize={11}/><YAxis width={55} fontSize={11}/><Tooltip formatter={(v:number)=>'$'+v.toLocaleString('en-US')}/><Bar dataKey="v" fill="#E3B968"/></BarChart></ResponsiveContainer></div>
 <p className="text-xs text-slate-500">{t('spilloverFormula')}</p>
 </>;
}

export default function Merchant(){
 const {t,lang,profile}=useApp();
 const [orders,setOrders]=useState<Order[]>([]);
 const [toast,setToast]=useState(false),seen=useRef<string|undefined>(undefined);
 const [tab,setTab]=useState<'orders'|'spillover'>('orders'),[voice,setVoice]=useState(false);
 const authorized=profile&&(profile.role==='merchant'||profile.role==='admin');

 useEffect(()=>{
  if(!authorized||!supabase)return;
  const fromRow=(r:any):Order=>({id:r.id,items:r.items,total:r.total,co2:r.co2,locker:r.locker,status:r.status,hour:r.hour});
  const refresh=()=>supabase!.from('orders').select('*').order('created_at',{ascending:false}).then(({data})=>{if(data)setOrders(data.map(fromRow))});
  refresh();
  const ch=supabase!.channel('orders-realtime').on('postgres_changes',{event:'*',schema:'public',table:'orders'},refresh).subscribe();
  return()=>{supabase!.removeChannel(ch)};
 },[authorized]);

 useEffect(()=>{const id=orders[0]?.id;if(id===seen.current)return;seen.current=id;if(!id)return;setToast(true);const h=setTimeout(()=>setToast(false),4000);return()=>clearTimeout(h)},[orders[0]?.id]);

 if(!profile)return <LoginGate reason="signedOut"/>;
 if(!authorized)return <><LoginGate reason="noRole"/><button className="btn mt-3" onClick={()=>signOut()}>Đăng xuất</button></>;

 const setStatus=async(id:string,status:0|1|2)=>{await supabase!.from('orders').update({status}).eq('id',id);};
 const sold=orders.flatMap(o=>o.items.map(i=>PRODUCTS.find(x=>x.id===i)!));
 const coops=[...new Set(PRODUCTS.map(p=>p.coop))].map(name=>({name,v:sold.filter(x=>x.coop===name).reduce((a,x)=>a+x.price,0)}));
 const hours=[8,10,12,14,16,18,20].map((h,i)=>({name:h+'h',v:[6,11,15,13,18,12,7][i]+orders.filter(o=>o.hour>=h&&o.hour<h+2).length}));
 const kpi=[[t('orders'),orders.length],[t('revenue'),orders.reduce((a,o)=>a+o.total,0).toLocaleString('vi-VN')+' ₫'],[t('riders'),82+orders.length],[t('saved'),(orders.reduce((a,o)=>a+o.co2,0)/1000).toFixed(2)]];
 return <>
 <div className="flex justify-between items-center flex-wrap gap-2">
  <p className="text-sm">{profile.email} · {profile.role}</p>
  <div className="flex gap-2"><button className="chip" onClick={()=>setVoice(true)}>🗣️ {t('voiceBtn')}</button><button className="chip" onClick={()=>signOut()}>Đăng xuất</button></div>
 </div>
 <div className="flex gap-2">{(['orders','spillover'] as const).map(k=><button key={k} className={`chip ${tab===k?'on':''}`} onClick={()=>setTab(k)}>{t(k==='orders'?'tabOrders':'tabSpillover')}</button>)}</div>
 {toast&&<div role="status" className="fixed top-3 right-3 z-[2000] card !bg-emerald-500 font-bold">{t('newOrder')} {orders[0]?.id}</div>}
 {tab==='spillover'?<SpilloverPanel/>:<>
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{kpi.map(([k,v])=><div key={k} className="card"><p className="text-sm">{k}</p><b className="text-2xl">{v}</b></div>)}</div>
 <div className="grid lg:grid-cols-2 gap-3">{([[t('byCoop'),coops,'#10B981'],[t('hours'),hours,'#0EA5E9']] as const).map(([title,data,c])=><div key={title} className="card h-72"><b>{title}</b><ResponsiveContainer height="90%"><BarChart data={data}><XAxis dataKey="name" fontSize={11}/><YAxis width={55} fontSize={11}/><Tooltip/><Bar dataKey="v" fill={c}/></BarChart></ResponsiveContainer></div>)}</div>
 <div className="card overflow-x-auto"><table className="w-full text-sm"><tbody>{orders.map(o=><tr key={o.id} className="border-b"><td className="p-2 font-bold">{o.id}</td><td>{o.items.map(i=>tx(lang,PRODUCTS.find(x=>x.id===i)!.name)).join(', ')}</td><td>{o.locker}</td><td><button className="chip" disabled={o.status===2} onClick={()=>setStatus(o.id,Math.min(2,o.status+1) as 0|1|2)}>{t(`s${o.status}` as any)}</button></td></tr>)}</tbody></table></div></>}
 {voice&&<VoiceBridgeModal onClose={()=>setVoice(false)}/>}
 </>;
}
