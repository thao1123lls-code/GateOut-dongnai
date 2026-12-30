import {useEffect,useRef,useState} from 'react';
import {Bar,BarChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {useApp} from '../context/AppContext';
import {PRODUCTS} from '../data/mockData';
import {tx} from '../lib/i18n';
import {signOut} from '../services/auth';
import {VoiceBridgeModal} from '../components/VoiceBridgeModal';
import type {Order} from '../context/AppContext';
import {MerchantLogin} from '../components/MerchantLogin';
import {Languages} from 'lucide-react';
import {getCloudOrders,subscribeOrders,updateCloudOrderStatus,type CloudOrderStatus} from '../services/dataService';

function LoginGate({reason,onSuccess,onDone}:{reason:'signedOut'|'noRole';onSuccess:()=>void;onDone:()=>void}){
 return <div className="max-w-sm mx-auto"><MerchantLogin reason={reason} onSuccess={onSuccess} onDone={onDone}/></div>;
}

export default function Merchant(){
 const {t,lang,profile,effectiveRole,liveSupabase,orders:demoOrders}=useApp();
 const [orders,setOrders]=useState<Order[]>([]);
 const [toast,setToast]=useState(false),seen=useRef<string|undefined>(undefined);
 const [voice,setVoice]=useState(false);
 const [loginSuccess,setLoginSuccess]=useState(false),profileRef=useRef(profile);
 const demoMode=!liveSupabase;
 const authorized=demoMode?effectiveRole==='merchant':!!(profile&&(profile.role?.toUpperCase()==='MERCHANT'||profile.role?.toUpperCase()==='ADMIN'));
 useEffect(()=>{profileRef.current=profile},[profile]);

 useEffect(()=>{
  if(!authorized)return;
  if(demoMode){const ownCoops=new Set(['HTX Tân Triều','Hộ dân Lộc An','Cộng đồng Bình Sơn']);const own=demoOrders.filter(o=>o.items.some(id=>{const p=PRODUCTS.find(x=>x.id===id);return !!p&&ownCoops.has(p.coop)}));setOrders(own);return;}
  const mapStatus=(status:CloudOrderStatus):0|1|2=>status==='picked_up'?2:status==='in_locker'?1:0;
  const refresh=async()=>{try{
   const rows=await getCloudOrders();
   setOrders(rows.map(r=>({id:r.order_code,items:Array.isArray(r.items)?r.items as string[]:[],total:r.total_vnd,co2:r.co2_saved_g,locker:r.locker_slot,status:mapStatus(r.status),hour:new Date(r.created_at).getHours()})));
  }catch{/* Keep existing rows if cloud read is denied or unavailable. */}};
  void refresh();
  return subscribeOrders(()=>{void refresh()});
 },[authorized,demoMode,demoOrders]);

 useEffect(()=>{const id=orders[0]?.id;if(id===seen.current)return;seen.current=id;if(!id)return;setToast(true);const h=setTimeout(()=>setToast(false),4000);return()=>clearTimeout(h)},[orders[0]?.id]);

 const gate=(reason:'signedOut'|'noRole')=><LoginGate reason={reason} onSuccess={()=>setLoginSuccess(true)} onDone={()=>{if(profileRef.current)setLoginSuccess(false)}}/>;
 if(!demoMode&&(!profile||loginSuccess))return gate(!profile?'signedOut':profile.role==='MERCHANT'||profile.role==='ADMIN'?'signedOut':'noRole');
 if(!demoMode&&!authorized)return <>{gate('noRole')}<button className="btn mt-3" onClick={()=>signOut()}>Đăng xuất</button></>;

 const setStatus=async(id:string,status:0|1|2)=>{
  if(demoMode){setOrders(list=>list.map(order=>order.id===id?{...order,status}:order));return;}
  const cloudStatus:CloudOrderStatus=status===2?'picked_up':status===1?'in_locker':'pending';
  await updateCloudOrderStatus(id,cloudStatus);
 };
 const sold=orders.flatMap(o=>o.items.map(i=>PRODUCTS.find(x=>x.id===i)!));
 const coops=[...new Set(PRODUCTS.map(p=>p.coop))].map(name=>({name,v:sold.filter(x=>x.coop===name).reduce((a,x)=>a+x.price,0)}));
 const hours=[8,10,12,14,16,18,20].map((h,i)=>({name:h+'h',v:[6,11,15,13,18,12,7][i]+orders.filter(o=>o.hour>=h&&o.hour<h+2).length}));
 const kpi=[[t('orders'),orders.length],[t('revenue'),orders.reduce((a,o)=>a+o.total,0).toLocaleString('vi-VN')+' ₫'],[t('riders'),82+orders.length],[t('saved'),(orders.reduce((a,o)=>a+o.co2,0)/1000).toFixed(2)]];
 return <>
 <div className="flex justify-between items-center flex-wrap gap-2">
  <p className="text-sm">{demoMode?'Hộ dân Lộc An – Bình Sơn / HTX Tân Triều':`${profile?.email} · ${profile?.role}`}</p>
  <div className="flex gap-2"><button className="chip flex items-center gap-2" onClick={()=>setVoice(true)}><Languages size={16} strokeWidth={1.75}/>{t('voiceBtn')}</button>{!demoMode&&<button className="chip" onClick={()=>signOut()}>Đăng xuất</button>}</div>
 </div>
 <p className="text-xs text-slate-500">Dữ liệu mô phỏng · Phạm vi quản lý của tài khoản Hộ dân / HTX</p>
 {toast&&<div role="status" className="fixed top-3 right-3 z-[2000] card !bg-emerald-500 font-bold">{t('newOrder')} {orders[0]?.id}</div>}
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{kpi.map(([k,v])=><div key={k} className="card"><p className="text-sm">{k}</p><b className="text-2xl">{v}</b></div>)}</div>
 <div className="grid lg:grid-cols-2 gap-3">{([[t('byCoop'),coops,'#10B981'],[t('hours'),hours,'#0EA5E9']] as const).map(([title,data,c])=><div key={title} className="card h-72"><b>{title}</b><ResponsiveContainer height="90%"><BarChart data={data}><XAxis dataKey="name" fontSize={11}/><YAxis width={55} fontSize={11}/><Tooltip/><Bar dataKey="v" fill={c}/></BarChart></ResponsiveContainer></div>)}</div>
 <div className="card overflow-x-auto"><table className="w-full text-sm"><tbody>{orders.map(o=><tr key={o.id} className="border-b"><td className="p-2 font-bold">{o.id}</td><td>{o.items.map(i=>tx(lang,PRODUCTS.find(x=>x.id===i)!.name)).join(', ')}</td><td>{o.locker}</td><td><button className="chip" disabled={o.status===2} onClick={()=>setStatus(o.id,Math.min(2,o.status+1) as 0|1|2)}>{t(`s${o.status}` as any)}</button></td></tr>)}</tbody></table></div>
 {voice&&<VoiceBridgeModal onClose={()=>setVoice(false)}/>}
 </>;
}
