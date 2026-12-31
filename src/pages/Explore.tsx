import {useEffect,useState} from 'react';
import {useApp} from '../context/AppContext';
import {RouteMap} from '../components/RouteMap';
import {Modal} from '../components/ui';
import {RULES} from '../lib/routingEngine';
import {CHRONO_LABEL,CHRONO_EXPLAIN} from '../lib/circadianEngine';
import {VoiceBridgeModal} from '../components/VoiceBridgeModal';
import {suggest} from '../services/aiService';
import {tx} from '../lib/i18n';
import {FLIGHTS} from '../data/mockData';
import {Languages,TriangleAlert,Dna,Plane} from 'lucide-react';
const hm=(m:number)=>`+${Math.floor(m/60)}:${String(Math.round(m%60)).padStart(2,'0')}`;
export default function Explore(){
 const {t,lang,jam,set,route:r,alpha,flight,chrono}=useApp(),[open,setOpen]=useState(false),[tip,setTip]=useState(''),[voice,setVoice]=useState(false);
 const [searchDate,setSearchDate]=useState(new Date().toISOString().slice(0,10)),[passengers,setPassengers]=useState(1),[cabin,setCabin]=useState('Economy'),[roundtrip,setRoundtrip]=useState(true);
 const transit=FLIGHTS[flight].minutes,ids=r.stops.map(s=>s.id).join();
 const airport=['Sân bay Long Thành (LTH)','Long Thanh Airport (LTH)','롱탄 국제공항 (LTH)'][lang==='vi'?0:lang==='kr'?2:1];
 useEffect(()=>{let live=true;suggest(lang,r.stops).then(x=>{if(live)setTip(x)});return()=>{live=false}},[lang,ids]);
 let clock=RULES.immigration,at=0;
 const color=r.spare>=60?'bg-emerald-500':r.safe?'bg-amber-400':'bg-red-500';
 return <><div className="section-head"><div><p className="section-kicker">Lộ trình thông minh</p><h1 className="page-title">Hành trình quá cảnh Đồng Nai</h1></div><p className="page-lead">Theo dõi bay, xe và từng điểm dừng trên bản đồ vệ tinh.</p></div>
 <div className="card grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
  <label className="text-xs font-bold">Chuyến<select className="block w-full mt-1 border rounded p-2" value={flight} onChange={e=>set(()=>({flight:Number(e.target.value)}))}>{FLIGHTS.map((f,i)=><option key={f.code} value={i}>{f.code} · {f.originName[lang==='vi'?0:lang==='kr'?2:1]}</option>)}</select></label>
  <label className="text-xs font-bold">Ngày<input className="block w-full mt-1 border rounded p-2" type="date" value={searchDate} onChange={e=>setSearchDate(e.target.value)}/></label>
  <label className="text-xs font-bold">Hành khách<input className="block w-full mt-1 border rounded p-2" type="number" min="1" max="9" value={passengers} onChange={e=>setPassengers(Number(e.target.value))}/></label>
  <label className="text-xs font-bold">Hạng<select className="block w-full mt-1 border rounded p-2" value={cabin} onChange={e=>setCabin(e.target.value)}><option>Economy</option><option>Premium Economy</option><option>Business</option></select></label>
  <label className="text-xs font-bold flex gap-2 items-center"><input type="checkbox" checked={roundtrip} onChange={e=>setRoundtrip(e.target.checked)}/>Khứ hồi</label>
  <button className="btn on" onClick={()=>document.getElementById('route-map')?.scrollIntoView({behavior:'smooth'})}>Tìm / xem vé</button>
 </div>
 <div className="card boarding-ticket grid sm:grid-cols-3 gap-3 items-center"><div><p className="text-xs text-slate-500">Chi tiết vé</p><b className="text-xl mono">{FLIGHTS[flight].code}</b><p className="text-xs">{FLIGHTS[flight].airline}</p></div><div className="text-center"><b className="mono">{FLIGHTS[flight].departure}</b><p className="text-xs">{FLIGHTS[flight].originName[lang==='vi'?0:lang==='kr'?2:1]} → {airport}</p></div><div className="text-right"><b className="mono">{FLIGHTS[flight].arrival}</b><p className="text-xs">{passengers} pax · {cabin} · {roundtrip?'Khứ hồi':'Một chiều'}</p><p className="font-bold text-[#0F263D] mono">{FLIGHTS[flight].price.toLocaleString('vi-VN')} ₫</p></div></div>
 <button aria-pressed={!!jam} className={`btn w-full text-lg ${jam?'!bg-red-600':''}`} onClick={()=>set(p=>({jam:p.jam?0:1}))}>{t('jam')}: {jam?`ON (+${r.road-r.travel} ${t('min')})`:'OFF'}</button>
 {!!jam&&<div role="alert" className="card !bg-[#FFF7F7] !border-[#B91C1C]"><div className="flex items-center gap-2 text-[#B91C1C] font-bold"><TriangleAlert size={18} strokeWidth={1.75}/><span className="mono">α = {alpha}</span></div>{r.replanReason.map(x=><p key={x.stop.id}>{t('cut')} <s>{tx(lang,x.stop.name)}</s>: {t('why')} {x.needed} {t('min')}, {t('cap')} <span className="mono">{x.limit}</span></p>)}</div>}
 <div className="card"><b>{t('spare')}: {r.spare} {t('min')}</b><div className="h-4 bg-slate-200 rounded-full my-2"><div className={`h-4 rounded-full transition-all duration-700 ${color}`} style={{width:`${Math.max(0,Math.min(100,r.spare/1.8))}%`}}/></div><p>{t(r.safe?'ok':'no')}</p><p className="text-sm text-slate-600">{t('visa')}</p></div>
 <div className="card !border-[#166534]"><b className="flex items-center gap-2 text-[#166534]"><Dna size={18} strokeWidth={1.75}/>{t('chrono')}: {tx(lang,CHRONO_LABEL[chrono.mode])}</b><p className="text-sm mt-1">{tx(lang,CHRONO_EXPLAIN[chrono.mode])}</p><p className="text-xs text-slate-500 mt-1 mono">Biological hour ≈ {chrono.bioHour.toFixed(1)}h · Local hour ≈ {chrono.localHour.toFixed(1)}h (Dữ liệu mô phỏng)</p></div>
 <div className="grid lg:grid-cols-2 gap-4"><ol className="card space-y-3">{r.stops.length===0&&<li>{t('stay')}</li>}
  {r.stops.map(s=>{const leg=Math.ceil(alpha*(at?Math.abs(s.travel-at)+10:s.travel));at=s.travel;const start=clock+leg;clock=start+s.visit;return <li key={s.id} className="border-l-4 border-emerald-500 pl-3"><b>{hm(start)} – {hm(clock)}</b><p>{tx(lang,s.name)}</p><small>~{s.km} km, {s.visit} {t('min')}</small>
   {s.id==='locan'&&<button className="chip text-xs mt-1 flex items-center gap-2" onClick={()=>setVoice(true)}><Languages size={15} strokeWidth={1.75}/>{t('voiceBtn')}</button>}</li>})}
  {r.stops.length>0&&<li className="pl-4 font-bold flex items-center gap-2"><Plane size={16} strokeWidth={1.75}/><span className="mono">{hm(RULES.immigration+r.road+r.visit)} LTH</span></li>}
  {r.replanReason.map(x=><li key={x.stop.id} className="line-through text-red-500">{tx(lang,x.stop.name)}</li>)}</ol><RouteMap stops={r.stops}/></div>
 <p className="text-sm font-semibold">{t('rule')}</p><button className="btn" onClick={()=>setOpen(true)}>{t('formula')}</button>
 <div className="card"><b>{t('ai')}</b><p>{tip}</p></div>
 {open&&<Modal onClose={()=>setOpen(false)}><h2 className="font-bold">{t('formula')}</h2><p>T_available = T_transit − (T_imm + T_checkin + α·T_travel + B_safety)</p><p className="text-xl">{transit} − ({RULES.immigration} + {RULES.checkin} + {alpha}×{r.travel} + {RULES.buffer}) = <b>{transit-RULES.immigration-RULES.checkin-r.road-RULES.buffer}</b></p><p>T_visit = {r.visit}</p></Modal>}
 {voice&&<VoiceBridgeModal onClose={()=>setVoice(false)}/>}</>;
}
