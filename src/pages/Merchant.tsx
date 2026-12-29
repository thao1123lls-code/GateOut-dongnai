import {useEffect,useRef,useState} from 'react';
import {Bar,BarChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {useApp} from '../context/AppContext';
import {PRODUCTS} from '../data/mockData';
import {tx} from '../lib/i18n';
export default function Merchant(){
 const {t,lang,orders,setStatus}=useApp(),[toast,setToast]=useState(false),seen=useRef(orders[0]?.id);
 useEffect(()=>{const id=orders[0]?.id;if(id===seen.current)return;seen.current=id;if(!id)return;setToast(true);const h=setTimeout(()=>setToast(false),4000);return()=>clearTimeout(h)},[orders[0]?.id]);
 const sold=orders.flatMap(o=>o.items.map(i=>PRODUCTS.find(x=>x.id===i)!));
 const coops=[...new Set(PRODUCTS.map(p=>p.coop))].map(name=>({name,v:sold.filter(x=>x.coop===name).reduce((a,x)=>a+x.price,0)}));
 const hours=[8,10,12,14,16,18,20].map((h,i)=>({name:h+'h',v:[6,11,15,13,18,12,7][i]+orders.filter(o=>o.hour>=h&&o.hour<h+2).length}));
 const kpi=[[t('orders'),orders.length],[t('revenue'),orders.reduce((a,o)=>a+o.total,0).toLocaleString('vi-VN')+' ₫'],[t('riders'),82+orders.length],[t('saved'),(orders.reduce((a,o)=>a+o.co2,0)/1000).toFixed(2)]];
 return <>{toast&&<div role="status" className="fixed top-3 right-3 z-[2000] card !bg-emerald-500 font-bold">{t('newOrder')} {orders[0]?.id}</div>}
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{kpi.map(([k,v])=><div key={k} className="card"><p className="text-sm">{k}</p><b className="text-2xl">{v}</b></div>)}</div>
 <div className="grid lg:grid-cols-2 gap-3">{([[t('byCoop'),coops,'#10B981'],[t('hours'),hours,'#0EA5E9']] as const).map(([title,data,c])=><div key={title} className="card h-72"><b>{title}</b><ResponsiveContainer height="90%"><BarChart data={data}><XAxis dataKey="name" fontSize={11}/><YAxis width={55} fontSize={11}/><Tooltip/><Bar dataKey="v" fill={c}/></BarChart></ResponsiveContainer></div>)}</div>
 <div className="card overflow-x-auto"><table className="w-full text-sm"><tbody>{orders.map(o=><tr key={o.id} className="border-b"><td className="p-2 font-bold">{o.id}</td><td>{o.items.map(i=>tx(lang,PRODUCTS.find(x=>x.id===i)!.name)).join(', ')}</td><td>{o.locker}</td><td><button className="chip" disabled={o.status===2} onClick={()=>setStatus(o.id,Math.min(2,o.status+1) as 0|1|2)}>{t(`s${o.status}`)}</button></td></tr>)}</tbody></table></div></>;
}
