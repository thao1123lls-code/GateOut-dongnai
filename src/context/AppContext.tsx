import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {T,tx,type Key,type Lang} from '../lib/i18n';
import {FLIGHTS,PRODUCTS,type Tag} from '../data/mockData';
import {plan} from '../lib/routingEngine';
import {assess} from '../lib/circadianEngine';
import {supabase,hasSupabase} from '../services/supabaseClient';
import {getProfile,type Profile} from '../services/auth';
import type {DemoRole} from '../lib/rbac';
import {supabase as cloudSupabase,isSupabaseConfigured} from '../lib/supabaseClient';
import {signIn,signOut} from '../services/auth';
import {placeCloudOrder,pingSupabase,subscribeTraffic,subscribeOrders,getPassengerOrders,getSystemConfig,resetCloudDemo} from '../services/dataService';
export interface Order{id:string;items:string[];total:number;co2:number;locker:string;status:0|1|2;hour:number}
export interface Prefs{lang:Lang;flight:number;prefs:Tag[];jam:0|1;trafficAlpha:number;spent:number;demoRole:DemoRole}
const INIT:Prefs={lang:'vi',flight:1,prefs:['culture','food','craft'],jam:0,trafficAlpha:1,spent:0,demoRole:'passenger'};
const KEY='aeropulse',OKEY='aeropulse_my_orders';
const loadPrefs=():Prefs=>{
 try{
  const raw=JSON.parse(localStorage.getItem(KEY)??'{}');
  if(!raw||typeof raw!== 'object'||Array.isArray(raw))return {...INIT};
  return {
   ...INIT,
   lang:raw.lang==='vi'||raw.lang==='en'||raw.lang==='kr'?raw.lang:INIT.lang,
   flight:Number.isInteger(raw.flight)&&raw.flight>=0&&raw.flight<FLIGHTS.length?raw.flight:INIT.flight,
   prefs:Array.isArray(raw.prefs)?raw.prefs.filter((x:any)=>['culture','eco','food','craft'].includes(x)):INIT.prefs,
   jam:raw.jam===1?1:0,
   trafficAlpha:[1,1.2,1.55].includes(raw.trafficAlpha)?raw.trafficAlpha:raw.jam===1?1.55:1,
   spent:Number.isFinite(raw.spent)&&raw.spent>=0?raw.spent:0,
   demoRole:raw.demoRole==='merchant'||raw.demoRole==='admin'||raw.demoRole==='passenger'?raw.demoRole:'passenger',
  };
 }catch{return {...INIT}}
};
const loadMyOrders=():Order[]=>{
 try{
  const value=JSON.parse(localStorage.getItem(OKEY)??'[]');
  return Array.isArray(value)?value.filter(x=>x&&typeof x.id==='string'&&Array.isArray(x.items)&&typeof x.total==='number'&&typeof x.co2==='number'&&typeof x.locker==='string'&&typeof x.status==='number'&&typeof x.hour==='number'):[];
 }catch{return []}
};

function useStore(){
 const [p,setP]=useState(loadPrefs);
 // myOrders: chỉ đơn hàng do chính trình duyệt này đặt, dùng để tính điểm AeroGreen cục bộ.
 // Danh sách đầy đủ cho Hộ dân/Quản trị được đọc riêng trong trang /merchant (yêu cầu đăng nhập, xem src/pages/Merchant.tsx).
 const [myOrders,setMyOrders]=useState<Order[]>(loadMyOrders);
 const [profile,setProfile]=useState<Profile|null>(null);
 const [resetNonce,setResetNonce]=useState(0);
 const [isOnline,setIsOnline]=useState(typeof navigator==='undefined'?true:navigator.onLine);
 const [cloudReachable,setCloudReachable]=useState(false);
 const [roleError,setRoleError]=useState('');

 useEffect(()=>{
  if(!hasSupabase)return;
  getProfile().then(setProfile).catch(()=>setProfile(null));
  const {data:sub}=cloudSupabase!.auth.onAuthStateChange(()=>{getProfile().then(setProfile).catch(()=>setProfile(null))});
  return()=>{sub.subscription.unsubscribe()};
 },[]);
 useEffect(()=>{
  const updateOnline=()=>setIsOnline(navigator.onLine);
  window.addEventListener('online',updateOnline);
  window.addEventListener('offline',updateOnline);
  return()=>{window.removeEventListener('online',updateOnline);window.removeEventListener('offline',updateOnline)};
 },[]);
 useEffect(()=>{
  let active=true;
  const check=async()=>{if(!isSupabaseConfigured||!navigator.onLine){if(active)setCloudReachable(false);return}const ok=await pingSupabase();if(active)setCloudReachable(ok)};
  void check();
  const id=window.setInterval(check,15000);
  return()=>{active=false;window.clearInterval(id)};
 },[isOnline]);
 useEffect(()=>{
  if(!isSupabaseConfigured||!isOnline||!cloudReachable)return;
  let active=true;
  void getSystemConfig().then(config=>{if(active&&config)setP(cur=>({...cur,trafficAlpha:Number(config.traffic_alpha),jam:config.congestion_active?1:0}))});
  const unsubscribe=subscribeTraffic(config=>setP(cur=>({...cur,trafficAlpha:Number(config.traffic_alpha),jam:config.congestion_active?1:0})));
  return()=>{active=false;unsubscribe()};
 },[isOnline,cloudReachable]);
 useEffect(()=>{
  if(!isSupabaseConfigured||!isOnline||!cloudReachable)return;
  let active=true;
  const mapStatus=(status:string):0|1|2=>status==='picked_up'?2:status==='in_locker'?1:0;
  const sync=async()=>{
   try{
    const rows=await getPassengerOrders();
    if(!active)return;
    setMyOrders(rows.map(row=>({id:row.order_code,items:(Array.isArray(row.items)?row.items:[]) as string[],total:row.total_vnd,co2:row.co2_saved_g,locker:row.locker_slot,status:mapStatus(row.status),hour:new Date(row.created_at).getHours()})));
   }catch{/* Keep local state if cloud read is denied or unavailable. */}
  };
  void sync();
  const unsubscribe=subscribeOrders(order=>{void sync()});
  return()=>{active=false;unsubscribe()};
 },[isOnline,cloudReachable]);
 useEffect(()=>{
  if(hasSupabase)return;
  const sync=()=>setMyOrders(loadMyOrders());
  let c:BroadcastChannel|null=null;
  try{if('BroadcastChannel' in window){c=new BroadcastChannel(OKEY);c.onmessage=sync}}catch{/* Storage sync is optional. */}
  window.addEventListener('storage',sync);
  return()=>{try{c?.close()}catch{/* Ignore unsupported BroadcastChannel cleanup. */}window.removeEventListener('storage',sync)};
 },[]);

 const setPrefs=(f:(p:Prefs)=>Partial<Prefs>)=>{
  const cur=loadPrefs(),next={...cur,...f(cur)};
  try{localStorage.setItem(KEY,JSON.stringify(next))}catch{/* Demo state remains usable if storage is unavailable. */}
  setP(next);
 };
 const saveMyOrders=(list:Order[])=>{
  try{localStorage.setItem(OKEY,JSON.stringify(list))}catch{/* Keep the in-memory order state for this session. */}
  setMyOrders(list);
  try{if('BroadcastChannel' in window){const c=new BroadcastChannel(OKEY);c.postMessage(1);c.close()}}catch{/* Broadcast is optional. */}
 };
 const order=async(ids:string[],locker:string)=>{
  const items=ids.map(i=>PRODUCTS.find(x=>x.id===i)!);
  const row:Order={id:'DN'+Date.now().toString().slice(-6),items:ids,total:items.reduce((a,x)=>a+x.price,0),co2:items.reduce((a,x)=>a+x.co2,0),locker,status:0,hour:new Date().getHours()};
  if(liveSupabase){
   try{await placeCloudOrder(ids,locker,FLIGHTS[p.flight].code)}catch(error){setRoleError(error instanceof Error?error.message:'Không thể ghi đơn hàng lên Supabase.')}
  }
  saveMyOrders([row,...myOrders]);
 };
 const reset=async()=>{
  if(liveSupabase&&effectiveRole==='admin')try{await resetCloudDemo()}catch(error){setRoleError(error instanceof Error?error.message:'Không thể reset dữ liệu Supabase.')}
  setPrefs(()=>({...INIT,lang:p.lang,trafficAlpha:1,jam:0,demoRole:effectiveRole}));
  saveMyOrders([]);setResetNonce(v=>v+1);
 };

 const points=Math.max(0,myOrders.reduce((a,o)=>a+Math.round(o.co2/10),0)-p.spent);
 const alpha=p.trafficAlpha||(p.jam?1.55:1.0);
 const f=FLIGHTS[p.flight];
 const chrono=assess(f.originTz,f.flyHours);
 const liveSupabase=isSupabaseConfigured&&isOnline&&cloudReachable;
 const setDemoRole=async(role:DemoRole)=>{
  setRoleError('');
  if(liveSupabase){
   if(role==='passenger'){
    await signOut();
    setProfile(null);
   }else{
    const email=role==='merchant'?import.meta.env.VITE_DEMO_MERCHANT_EMAIL:import.meta.env.VITE_DEMO_ADMIN_EMAIL;
    const password=role==='merchant'?import.meta.env.VITE_DEMO_MERCHANT_PASSWORD:import.meta.env.VITE_DEMO_ADMIN_PASSWORD;
    if(!email||!password){setRoleError(`Thiếu biến môi trường tài khoản demo ${role==='merchant'?'Hộ dân':'Quản trị'}.`);return}
    const {error}=await signIn(email,password);
    if(error){setRoleError(error.message);return}
    const next=await getProfile();
    setProfile(next);
   }
  }
  setPrefs(()=>({demoRole:role}));
 };
 const profileRole=profile?.role?.toUpperCase();
 const effectiveRole:DemoRole=liveSupabase?(profileRole==='MERCHANT'? 'merchant':profileRole==='ADMIN'?'admin':'passenger'):p.demoRole;
 return {...p,set:setPrefs,orders:myOrders,order,points,alpha,hasSupabase,liveSupabase,effectiveRole,roleError,profile,chrono,
  route:plan(f.minutes,p.prefs,alpha,chrono.mode),reset,setDemoRole,demoRole:p.demoRole,resetNonce,t:(k:Key)=>tx(p.lang,T[k])};
}
const Ctx=createContext<ReturnType<typeof useStore>|null>(null);
export const AppProvider=({children}:{children:ReactNode})=><Ctx.Provider value={useStore()}>{children}</Ctx.Provider>;
export const useApp=()=>useContext(Ctx)!;
