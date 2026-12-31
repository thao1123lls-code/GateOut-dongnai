import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {FLIGHTS,type Tag} from '../data/mockData';
import {Clock3,ScanLine,Languages} from 'lucide-react';
const HERO={vi:['Quá cảnh trọn vẹn','giữa miền xanh','Khám phá Đồng Nai trong giờ chờ bay, vẫn kịp chuyến của bạn.','Chọn chuyến bay','chuyến bay','đặc sản OCOP','sở thích','Trạm dừng xanh sân bay Long Thành'],
 en:['Make your layover','a green escape','Explore Dong Nai between flights and still make yours.','Choose a flight','flights','OCOP products','interests','Long Thanh airport green layover'],
 kr:['환승 시간을','초록 여행으로','비행 대기 시간에 동나이를 둘러보고 제시간에 탑승하세요.','항공편 선택','항공편','OCOP 특산품','관심사','롱탄 공항 친환경 환승']};
export default function Home(){
 const {lang}=useApp();
 const {t,set,flight,prefs}=useApp(),go=useNavigate(),[scan,setScan]=useState(false);
 const doScan=()=>{setScan(true);setTimeout(()=>{set(()=>({flight:1}));setScan(false)},1800)};
 const x=HERO[lang];
 return <><section className="hero"><div className="hero-text"><p className="kicker">{x[7]}</p><h1>{x[0]}<span>{x[1]}</span></h1><p className="lead">{x[2]}</p>
  <button className="btn on mt-6" onClick={()=>document.getElementById('flights')?.scrollIntoView({behavior:'smooth'})}>{x[3]}</button>
  <div className="stats">{[[FLIGHTS.length,x[4]],[6,x[5]],[4,x[6]]].map(([n,l])=><div key={l}><b>{n}</b><small>{l}</small></div>)}</div></div></section>
  <section className="gateout-intro" aria-labelledby="gateout-intro-title">
   <div className="gateout-intro-head">
    <p className="gateout-intro-kicker mono">{t('gateoutIntroKicker')}</p>
    <h2 id="gateout-intro-title" className="page-title">{t('gateoutIntroTitle')}</h2>
    <p className="gateout-intro-text">{t('gateoutIntroText')}</p>
   </div>
   <div className="gateout-intro-grid">
    <article className="gateout-intro-card">
     <Clock3 size={24} strokeWidth={1.5} aria-hidden="true"/>
     <h3>{t('gateoutFeature1Title')}</h3>
     <p>{t('gateoutFeature1Text')}</p>
    </article>
    <article className="gateout-intro-card">
     <ScanLine size={24} strokeWidth={1.5} aria-hidden="true"/>
     <h3>{t('gateoutFeature2Title')}</h3>
     <p>{t('gateoutFeature2Text')}</p>
    </article>
    <article className="gateout-intro-card">
     <Languages size={24} strokeWidth={1.5} aria-hidden="true"/>
     <h3>{t('gateoutFeature3Title')}</h3>
     <p>{t('gateoutFeature3Text')}</p>
    </article>
   </div>
   <p className="gateout-intro-audience"><span>{t('gateoutAudienceLabel')}:</span> <b>{t('gateoutAudience')}</b> <i aria-hidden="true">·</i> <b>{t('gateoutAudienceMerchant')}</b> <i aria-hidden="true">·</i> <b>{t('gateoutAudienceAdmin')}</b></p>
  </section>
 <div className="section-head pt-6"><div><p className="section-kicker">GateOut</p><h2 id="flights" className="page-title">{t('pick')}</h2></div><p className="page-lead">Chọn chuyến bay để bản đồ nhớ điểm xuất phát và tự theo lộ trình.</p></div>
 <div className="grid sm:grid-cols-3 gap-3">{FLIGHTS.map((f,i)=><button key={f.code} className={`boarding-ticket card text-left ${flight===i?'!border-[#0F263D] !border-2':''}`} onClick={()=>set(()=>({flight:i}))}><div className="ticket-grid grid grid-cols-2 gap-3 py-3 mb-3"><b className="mono text-xl">{f.code}</b><p className="mono text-sm text-right">{f.minutes/60}h</p></div><p className="text-xs text-slate-500">{t('origin')}: {f.originName[lang==='vi'?0:lang==='en'?1:2]} (UTC{f.originTz>=0?'+':''}{f.originTz}) · <span className="mono">{f.flyHours} {t('flyHours')}</span></p></button>)}</div>
 <button className="btn" onClick={doScan}>{t('scan')}</button>
 {scan&&<div className="relative h-40 w-64 overflow-hidden rounded-lg bg-black border-4 border-emerald-400"><div className="absolute inset-x-0 h-1 bg-emerald-400 animate-bounce top-1/2"/></div>}
 <div className="section-head"><div><p className="section-kicker">Cá nhân hóa</p><h2 className="page-title">{t('prefs')}</h2></div></div><div className="flex flex-wrap gap-2">{(['culture','eco','food','craft'] as Tag[]).map(k=><button key={k} className={`chip ${prefs.includes(k)?'on':''}`} onClick={()=>set(p=>({prefs:p.prefs.includes(k)?p.prefs.filter(x=>x!==k):[...p.prefs,k]}))}>{t(k)}</button>)}</div>
 <button className="btn on text-lg" onClick={()=>go('/explore')}>{t('go')}</button></>;
}
