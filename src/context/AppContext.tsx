import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {T,tx,type Key,type Lang} from '../lib/i18n';
import {FLIGHTS,PRODUCTS,type Tag} from '../data/mockData';
import {plan} from '../lib/routingEngine';
import {assess} from '../lib/circadianEngine';
import {supabase,hasSupabase} from '../services/supabaseClient';
import {getProfile,type Profile} from '../services/auth';
export interface Order{id:string;items:string[];total:number;co2:number;locker:string;status:0|1|2;hour:number}
export interface Prefs{lang:Lang;flight:number;prefs:Tag[];jam:0|1;spent:number}
const INIT:Prefs={lang:'vi',flight:1,prefs:['culture','food','craft'],jam:0,spent:0};
const KEY='aeropulse',OKEY='aeropulse_my_orders';
const loadPrefs=():Prefs=>{try{return {...INIT,...JSON.parse(localStorage.getItem(KEY)??'{}')}}catch{return INIT}};
const loadMyOrders=():Order[]=>{try{return JSON.parse(localStorage.getItem(OKEY)??'[]')}catch{return []}};

function useStore(){
 const [p,setP]=useState(loadPrefs);
 // myOrders: chỉ đơn hàng do chính trình duyệt này đặt, dùng để tính điểm AeroGreen cục bộ.
 // Danh sách đầy đủ cho Hộ dân/Quản trị được đọc riêng trong trang /merchant (yêu cầu đăng nhập, xem src/pages/Merchant.tsx).
 const [myOrders,setMyOrders]=useState<Order[]>(loadMyOrders);
 const [profile,setProfile]=useState<Profile|null>(null);

 useEffect(()=>{
  if(!hasSupabase)return;
  getProfile().then(setProfile);
  const {data:sub}=supabase!.auth.onAuthStateChange(()=>{getProfile().then(setProfile)});
  return()=>{sub.subscription.unsubscribe()};
 },[]);
 useEffect(()=>{
  if(hasSupabase)return;
  const c='BroadcastChannel' in window?new BroadcastChannel(OKEY):null;
  const sync=()=>setMyOrders(loadMyOrders());
  if(c)c.onmessage=sync;
  window.addEventListener('storage',sync);
  return()=>{c?.close();window.removeEventListener('storage',sync)};
 },[]);

 const setPrefs=(f:(p:Prefs)=>Partial<Prefs>)=>{
  const cur=loadPrefs(),next={...cur,...f(cur)};
  localStorage.setItem(KEY,JSON.stringify(next));setP(next);
 };
 const saveMyOrders=(list:Order[])=>{
  localStorage.setItem(OKEY,JSON.stringify(list));setMyOrders(list);
  if('BroadcastChannel' in window){const c=new BroadcastChannel(OKEY);c.postMessage(1);c.close()}
 };
 const order=async(ids:string[],locker:string)=>{
  const items=ids.map(i=>PRODUCTS.find(x=>x.id===i)!);
  const row:Order={id:'DN'+Date.now().toString().slice(-6),items:ids,total:items.reduce((a,x)=>a+x.price,0),co2:items.reduce((a,x)=>a+x.co2,0),locker,status:0,hour:new Date().getHours()};
  if(hasSupabase){await supabase!.from('orders').insert(row);} // ai cũng đặt được, không cần đăng nhập
  saveMyOrders([row,...myOrders]);
 };
 const reset=()=>{setPrefs(()=>({...INIT,lang:p.lang}));saveMyOrders([])};

 const points=Math.max(0,myOrders.reduce((a,o)=>a+Math.round(o.co2/10),0)-p.spent);
 const alpha=p.jam?1.55:1.0;
 const f=FLIGHTS[p.flight];
 const chrono=assess(f.originTz,f.flyHours);
 return {...p,set:setPrefs,orders:myOrders,order,points,alpha,hasSupabase,profile,chrono,
  route:plan(f.minutes,p.prefs,alpha,chrono.mode),reset,t:(k:Key)=>tx(p.lang,T[k])};
}
const Ctx=createContext<ReturnType<typeof useStore>|null>(null);
export const AppProvider=({children}:{children:ReactNode})=><Ctx.Provider value={useStore()}>{children}</Ctx.Provider>;
export const useApp=()=>useContext(Ctx)!;
