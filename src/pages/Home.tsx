import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {FLIGHTS,type Tag} from '../data/mockData';
export default function Home(){
 const {t,set,flight,prefs}=useApp(),go=useNavigate(),[scan,setScan]=useState(false);
 const doScan=()=>{setScan(true);setTimeout(()=>{set(()=>({flight:1}));setScan(false)},1800)};
 return <><h1 className="text-3xl font-extrabold">{t('pick')}</h1>
 <div className="grid sm:grid-cols-3 gap-3">{FLIGHTS.map((f,i)=><button key={f.code} className={`card text-left ${flight===i?'!border-emerald-500 !border-4':''}`} onClick={()=>set(()=>({flight:i}))}><b className="text-2xl">{f.code}</b><p>{f.minutes/60}h transit</p></button>)}</div>
 <button className="btn" onClick={doScan}>{t('scan')}</button>
 {scan&&<div className="relative h-40 w-64 overflow-hidden rounded-xl bg-[#0B1F3A] border-4 border-emerald-400"><div className="absolute inset-x-0 h-1 bg-emerald-400 animate-bounce top-1/2"/></div>}
 <h2 className="font-bold">{t('prefs')}</h2><div className="flex flex-wrap gap-2">{(['culture','eco','food','craft'] as Tag[]).map(k=><button key={k} className={`chip ${prefs.includes(k)?'on':''}`} onClick={()=>set(p=>({prefs:p.prefs.includes(k)?p.prefs.filter(x=>x!==k):[...p.prefs,k]}))}>{t(k)}</button>)}</div>
 <button className="btn on text-lg" onClick={()=>go('/explore')}>{t('go')}</button></>;
}
