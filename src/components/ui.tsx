import type {ReactNode} from 'react';
import {NavLink,useNavigate,useLocation} from 'react-router-dom';
import {useState} from 'react';
import {Plane,Map,ShoppingBag,Store,Wallet,MapPin,Phone,Facebook,Globe} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {DEMO_ROLES,ROLE_PERMISSIONS,type DemoRole} from '../lib/rbac';
export const Modal=({children,onClose}:{children:ReactNode;onClose:()=>void})=>{const {t}=useApp();return <div className="fixed inset-0 z-[2000] bg-[#5A234F]/45 grid place-items-center p-4"><div className="card w-full max-w-md space-y-3">{children}<button className="btn" onClick={onClose}>{t('close')}</button></div></div>};
export const Logo=()=> <NavLink to="/" aria-label="AeroPulse Đồng Nai" className="flex items-center gap-2 mr-auto shrink-0">
 <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
  <rect x="2" y="2" width="44" height="44" rx="10" fill="#fff" stroke="#FF92D7" strokeWidth="2"/>
  <path d="M7 29h8l4-9 5 18 6-13 4 4h7" fill="none" stroke="#FF92D7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M20 20l19-7-7 10 8 3-2 3-10-2-6 7-3-1 4-8-7-2z" fill="#FFAAED"/>
  <circle cx="39" cy="8" r="2.2" fill="#FFC1FF"/>
 </svg>
 <span className="hidden sm:inline text-lg font-extrabold tracking-tight whitespace-nowrap text-[#B52E8C]">AeroPulse <span className="text-[#7A235F]">Đồng Nai</span></span>
</NavLink>;
const Footer=()=>{
 const {t}=useApp();
 const [tech,setTech]=useState(false);
 return <footer className="mt-12 pb-20 md:pb-0 border-t border-[#FFC1FF] bg-white">
  <div className="max-w-7xl mx-auto px-5 py-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
   <div><Logo/><p className="mt-3 text-xs text-[#7A4F70] leading-5">AeroPulse Đồng Nai — lộ trình quá cảnh xanh, đặc sản OCOP và truy xuất nguồn gốc.</p><div className="flex gap-2 mt-3"><a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="btn !p-2"><Facebook size={16}/></a><a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="btn !p-2"><Globe size={16}/></a></div></div>
   <div><h3 className="text-sm font-extrabold mb-2">{t('market')}</h3><div className="space-y-1 text-xs text-[#7A4F70]"><NavLink className="block hover:text-[#B52E8C]" to="/market">Đặc sản OCOP</NavLink><NavLink className="block hover:text-[#B52E8C]" to="/market">Mứt & trà bưởi</NavLink><NavLink className="block hover:text-[#B52E8C]" to="/market">Gốm & thủ công</NavLink><NavLink className="block hover:text-[#B52E8C]" to="/market">Hạt điều Đồng Nai</NavLink></div></div>
   <div><h3 className="text-sm font-extrabold mb-2">Hỗ trợ</h3><div className="space-y-1 text-xs text-[#7A4F70]"><NavLink className="block hover:text-[#B52E8C]" to="/explore">Hướng dẫn lộ trình</NavLink><NavLink className="block hover:text-[#B52E8C]" to="/explore">Tra cứu hồ sơ</NavLink><NavLink className="block hover:text-[#B52E8C]" to="/merchant">Câu hỏi thường gặp</NavLink></div></div>
   <div><h3 className="text-sm font-extrabold mb-2">Văn phòng quản lý</h3><div className="space-y-2 text-xs text-[#7A4F70]"><p className="flex gap-2"><MapPin size={16} className="shrink-0 text-[#B52E8C]"/>34 Cách Mạng Tháng Tám, Quyết Thắng, TP. Biên Hòa, Đồng Nai.</p><p className="flex gap-2"><Phone size={16} className="shrink-0 text-[#B52E8C]"/>Hotline: 0251 3822 557</p></div></div>
  </div>
  <div className="border-t border-[#FFC1FF]"><div className="max-w-7xl mx-auto px-5 py-3 flex flex-wrap gap-2 justify-between text-[11px] text-[#7A4F70]"><span>© 2026 AeroPulse Đồng Nai.</span><div className="flex gap-3"><button className="underline" onClick={()=>setTech(true)}>Minh bạch Công nghệ & AI</button><a href="#privacy">Chính sách bảo mật</a><a href="#terms">Điều khoản</a></div></div></div>
  {tech&&<Modal onClose={()=>setTech(false)}><h2 className="text-xl font-bold">Minh bạch Công nghệ & Phạm vi AI</h2><div className="space-y-2 text-sm"><p><b>Tự lập trình:</b> routingEngine, circadianEngine, customsRules và rbac chạy hoàn toàn trên trình duyệt bằng quy tắc có thể giải thích.</p><p><b>Dữ liệu mô phỏng:</b> chuyến bay, khách quá cảnh, doanh thu, CO₂, trạng thái đơn hàng và sản phẩm OCOP dùng để minh hoạ sân khấu.</p><p><b>AI:</b> chỉ hỗ trợ gợi ý cá nhân hóa; AI không quyết định an toàn chuyến bay. Khi thiếu API hoặc mạng, hệ thống dùng fallback cục bộ.</p><p><b>Bảo mật:</b> RBAC demo điều khiển giao diện; triển khai production cần xác thực máy chủ và RLS trên cơ sở dữ liệu.</p></div></Modal>}
 </footer>;
};
export function Shell({children}:{children:ReactNode}){
 const {t,lang,set,points,order,reset,demoRole,effectiveRole,setDemoRole,liveSupabase,roleError}=useApp(),go=useNavigate(),home=useLocation().pathname==='/';
 const [wallet,setWallet]=useState(false),[bar,setBar]=useState(false),[matrix,setMatrix]=useState(false);
 const passengerNav=[['/','home',Plane],['/explore','explore',Map],['/market','market',ShoppingBag]] as const;
 const merchantNav=[['/merchant','merchant',Store]] as const;
 const adminNav=[['/admin','admin',Store]] as const;
 const nav=effectiveRole==='merchant'?merchantNav:effectiveRole==='admin'?adminNav:passengerNav;
 const demo:[string,()=>void][]=[['1. 6h',()=>{set(()=>({flight:1,jam:0,prefs:['culture','food','craft']}));go('/explore')}],['2. '+t('jam'),()=>{set(()=>({jam:1}));go('/explore')}],['3. OCOP',()=>{order(['mut','dieu'],'A1');go('/market')}],['4. Merchant',()=>{window.open('/merchant','_blank')}]];
 if(!liveSupabase||effectiveRole==='admin')demo.push([t('reset'),()=>{void reset();go('/')}]);
 return <div className="min-h-screen flex flex-col">
  <header className={`text-[#5A234F] flex flex-wrap items-center gap-2 sm:gap-3 p-3 md:px-12 ${home?'absolute inset-x-0 top-0 z-[2000] md:py-5':'sticky top-0 z-[2000] bg-white/95 backdrop-blur border-b border-[#FFC1FF]'}`}><Logo/>
   <nav className={`nav-safe fixed bottom-0 inset-x-0 z-[1000] flex justify-around bg-white border-t border-[#FFC1FF] md:border-0 p-2 md:static md:gap-2 ${home?'md:bg-transparent':''}`}>{nav.map(([to,k,I])=><NavLink key={to} to={to} className={({isActive})=>`flex flex-col md:flex-row items-center gap-1 px-3 py-2 rounded-lg text-xs md:text-sm transition ${isActive?'text-[#B52E8C] font-bold bg-[#FFC1FF]/70':'text-[#5A234F]'}`}><I size={18}/>{t(k)}</NavLink>)}</nav>
   <select aria-label="Demo role switcher" className="header-control min-w-[150px]! bg-white text-slate-900" value={effectiveRole} onChange={e=>{const role=e.target.value as DemoRole;void setDemoRole(role).then(()=>go(role==='merchant'?'/merchant':role==='admin'?'/admin':'/'))}}><option value="passenger">Khách quá cảnh</option><option value="merchant">Hộ dân / HTX</option><option value="admin">Quản trị Đô thị</option></select>
   <button className="header-control border border-[#FFC1FF] bg-white" onClick={()=>setMatrix(true)} title="Ma trận phân quyền">RBAC</button>
   <span className={`header-control flex items-center border ${liveSupabase?'border-emerald-500 text-emerald-700':'border-amber-400 text-amber-700'} bg-white whitespace-nowrap`}>{liveSupabase?'● Live Supabase':'○ Local Demo'}</span>
   <select aria-label="Language" className="header-control header-lang bg-white text-slate-900" value={lang} onChange={e=>set(()=>({lang:e.target.value as typeof lang}))}><option value="vi">VI</option><option value="en">EN</option><option value="kr">KR</option></select>
   {effectiveRole==='passenger'&&<button className="header-control flex gap-1 items-center border border-[#FFC1FF] bg-white" onClick={()=>setWallet(true)}><Wallet size={18}/>{points}</button>}</header>
  {roleError&&<div role="alert" className="fixed top-16 left-1/2 -translate-x-1/2 z-[2500] card !bg-red-50 !border-red-500 max-w-md text-sm">{roleError}</div>}
  <main className="max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6 flex-1">{children}</main>
  <Footer/>
  <div className="fixed right-2 bottom-20 md:bottom-3 z-[1000] flex flex-col items-end gap-1">{bar&&demo.map(([l,f])=><button key={l} className="btn text-sm" onClick={f}>{l}</button>)}<button className="btn !bg-[#B52E8C] !border-[#B52E8C] !text-white hover:!bg-[#7A235F] !p-3" aria-label="Lối tắt" onClick={()=>setBar(!bar)}>⚡</button></div>
  {matrix&&<Modal onClose={()=>setMatrix(false)}><h2 className="text-xl font-bold">Ma trận Phân quyền & Kiến trúc Bảo mật</h2><p className="text-sm text-slate-600">{DEMO_ROLES[effectiveRole].account}</p><div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="border-b"><th className="text-left p-2">Vai trò</th><th className="text-left p-2">Quyền demo</th></tr></thead><tbody>{(['passenger','merchant','admin'] as DemoRole[]).map(role=><tr key={role} className="border-b"><td className="p-2 font-bold">{DEMO_ROLES[role].label}</td><td className="p-2">{ROLE_PERMISSIONS[role].join(', ')}</td></tr>)}</tbody></table></div><p className="text-xs text-slate-500">Demo RBAC chạy client side. Production cần JWT/session, kiểm tra quyền ở server, RLS và nhật ký truy cập.</p></Modal>}
  {wallet&&<Modal onClose={()=>setWallet(false)}><h2 className="font-bold">{t('wallet')}: {points}</h2><button className="btn on disabled:opacity-40" disabled={points<100} onClick={()=>set(p=>({spent:p.spent+100}))}>{t('redeem')}</button></Modal>}
 </div>;
}
