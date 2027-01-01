import {useCallback,useEffect,useRef,useState} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {FLIGHTS} from '../data/mockData';
import type {L} from '../data/mockData';

const TIMER_KEY='gateout_live_gateback_v1';
const PREFS_KEY='aeropulse';
type TripTimer={flight:number;deadline:number;startedAt:number};
type TrafficState={jam:0|1;trafficAlpha:number};
const COPY={
 barLabel:['Thanh đếm ngược an toàn quay về cổng bay','Safe gate-back countdown','안전한 탑승구 복귀 카운트다운'] as L,
 status:[['AN TOÀN','SAFE','안전'],['CHÚ Ý','CAUTION','주의'],['KHẨN CẤP','URGENT','긴급']] as L[],
 timeLabel:['Quay về Nhà ga T1 trong','Return to Terminal T1 in','T1 터미널 복귀까지'] as L,
 airport:['Nhà ga T1 · Sân bay Quốc tế Long Thành','Terminal T1 · Long Thanh International Airport','롱탄 국제공항 T1 터미널'] as L,
 returnNow:['Quay về sân bay ngay','Return to the airport now','지금 공항으로 돌아가기'] as L,
 deduction:['do ùn tắc tuyến kết nối','due to route congestion','연결 도로 정체로'] as L,
 soundOn:['Âm thanh bật','Sound on','알림음 켜짐'] as L,
 soundOff:['Âm thanh tắt','Sound off','알림음 꺼짐'] as L,
};
const readTrip=():TripTimer|null=>{
 try{
  const raw=JSON.parse(localStorage.getItem(TIMER_KEY)??'null');
  if(raw&&Number.isInteger(raw.flight)&&Number.isFinite(raw.deadline)&&Number.isFinite(raw.startedAt)&&Date.now()-raw.startedAt<86400000)return raw as TripTimer;
 }catch{/* Use a fresh demo timer when saved data is unavailable. */}
 return null;
};
const writeTrip=(trip:TripTimer)=>{
 try{localStorage.setItem(TIMER_KEY,JSON.stringify(trip))}catch{/* The countdown remains available for this page session. */}
};
const createTrip=(flight:number,minutes:number):TripTimer=>{
 const now=Date.now();
 const trip={flight,deadline:now+minutes*60000,startedAt:now};
 writeTrip(trip);
 return trip;
};
const readTraffic=(fallback:TrafficState):TrafficState=>{
 try{
  const raw=JSON.parse(localStorage.getItem(PREFS_KEY)??'{}');
  return {jam:raw.jam===1?1:0,trafficAlpha:[1,1.2,1.55].includes(raw.trafficAlpha)?raw.trafficAlpha:fallback.trafficAlpha};
 }catch{return fallback}
};
const formatTime=(seconds:number)=>[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(value=>String(value).padStart(2,'0')).join(':');
const safeReturnMinutes=(flight:number,spare:number,visit:number)=>Math.max(0,Math.min(FLIGHTS[flight].minutes-160,spare+visit));

export function LiveGateBackBar(){
 const {lang,jam,trafficAlpha,flight,route}=useApp();
 const location=useLocation(),navigate=useNavigate();
 const [trip,setTrip]=useState<TripTimer>(()=>{const saved=readTrip();return saved?.flight===flight?saved:createTrip(flight,safeReturnMinutes(flight,route.spare,route.visit))});
 const [now,setNow]=useState(Date.now());
 const [soundEnabled,setSoundEnabled]=useState(false);
 const [sharedTraffic,setSharedTraffic]=useState<TrafficState>(()=>readTraffic({jam,trafficAlpha}));
 const audioRef=useRef<AudioContext|null>(null);
 const previousStatus=useRef(-1);
 const severeJam=sharedTraffic.jam===1&&sharedTraffic.trafficAlpha>=1.5;
 const congestion=sharedTraffic.jam===1||sharedTraffic.trafficAlpha>1;
 const penaltyMinutes=severeJam?35:congestion?25:0;
 const remainingSeconds=Math.max(0,Math.ceil((trip.deadline-penaltyMinutes*60000-now)/1000));
 const status=severeJam||remainingSeconds<=20?2:congestion||remainingSeconds<=3600?1:0;
 const language=lang==='vi'?0:lang==='kr'?2:1;
 const t=(value:L)=>value[language];

 useEffect(()=>{
  const saved=readTrip();
  setTrip(current=>{
   if(saved&&saved.flight===flight)return saved;
   if(current.flight===flight)return current;
   return createTrip(flight,safeReturnMinutes(flight,route.spare,route.visit));
  });
 },[flight,route.spare,route.visit]);
 useEffect(()=>{
  const interval=window.setInterval(()=>setNow(Date.now()),1000);
  return()=>window.clearInterval(interval);
 },[]);
 useEffect(()=>{
  const onStorage=(event:StorageEvent)=>{
   if(event.key===TIMER_KEY){const saved=readTrip();if(saved)setTrip(saved);return}
   if(event.key===PREFS_KEY)setSharedTraffic(readTraffic({jam,trafficAlpha}));
  };
  window.addEventListener('storage',onStorage);
  return()=>window.removeEventListener('storage',onStorage);
 },[jam,trafficAlpha]);
 useEffect(()=>{setSharedTraffic({jam,trafficAlpha})},[jam,trafficAlpha]);
 useEffect(()=>{
  if(location.pathname!=='/explore'||location.hash!=='#route-map')return;
  const frame=window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{
   const target=document.getElementById('route-map');
   if(!target)return;
   const headerHeight=document.querySelector('header')?.getBoundingClientRect().height??0;
   window.scrollTo({top:target.getBoundingClientRect().top+window.scrollY-headerHeight-12,behavior:'smooth'});
  }));
  return()=>window.cancelAnimationFrame(frame);
 },[location.pathname,location.hash]);

 const playTone=useCallback(()=>{
  try{
   const AudioContextConstructor=window.AudioContext;
   if(!AudioContextConstructor)return;
   const context=audioRef.current??new AudioContextConstructor();
   audioRef.current=context;
   void context.resume().then(()=>{
    const oscillator=context.createOscillator(),gain=context.createGain();
    oscillator.type='sine';
    oscillator.frequency.value=status===2?660:520;
    gain.gain.setValueAtTime(0.0001,context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045,context.currentTime+0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001,context.currentTime+0.24);
    oscillator.connect(gain);gain.connect(context.destination);
    oscillator.start();oscillator.stop(context.currentTime+0.25);
   }).catch(()=>{});
  }catch{/* Audio is optional and may be blocked by browser policy. */}
 },[status]);
 useEffect(()=>{
  if(previousStatus.current!==status&&status>0&&soundEnabled)playTone();
  previousStatus.current=status;
 },[status,soundEnabled,playTone]);
 useEffect(()=>()=>{if(audioRef.current)void audioRef.current.close().catch(()=>{})},[]);

 const toggleSound=()=>{
  const next=!soundEnabled;
  setSoundEnabled(next);
  if(next)playTone();
 };
 const returnToAirport=()=>navigate('/explore#route-map');

 return <div className={`live-gateback live-gateback-${status}`} role="region" aria-label={t(COPY.barLabel)}>
  <span className="gateback-status"><i aria-hidden="true"/>{t(COPY.status[status])}</span>
  <span className="gateback-clock-label">{t(COPY.timeLabel)}</span>
  <time className="gateback-time" dateTime={`PT${remainingSeconds}S`}>{formatTime(remainingSeconds)}</time>
  <span className="gateback-airport">{t(COPY.airport)}</span>
  {penaltyMinutes>0&&<span className="gateback-penalty">−{penaltyMinutes} {language===2?'분':language===1?'min':'phút'} {t(COPY.deduction)}</span>}
  <button className="gateback-return" type="button" onClick={returnToAirport}>{t(COPY.returnNow)}</button>
  <button className="gateback-sound" type="button" aria-pressed={soundEnabled} aria-label={t(soundEnabled?COPY.soundOn:COPY.soundOff)} onClick={toggleSound}>{soundEnabled?'♫':'♪'} {t(soundEnabled?COPY.soundOn:COPY.soundOff)}</button>
 </div>;
}
