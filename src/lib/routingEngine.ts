import {STOPS,type Stop,type Tag} from '../data/mockData';
import {energyBonus,type ChronoMode} from './circadianEngine';
export const RULES={immigration:45,checkin:75,buffer:40};
export interface Removed{stop:Stop;needed:number;limit:number}
// Khứ hồi tới điểm xa nhất + 10 phút cho mỗi điểm ghé thêm (ước tính mô phỏng)
const travelOf=(s:Stop[])=>s.length?2*Math.max(...s.map(x=>x.travel))+10*(s.length-1):0;
const visitOf=(s:Stop[])=>s.reduce((a,x)=>a+x.visit,0);
export function plan(transit:number,prefs:Tag[],alpha:number,chrono?:ChronoMode){
 const limit=transit-RULES.immigration-RULES.checkin-RULES.buffer;
 const need=(s:Stop[],a:number)=>Math.ceil(a*travelOf(s))+visitOf(s);
 const score=(s:Stop)=>s.tags.filter(t=>prefs.includes(t)).length*10+s.priority+(chrono?energyBonus(chrono,s.energy):0);
 let stops:Stop[]=[];
 for(const s of STOPS.filter(x=>x.tags.some(t=>prefs.includes(t))).sort((a,b)=>score(b)-score(a)))
  if(need([...stops,s],1)<=limit)stops.push(s);
 const replanReason:Removed[]=[];
 while(stops.length&&need(stops,alpha)>limit){
  const stop=[...stops].sort((a,b)=>b.travel-a.travel||score(a)-score(b))[0];
  replanReason.push({stop,needed:need(stops,alpha),limit});
  stops=stops.filter(x=>x!==stop);
 }
 stops.sort((a,b)=>a.travel-b.travel);
 const travel=travelOf(stops),road=Math.ceil(alpha*travel),visit=visitOf(stops);
 const spare=transit-RULES.immigration-RULES.checkin-road-visit;
 return {stops,replanReason,travel,road,visit,limit,spare,safe:spare>=RULES.buffer};
}
