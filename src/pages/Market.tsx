import {useState} from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {useApp} from '../context/AppContext';
import {PRODUCTS} from '../data/mockData';
import {Modal} from '../components/ui';
import {tx} from '../lib/i18n';
import {COUNTRIES,checkProduct,CATEGORY_LABEL,BADGE_LABEL,type Country,type Badge} from '../lib/customsRules';
const BADGE_DOT:Record<Badge,string>={green:'bg-emerald-500',yellow:'bg-amber-400',red:'bg-red-500'};
export default function Market(){
 const {t,lang,order,orders}=useApp();
 const [cart,setCart]=useState<string[]>([]),[qr,setQr]=useState(''),[locker,setLocker]=useState('A1'),[msg,setMsg]=useState(false);
 const [country,setCountry]=useState<Country>('KR'),[card,setCard]=useState(false);
 const p=PRODUCTS.find(x=>x.id===qr),items=cart.map(i=>PRODUCTS.find(x=>x.id===i)!);
 const hash=(s:string)=>'0x'+[...s.repeat(4)].map(c=>c.charCodeAt(0).toString(16)).join('').slice(0,24);
 const cardLang=lang==='kr'?2:1; // thẻ khai báo song ngữ: Việt + (Anh mặc định, hoặc Hàn nếu app đang tiếng Hàn)
 return <>
 <label className="block mb-2">{t('country')}: <select className="border rounded p-1" value={country} onChange={e=>setCountry(e.target.value as Country)}>{COUNTRIES.map(c=><option key={c.code} value={c.code}>{tx(lang,c.name)}</option>)}</select></label>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{PRODUCTS.map(x=>{const chk=checkProduct(x,country);return <div key={x.id} className="card space-y-2">
  <div className="flex justify-between items-start"><b>{tx(lang,x.name)}</b><span className={`w-3 h-3 rounded-full mt-1 ${BADGE_DOT[chk.badge]}`} title={tx(lang,BADGE_LABEL[chk.badge])}/></div>
  <p>{x.price.toLocaleString('vi-VN')} ₫</p><p className="text-sm text-emerald-700">✓ {tx(lang,x.badge)}</p>
  <p className="text-xs text-slate-500">{tx(lang,CATEGORY_LABEL[x.category])} · {tx(lang,BADGE_LABEL[chk.badge])}</p>
  <div className="flex gap-2"><button className="btn" onClick={()=>{setCart([...cart,x.id]);setMsg(false)}}>{t('add')}</button><button className="chip" onClick={()=>setQr(x.id)}>{t('trace')}</button></div>
 </div>})}</div>
 <div className="card space-y-2"><h2 className="font-bold">{t('cart')} ({cart.length})</h2>
  {items.map((x,i)=><button key={i} className="chip mr-1" onClick={()=>setCart(cart.filter((_,j)=>j!==i))}>{tx(lang,x.name)} ✕</button>)}
  <label className="block">{t('locker')} <select className="border rounded p-1" value={locker} onChange={e=>setLocker(e.target.value)}><option value="A1">A1 (T−3h)</option><option value="B2">B2 (T−2h)</option><option value="C3">C3 (T−90′)</option></select></label>
  <p>{items.reduce((a,x)=>a+x.price,0).toLocaleString('vi-VN')} ₫, −{items.reduce((a,x)=>a+x.co2,0)} g CO₂</p>
  <div className="flex gap-2 flex-wrap">
   <button className="btn on disabled:opacity-40" disabled={!cart.length} onClick={()=>{order(cart,locker);setCart([]);setMsg(true)}}>{t('order')}</button>
   <button className="chip disabled:opacity-40" disabled={!cart.length} onClick={()=>setCard(true)}>📋 {t('customsCard')}</button>
  </div>{msg&&<p role="status">{t('done')}: {orders[0]?.id}</p>}</div>
 {p&&<Modal onClose={()=>setQr('')}><h2 className="font-bold">{tx(lang,p.name)}</h2><QRCodeSVG value={`AP|${p.id}|${p.coop}|${hash(p.id)}`} size={160}/><p>{p.coop}</p><p>📦 27/12/2026</p><p className="break-all text-sm">ID: {hash(p.id)}</p></Modal>}
 {card&&<Modal onClose={()=>setCard(false)}><h2 className="font-bold">{t('customsCard')}</h2><QRCodeSVG value={`CUSTOMS|${country}|${cart.join(',')}`} size={140}/>
  <table className="w-full text-xs"><tbody>{items.map((x,i)=>{const chk=checkProduct(x,country);return <tr key={i} className="border-b"><td className="py-1">{x.name[0]} / {x.name[cardLang]}</td><td>{CATEGORY_LABEL[x.category][0]} / {CATEGORY_LABEL[x.category][cardLang]}</td><td className={`font-bold ${chk.badge==='green'?'text-emerald-600':chk.badge==='yellow'?'text-amber-600':'text-red-600'}`}>{BADGE_LABEL[chk.badge][0]} / {BADGE_LABEL[chk.badge][cardLang]}</td></tr>})}</tbody></table>
  <p className="text-xs text-slate-500">{t('customsNote')}</p></Modal>}
 </>;
}
