import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import type {Session} from '@supabase/supabase-js';
import {T,tx,type Key,type AppLang} from '../lib/i18n';
import {FLIGHTS,PRODUCTS,type Tag} from '../data/mockData';
import {plan} from '../lib/routingEngine';
import {assess} from '../lib/circadianEngine';
import {hasSupabase} from '../services/supabaseClient';
import {getProfile,type Profile,signOut} from '../services/auth';
import type {DemoRole} from '../lib/rbac';
import {supabase as cloudSupabase,isSupabaseConfigured} from '../lib/supabaseClient';
import {placeCloudOrder,pingSupabase,subscribeTraffic,subscribeOrders,getPassengerOrders,getSystemConfig,resetCloudDemo} from '../services/dataService';
import {syncLanguage} from '../lib/globalLanguage';

export interface Order{id:string;items:string[];total:number;co2:number;locker:string;status:0|1|2;hour:number}
export interface Prefs{lang:AppLang;flight:number;prefs:Tag[];jam:0|1;trafficAlpha:number;spent:number}
const INIT:Prefs={lang:'vi',flight:1,prefs:['culture','food','craft'],jam:0,trafficAlpha:1,spent:0};
const KEY='aeropulse',OKEY='aeropulse_my_orders',PROFILE_KEY='aeropulse_profile';
const loadPrefs=():Prefs=>{
 try{
  const raw=JSON.parse(localStorage.getItem(KEY)??'{}');
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return {...INIT};
  return {
   ...INIT,
   lang:['vi','en','kr','zh','ja','fr','en-au','es'].includes(raw.lang)?raw.lang:INIT.lang,
   flight:Number.isInteger(raw.flight)&&raw.flight>=0&&raw.flight<FLIGHTS.length?raw.flight:INIT.flight,
   prefs:Array.isArray(raw.prefs)?raw.prefs.filter((x:unknown):x is Tag=>x==='culture'||x==='eco'||x==='food'||x==='craft'):INIT.prefs,
   jam:raw.jam===1?1:0,
   trafficAlpha:[1,1.2,1.55].includes(raw.trafficAlpha)?raw.trafficAlpha:raw.jam===1?1.55:1,
   spent:Number.isFinite(raw.spent)&&raw.spent>=0?raw.spent:0,
  };
 }catch{return {...INIT}}
};
const loadMyOrders=():Order[]=>{
 try{
  const value=JSON.parse(localStorage.getItem(OKEY)??'[]');
  return Array.isArray(value)?value.filter(x=>x&&typeof x.id==='string'&&Array.isArray(x.items)&&typeof x.total==='number'&&typeof x.co2==='number'&&typeof x.locker==='string'&&typeof x.status==='number'&&typeof x.hour==='number'):[];
 }catch{return []}
};
const loadCachedProfile=(userId:string):Profile|null=>{
 try{
  const value:unknown=JSON.parse(localStorage.getItem(PROFILE_KEY)??'null');
  if(!value||typeof value!=='object')return null;
  const cached=value as Partial<Profile>;
  if((userId&&cached.id!==userId)||!['PASSENGER','MERCHANT','ADMIN'].includes(cached.role??''))return null;
  return {
   id:typeof cached.id==='string'?cached.id:userId,
   email:typeof cached.email==='string'?cached.email:null,
   full_name:typeof cached.full_name==='string'?cached.full_name:null,
   role:cached.role as Profile['role'],
   merchant_id:typeof cached.merchant_id==='string'?cached.merchant_id:null,
   phone:typeof cached.phone==='string'?cached.phone:null,
   shop_name:typeof cached.shop_name==='string'?cached.shop_name:null,
   shop_address:typeof cached.shop_address==='string'?cached.shop_address:null,
   shop_phone:typeof cached.shop_phone==='string'?cached.shop_phone:null,
   is_shop_open:typeof cached.is_shop_open==='boolean'?cached.is_shop_open:true,
  };
 }catch{return null}
};
const saveCachedProfile=(profile:Profile|null)=>{
 try{
  if(profile)localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));
  else localStorage.removeItem(PROFILE_KEY);
 }catch{/* Cached profile is only an offline convenience. */}
};

 const friendlyAuthError=(error:unknown)=>{
  const message=error instanceof Error?error.message:'';
  const lower=message.toLowerCase();
  if(lower.includes('auth session missing')||lower.includes('session missing')){
   return 'Phiên đăng nhập đã hết hạn hoặc không còn hợp lệ. Vui lòng đăng nhập lại.';
  }
  if(lower.includes('invalid login credentials')||lower.includes('invalid credentials')){
   return 'Email hoặc mật khẩu không đúng.';
  }
  return message||'Không thể xác thực tài khoản.';
 };

function useStore(){
 const [p,setP]=useState(loadPrefs);
 // myOrders contains only this browser's passenger orders for local AeroGreen totals.
 const [myOrders,setMyOrders]=useState<Order[]>(loadMyOrders);
 const [profile,setProfile]=useState<Profile|null>(()=>hasSupabase?null:loadCachedProfile(''));
 const profileRef=useRef<Profile|null>(null);
 const [session,setSession]=useState<Session|null>(null);
 const [authReady,setAuthReady]=useState(!hasSupabase);
 const [resetNonce,setResetNonce]=useState(0);
 const [isOnline,setIsOnline]=useState(typeof navigator==='undefined'?true:navigator.onLine);
 const [cloudReachable,setCloudReachable]=useState(false);
 const [roleError,setRoleError]=useState('');
 useEffect(()=>{
  syncLanguage(document.body,p.lang);
  const observer=new MutationObserver(()=>{
   observer.disconnect();
   syncLanguage(document.body,p.lang);
   observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});
  return()=>observer.disconnect();
 },[p.lang]);
 useEffect(()=>{profileRef.current=profile},[profile]);

 useEffect(()=>{
  if(!cloudSupabase){setAuthReady(true);return}
  let active=true,generation=0;
  const syncProfile=(nextSession:Session|null)=>{
   const request=++generation;
   setSession(nextSession);
   if(!nextSession){
    profileRef.current=null;setProfile(null);saveCachedProfile(null);setAuthReady(true);setRoleError('');
    return;
   }
   const userId=nextSession.user.id;
   const cached=profileRef.current?.id===userId?profileRef.current:loadCachedProfile(userId);
   if(cached){profileRef.current=cached;setProfile(cached);setAuthReady(true)}
   else{profileRef.current=null;setProfile(null);setAuthReady(false)}
   window.setTimeout(()=>{
    void getProfile(userId).then(next=>{
     if(!active||request!==generation)return;
     profileRef.current=next;setProfile(next);saveCachedProfile(next);setRoleError('');
    }).catch(error=>{
     if(!active||request!==generation)return;
     if(!cached){profileRef.current=null;setProfile(null)}
     setRoleError(friendlyAuthError(error));
    }).finally(()=>{
     if(active&&request===generation)setAuthReady(true);
    });
   },0);
  };
  const {data:{subscription}}=cloudSupabase.auth.onAuthStateChange((_event,nextSession)=>syncProfile(nextSession));
  void cloudSupabase.auth.getSession().then(({data,error})=>{
   if(!active)return;
   if(error){setRoleError(friendlyAuthError(error));setAuthReady(true);return}
   syncProfile(data.session);
  }).catch(error=>{
   if(active){setRoleError(friendlyAuthError(error));setAuthReady(true)}
  });
  return()=>{active=false;generation++;subscription.unsubscribe()};
 },[]);

 useEffect(()=>{
  const updateOnline=()=>setIsOnline(navigator.onLine);
  window.addEventListener('online',updateOnline);
  window.addEventListener('offline',updateOnline);
  return()=>{window.removeEventListener('online',updateOnline);window.removeEventListener('offline',updateOnline)};
 },[]);
 useEffect(()=>{
  let active=true;
  const check=async()=>{
   if(!isSupabaseConfigured||!navigator.onLine){if(active)setCloudReachable(false);return}
   const ok=await pingSupabase();
   if(active)setCloudReachable(ok);
  };
  void check();
  const id=window.setInterval(check,15000);
  return()=>{active=false;window.clearInterval(id)};
 },[isOnline]);
 const liveSupabase=isSupabaseConfigured&&isOnline&&cloudReachable;
 useEffect(()=>{
  if(!liveSupabase)return;
  let active=true;
  void getSystemConfig().then(config=>{
   if(active&&config)setP(cur=>({...cur,trafficAlpha:Number(config.traffic_alpha),jam:config.congestion_active?1:0}));
  }).catch(error=>setRoleError(error instanceof Error?error.message:'Không thể tải cấu hình giao thông.'));
  const unsubscribe=subscribeTraffic(config=>setP(cur=>({...cur,trafficAlpha:Number(config.traffic_alpha),jam:config.congestion_active?1:0})));
  return()=>{active=false;unsubscribe()};
 },[liveSupabase]);
 useEffect(()=>{
  if(!liveSupabase||profile?.role!=='PASSENGER')return;
  let active=true;
  const mapStatus=(status:string):0|1|2=>status==='picked_up'?2:status==='in_locker'?1:0;
  const sync=async()=>{
   try{
    const rows=await getPassengerOrders();
    if(!active)return;
    setMyOrders(rows.map(row=>({
     id:row.order_code,
     items:(Array.isArray(row.items)?row.items:[]) as string[],
     total:row.total_vnd,
     co2:row.co2_saved_g,
     locker:row.locker_slot,
     status:mapStatus(row.status),
     hour:new Date(row.created_at).getHours()
    })));
   }catch(error){setRoleError(error instanceof Error?error.message:'Không thể đồng bộ đơn hàng.')}
  };
  void sync();
  const unsubscribe=subscribeOrders(()=>{void sync()});
  return()=>{active=false;unsubscribe()};
 },[liveSupabase,profile?.id,profile?.role]);
 useEffect(()=>{
  if(liveSupabase)return;
  const sync=()=>setMyOrders(loadMyOrders());
  let channel:BroadcastChannel|null=null;
  try{if('BroadcastChannel' in window){channel=new BroadcastChannel(OKEY);channel.onmessage=sync}}catch{/* Local fallback remains available without BroadcastChannel. */}
  window.addEventListener('storage',sync);
  return()=>{try{channel?.close()}catch{/* Ignore unsupported BroadcastChannel cleanup. */}window.removeEventListener('storage',sync)};
 },[liveSupabase]);

 const setPrefs=(f:(p:Prefs)=>Partial<Prefs>)=>{
  const cur=loadPrefs(),next={...cur,...f(cur)};
  try{localStorage.setItem(KEY,JSON.stringify(next))}catch{/* Preferences remain available in memory. */}
  setP(next);
 };
 const saveMyOrders=(list:Order[])=>{
  try{localStorage.setItem(OKEY,JSON.stringify(list))}catch{/* Keep in-memory order state for this session. */}
  setMyOrders(list);
  try{if('BroadcastChannel' in window){const channel=new BroadcastChannel(OKEY);channel.postMessage(1);channel.close()}}catch{/* Broadcast is optional. */}
 };
 const order=async(ids:string[],locker:string)=>{
  if(liveSupabase&&profile?.role==='PASSENGER'){
   try{
    const cloudRows=await placeCloudOrder(ids,locker,FLIGHTS[p.flight].code);
    const cloudOrders=cloudRows.map(row=>({
     id:row.order_code,
     items:(Array.isArray(row.items)?row.items:[]) as string[],
     total:row.total_vnd,
     co2:row.co2_saved_g,
     locker:row.locker_slot,
     status:0 as const,
     hour:new Date(row.created_at).getHours()
    }));
    saveMyOrders([...cloudOrders,...myOrders]);
    return;
   }catch(error){setRoleError(error instanceof Error?error.message:'Không thể đặt đơn trên Supabase; đơn được lưu cục bộ.')}
  }
  const items=ids.map(id=>PRODUCTS.find(x=>x.id===id)).filter((item):item is typeof PRODUCTS[number]=>!!item);
  if(!items.length)return;
  const row:Order={
   id:'DN'+Date.now().toString().slice(-6),
   items:items.map(item=>item.id),
   total:items.reduce((sum,item)=>sum+item.price,0),
   co2:items.reduce((sum,item)=>sum+item.co2,0),
   locker,status:0,hour:new Date().getHours()
  };
  saveMyOrders([row,...myOrders]);
 };
 const reset=async()=>{
  if(liveSupabase){
   if(profile?.role!=='ADMIN'){setRoleError('Chỉ Quản trị viên mới được reset dữ liệu cloud.');return}
   try{await resetCloudDemo()}catch(error){setRoleError(error instanceof Error?error.message:'Không thể reset dữ liệu Supabase.');return}
  }
  setPrefs(()=>({...INIT,lang:p.lang,trafficAlpha:1,jam:0}));
  saveMyOrders([]);setResetNonce(value=>value+1);setRoleError('');
 };

 const points=Math.max(0,myOrders.reduce((sum,current)=>sum+Math.round(current.co2/10),0)-p.spent);
 const alpha=p.trafficAlpha||(p.jam?1.55:1.0);
 const f=FLIGHTS[p.flight];
 const chrono=assess(f.originTz,f.flyHours);
 const role=profile?.role;
 const effectiveRole:DemoRole=role==='MERCHANT'?'merchant':role==='ADMIN'?'admin':'passenger';
 return {
  ...p,set:setPrefs,orders:myOrders,order,points,alpha,hasSupabase,liveSupabase,effectiveRole,
  roleError,profile,session,authReady,chrono,
  route:plan(f.minutes,p.prefs,alpha,chrono.mode),
  reset,resetNonce,t:(key:Key)=>tx(p.lang,T[key])
 };
}
const Ctx=createContext<ReturnType<typeof useStore>|null>(null);
export const AppProvider=({children}:{children:ReactNode})=><Ctx.Provider value={useStore()}>{children}</Ctx.Provider>;
export const useApp=()=>useContext(Ctx)!;
