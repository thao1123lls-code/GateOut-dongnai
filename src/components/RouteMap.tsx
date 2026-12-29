import {useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {AIRPORT,type Stop} from '../data/mockData';
import {useApp} from '../context/AppContext';
import {tx} from '../lib/i18n';
export function RouteMap({stops}:{stops:Stop[]}){
 const [svg,setSvg]=useState(!navigator.onLine),el=useRef<HTMLDivElement>(null),{lang,jam}=useApp();
 const pts=[AIRPORT,...stops.map(s=>s.pos),AIRPORT],color=jam?'#EF4444':'#0EA5E9';
 useEffect(()=>{
  if(svg||!el.current)return;
  const m=L.map(el.current).fitBounds(L.latLngBounds([AIRPORT,[11.12,106.79]]));
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).on('tileerror',()=>setSvg(true)).addTo(m);
  L.polyline(pts,{color,weight:5}).addTo(m);
  pts.slice(0,-1).forEach((p,i)=>L.circleMarker(p,{radius:8,color}).bindTooltip(i?tx(lang,stops[i-1].name):'Long Thành (LTH)').addTo(m));
  return()=>{m.remove()};
 },[svg,stops.map(s=>s.id).join(),lang,jam]);
 const xy=(p:[number,number])=>[(p[1]-106.75)*1000+20,(11.15-p[0])*700+20];
 return <div className="card"><button className="chip mb-2" onClick={()=>setSvg(!svg)}>{svg?'OpenStreetMap':'SVG offline'}</button>
  {svg?<svg viewBox="0 0 440 300" className="w-full h-80 bg-sky-50 rounded"><polyline points={pts.map(p=>xy(p).join()).join(' ')} fill="none" stroke={color} strokeWidth="4"/>{pts.slice(0,-1).map((p,i)=>{const [x,y]=xy(p);return <g key={i}><circle cx={x} cy={y} r="11" fill="#0B1F3A"/><text x={x} y={y+4} textAnchor="middle" fill="#fff" fontSize="11">{i||'✈'}</text><title>{i?tx(lang,stops[i-1].name):'LTH'}</title></g>})}</svg>:<div ref={el} className="h-80 rounded"/>}</div>;
}
