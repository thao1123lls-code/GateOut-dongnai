import {useParams,Link} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {PRODUCTS} from '../data/mockData';
import {tx} from '../lib/i18n';
export default function Trace(){
 const {id}=useParams(),{lang}=useApp(),p=PRODUCTS.find(x=>x.id===id);
 const hash=(s:string)=>'0x'+[...s.repeat(4)].map(c=>c.charCodeAt(0).toString(16)).join('').slice(0,24);
 if(!p)return <div className="card"><h1 className="page-title">Không tìm thấy sản phẩm</h1><Link className="btn inline-block mt-4" to="/market">Về trang Đặc sản</Link></div>;
 return <><div className="section-head"><div><p className="section-kicker">Truy xuất nguồn gốc</p><h1 className="page-title">{tx(lang,p.name)}</h1></div><p className="page-lead">Thông tin sản phẩm được mở từ mã QR AeroPulse.</p></div>
 <div className="grid lg:grid-cols-2 gap-5"><div className="card overflow-hidden p-0">{p.image?<img src={p.image} alt={tx(lang,p.name)} className="w-full h-80 object-cover"/>:<div className="h-80 grid place-items-center bg-[#F7F8F9] text-[#5B6470] font-bold">Chưa có ảnh</div>}</div>
 <div className="card space-y-4"><p className="text-2xl font-bold text-[#0F263D] mono">{p.price.toLocaleString('vi-VN')} ₫</p><div><b>Hợp tác xã / hộ dân</b><p>{p.coop}</p></div><div><b>Ngày đóng gói</b><p>27/12/2026</p></div><div><b>Chứng nhận</b><p>{tx(lang,p.badge)}</p></div><div><b>Mã truy xuất</b><p className="break-all text-sm mono">{hash(p.id)}</p></div><Link className="btn inline-block" to="/market">Xem thêm đặc sản</Link></div></div></>;
}
