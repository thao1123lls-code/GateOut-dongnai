import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {PRODUCTS} from '../data/mockData';
import {COUNTRIES,checkProduct,type Country} from '../lib/customsRules';
import {tx} from '../lib/i18n';
import {Modal} from '../components/ui';
import {ScanLine,ShieldCheck,Weight,Luggage,Split} from 'lucide-react';

const COPY={
 vi:{title:'Máy soi X-Ray hành lý OCOP',lead:'Soi giỏ hàng theo chuẩn 7kg cabin, túi 1L/100ml và kiểm dịch đa chặng.',button:'Soi X-Ray hành lý',scan:'Đang soi hành lý...',weight:'Trọng lượng xách tay',liquid:'Túi chất lỏng 1L',bio:'Kiểm dịch đa chặng',auto:'Tự động chia ngăn',cabin:'Cabin',locker:'Locker ký gửi',cabinOk:'Đạt chuẩn cabin',cabinFail:'Vượt chuẩn cabin',liquidOk:'Nằm trong túi 1L',liquidFail:'Vượt túi 1L',bioOk:'Không có cảnh báo kiểm dịch',bioFail:'Cần kiểm dịch / có thể bị giữ lại',plan:'Kế hoạch chia ngăn',none:'Không có',transit:'Sân bay quá cảnh',ml:'Gợi ý: chiết 100ml',dry:'Gợi ý: đổi sang phiên bản sấy khô',one:'Tự động chia ngăn 1 chạm',empty:'Giỏ hàng X-Ray đang trống. Hãy thêm sản phẩm tại trang Đặc sản.',market:'Về trang Đặc sản',demo:'Demo'},
 en:{title:'OCOP Cabin X-Ray',lead:'Scan your cart for 7kg cabin, 1L/100ml liquid rules and multi-stop biosecurity.',button:'Scan cabin X-Ray',scan:'Scanning baggage...',weight:'Carry-on weight',liquid:'1L liquid bag',bio:'Multi-stop biosecurity',auto:'Auto split compartments',cabin:'Cabin',locker:'Checked Locker',cabinOk:'Cabin compliant',cabinFail:'Cabin exceeded',liquidOk:'Within 1L bag',liquidFail:'Over 1L bag',bioOk:'No biosecurity warning',bioFail:'Biosecurity check / possible seizure',plan:'Compartment plan',none:'None',transit:'Transit airport',ml:'Suggestion: 100ml version',dry:'Suggestion: switch to dried version',one:'Auto split in one tap',empty:'The X-Ray cart is empty. Add products on Market first.',market:'Back to Market',demo:'Demo'},
 kr:{title:'OCOP 캐빈 X-Ray',lead:'7kg 기내 수하물, 1L/100ml 액체 규정 및 다중 경유 검역을 확인합니다.',button:'캐빈 X-Ray 스캔',scan:'수하물 스캔 중...',weight:'기내 수하물 무게',liquid:'1L 액체 봉투',bio:'다중 경유 검역',auto:'자동 구역 분리',cabin:'캐빈',locker:'위탁 Locker',cabinOk:'캐빈 적합',cabinFail:'캐빈 초과',liquidOk:'1L 봉투 내',liquidFail:'1L 봉투 초과',bioOk:'검역 경고 없음',bioFail:'검역 확인 / 압수 가능',plan:'구역 분리 계획',none:'없음',transit:'환승 공항',ml:'권장: 100ml 버전',dry:'권장: 건조 버전',one:'원탭 자동 분리',empty:'X-Ray 장바구니가 비었습니다. 특산품 페이지에서 상품을 담아주세요.',market:'특산품 페이지로',demo:'데모'}
};

const loadCart=()=>{
 try{const raw=JSON.parse(localStorage.getItem('gateout_xray_cart')??'[]');return Array.isArray(raw)?raw.filter((x):x is string=>typeof x==='string'&&PRODUCTS.some(p=>p.id===x)):[];}catch{return []}
};

export default function XRay(){
 const {lang}=useApp();
 const [cart,setCart]=useState<string[]>(loadCart),[country,setCountry]=useState<Country>('KR'),[transit,setTransit]=useState<Country|'NONE'>('NONE'),[scan,setScan]=useState(false),[split,setSplit]=useState(false),[open,setOpen]=useState(false);
 const copy=COPY[lang==='vi'?'vi':lang==='kr'?'kr':'en'];
 const items=cart.map(id=>PRODUCTS.find(x=>x.id===id)!).filter(Boolean);
 const weight=items.reduce((a,x)=>a+(x.weightGrams??500),0);
 const liquids=items.filter(x=>x.category==='liquid');
 const liquidMl=liquids.reduce((a,x)=>a+(x.volumeMl??100),0);
 const strict=[country,...(transit==='NONE'?[]:[transit])];
 const bioRed=items.some(x=>strict.some(c=>checkProduct(x,c).badge==='red'));
 const weightFail=weight>7000,liquidFail=liquidMl>1000||liquids.some(x=>(x.volumeMl??100)>100);
 const autoCabin:string[]=[],autoLocker:string[]=[],autoReplace:string[]=[];
 let cabinWeight=0;
 [...items].sort((a,b)=>(a.weightGrams??500)-(b.weightGrams??500)).forEach(x=>{
  const grams=x.weightGrams??500,check=strict.some(c=>checkProduct(x,c).badge==='red'),liquidOver=x.category==='liquid'&&(x.volumeMl??100)>100;
  if(check||liquidOver||cabinWeight+grams>7000){autoLocker.push(x.id);if(liquidOver||x.category==='fresh')autoReplace.push(x.id);}
  else{autoCabin.push(x.id);cabinWeight+=grams;}
 });
 useEffect(()=>{const sync=()=>setCart(loadCart());window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync)},[]);
 const run=()=>{setOpen(true);setScan(true);setSplit(false);setTimeout(()=>setScan(false),1100)};
 const apply=()=>{setSplit(true);localStorage.setItem('gateout_xray_cart',JSON.stringify(autoCabin));localStorage.setItem('gateout_xray_cabin',JSON.stringify(autoCabin));localStorage.setItem('gateout_xray_locker',JSON.stringify(autoLocker));localStorage.setItem('gateout_xray_split','1');setCart(autoCabin)};
 return <><div className="section-head"><div><p className="section-kicker">OCOP Cabin X-Ray</p><h1 className="page-title">{copy.title}</h1></div><p className="page-lead">{copy.lead}</p></div>
 <p className="text-xs text-slate-500">{copy.demo} · 7kg / 1L / 100ml / multi-stop biosecurity</p>
 <div className="card !border-[#166534] bg-[#F7FBF9]">
  <div className="flex flex-wrap items-center gap-3 justify-between"><div><h2 className="text-xl font-bold">{copy.title}</h2><p className="text-sm text-slate-600">{copy.lead}</p></div><button className="btn on flex items-center gap-2 disabled:opacity-40" disabled={!cart.length} onClick={run}><ScanLine size={18}/>{copy.button}</button></div>
  <div className="grid sm:grid-cols-2 gap-3 mt-4"><label className="block text-sm">Nước đích / Destination:<select className="border rounded p-1 ml-2" value={country} onChange={e=>setCountry(e.target.value as Country)}>{COUNTRIES.map(c=><option key={c.code} value={c.code}>{tx(lang,c.name)}</option>)}</select></label><label className="block text-sm">{copy.transit}:<select className="border rounded p-1 ml-2" value={transit} onChange={e=>setTransit(e.target.value as Country|'NONE')}><option value="NONE">{copy.none}</option>{COUNTRIES.map(c=><option key={c.code} value={c.code}>{tx(lang,c.name)}</option>)}</select></label></div>
 </div>
 {!cart.length&&<div className="card"><p>{copy.empty}</p><Link className="btn on inline-block mt-3" to="/market">{copy.market}</Link></div>}
 {!!cart.length&&<div className="card"><h2 className="font-bold">Giỏ X-Ray / X-Ray cart ({cart.length})</h2><div className="flex flex-wrap gap-2 mt-3">{items.map(x=><span key={x.id} className="chip">{tx(lang,x.name)}</span>)}</div></div>}
 {open&&<Modal onClose={()=>setOpen(false)}><div className="rounded-lg bg-[#0F263D] text-white p-5 overflow-hidden relative"><div className="absolute inset-x-0 h-px bg-emerald-400 animate-pulse top-1/2"/><p className="section-kicker !text-emerald-300">OCOP Cabin X-Ray · {copy.demo}</p><h2 className="text-2xl font-bold">{copy.title}</h2><p className="text-sm text-[#DCEAF0]">{scan?copy.scan:copy.lead}</p></div>
  {!scan&&<div className="space-y-3 mt-4"><div className={`card flex gap-3 ${weightFail?'!border-red-400':'!border-emerald-400'}`}><Weight size={22}/><div><b>{copy.weight}</b><p>{weight}g / 7,000g · {weightFail?copy.cabinFail:copy.cabinOk}</p></div></div><div className={`card flex gap-3 ${liquidFail?'!border-red-400':'!border-emerald-400'}`}><Luggage size={22}/><div><b>{copy.liquid}</b><p>{liquidMl}ml / 1,000ml · {liquidFail?copy.liquidFail:copy.liquidOk}</p></div></div><div className={`card flex gap-3 ${bioRed?'!border-red-400':'!border-emerald-400'}`}><ShieldCheck size={22}/><div><b>{copy.bio}</b><p>{copy.transit}: {transit==='NONE'?copy.none:tx(lang,COUNTRIES.find(c=>c.code===transit)!.name)} · {bioRed?copy.bioFail:copy.bioOk}</p></div></div>
  <button className="btn on w-full flex items-center justify-center gap-2" onClick={()=>setSplit(true)}><Split size={18}/>{copy.auto}</button>
  {split&&<div className="card space-y-2"><h3 className="font-bold">{copy.plan}</h3><p><b>{copy.cabin}:</b> {autoCabin.length?autoCabin.map(id=>tx(lang,PRODUCTS.find(x=>x.id===id)!.name)).join(', '):copy.none}</p><p><b>{copy.locker}:</b> {autoLocker.length?autoLocker.map(id=>tx(lang,PRODUCTS.find(x=>x.id===id)!.name)).join(', '):copy.none}</p>{autoReplace.map(id=>{const x=PRODUCTS.find(p=>p.id===id)!;return <p key={id} className="text-amber-700">• {tx(lang,x.name)} — {x.category==='liquid'?copy.ml:copy.dry}</p>})}<button className="btn" onClick={apply}>{copy.one}</button></div>}
  </div>}</Modal>}
 </>;
}
