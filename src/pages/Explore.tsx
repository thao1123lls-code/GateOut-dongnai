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
 const transit=FLIGHTS[flight].minutes,ids=r.stops.map(s=>s.id).join();
 useEffect(()=>{let live=true;suggest(lang,r.stops).then(x=>{if(live)setTip(x)});return()=>{live=false}},[lang,ids]);
 let clock=RULES.immigration,at=0;
 const color=r.spare>=60?'bg-emerald-500':r.safe?'bg-amber-400':'bg-red-500';
 return <><div className="section-head"><div><p className="section-kicker">Lộ trình thông minh</p><h1 className="page-title">Hành trình quá cảnh Đồng Nai</h1></div><p className="page-lead">Theo dõi bay, xe và từng điểm dừng trên bản đồ vệ tinh.</p></div>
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
