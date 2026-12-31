import {useEffect,useState} from 'react';
import {Bar,BarChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {useApp} from '../context/AppContext';
import {PRODUCTS} from '../data/mockData';
import {simulate,CLUSTERS} from '../lib/spilloverModel';
import {tx} from '../lib/i18n';
import {getCloudOrders,subscribeOrders,getCloudProducts,subscribeProducts,updateProductApproval,updateSystemConfig} from '../services/dataService';

export default function Admin(){
 const {t,lang,trafficAlpha,set,liveSupabase,effectiveRole,reset}=useApp();
 const [retention,setRetention]=useState(4),[spend,setSpend]=useState(70);
 const [approved,setApproved]=useState<Record<string,boolean>>(()=>Object.fromEntries(PRODUCTS.map(p=>[p.id,true])));
 const [cloudCount,setCloudCount]=useState<number|null>(null);
 const [error,setError]=useState('');
 useEffect(()=>{
  if(!liveSupabase||effectiveRole!=='admin')return;
  let active=true;
  const refresh=async()=>{try{const [orders,products]=await Promise.all([getCloudOrders(),getCloudProducts()]);if(!active)return;setCloudCount(orders.length);setApproved(Object.fromEntries(PRODUCTS.map(p=>[p.id,products.find(x=>x.id===p.id)?.air_ready_approved??true])));setError('')}catch(cause){if(active)setError(cause instanceof Error?cause.message:'Không thể đồng bộ dữ liệu quản trị.')}};
  void refresh();
  const unsubOrders=subscribeOrders(()=>{void refresh()});
  const unsubProducts=subscribeProducts(()=>{void refresh()});
  return()=>{active=false;unsubOrders();unsubProducts()};
 },[liveSupabase,effectiveRole]);
 const r=simulate(retention,spend);
 const alphaOptions=[{value:1,label:'Bình thường'}, {value:1.2,label:'Đông nhẹ'}, {value:1.55,label:'Kẹt xe'}];
 return <>
  <div className="section-head"><div><p className="section-kicker">Ban Điều hành</p><h1 className="page-title">Trung tâm điều phối Đô thị Sân bay</h1></div><p className="page-lead">Điều phối mô phỏng, duyệt OCOP và theo dõi lan tỏa kinh tế.</p></div>
  <p className="text-xs text-slate-500">Dữ liệu mô phỏng · Chỉ dành cho vai trò Quản trị Đô thị</p>
  {error&&<p role="alert" className="card !border-red-300 !bg-red-50 text-sm text-red-800">{error}</p>}
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
   {[[t('customers'),r.customers],[t('revenue'),'$'+r.revenueUSD.toLocaleString('en-US')],[t('households'),r.households],[t('saved'),r.co2kg+' kg']].map(([k,v])=><div key={k} className="card"><p className="text-sm">{k}</p><b className="text-xl">{v}</b></div>)}
   {cloudCount!==null&&<div className="card"><p className="text-sm">Đơn realtime Supabase</p><b className="text-xl">{cloudCount}</b></div>}
  </div>
  <div className="grid lg:grid-cols-2 gap-4">
   <div className="card space-y-4">
    <h2 className="font-bold">Mô phỏng lan tỏa kinh tế</h2>
    <label className="block">Tỷ lệ giữ chân <b>{retention}%</b><input type="range" min={1} max={10} value={retention} onChange={e=>setRetention(+e.target.value)} className="w-full"/></label>
    <label className="block">Chi tiêu trung bình <b>${spend}</b><input type="range" min={35} max={120} value={spend} onChange={e=>setSpend(+e.target.value)} className="w-full"/></label>
    <div className="h-72"><ResponsiveContainer width="100%" height="90%"><BarChart data={r.byCluster.map(c=>({name:tx(lang,c.name),value:c.value}))}><XAxis dataKey="name" fontSize={11}/><YAxis width={55} fontSize={11}/><Tooltip formatter={(v:number)=>'$'+v.toLocaleString('en-US')}/><Bar dataKey="value" fill="#E3B968"/></BarChart></ResponsiveContainer></div>
   </div>
   <div className="card space-y-3">
    <h2 className="font-bold">Điều phối hệ số kẹt xe α toàn tuyến</h2>
    <p className="text-sm text-slate-600">Giá trị hiện hành: <b>{trafficAlpha}</b></p>
    <div className="flex flex-wrap gap-2">{alphaOptions.map(option=><button key={option.value} className={`chip ${trafficAlpha===option.value?'on':''}`} onClick={()=>{
     set(p=>({trafficAlpha:option.value,jam:option.value===1.55?1:0}));
     if(liveSupabase&&effectiveRole==='admin')void updateSystemConfig(option.value,option.value===1.55,'Kích hoạt sự cố kẹt xe cao tốc (+35 phút)').then(()=>setError('')).catch(cause=>setError(cause instanceof Error?cause.message:'Không thể cập nhật hệ số giao thông.'));
    }}>{option.label} · α {option.value}</button>)}</div>
    <p className="text-xs text-slate-500">Cập nhật trực tiếp hệ số giao thông cho lộ trình an toàn. Đây là điều phối mô phỏng.</p>
   </div>
  </div>
  <div className="flex gap-2"><button className="chip" disabled={effectiveRole!=='admin'} onClick={()=>void reset()}>Reset dữ liệu demo</button></div>
  <div className="card overflow-x-auto">
   <h2 className="font-bold mb-3">Duyệt sản phẩm OCOP chuẩn Air-Ready</h2>
   <table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="p-2">Sản phẩm</th><th>Cộng đồng</th><th>Trạng thái</th><th>Phê duyệt</th></tr></thead><tbody>{PRODUCTS.map(p=><tr key={p.id} className="border-b"><td className="p-2">{tx(lang,p.name)}</td><td>{p.coop}</td><td><span className={approved[p.id]?'text-emerald-700':'text-amber-700'}>{approved[p.id]?'Chuẩn Air-Ready':'Chờ duyệt'}</span></td><td><button className="chip" onClick={()=>{const next=!approved[p.id];setApproved(v=>({...v,[p.id]:next}));if(liveSupabase&&effectiveRole==='admin')void updateProductApproval(p.id,next).then(()=>setError('')).catch(cause=>setError(cause instanceof Error?cause.message:'Không thể cập nhật phê duyệt sản phẩm.'))}}>{approved[p.id]?'Thu hồi':'Duyệt'}</button></td></tr>)}</tbody></table>
  </div>
 </>;
}
