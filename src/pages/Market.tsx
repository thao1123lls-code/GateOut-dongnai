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
 return <><div className="section-head"><div><p className="section-kicker">Đặc sản Đồng Nai</p><h1 className="page-title">Mua đặc sản OCOP trước giờ bay</h1></div><p className="page-lead">Thêm sản phẩm, nhận tủ Locker và truy xuất nguồn gốc bằng QR.</p></div>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{PRODUCTS.map(x=><div key={x.id} className="card overflow-hidden p-0"><div className="h-44 bg-[#FFF7FC] overflow-hidden grid place-items-center">{x.image?<img src={x.image} alt={tx(lang,x.name)} loading="lazy" className="w-full h-full object-cover" onError={e=>{e.currentTarget.style.display='none'}}/>:<span className="text-sm font-bold text-[#7A4F70]">Chưa có ảnh</span>}</div><div className="p-4 space-y-3"><b className="text-lg">{tx(lang,x.name)}</b><p className="text-xl font-extrabold text-[#7A235F]">{x.price.toLocaleString('vi-VN')} ₫</p><p className="text-sm text-emerald-700">✓ {tx(lang,x.badge)}</p><div className="flex gap-2"><button className="btn !bg-[#FFC1FF] !border-[#FFAAED] !text-[#5A234F] hover:!bg-[#FFAAED]" onClick={()=>{setCart([...cart,x.id]);setMsg(false)}}>{t('add')}</button><button className="chip" onClick={()=>setQr(x.id)}>{t('trace')}</button></div></div></div>)}</div>
 <div className="card space-y-2"><h2 className="font-bold">{t('cart')} ({cart.length})</h2>
  {items.map((x,i)=><button key={i} className="chip mr-1" onClick={()=>setCart(cart.filter((_,j)=>j!==i))}>{tx(lang,x.name)} ✕</button>)}
  <label className="block">{t('locker')} <select className="border rounded p-1" value={locker} onChange={e=>setLocker(e.target.value)}><option value="A1">A1 (T−3h)</option><option value="B2">B2 (T−2h)</option><option value="C3">C3 (T−90′)</option></select></label>
  <p>{items.reduce((a,x)=>a+x.price,0).toLocaleString('vi-VN')} ₫, −{items.reduce((a,x)=>a+x.co2,0)} g CO₂</p>
  <button className="btn on disabled:opacity-40" disabled={!cart.length} onClick={()=>{order(cart,locker);setCart([]);setMsg(true)}}>{t('order')}</button>{msg&&<p role="status">{t('done')}: {orders[0]?.id}</p>}</div>
 {p&&<Modal onClose={()=>setQr('')}><div className="rounded-lg bg-gradient-to-r from-[#FF92D7] via-[#FFAAED] to-[#FFC1FF] p-5 text-center"><p className="section-kicker !text-[#5A234F]">Truy xuất sản phẩm</p><h2 className="text-xl font-extrabold text-[#5A234F]">{tx(lang,p.name)}</h2></div><div className="grid place-items-center rounded-lg border border-[#FFC1FF] bg-white p-5"><QRCodeSVG value={`${window.location.origin}/trace/${p.id}`} size={190} bgColor="#FFFFFF" fgColor="#5A234F" level="M"/></div><p className="text-center text-sm font-semibold text-[#7A235F]">Quét để mở trang truy xuất sản phẩm</p><div className="rounded-lg bg-[#FFF7FC] p-3 text-sm"><p><b>Hợp tác xã:</b> {p.coop}</p><p><b>Ngày đóng gói:</b> 27/12/2026</p><p className="break-all"><b>Mã:</b> {hash(p.id)}</p></div></Modal>}</>;
}
