/*
From Uiverse.io by Yaya12085 - https://uiverse.io/Yaya12085/silent-liger-85
MIT License, Copyright (c) Yaya12085 (Yaya Mohamed)
Adapted as a scoped React transport radio form.
*/
import {useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {Plane} from 'lucide-react';
import {AIRPORT,FLIGHTS,type Stop} from '../data/mockData';
import {useApp} from '../context/AppContext';
import {tx} from '../lib/i18n';

const xy=(p:[number,number])=>[(p[1]-106.75)*1000+20,(11.15-p[0])*700+20] as [number,number];
export function RouteMap({stops}:{stops:Stop[]}){
 const {lang,jam,flight}=useApp(),[follow,setFollow]=useState(false),[active,setActive]=useState(0),[offline,setOffline]=useState(false);
 const [mode,setMode]=useState<'flight'|'car'|'motorbike'|'bicycle'>('flight');
 const el=useRef<HTMLDivElement>(null),mapRef=useRef<L.Map|null>(null),flightLine=useRef<L.Polyline|null>(null),routeLines=useRef<L.Polyline[]>([]);
 const origin=FLIGHTS[flight].origin,originName=tx(lang,FLIGHTS[flight].originName);
 const route=[AIRPORT,...stops.map(s=>s.pos),AIRPORT],routeSegments=route.slice(0,-1).map((p,i)=>[p,route[i+1]] as [[number,number],[number,number]]);
 const segmentCount=Math.max(1,routeSegments.length),vehicleIcon=mode==='motorbike'?'Motorbike':mode==='bicycle'?'Bicycle':'Car',current=active===0?`Flight ${originName} → LTH`:active<=routeSegments.length?`${vehicleIcon} ${active===1?'LTH':tx(lang,stops[active-2].name)} → ${active===routeSegments.length?'LTH':tx(lang,stops[active-1].name)}`:'';
 const labels={
  vi:{flight:'Máy bay',car:'Ô tô',motorbike:'Xe máy',bicycle:'Xe đạp',follow:'Theo lộ trình',stop:'Dừng',transport:'Chọn phương tiện'},
  en:{flight:'Plane',car:'Car',motorbike:'Motorbike',bicycle:'Bicycle',follow:'Follow route',stop:'Stop',transport:'Choose transport'},
  kr:{flight:'항공편',car:'자동차',motorbike:'오토바이',bicycle:'자전거',follow:'경로 따라가기',stop:'정지',transport:'이동수단 선택'}
 }[lang==='vi'?'vi':lang==='kr'?'kr':'en'];

 useEffect(()=>{
  if(!el.current||offline)return;
  const map=L.map(el.current,{zoomControl:true,attributionControl:false}).setView([10.9,107],8);
  map.attributionControl?.remove();
  mapRef.current=map;
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{
   attribution:'© Esri — Source: Esri, Maxar, Earthstar Geographics',
   maxZoom:19
  }).on('tileerror',()=>setOffline(true)).addTo(map);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{
   attribution:'© Esri',
   maxZoom:19,
   pane:'shadowPane'
  }).addTo(map);
  return()=>{map.remove();mapRef.current=null};
 },[offline]);

 useEffect(()=>{
  const map=mapRef.current;if(!map)return;
  routeLines.current.forEach(x=>x.remove());routeLines.current=[];
  flightLine.current?.remove();
  const flightPath=L.polyline([origin,AIRPORT],{color:'#0F263D',weight:3,dashArray:'8 8'}).addTo(map);flightLine.current=flightPath;
  routeSegments.forEach((seg,i)=>routeLines.current.push(L.polyline(seg,{color:i===active-1?'#166534':'#7A8798',weight:i===active-1?5:3,dashArray:i===active-1?'':'3 5'}).addTo(map)));
  route.slice(0,-1).forEach((p,i)=>L.circleMarker(p,{radius:i===0?9:7,color:'#0F263D',fillColor:i===0?'#FFFFFF':'#166534',fillOpacity:1,weight:2}).bindTooltip(i===0?'Long Thành (LTH)':tx(lang,stops[i-1].name)).addTo(map));
  if(active===0)map.fitBounds(L.latLngBounds([origin,AIRPORT]),{padding:[45,45],maxZoom:5});
  else if(routeSegments[active-1])map.fitBounds(L.latLngBounds(routeSegments[active-1]),{padding:[70,70],maxZoom:15});
 },[active,flight,stops.map(s=>s.id).join(),lang,jam,offline]);

 useEffect(()=>{setActive(0);setFollow(false);setMode('flight')},[flight,stops.map(s=>s.id).join()]);
 useEffect(()=>{if(!follow)return;const id=setInterval(()=>setActive(x=>(x+1)% (segmentCount+1)),1400);return()=>clearInterval(id)},[follow,segmentCount]);

 const selectMode=(value:'flight'|'car'|'motorbike'|'bicycle')=>{setMode(value);setFollow(false);setActive(value==='flight'?0:1)};
 const routeSegmentsFallback=routeSegments.map(seg=>[xy(seg[0]),xy(seg[1])] as [[number,number],[number,number]]);
 return <div id="route-map" className="card">
  <div className="flex flex-wrap items-end gap-3 mb-3">
   <fieldset className="transport-radio">
    <legend className="sr-only">{labels.transport}</legend>
    <label><input checked={mode==='flight'} onChange={()=>selectMode('flight')} type="radio" name="transport" className="transport-radio-input"/><span className="transport-radio-tile"><span className="transport-radio-icon"><Plane size={26}/></span><span className="transport-radio-label">{labels.flight}</span></span></label>
    <label><input checked={mode==='car'} disabled={stops.length===0} onChange={()=>selectMode('car')} type="radio" name="transport" className="transport-radio-input"/><span className="transport-radio-tile"><span className="transport-radio-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 17h14l-1.5-6h-11z"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M7 11l2-4h6l2 4"/></svg></span><span className="transport-radio-label">{labels.car}</span></span></label>
    <label><input checked={mode==='motorbike'} disabled={stops.length===0} onChange={()=>selectMode('motorbike')} type="radio" name="transport" className="transport-radio-input"/><span className="transport-radio-tile"><span className="transport-radio-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="M8 17l3-7h4l4 7M11 10l-2-3H7M14 10l2-3h2M8 17h8"/></svg></span><span className="transport-radio-label">{labels.motorbike}</span></span></label>
    <label><input checked={mode==='bicycle'} disabled={stops.length===0} onChange={()=>selectMode('bicycle')} type="radio" name="transport" className="transport-radio-input"/><span className="transport-radio-tile"><span className="transport-radio-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="M5 17l4-7 4 7H5l5-7h4l5 7M9 10h6"/></svg></span><span className="transport-radio-label">{labels.bicycle}</span></span></label>
   </fieldset>
   <button className={`chip ${follow?'on':''}`} onClick={()=>{setActive(0);setFollow(!follow)}}>{follow?`⏸ ${labels.stop}`:`▶ ${labels.follow}`}</button>
  </div>
  <p className="text-sm font-semibold mb-3 text-[#0F263D] mono">{current}</p>
  {offline?<svg viewBox="0 0 440 300" className="w-full h-80 bg-white rounded-lg border border-[#E5E4DF]" aria-label="Bản đồ địa phương offline">
   <rect width="440" height="300" fill="#fff"/><path d="M20 250C75 225 70 170 115 150S195 130 225 95S290 55 350 35" fill="none" stroke="#E5E4DF" strokeWidth="12" strokeLinecap="round"/>
   {routeSegmentsFallback.map((seg,i)=><line key={i} x1={seg[0][0]} y1={seg[0][1]} x2={seg[1][0]} y2={seg[1][1]} stroke={active===i+1?'#166534':'#7A8798'} strokeWidth={active===i+1?5:3}/>)}
   {route.slice(0,-1).map((p,i)=>{const [x,y]=xy(p);return <g key={i}><circle cx={x} cy={y} r="9" fill="#0F263D"/><text x={x} y={y+4} textAnchor="middle" fill="#fff" fontSize="10">{i===0?'A':i}</text></g>})}
   {active>0&&routeSegmentsFallback[active-1]&&<text x={(routeSegmentsFallback[active-1][0][0]+routeSegmentsFallback[active-1][1][0])/2} y={(routeSegmentsFallback[active-1][0][1]+routeSegmentsFallback[active-1][1][1])/2-10} textAnchor="middle" fill="#0F263D" fontSize="12" fontFamily="JetBrains Mono">{vehicleIcon}</text>}
  </svg>:<div ref={el} className="route-map h-80 rounded-lg border border-[#E5E4DF]"/>}
 </div>;
}
