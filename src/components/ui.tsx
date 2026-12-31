import type {ReactNode} from 'react';
import {Link,NavLink,useNavigate,useLocation} from 'react-router-dom';
import {useState} from 'react';
import {Plane,Map,ShoppingBag,Store,Wallet,MapPin,Phone,Globe,Zap,ScanLine} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {DEMO_ROLES,ROLE_PERMISSIONS,type DemoRole} from '../lib/rbac';
import {AUTH_T,tx} from '../lib/i18n';
import {setTranslateCookie} from '../lib/globalLanguage';
import {getProfileDisplayName,signOut} from '../services/auth';
export const Modal=({children,onClose}:{children:ReactNode;onClose:()=>void})=>{const {t}=useApp();return <div className="fixed inset-0 z-[2000] bg-[#14171A]/35 backdrop-blur-sm grid place-items-center p-4"><div className="card w-full max-w-md space-y-3">{children}<button className="btn" onClick={onClose}>{t('close')}</button></div></div>};
export const Logo=({hero=false}:{hero?:boolean})=> <NavLink to="/" aria-label="GateOut Đồng Nai" className="flex items-center gap-2 mr-auto shrink-0">
 <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
  <rect x="2" y="2" width="44" height="44" rx="10" fill="#fff" stroke="#0F263D" strokeWidth="1.5"/>
  <path d="M5 27h8l3-5 4 10 4-7 3 3h6l3-4h6" fill="none" stroke="#166534" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  <g transform="rotate(45 24 24)">
   <path d="M24 5.5c1.35 0 2.05 2.5 2.35 5.3l1.1 9.2 11.8 5.1c.8.35 1.25 1.1.95 1.65-.2.4-.65.55-1.2.45l-11.3-2.15.75 10.2 4.1 3.2c.5.4.6.95.25 1.3-.25.25-.6.3-1 .2L24 38.4l-7.8 1.55c-.4.1-.75.05-1-.2-.35-.35-.25-.9.25-1.3l4.1-3.2.75-10.2L9 27.2c-.55.1-1-.05-1.2-.45-.3-.55.15-1.3.95-1.65l11.8-5.1 1.1-9.2c.3-2.8 1-5.3 2.35-5.3z" fill="#0F263D"/>
   <path d="M15.8 23.4l2.7-.6.5 7.4-2.2.55c-.85.2-1.35-.35-1.55-1.35l-.75-4.15c-.2-.95.3-1.65 1.3-1.85zM32.2 23.4l-2.7-.6-.5 7.4 2.2.55c.85.2 1.35-.35 1.55-1.35l.75-4.15c.2-.95-.3-1.65-1.3-1.85z" fill="#0F263D" stroke="#fff" strokeWidth=".65"/>
   <path d="M22.8 9.2c.3-1.2.75-1.9 1.2-1.9s.9.7 1.2 1.9l.35 2.1h-3.1z" fill="#fff"/>
   <path d="M15.7 22.6l3.1-1.35.45 3.1-4.6.9zM32.3 22.6l-3.1-1.35-.45 3.1 4.6.9z" fill="#0F263D"/>
  </g>
  <circle cx="39" cy="8" r="2" fill="#166534"/>
 </svg>
 <span className={`hidden sm:flex flex-col items-start whitespace-nowrap ${hero?'text-white':'text-[#0F263D]'}`}>
  <span className="text-lg font-semibold leading-[1.05] tracking-[-0.025em]">GateOut</span>
  <span className="text-[9px] font-medium leading-tight tracking-[0.14em]">ĐỒNG NAI</span>
 </span>
</NavLink>;
const Footer=()=>{
 const {t,effectiveRole,lang}=useApp();
 const [tech,setTech]=useState(false),[matrix,setMatrix]=useState(false);
 return <footer className="mt-12 pb-20 md:pb-0 border-t border-[#E5E4DF] bg-white">
  <div className="max-w-7xl mx-auto px-5 py-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
   <div><Logo/><p className="mt-3 text-xs text-[#5B6470] leading-5">GateOut Đồng Nai — lộ trình quá cảnh xanh, đặc sản OCOP và truy xuất nguồn gốc.</p><div className="flex gap-2 mt-3"><a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="btn !p-2"><Globe size={16} strokeWidth={1.75}/></a></div></div>
   <div><h3 className="text-sm font-bold mb-2">{t('market')}</h3><div className="space-y-1 text-xs text-[#5B6470]"><NavLink className="block hover:text-[#0F263D]" to="/market">Đặc sản OCOP</NavLink><NavLink className="block hover:text-[#0F263D]" to="/market">Mứt & trà bưởi</NavLink><NavLink className="block hover:text-[#0F263D]" to="/market">Gốm & thủ công</NavLink><NavLink className="block hover:text-[#0F263D]" to="/market">Hạt điều Đồng Nai</NavLink></div></div>
   <div><h3 className="text-sm font-bold mb-2">Hỗ trợ</h3><div className="space-y-1 text-xs text-[#5B6470]"><NavLink className="block hover:text-[#0F263D]" to="/explore">Hướng dẫn lộ trình</NavLink><NavLink className="block hover:text-[#0F263D]" to="/explore">Tra cứu hồ sơ</NavLink><NavLink className="block hover:text-[#0F263D]" to="/merchant">Câu hỏi thường gặp</NavLink></div></div>
   <div><h3 className="text-sm font-bold mb-2">Văn phòng quản lý</h3><div className="space-y-2 text-xs text-[#5B6470]"><p className="flex gap-2"><MapPin size={16} strokeWidth={1.75} className="shrink-0 text-[#166534]"/>34 Cách Mạng Tháng Tám, Quyết Thắng, TP. Biên Hòa, Đồng Nai.</p><p className="flex gap-2"><Phone size={16} strokeWidth={1.75} className="shrink-0 text-[#0F263D]"/>Hotline: <span className="mono">0251 3822 557</span></p></div></div>
  </div>
  <div className="border-t border-[#E5E4DF]"><div className="max-w-7xl mx-auto px-5 py-3 flex flex-wrap gap-2 justify-between text-[11px] text-[#5B6470]"><span>© 2026 GateOut Đồng Nai.</span><div className="flex gap-3"><button className="underline" onClick={()=>setTech(true)}>Minh bạch Công nghệ & AI</button><button className="underline" onClick={()=>setMatrix(true)}>Ma trận RBAC</button><Link className="underline" to="/privacy">{tx(lang,AUTH_T.privacyPolicy)}</Link><a href="#terms">Điều khoản</a></div></div></div>
  {tech&&<Modal onClose={()=>setTech(false)}><h2 className="text-xl font-bold">Minh bạch Công nghệ & Phạm vi AI</h2><div className="space-y-2 text-sm"><p><b>Tự lập trình:</b> routingEngine, circadianEngine, customsRules và rbac chạy hoàn toàn trên trình duyệt bằng quy tắc có thể giải thích.</p><p><b>Dữ liệu mô phỏng:</b> chuyến bay, khách quá cảnh, doanh thu, CO₂, trạng thái đơn hàng và sản phẩm OCOP dùng để minh hoạ sân khấu.</p><p><b>AI:</b> chỉ hỗ trợ gợi ý cá nhân hóa; AI không quyết định an toàn chuyến bay. Khi thiếu API hoặc mạng, hệ thống dùng fallback cục bộ.</p><p><b>Bảo mật:</b> RBAC demo điều khiển giao diện; triển khai production cần xác thực máy chủ và RLS trên cơ sở dữ liệu.</p></div></Modal>}
  {matrix&&<Modal onClose={()=>setMatrix(false)}><h2 className="text-xl font-bold">Ma trận Phân quyền & Kiến trúc Bảo mật</h2><p className="text-sm text-slate-600">{DEMO_ROLES[effectiveRole].account}</p><div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="border-b"><th className="text-left p-2">Vai trò</th><th className="text-left p-2">Quyền</th></tr></thead><tbody>{(['passenger','merchant','admin'] as DemoRole[]).map(role=><tr key={role} className="border-b"><td className="p-2 font-bold">{DEMO_ROLES[role].label}</td><td className="p-2">{ROLE_PERMISSIONS[role].join(', ')}</td></tr>)}</tbody></table></div><p className="text-xs text-slate-500">Quyền được kiểm tra bằng hồ sơ và chính sách RLS trên Supabase.</p></Modal>}
 </footer>;
};
export function Shell({children}:{children:ReactNode}){
 const {t,lang,set,points,order,reset,effectiveRole,profile,roleError,hasSupabase}=useApp(),go=useNavigate(),location=useLocation(),home=location.pathname==='/' ;
 const [wallet,setWallet]=useState(false),[bar,setBar]=useState(false),[headerError,setHeaderError]=useState('');
 const passengerNav=[['/','home',Plane],['/explore','explore',Map],['/market','market',ShoppingBag],['/xray','xray',ScanLine]] as const;
 const merchantNav=[['/merchant','merchant',Store]] as const;
 const adminNav=[['/admin','admin',Store]] as const;
 const nav=effectiveRole==='merchant'?merchantNav:effectiveRole==='admin'?adminNav:passengerNav;
 const demo:[string,()=>void][]=[['1. 6h',()=>{set(()=>({flight:1,jam:0,prefs:['culture','food','craft']}));go('/explore')}],['2. '+t('jam'),()=>{set(()=>({jam:1}));go('/explore')}],['3. OCOP',()=>{order(['mut','dieu'],'A1');go('/market')}],['4. Merchant',()=>{window.open('/merchant','_blank')}]];
 if(profile?.role==='ADMIN')demo.push([t('reset'),()=>{void reset();go('/')}]);
 const currentUrl=`${location.pathname}${location.search}${location.hash}`;
 const logout=async()=>{
  if(!hasSupabase){
   try{localStorage.removeItem('aeropulse_profile')}catch{/* Ignore storage restrictions. */}
   window.location.assign('/');
   return;
  }
  try{
   const {error}=await signOut();
   if(error)throw error;
   setHeaderError('');
  }catch(error){setHeaderError(error instanceof Error?error.message:'Không thể đăng xuất.')}
 };
 return <div className="min-h-screen flex flex-col">
  <header className={`flex flex-wrap items-center gap-2 sm:gap-3 p-3 md:px-12 text-white ${home?'hero-header absolute inset-x-0 top-0 z-[2000] md:py-5 bg-transparent':'sticky top-0 z-[2000] bg-[#4a8bab] border-b border-[#355f86]'}`}><Logo hero/>
   {profile&&<nav className={`nav-safe fixed bottom-0 inset-x-0 z-[1000] flex justify-around bg-white border-t border-[#E5E4DF] md:border-0 p-2 md:static md:gap-2 md:bg-transparent`}>{nav.map(([to,k,I])=><NavLink key={to} to={to} className={({isActive})=>`flex flex-col md:flex-row items-center gap-1 px-3 py-2 rounded-lg text-xs md:text-sm transition ${isActive?'text-[#0F263D] font-bold bg-[#EEF2F5] md:text-white md:bg-white/15':'text-[#5B6470] md:text-white/90 md:bg-transparent'}`}><I size={18} strokeWidth={1.75}/>{t(k)}</NavLink>)}</nav>}
   {profile?<div className="ml-auto flex items-center gap-2">
<<<<<<< HEAD
    {effectiveRole==='passenger'&&<button style={{color:'#14171A'}} className="header-control flex gap-1 items-center border border-[#E5E4DF] bg-white text-[#14171A]" onClick={()=>setWallet(true)}><Wallet size={18} strokeWidth={1.75} style={{color:'#14171A'}}/><span className="mono">{points}</span></button>}
    <span className="hidden lg:inline text-xs text-white/90">{getProfileDisplayName(profile)}</span>
    <button style={{color:'#14171A'}} className="header-control border border-[#E5E4DF] bg-white text-[#14171A]" onClick={()=>void logout()}>{tx(lang,AUTH_T.signout)}</button>
   </div>:<Link style={{color:'#14171A'}} className="header-control ml-auto border border-[#E5E4DF] bg-white text-[#14171A]" to="/login" state={{returnUrl:currentUrl}}>{tx(lang,AUTH_T.signin)}</Link>}
   <select style={{color:'#14171A'}} aria-label="Language" className="header-control header-lang bg-white text-slate-900" value={lang} onChange={e=>{
    const next=e.target.value as typeof lang;
    const raw=JSON.parse(localStorage.getItem('aeropulse')??'{}');
    localStorage.setItem('aeropulse',JSON.stringify({...raw,lang:next}));
    set(()=>({lang:next}));
    setTranslateCookie(next);
    if((['zh','ja','fr','es'] as string[]).includes(next)||(['zh','ja','fr','es'] as string[]).includes(lang))window.location.reload();
   }}><option value="vi">VI</option><option value="en">EN</option><option value="kr">KR</option><option value="zh">ZH</option><option value="ja">JA</option><option value="fr">FR</option><option value="en-au">EN-AU</option><option value="es">ES</option></select>
=======
    {effectiveRole==='passenger'&&<button className="header-control flex gap-1 items-center border border-[#E5E4DF] bg-white" onClick={()=>setWallet(true)}><Wallet size={18} strokeWidth={1.75}/><span className="mono">{points}</span></button>}
     {effectiveRole==='merchant'&&<Link className="header-control border border-emerald-200 bg-emerald-50 !text-emerald-800 flex items-center" to="/merchant">{lang==='vi'?'Hộ dân / HTX':lang==='en'?'Merchant / Cooperative':'판매자 / 협동조합'}</Link>}
    <span className="hidden lg:inline text-xs text-slate-500">{getProfileDisplayName(profile)}</span>
    <button className="header-control border border-[#E5E4DF] bg-white" onClick={()=>void logout()}>{tx(lang,AUTH_T.signout)}</button>
   </div>:<Link className="header-control ml-auto border border-[#E5E4DF] bg-white" to="/login" state={{returnUrl:currentUrl}}>{tx(lang,AUTH_T.signin)}</Link>}
   <select aria-label="Language" className="header-control header-lang bg-white text-slate-900" value={lang} onChange={e=>set(()=>({lang:e.target.value as typeof lang}))}><option value="vi">VI</option><option value="en">EN</option><option value="kr">KR</option></select>
>>>>>>> e63e8ea601f9d698d1f6e0270ec3c1b7f0fb0ff6
  </header>
  {(roleError||headerError)&&<div role="alert" className="fixed top-16 left-1/2 -translate-x-1/2 z-[2500] card !bg-red-50 !border-red-500 max-w-md text-sm">{roleError||headerError}</div>}
  <main className="max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6 flex-1">{children}</main>
  <Footer/>
  {profile?.role==='ADMIN'&&<div className="fixed right-2 bottom-20 md:bottom-3 z-[1000] flex flex-col items-end gap-1">{bar&&demo.map(([label,action])=><button key={label} className="btn text-sm" onClick={action}>{label}</button>)}<button className="btn !bg-[#0F263D] !border-[#0F263D] !text-white !p-3" aria-label="Lối tắt" onClick={()=>setBar(!bar)}><Zap size={18} strokeWidth={1.75}/></button></div>}
  {wallet&&<Modal onClose={()=>setWallet(false)}><h2 className="font-bold">{t('wallet')}: {points}</h2><button className="btn on disabled:opacity-40" disabled={points<100} onClick={()=>set(p=>({spent:p.spent+100}))}>{t('redeem')}</button></Modal>}
 </div>;
}
