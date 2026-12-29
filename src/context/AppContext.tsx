import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {T,tx,type Key,type Lang} from '../lib/i18n';
import {FLIGHTS,PRODUCTS,type Tag} from '../data/mockData';
import {plan} from '../lib/routingEngine';
import {supabase,hasSupabase} from '../services/supabaseClient';
export interface Order{id:string;items:string[];total:number;co2:number;locker:string;status:0|1|2;hour:number}
export interface Prefs{lang:Lang;flight:number;prefs:Tag[];jam:0|1;spent:number}
const INIT:Prefs={lang:'vi',flight:1,prefs:['culture','food','craft'],jam:0,spent:0};
const KEY='aeropulse',OKEY='aeropulse_orders';
const loadPrefs=():Prefs=>{try{return {...INIT,...JSON.parse(localStorage.getItem(KEY)??'{}')}}catch{return INIT}};
const loadOrders=():Order[]=>{try{return JSON.parse(localStorage.getItem(OKEY)??'[]')}catch{return []}};
const fromRow=(r:any):Order=>({id:r.id,items:r.items,total:r.total,co2:r.co2,locker:r.locker,status:r.status,hour:r.hour});

function useStore(){
 const [p,setP]=useState(loadPrefs);
 const [orders,setOrders]=useState<Order[]>(hasSupabase?[]:loadOrders);

 useEffect(()=>{
  if(!hasSupabase){
   const c='BroadcastChannel' in window?new BroadcastChannel(OKEY):null;
   const sync=()=>setOrders(loadOrders());
   if(c)c.onmessage=sync;
   window.addEventListener('storage',sync);
   return()=>{c?.close();window.removeEventListener('storage',sync)};
  }
  const refresh=()=>supabase!.from('orders').select('*').order('created_at',{ascending:false}).then(({data})=>{if(data)setOrders(data.map(fromRow))});
  refresh();
  const ch=supabase!.channel('orders-realtime').on('postgres_changes',{event:'*',schema:'public',table:'orders'},refresh).subscribe();
  return()=>{supabase!.removeChannel(ch)};
 },[]);

 const setPrefs=(f:(p:Prefs)=>Partial<Prefs>)=>{
  const cur=loadPrefs(),next={...cur,...f(cur)};
  localStorage.setItem(KEY,JSON.stringify(next));setP(next);
 };
 const saveOrdersLocal=(list:Order[])=>{
  localStorage.setItem(OKEY,JSON.stringify(list));setOrders(list);
  if('BroadcastChannel' in window){const c=new BroadcastChannel(OKEY);c.postMessage(1);c.close()}
 };
 const order=async(ids:string[],locker:string)=>{
  const items=ids.map(i=>PRODUCTS.find(x=>x.id===i)!);
  const row:Order={id:'DN'+Date.now().toString().slice(-6),items:ids,total:items.reduce((a,x)=>a+x.price,0),co2:items.reduce((a,x)=>a+x.co2,0),locker,status:0,hour:new Date().getHours()};
  if(hasSupabase){await supabase!.from('orders').insert(row);}
  else saveOrdersLocal([row,...orders]);
 };
 const setStatus=async(id:string,status:0|1|2)=>{
  if(hasSupabase){await supabase!.from('orders').update({status}).eq('id',id);}
  else saveOrdersLocal(orders.map(o=>o.id===id?{...o,status}:o));
 };
 const reset=async()=>{
  setPrefs(()=>({...INIT,lang:p.lang}));
  if(hasSupabase){await supabase!.from('orders').delete().neq('id','');}
  else saveOrdersLocal([]);
 };

 const points=Math.max(0,orders.reduce((a,o)=>a+Math.round(o.co2/10),0)-p.spent);
 const alpha=p.jam?1.55:1.0;
 return {...p,set:setPrefs,orders,order,setStatus,points,alpha,hasSupabase,
  route:plan(FLIGHTS[p.flight].minutes,p.prefs,alpha),reset,t:(k:Key)=>tx(p.lang,T[k])};
}
const Ctx=createContext<ReturnType<typeof useStore>|null>(null);
export const AppProvider=({children}:{children:ReactNode})=><Ctx.Provider value={useStore()}>{children}</Ctx.Provider>;
export const useApp=()=>useContext(Ctx)!;
