import type {ReactNode} from 'react';
import {NavLink,useNavigate,useLocation} from 'react-router-dom';
import {useState} from 'react';
import {Plane,Map,ShoppingBag,Store,Wallet} from 'lucide-react';
import {useApp} from '../context/AppContext';
export const Modal=({children,onClose}:{children:ReactNode;onClose:()=>void})=>{const {t}=useApp();return <div className="fixed inset-0 z-[2000] bg-slate-900/70 grid place-items-center p-4"><div className="card w-full max-w-md space-y-3">{children}<button className="btn" onClick={onClose}>{t('close')}</button></div></div>};
export function Shell({children}:{children:ReactNode}){
 const {t,lang,set,reset,points,order}=useApp(),go=useNavigate(),home=useLocation().pathname==='/';
 const [wallet,setWallet]=useState(false),[bar,setBar]=useState(false);
 const nav=[['/','home',Plane],['/explore','explore',Map],['/market','market',ShoppingBag],['/merchant','merchant',Store]] as const;
 const demo=[['1. 6h',()=>{set(()=>({flight:1,jam:0,prefs:['culture','food','craft']}));go('/explore')}],['2. '+t('jam'),()=>{set(()=>({jam:1}));go('/explore')}],['3. OCOP',()=>{order(['mut','dieu'],'A1');go('/market')}],['4. Merchant',()=>{window.open('/merchant','_blank')}],[t('reset'),reset]] as const;
 return <div className="min-h-screen pb-36">
  <header className={`text-white flex flex-wrap items-center gap-3 p-3 md:px-12 ${home?'absolute inset-x-0 top-0 z-20 md:py-5':'bg-[#0c0a07] border-b border-[#3a3020]'}`}><b className="text-xl mr-auto font-serif tracking-wide text-emerald-400">AeroPulse Đồng Nai</b>
   <nav className={`fixed bottom-0 inset-x-0 z-[1000] flex justify-around bg-[#0c0a07] border-t border-[#3a3020] md:border-0 p-2 md:static md:gap-6 ${home?'md:bg-transparent':''}`}>{nav.map(([to,k,I])=><NavLink key={to} to={to} className={({isActive})=>`flex flex-col md:flex-row items-center gap-1 text-xs md:text-sm ${isActive?'text-emerald-400':'text-white'}`}><I size={18}/>{t(k)}</NavLink>)}</nav>
   <select aria-label="Language" className="bg-white text-slate-900 rounded px-1" value={lang} onChange={e=>set(()=>({lang:e.target.value as typeof lang}))}><option value="vi">VI</option><option value="en">EN</option><option value="kr">KR</option></select>
   <button className="flex gap-1" onClick={()=>setWallet(true)}><Wallet size={18}/>{points}</button></header>
  <main className="max-w-6xl mx-auto p-4 space-y-4">{children}</main>
  <div className="fixed right-2 bottom-20 md:bottom-3 z-[1000] flex flex-col items-end gap-1">{bar&&demo.map(([l,f])=><button key={l} className="btn text-sm shadow-lg" onClick={f}>{l}</button>)}<button className="btn on shadow-lg" aria-label="Lối tắt" onClick={()=>setBar(!bar)}>⚡</button></div>
  {wallet&&<Modal onClose={()=>setWallet(false)}><h2 className="font-bold">{t('wallet')}: {points}</h2><button className="btn on disabled:opacity-40" disabled={points<100} onClick={()=>set(p=>({spent:p.spent+100}))}>{t('redeem')}</button></Modal>}
 </div>;
}
