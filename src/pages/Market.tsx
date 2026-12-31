import {useEffect,useState} from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {useApp} from '../context/AppContext';
import {PRODUCTS} from '../data/mockData';
import {Modal} from '../components/ui';
import {tx} from '../lib/i18n';
import {COUNTRIES,checkProduct,CATEGORY_LABEL,BADGE_LABEL,type Country,type Badge} from '../lib/customsRules';
import {FileText} from 'lucide-react';
import {getProfileDisplayName} from '../services/auth';
import {getCloudProducts,subscribeProducts,type CloudProduct} from '../services/dataService';
const BADGE_DOT:Record<Badge,string>={green:'bg-emerald-500',yellow:'bg-amber-400',red:'bg-red-500'};
export default function Market(){
 const {t,lang,order,orders,resetNonce,profile}=useApp();
 const [cart,setCart]=useState<string[]>([]),[qr,setQr]=useState(''),[locker,setLocker]=useState('A1'),[msg,setMsg]=useState(false);
 const [country,setCountry]=useState<Country>('KR'),[card,setCard]=useState(false);
 const [cloudProducts,setCloudProducts]=useState<CloudProduct[]>([]);
 useEffect(()=>{
  let active=true;
  const refresh=async()=>{try{
   const rows=await getCloudProducts();
   if(active)setCloudProducts(rows.filter(row=>row.in_stock!==false));
  }catch{/* Keep local demo catalog if cloud products are unavailable. */}};
  void refresh();
  const unsubscribe=subscribeProducts(()=>{void refresh()});
  return()=>{active=false;unsubscribe()};
 },[]);
 useEffect(()=>{setCart([]);setQr('');setLocker('A1');setMsg(false);setCountry('KR');setCard(false)},[resetNonce]);
 const p=PRODUCTS.find(x=>x.id===qr);
 const items=cart.flatMap(id=>{
  const local=PRODUCTS.find(x=>x.id===id);
  if(local)return [{id,price:local.price,co2:local.co2,name:tx(lang,local.name)}];
  const cloud=cloudProducts.find(x=>x.id===id);
  return cloud?[{id,price:cloud.price_vnd,co2:cloud.co2_saved_g,name:cloud.name}]:[];
 });
 const hash=(s:string)=>'0x'+[...s.repeat(4)].map(c=>c.charCodeAt(0).toString(16)).join('').slice(0,24);
 const cardLang=lang==='kr'?2:1; // thẻ khai báo song ngữ: Việt + (Anh mặc định, hoặc Hàn nếu app đang tiếng Hàn)
 const downloadCard=()=>{
  if(!items.length)return;
  const lines=items.map((x)=>{
    const local=PRODUCTS.find(p=>p.id===x.id);
    if(local){
     const chk=checkProduct(local,country);
     return `${tx('vi',local.name)} / ${tx(cardLang===2?'kr':'en',local.name)}|${tx(lang,CATEGORY_LABEL[local.category])}|${tx(lang,BADGE_LABEL[chk.badge])}|${chk.reasons.map(r=>tx('vi',r)).join('; ')}`;
    }
    return `${x.name}|Sản phẩm OCOP Đồng Nai|${tx(lang,BADGE_LABEL.green)}|Vui lòng kiểm tra quy định hải quan`;
  });
  const content=['GATEOUT ĐỒNG NAI — CUSTOMS CARD','Dữ liệu mô phỏng — không thay thế quy định chính thức','Destination: '+tx(lang,COUNTRIES.find(c=>c.code===country)!.name),...lines].join('\n');
  const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=`customs-card-${country.toLowerCase()}.txt`;a.click();URL.revokeObjectURL(url);
 };
 return <><div className="section-head"><div><p className="section-kicker">Đặc sản Đồng Nai</p><h1 className="page-title">Mua đặc sản OCOP trước giờ bay</h1></div><p className="page-lead">Thêm sản phẩm, nhận tủ Locker và truy xuất nguồn gốc bằng QR.</p></div>
 <p className="text-xs text-slate-500">Dữ liệu mô phỏng: quy tắc hải quan và hành lý mang tính minh hoạ, không thay thế quy định chính thức.</p>
 <label className="block mb-2">{t('country')}: <select className="border rounded p-1" value={country} onChange={e=>setCountry(e.target.value as Country)}>{COUNTRIES.map(c=><option key={c.code} value={c.code}>{tx(lang,c.name)}</option>)}</select></label>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{PRODUCTS.map(x=>{const chk=checkProduct(x,country);return <div key={x.id} className="card overflow-hidden p-0"><div className="h-44 bg-[#F7F8F9] overflow-hidden grid place-items-center relative">{x.image?<img src={x.image} alt={tx(lang,x.name)} loading="lazy" className="w-full h-full object-cover" onError={e=>{e.currentTarget.style.display='none'}}/>:<span className="text-sm font-bold text-[#5B6470]">Chưa có ảnh</span>}<span className={`absolute top-2 right-2 w-3.5 h-3.5 rounded-full border border-white ${BADGE_DOT[chk.badge]}`} title={tx(lang,BADGE_LABEL[chk.badge])}/></div><div className="p-4 space-y-2"><b className="text-lg">{tx(lang,x.name)}</b><p className="text-xl font-bold text-[#0F263D] mono">{x.price.toLocaleString('vi-VN')} ₫</p><p className="text-sm text-emerald-700">✓ {tx(lang,x.badge)}</p><p className={`text-xs font-bold ${chk.badge==='green'?'text-emerald-700':chk.badge==='yellow'?'text-amber-700':'text-red-600'}`}>{tx(lang,CATEGORY_LABEL[x.category])} · {tx(lang,BADGE_LABEL[chk.badge])}</p><ul className="text-xs text-slate-600 space-y-1">{chk.reasons.map((reason,i)=><li key={i}>• {tx(lang,reason)}</li>)}</ul><div className="flex gap-2"><button className="btn !bg-[#0F263D] !border-[#0F263D] !text-white" onClick={()=>{setCart([...cart,x.id]);setMsg(false)}}>{t('add')}</button><button className="chip" onClick={()=>setQr(x.id)}>{t('trace')}</button></div></div></div>})}</div>
 {cloudProducts.some(product=>!PRODUCTS.some(local=>local.id===product.id))&&<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {cloudProducts.filter(product=>!PRODUCTS.some(local=>local.id===product.id)).map(product=><div key={product.id} className="card space-y-2">
   <b className="text-lg">{product.name}</b>
   <p className="text-xs text-slate-500">{product.origin||'Sản phẩm OCOP Đồng Nai'} · {product.weight_kg?`${product.weight_kg} kg`:''}</p>
   {product.description&&<p className="text-sm text-slate-600">{product.description}</p>}
   <p className="text-xl font-bold text-[#0F263D] mono">{product.price_vnd.toLocaleString('vi-VN')} ₫</p>
   <p className={`text-xs font-bold ${product.air_ready_approved?'text-emerald-700':'text-amber-700'}`}>{product.air_ready_approved?'✓ Chuẩn bay':'Đang chờ phê duyệt'}</p>
   <button className="btn !bg-[#0F263D] !border-[#0F263D] !text-white" disabled={!product.in_stock} onClick={()=>{setCart([...cart,product.id]);setMsg(false)}}>{product.in_stock?t('add'):'Tạm hết hàng'}</button>
  </div>)}
 </div>}
 <div className="card space-y-2"><h2 className="font-bold">{t('cart')} ({cart.length})</h2>
  {items.map((x,i)=><button key={i} className="chip mr-1" onClick={()=>setCart(cart.filter((_,j)=>j!==i))}>{x.name} ✕</button>)}
  <label className="block">{t('locker')} <select className="border rounded p-1" value={locker} onChange={e=>setLocker(e.target.value)}><option value="A1">A1 (T−3h)</option><option value="B2">B2 (T−2h)</option><option value="C3">C3 (T−90′)</option></select></label>
  <p>{items.reduce((a,x)=>a+x.price,0).toLocaleString('vi-VN')} ₫, −{items.reduce((a,x)=>a+x.co2,0)} g CO₂</p>
  <div className="flex gap-2 flex-wrap">
   <button className="btn on disabled:opacity-40" disabled={!cart.length} onClick={()=>{order(cart,locker);setCart([]);setMsg(true)}}>{t('order')}</button>
   <button className="chip flex items-center gap-2 disabled:opacity-40" disabled={!cart.length} onClick={()=>setCard(true)}><FileText size={16} strokeWidth={1.75}/>{t('customsCard')}</button>
  </div>{msg&&<p role="status">{t('done')}: {orders[0]?.id}{profile&&getProfileDisplayName(profile)?` · ${getProfileDisplayName(profile)}`:''}</p>}</div>
 {p&&<Modal onClose={()=>setQr('')}><div className="boarding-ticket rounded-lg bg-white p-5 text-center"><p className="section-kicker !text-[#166534]">Truy xuất sản phẩm</p><h2 className="text-xl font-bold text-[#14171A]">{tx(lang,p.name)}</h2></div><div className="grid place-items-center rounded-lg border border-[#E5E4DF] bg-white p-5"><QRCodeSVG value={`${window.location.origin}/trace/${p.id}`} size={190} bgColor="#FFFFFF" fgColor="#0F263D" level="M"/></div><p className="text-center text-sm font-semibold text-[#0F263D]">Quét để mở trang truy xuất sản phẩm</p><div className="ticket-grid rounded-lg bg-[#F7F8F9] p-3 text-sm"><p><b>Hợp tác xã:</b> {p.coop}</p><p><b>Ngày đóng gói:</b> 27/12/2026</p><p className="break-all"><b>Mã:</b> <span className="mono">{hash(p.id)}</span></p></div></Modal>}
 {card&&<Modal onClose={()=>setCard(false)}><div className="customs-card-print p-4"><h2 className="font-bold">{t('customsCard')}</h2><p className="text-xs text-slate-500">Dữ liệu mô phỏng · {tx(lang,COUNTRIES.find(c=>c.code===country)!.name)}</p><div className="ticket-grid grid place-items-center py-3 my-3"><QRCodeSVG value={`CUSTOMS|${country}|${cart.join(',')}`} size={140}/></div>
  <table className="w-full text-xs"><tbody>{items.map((x,i)=>{const local=PRODUCTS.find(p=>p.id===x.id);const chk=local?checkProduct(local,country):null;return <tr key={i} className="border-b"><td className="py-1">{local?`${local.name[0]} / ${local.name[cardLang]}`:x.name}</td><td>{local?`${CATEGORY_LABEL[local.category][0]} / ${CATEGORY_LABEL[local.category][cardLang]}`:'OCOP Đồng Nai'}</td><td className={`font-bold ${!chk||chk.badge==='green'?'text-emerald-600':chk.badge==='yellow'?'text-amber-600':'text-red-600'}`}>{chk?`${BADGE_LABEL[chk.badge][0]} / ${BADGE_LABEL[chk.badge][cardLang]}`:'Cần kiểm tra'}</td></tr>})}</tbody></table>
  <p className="text-xs text-slate-500">{t('customsNote')}</p></div><div className="flex gap-2"><button className="btn" onClick={()=>window.print()}>{t('printCustomsCard')}</button><button className="chip" onClick={downloadCard}>{t('downloadCustomsCard')}</button></div></Modal>}
 </>;
}
