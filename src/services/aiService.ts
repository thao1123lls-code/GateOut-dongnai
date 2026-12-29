import type {Lang} from '../lib/i18n';
import type {Stop} from '../data/mockData';
import {tx} from '../lib/i18n';
const local=(l:Lang,s:Stop[])=>s.length?tx(l,['Hợp sở thích của bạn: ','Matched to your interests: ','관심사 맞춤: '])+s.map(x=>tx(l,x.name)).join(', '):'';
export async function suggest(l:Lang,s:Stop[]):Promise<string>{
 const key=import.meta.env.VITE_GEMINI_API_KEY as string|undefined;
 if(!key||!s.length)return local(l,s);
 try{
  // Chỉ dùng cho demo: khóa VITE_ lộ ra phía client, bản thật cần proxy máy chủ
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${import.meta.env.VITE_GEMINI_MODEL??'gemini-2.5-flash'}:generateContent?key=${key}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:`In language "${l}", 2 sentences recommending only these stops, no times: ${s.map(x=>x.name[1]).join(', ')}`}]}]})});
  const d=await r.json();
  return d.candidates?.[0]?.content?.parts?.[0]?.text??local(l,s);
 }catch{return local(l,s)}
}
