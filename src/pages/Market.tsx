import {useState} from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {useApp} from '../context/AppContext';
import {PRODUCTS} from '../data/mockData';
import {Modal} from '../components/ui';
import {tx} from '../lib/i18n';
export default function Market(){
 const {t,lang,order,orders}=useApp();
 const [cart,setCart]=useState<string[]>([]),[qr,setQr]=useState(''),[locker,setLocker]=useState('A1'),[msg,setMsg]=useState(false);
 const p=PRODUCTS.find(x=>x.id===qr),items=cart.map(i=>PRODUCTS.find(x=>x.id===i)!);
 const hash=(s:string)=>'0x'+[...s.repeat(4)].map(c=>c.charCodeAt(0).toString(16)).join('').slice(0,24);
 return <><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{PRODUCTS.map(x=><div key={x.id} className="card space-y-2"><b>{tx(lang,x.name)}</b><p>{x.price.toLocaleString('vi-VN')} ₫</p><p className="text-sm text-emerald-700">✓ {tx(lang,x.badge)}</p><div className="flex gap-2"><button className="btn" onClick={()=>{setCart([...cart,x.id]);setMsg(false)}}>{t('add')}</button><button className="chip" onClick={()=>setQr(x.id)}>{t('trace')}</button></div></div>)}</div>
 <div className="card space-y-2"><h2 className="font-bold">{t('cart')} ({cart.length})</h2>
  {items.map((x,i)=><button key={i} className="chip mr-1" onClick={()=>setCart(cart.filter((_,j)=>j!==i))}>{tx(lang,x.name)} ✕</button>)}
  <label className="block">{t('locker')} <select className="border rounded p-1" value={locker} onChange={e=>setLocker(e.target.value)}><option value="A1">A1 (T−3h)</option><option value="B2">B2 (T−2h)</option><option value="C3">C3 (T−90′)</option></select></label>
  <p>{items.reduce((a,x)=>a+x.price,0).toLocaleString('vi-VN')} ₫, −{items.reduce((a,x)=>a+x.co2,0)} g CO₂</p>
  <button className="btn on disabled:opacity-40" disabled={!cart.length} onClick={()=>{order(cart,locker);setCart([]);setMsg(true)}}>{t('order')}</button>{msg&&<p role="status">{t('done')}: {orders[0]?.id}</p>}</div>
 {p&&<Modal onClose={()=>setQr('')}><h2 className="font-bold">{tx(lang,p.name)}</h2><QRCodeSVG value={`DEMO|${p.id}|${p.coop}|${hash(p.id)}`} size={160}/><p>{p.coop}</p><p>📦 27/12/2026</p><p className="break-all text-sm">Blockchain (demo): {hash(p.id)}</p><p className="text-sm">{t('demo')}</p></Modal>}</>;
}
