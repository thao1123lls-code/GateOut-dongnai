import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {FLIGHTS,type Tag} from '../data/mockData';
<<<<<<< HEAD
import {Modal} from '../components/ui';
=======
import {Clock3,ScanLine,Languages} from 'lucide-react';
>>>>>>> e63e8ea601f9d698d1f6e0270ec3c1b7f0fb0ff6
const HERO={vi:['Quá cảnh trọn vẹn','giữa miền xanh','Khám phá Đồng Nai trong giờ chờ bay, vẫn kịp chuyến của bạn.','Chọn chuyến bay','chuyến bay','đặc sản OCOP','sở thích','Trạm dừng xanh sân bay Long Thành'],
 en:['Make your layover','a green escape','Explore Dong Nai between flights and still make yours.','Choose a flight','flights','OCOP products','interests','Long Thanh airport green layover'],
 kr:['환승 시간을','초록 여행으로','비행 대기 시간에 동나이를 둘러보고 제시간에 탑승하세요.','항공편 선택','항공편','OCOP 특산품','관심사','롱탄 공항 친환경 환승']};
 const PLATFORM={
  vi:['Nền tảng quá cảnh xanh cho hành khách và cộng đồng Đồng Nai','GateOut kết nối chuyến bay quá cảnh với lộ trình xanh, đặc sản OCOP, kiểm tra hành lý Cabin X-Ray, truy xuất QR và sinh kế địa phương. Hành khách có thể chọn chuyến bay, xem điểm dừng, mua đặc sản, soi hành lý trước giờ bay và theo dõi nguồn gốc sản phẩm trong một trải nghiệm thống nhất.','Chuyến bay & lộ trình','Chọn chuyến bay, theo dõi thời gian an toàn và điểm dừng trên bản đồ vệ tinh.','Đặc sản & Cabin X-Ray','Mua OCOP, soi 7kg/1L/100ml, kiểm dịch đa chặng và chia ngăn Cabin/Locker.','Truy xuất & cộng đồng','QR truy xuất từng sản phẩm, hồ sơ hộ dân/HTX và hỗ trợ sinh kế địa phương.'],
  en:['A green transit platform for travelers and Dong Nai communities','GateOut connects transit flights with green itineraries, OCOP specialties, Cabin X-Ray baggage checks, QR traceability and local livelihoods. Travelers can choose flights, view stops, shop specialties, scan baggage before departure and trace product origins in one unified experience.','Flights & itineraries','Choose a flight, monitor safe timing and view stops on the satellite map.','Specialties & Cabin X-Ray','Shop OCOP, scan 7kg/1L/100ml rules, check multi-stop biosecurity and split Cabin/Locker.','Traceability & communities','QR trace for each product, merchant/cooperative profiles and local livelihood support.'],
  kr:['승객과 동나이 공동체를 위한 친환경 환승 플랫폼','GateOut은 환승 항공편을 친환경 일정, OCOP 특산품, 캐빈 X-Ray 수하물 검사, QR 이력 추적 및 지역 생계와 연결합니다. 승객은 항공편 선택, 방문지 확인, 특산품 구매, 출발 전 수하물 스캔, 원산지 추적을 하나의 경험에서 이용할 수 있습니다.','항공편 및 일정','항공편 선택, 안전 시간 확인 및 위성 지도 방문지 보기.','특산품 및 캐빈 X-Ray','OCOP 구매, 7kg/1L/100ml 검사, 다중 경유 검역 및 캐빈/Locker 분리.','이력 추적 및 공동체','상품별 QR 이력, 판매자/협동조합 프로필 및 지역 생계 지원.']
 };
export default function Home(){
 const {lang}=useApp();
 const {t,set,flight,prefs}=useApp(),go=useNavigate(),[scan,setScan]=useState(false),[booking,setBooking]=useState<number|null>(null);
 const [searchFrom,setSearchFrom]=useState('1'),[searchDate,setSearchDate]=useState(new Date().toISOString().slice(0,10)),[passengers,setPassengers]=useState(1),[cabin,setCabin]=useState('Economy'),[roundtrip,setRoundtrip]=useState(true);
 const doScan=()=>{setScan(true);setTimeout(()=>{set(()=>({flight:1}));setScan(false)},1800)};
 const x=HERO[lang==='vi'?'vi':lang==='kr'?'kr':'en'];
 const platform=PLATFORM[lang==='vi'?'vi':lang==='kr'?'kr':'en'];
 const airport=['Sân bay Long Thành (LTH)','Long Thanh Airport (LTH)','롱탄 국제공항 (LTH)'][lang==='vi'?0:lang==='kr'?2:1];
 return <><section className="hero"><div className="hero-text"><p className="kicker">{x[7]}</p><h1>{x[0]}<span>{x[1]}</span></h1><p className="lead">{x[2]}</p>
  <button className="btn on mt-6" onClick={()=>document.getElementById('flights')?.scrollIntoView({behavior:'smooth'})}>{x[3]}</button>
  <div className="stats">{[[FLIGHTS.length,x[4]],[6,x[5]],[4,x[6]]].map(([n,l])=><div key={l}><b>{n}</b><small>{l}</small></div>)}</div></div></section>
<<<<<<< HEAD
 <section className="card mt-8 mx-4 sm:mx-6 lg:mx-8 !bg-[#F7FBF9] !border-[#166534]">
  <p className="section-kicker !text-[#166534]">GateOut Đồng Nai</p>
  <h2 className="text-2xl font-bold mt-1">{platform[0]}</h2>
  <p className="mt-3 text-sm text-slate-600 leading-6">{platform[1]}</p>
  <div className="grid sm:grid-cols-3 gap-3 mt-4">
   <div className="card"><b>{platform[2]}</b><p className="text-sm text-slate-600 mt-1">{platform[3]}</p></div>
   <div className="card"><b>{platform[4]}</b><p className="text-sm text-slate-600 mt-1">{platform[5]}</p></div>
   <div className="card"><b>{platform[6]}</b><p className="text-sm text-slate-600 mt-1">{platform[7]}</p></div>
  </div>
 </section>
=======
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
>>>>>>> e63e8ea601f9d698d1f6e0270ec3c1b7f0fb0ff6
 <div className="section-head pt-6"><div><p className="section-kicker">GateOut</p><h2 id="flights" className="page-title">{t('pick')}</h2></div><p className="page-lead">Chọn chuyến bay để bản đồ nhớ điểm xuất phát và tự theo lộ trình.</p></div>
 <form className="card grid sm:grid-cols-2 lg:grid-cols-6 gap-3" onSubmit={e=>{e.preventDefault();const i=Number(searchFrom);set(()=>({flight:i}));setBooking(i);document.getElementById('flights')?.scrollIntoView({behavior:'smooth'})}}>
  <label className="text-xs font-bold">Từ<select className="block w-full mt-1 border rounded p-2" value={searchFrom} onChange={e=>setSearchFrom(e.target.value)}>{FLIGHTS.map((f,i)=><option key={f.code} value={i}>{f.originName[lang==='vi'?0:lang==='kr'?2:1]}</option>)}</select></label>
  <label className="text-xs font-bold">Đến<input className="block w-full mt-1 border rounded p-2" value={airport} disabled/></label>
  <label className="text-xs font-bold">Ngày<input className="block w-full mt-1 border rounded p-2" type="date" value={searchDate} onChange={e=>setSearchDate(e.target.value)}/></label>
  <label className="text-xs font-bold">Hành khách<input className="block w-full mt-1 border rounded p-2" type="number" min="1" max="9" value={passengers} onChange={e=>setPassengers(Number(e.target.value))}/></label>
  <label className="text-xs font-bold">Hạng<select className="block w-full mt-1 border rounded p-2" value={cabin} onChange={e=>setCabin(e.target.value)}><option>Economy</option><option>Premium Economy</option><option>Business</option></select></label>
  <div className="flex flex-col gap-2"><label className="text-xs font-bold flex gap-2 items-center"><input type="checkbox" checked={roundtrip} onChange={e=>setRoundtrip(e.target.checked)}/>Khứ hồi</label><button className="btn on" type="submit">Tìm chuyến</button></div>
 </form>
 <div className="grid sm:grid-cols-3 gap-3">{FLIGHTS.map((f,i)=><button key={f.code} className={`boarding-ticket card text-left ${flight===i?'!border-[#0F263D] !border-2':''}`} onClick={()=>{set(()=>({flight:i}));setBooking(i)}}><div className="ticket-grid grid grid-cols-2 gap-3 py-3 mb-3"><div><b className="mono text-xl">{f.code}</b><p className="text-xs text-slate-500">{f.airline}</p></div><p className="mono text-sm text-right">{f.minutes/60}h</p></div><div className="grid grid-cols-3 items-center gap-2 text-center"><div><b className="mono">{f.departure}</b><p className="text-xs">{f.originName[lang==='vi'?0:lang==='kr'?2:1]}</p></div><div className="text-xs text-slate-500">→</div><div><b className="mono">{f.arrival}</b><p className="text-xs">{airport}</p></div></div><p className="text-xs text-slate-500 mt-3">{t('origin')}: {f.originName[lang==='vi'?0:lang==='kr'?2:1]} (UTC{f.originTz>=0?'+':''}{f.originTz}) · <span className="mono">{f.flyHours} {t('flyHours')}</span></p><p className="mt-2 font-bold text-[#0F263D] mono">{f.price.toLocaleString('vi-VN')} ₫</p></button>)}</div>
 <button className="btn" onClick={doScan}>{t('scan')}</button>
 {scan&&<div className="relative h-40 w-64 overflow-hidden rounded-lg bg-black border-4 border-emerald-400"><div className="absolute inset-x-0 h-1 bg-emerald-400 animate-bounce top-1/2"/></div>}
 <div className="section-head"><div><p className="section-kicker">Cá nhân hóa</p><h2 className="page-title">{t('prefs')}</h2></div></div><div className="flex flex-wrap gap-2">{(['culture','eco','food','craft'] as Tag[]).map(k=><button key={k} className={`chip ${prefs.includes(k)?'on':''}`} onClick={()=>set(p=>({prefs:p.prefs.includes(k)?p.prefs.filter(x=>x!==k):[...p.prefs,k]}))}>{t(k)}</button>)}</div>
 <button className="btn on text-lg" onClick={()=>go('/explore')}>{t('go')}</button>
 {booking!==null&&<Modal onClose={()=>setBooking(null)}><div className="boarding-ticket p-5"><p className="section-kicker">Chi tiết vé</p><h2 className="text-2xl font-bold">{FLIGHTS[booking].airline} · {FLIGHTS[booking].code}</h2><div className="ticket-grid grid grid-cols-3 gap-3 py-4 my-3 text-center"><div><b className="mono text-xl">{FLIGHTS[booking].departure}</b><p className="text-xs">{FLIGHTS[booking].originName[lang==='vi'?0:lang==='kr'?2:1]}</p></div><div className="text-slate-500">→</div><div><b className="mono text-xl">{FLIGHTS[booking].arrival}</b><p className="text-xs">{airport}</p></div></div><p><b>Ngày:</b> {searchDate}</p><p><b>Hành khách:</b> {passengers}</p><p><b>Hạng:</b> {cabin}</p><p><b>Khứ hồi:</b> {roundtrip?'Có':'Không'}</p><p className="text-xl font-bold text-[#0F263D] mono mt-3">{FLIGHTS[booking].price.toLocaleString('vi-VN')} ₫</p><button className="btn on w-full mt-4" onClick={()=>{setBooking(null);go('/explore')}}>Xem lộ trình</button></div></Modal>}
 </>;
}
