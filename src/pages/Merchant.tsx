import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react';
import {useApp} from '../context/AppContext';
import {tx} from '../lib/i18n';
import {Languages,PackageCheck,ShoppingBasket,Store,UserRound,Volume2,Copy} from 'lucide-react';
import {
 getCloudOrders,subscribeOrders,updateCloudOrderStatus,
 getCloudProducts,subscribeProducts,createMerchantProduct,updateMerchantProduct,
 setMerchantProductStock,deleteMerchantProduct,updateMerchantProfile,
 type CloudOrder,type CloudOrderStatus,type CloudProduct
} from '../services/dataService';
import {getProfileDisplayName} from '../services/auth';

type Tab='overview'|'orders'|'products'|'profile'|'voice';

export default function Merchant(){
 const {lang,profile,liveSupabase,orders:demoOrders}=useApp();
 const [tab,setTab]=useState<Tab>('overview');
 const [orders,setOrders]=useState<CloudOrder[]>([]);
 const [products,setProducts]=useState<CloudProduct[]>([]);
 const [error,setError]=useState('');
 const [toast,setToast]=useState('');
 const seen=useRef('');
 const [cancelReason,setCancelReason]=useState<Record<string,string>>({});
 const [locker,setLocker]=useState<Record<string,string>>({});
 const [shopName,setShopName]=useState(profile?.shop_name||profile?.full_name||'');
 const [shopAddress,setShopAddress]=useState(profile?.shop_address||'');
 const [shopPhone,setShopPhone]=useState(profile?.shop_phone||profile?.phone||'');
 const [shopOpen,setShopOpen]=useState(profile?.is_shop_open??true);
 const [form,setForm]=useState({name:'',category:'food-processed',price:'',description:'',origin:'Đồng Nai',weight:'',liquid:'',approved:false,stock:true});
 const [editing,setEditing]=useState<string|null>(null);

 useEffect(()=>{
  setShopName(profile?.shop_name||profile?.full_name||'');
  setShopAddress(profile?.shop_address||'');
  setShopPhone(profile?.shop_phone||profile?.phone||'');
  setShopOpen(profile?.is_shop_open??true);
 },[profile]);

 useEffect(()=>{
  if(!liveSupabase||!profile)return;
  let active=true;
  const refresh=async()=>{
   try{
    const [orderRows,productRows]=await Promise.all([getCloudOrders(),getCloudProducts()]);
    if(!active)return;
    setOrders(orderRows);
    setProducts(productRows);
    setError('');
   }catch(cause){if(active)setError(cause instanceof Error?cause.message:'Không thể tải dữ liệu Supabase.')}
  };
  void refresh();
  const stopOrders=subscribeOrders(()=>{void refresh()});
  const stopProducts=subscribeProducts(()=>{void refresh()});
  return()=>{active=false;stopOrders();stopProducts()};
 },[liveSupabase,profile?.id]);

 useEffect(()=>{
  if(liveSupabase||!profile)return;
  setOrders(demoOrders.map((order,index)=>({
   id:order.id,order_code:order.id,user_id:null,flight_code:'DN-DEMO',merchant_id:profile.merchant_id||'locan',
   items:order.items,total_vnd:order.total,co2_saved_g:order.co2,locker_slot:order.locker,
   status:order.status===2?'completed':order.status===1?'in_locker':'pending',created_at:new Date().toISOString()
  })) as CloudOrder[]);
 },[demoOrders,liveSupabase,profile]);

 useEffect(()=>{
  const id=orders[0]?.order_code;
  if(!id||seen.current===id)return;
  seen.current=id;
  setToast(lang==='vi'?'Có đơn hàng mới!':lang==='en'?'New order!':'새 주문!');
  const timer=setTimeout(()=>setToast(''),4000);
  return()=>clearTimeout(timer);
 },[orders,lang]);

 const kpi=useMemo(()=>{
  const pending=orders.filter(o=>o.status==='pending'||o.status==='packaging').length;
  const inLocker=orders.filter(o=>o.status==='in_locker'||o.status==='completed'||o.status==='picked_up').length;
  const revenue=orders.filter(o=>o.status!=='cancelled').reduce((sum,o)=>sum+o.total_vnd,0);
  return {total:orders.length,pending,inLocker,revenue};
 },[orders]);

 const setStatus=async(orderCode:string,status:CloudOrderStatus)=>{
  if(status==='in_locker'&&!locker[orderCode]?.trim()){setError(lang==='vi'?'Vui lòng nhập mã tủ Locker.':lang==='en'?'Enter a Locker code.':'락커 코드를 입력하세요.');return}
  if(status==='cancelled'&&!cancelReason[orderCode]?.trim()){setError(lang==='vi'?'Vui lòng nhập lý do hủy.':lang==='en'?'Enter a cancellation reason.':'취소 사유를 입력하세요.');return}
  try{
   if(liveSupabase)await updateCloudOrderStatus(orderCode,status,locker[orderCode],cancelReason[orderCode]);
   else setOrders(list=>list.map(o=>o.order_code===orderCode?{...o,status,locker_slot:locker[orderCode]||o.locker_slot,cancellation_reason:cancelReason[orderCode]}:o));
   setError('');
  }catch(cause){setError(cause instanceof Error?cause.message:'Không thể cập nhật đơn hàng.')}
 };

 const saveProfile=async(e:FormEvent)=>{
  e.preventDefault();
  try{
   await updateMerchantProfile({shop_name:shopName.trim(),shop_address:shopAddress.trim(),shop_phone:shopPhone.trim(),is_shop_open:shopOpen});
   setError('');
   setToast(lang==='vi'?'Đã lưu hồ sơ Hộ dân':lang==='en'?'Merchant profile saved':'판매자 프로필이 저장되었습니다');
  }catch(cause){setError(cause instanceof Error?cause.message:'Không thể lưu hồ sơ.')}
 };

 const saveProduct=async(e:FormEvent)=>{
  e.preventDefault();
  const price=Number(form.price);
  if(!form.name.trim()||!Number.isFinite(price)||price<=0){setError(lang==='vi'?'Nhập tên và giá hợp lệ.':lang==='en'?'Enter a valid name and price.':'유효한 이름과 가격을 입력하세요.');return}
  try{
   const input={
    name:form.name.trim(),category:form.category,price_vnd:Math.round(price),
    description:form.description.trim(),origin:form.origin.trim(),
    weight_kg:form.weight?Number(form.weight):null,liquid_ml:form.liquid?Number(form.liquid):null,
    air_ready_approved:form.approved,in_stock:form.stock,co2_saved_g:0
   };
   if(editing)await updateMerchantProduct(editing,input);
   else await createMerchantProduct(input);
   setEditing(null);setForm({name:'',category:'food-processed',price:'',description:'',origin:'Đồng Nai',weight:'',liquid:'',approved:false,stock:true});
   setError('');
  }catch(cause){setError(cause instanceof Error?cause.message:'Không thể lưu sản phẩm.')}
 };

 const editProduct=(product:CloudProduct)=>{
  setEditing(product.id);
  setForm({
   name:product.name,category:product.category,price:String(product.price_vnd),
   description:product.description||'',origin:product.origin||'Đồng Nai',
   weight:product.weight_kg?String(product.weight_kg):'',liquid:product.liquid_ml?String(product.liquid_ml):'',
   approved:product.air_ready_approved,stock:product.in_stock
  });
  setTab('products');
 };

 const deleteProduct=async(id:string)=>{
  if(!window.confirm(lang==='vi'?'Xóa sản phẩm do chính Hộ dân tạo?':lang==='en'?'Delete this merchant-created product?':'이 판매자가 만든 상품을 삭제할까요?'))return;
  try{await deleteMerchantProduct(id);setError('')}catch(cause){setError(cause instanceof Error?cause.message:'Không thể xóa sản phẩm.')}
 };

 const phrases=lang==='vi'
  ?[
   ['Sản phẩm đã đóng gói hút chân không đạt chuẩn xách tay','EN: This product is vacuum-packed and ready for carry-on','KR: 이 상품은 기내 반입 기준에 맞게 진공 포장되었습니다'],
   ['Đơn hàng đã đặt tại Tủ Locker Nhà ga T1','EN: Your order is ready at Terminal T1 Locker','KR: 주문 상품은 T1 터미널 보관함에 보관되었습니다'],
   ['Vui lòng mang mã đơn hàng đến quầy nhận','EN: Please bring your order code to the pick-up desk','KR: 수령처에서 주문 코드를 제시해 주세요'],
  ]
  :lang==='en'
  ?[
   ['The product is vacuum-packed and carry-on ready','VI: Sản phẩm đã đóng gói hút chân không đạt chuẩn xách tay','KR: 기내 반입 기준에 맞게 진공 포장되었습니다'],
   ['Your order is ready at the T1 Terminal Locker','VI: Đơn hàng đã đặt tại Tủ Locker Nhà ga T1','KR: 주문 상품은 T1 터미널 보관함에 보관되었습니다'],
   ['Please bring your order code to the pick-up desk','VI: Vui lòng mang mã đơn hàng đến quầy nhận','KR: 수령처에서 주문 코드를 제시해 주세요'],
  ]
  :[
   ['이 상품은 기내 반입 기준에 맞게 진공 포장되었습니다','VI: Sản phẩm đã đóng gói hút chân không đạt chuẩn xách tay','EN: Vacuum-packed and carry-on ready'],
   ['주문 상품은 T1 터미널 보관함에 보관되었습니다','VI: Đơn hàng đã đặt tại Tủ Locker Nhà ga T1','EN: Order placed in Terminal T1 Locker'],
   ['수령처에서 주문 코드를 제시해 주세요','VI: Vui lòng mang mã đơn hàng đến quầy nhận','EN: Please bring your order code'],
  ];

 const tabs:[Tab,string,typeof Store][]=[
  ['overview',tx(lang,['Tổng quan','Overview','개요'] as [string,string,string]),Store],
  ['orders',tx(lang,['Đơn hàng','Orders','주문'] as [string,string,string]),PackageCheck],
  ['products',tx(lang,['Sản phẩm & Kho','Products & Stock','상품 및 재고'] as [string,string,string]),ShoppingBasket],
  ['profile',tx(lang,['Hồ sơ Hộ dân','Merchant profile','판매자 프로필'] as [string,string,string]),UserRound],
  ['voice',tx(lang,['Mẫu câu nhanh','Quick phrases','빠른 문구'] as [string,string,string]),Languages],
 ];

 return <>
  <div className="section-head">
   <div><p className="section-kicker">{tx(lang,['Bảng điều hành Hộ dân','Merchant dashboard','판매자 대시보드'] as [string,string,string])}</p><h1 className="page-title">{getProfileDisplayName(profile!)}</h1></div>
   <button className="chip flex items-center gap-2" onClick={()=>setTab('voice')}><Languages size={16}/>{tx(lang,['Giao tiếp nhanh','Quick communication','빠른 의사소통'] as [string,string,string])}</button>
  </div>
  {error&&<p role="alert" className="card !border-red-300 !bg-red-50 text-sm text-red-800">{error}</p>}
  {toast&&<div role="status" className="fixed top-16 right-3 z-[2000] card !bg-emerald-600 !text-white font-bold">{toast}</div>}
  <div className="flex gap-2 overflow-x-auto">{tabs.map(([id,label,Icon])=><button key={id} className={`chip flex items-center gap-2 whitespace-nowrap ${tab===id?'on':''}`} onClick={()=>setTab(id)}><Icon size={16}/>{label}</button>)}</div>

  {tab==='overview'&&<>
   <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
    {[
     ['Tổng đơn hàng',kpi.total],
     ['Chờ xử lý / đóng gói',kpi.pending],
     ['Đã giao / hoàn tất',kpi.inLocker],
     ['Doanh thu ước tính',kpi.revenue.toLocaleString('vi-VN')+' ₫'],
    ].map(([label,value])=><div key={String(label)} className="card"><p className="text-sm">{typeof label==='string'?label:''}</p><b className="text-2xl mono">{value}</b></div>)}
   </div>
  </>}

  {tab==='orders'&&<div className="card overflow-x-auto">
   <table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="p-2">Đơn</th><th>Khách</th><th>Sản phẩm</th><th>Hải quan / đóng gói</th><th>Mã tủ</th><th>Trạng thái</th></tr></thead><tbody>
   {orders.map(order=><tr key={order.id} className="border-b align-top">
    <td className="p-2 font-bold mono">{order.order_code}</td>
    <td>{order.customer_name||'Khách quá cảnh'}<br/><span className="text-xs text-slate-500">{order.destination_country||'Chưa chọn nước đích'} · {order.packing_type||'Xách tay'}</span></td>
    <td>{Array.isArray(order.items)?order.items.join(', '):''}</td>
    <td className="text-xs">{order.destination_country?`Đích: ${order.destination_country}`:'Mô phỏng hải quan'}<br/>{order.packing_type||''}</td>
    <td><input className="w-28" value={locker[order.order_code]||order.locker_slot||''} onChange={e=>setLocker(v=>({...v,[order.order_code]:e.target.value}))} placeholder="T1-B14"/></td>
    <td>
     <div className="flex flex-wrap gap-1">
      {(['pending','packaging','in_locker','completed','cancelled'] as CloudOrderStatus[]).map(status=><button key={status} className={`chip !text-xs ${order.status===status?'on':''}`} onClick={()=>void setStatus(order.order_code,status)}>{status==='pending'?'Chờ xác nhận':status==='packaging'?'Đang đóng gói':status==='in_locker'?'Đã giao Tủ Locker':status==='completed'?'Hoàn tất':'Hủy đơn'}</button>)}
     </div>
     {order.status==='cancelled'&&<input className="mt-2 w-full" value={cancelReason[order.order_code]||order.cancellation_reason||''} onChange={e=>setCancelReason(v=>({...v,[order.order_code]:e.target.value}))} placeholder="Lý do hủy"/>}
    </td>
   </tr>)}
   </tbody></table>
  </div>}

  {tab==='products'&&<>
   <form onSubmit={saveProduct} className="card grid md:grid-cols-2 gap-3">
    <h2 className="md:col-span-2 font-bold">{editing?'Chỉnh sửa sản phẩm OCOP':'Thêm sản phẩm OCOP mới'}</h2>
    <label>Tên sản phẩm<input value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))}/></label>
    <label>Danh mục<select value={form.category} onChange={e=>setForm(v=>({...v,category:e.target.value}))}><option value="food-processed">Thực phẩm chế biến</option><option value="food-dry">Thực phẩm khô</option><option value="liquid">Chất lỏng</option><option value="craft">Làng nghề</option></select></label>
    <label>Giá bán VND<input type="number" min="1" value={form.price} onChange={e=>setForm(v=>({...v,price:e.target.value}))}/></label>
    <label>Xuất xứ Đồng Nai<input value={form.origin} onChange={e=>setForm(v=>({...v,origin:e.target.value}))}/></label>
    <label>Khối lượng kg<input type="number" min="0" step="0.1" value={form.weight} onChange={e=>setForm(v=>({...v,weight:e.target.value}))}/></label>
    <label>Dung tích chất lỏng ml<input type="number" min="0" value={form.liquid} onChange={e=>setForm(v=>({...v,liquid:e.target.value}))}/></label>
    <label className="md:col-span-2">Mô tả ngắn<textarea className="w-full rounded-lg border p-2" value={form.description} onChange={e=>setForm(v=>({...v,description:e.target.value}))}/></label>
    <label className="flex items-center gap-2"><input type="checkbox" checked={form.approved} onChange={e=>setForm(v=>({...v,approved:e.target.checked}))}/>Đạt chuẩn bay</label>
    <label className="flex items-center gap-2"><input type="checkbox" checked={form.stock} onChange={e=>setForm(v=>({...v,stock:e.target.checked}))}/>Còn hàng</label>
    <div className="md:col-span-2 flex gap-2"><button className="btn on" type="submit">{editing?'Lưu thay đổi':'Thêm sản phẩm'}</button>{editing&&<button type="button" className="chip" onClick={()=>{setEditing(null);setForm({name:'',category:'food-processed',price:'',description:'',origin:'Đồng Nai',weight:'',liquid:'',approved:false,stock:true})}}>Hủy</button>}</div>
   </form>
   <div className="grid md:grid-cols-2 gap-3">{products.map(product=><div key={product.id} className="card space-y-2">
    <div className="flex justify-between gap-2"><b>{product.name}</b><span className={`text-xs ${product.in_stock?'text-emerald-700':'text-red-700'}`}>{product.in_stock?'Còn hàng':'Tạm hết hàng'}</span></div>
    <p className="text-sm text-slate-600">{product.description||product.category}</p>
    <p className="mono font-bold">{product.price_vnd.toLocaleString('vi-VN')} ₫</p>
    <div className="flex flex-wrap gap-2"><button className="chip" onClick={()=>void setMerchantProductStock(product.id,!product.in_stock).then(()=>setError('')).catch(cause=>setError(cause instanceof Error?cause.message:'Không thể đổi tồn kho'))}>{product.in_stock?'Tạm hết hàng':'Bật còn hàng'}</button><button className="chip" onClick={()=>editProduct(product)}>Chỉnh sửa</button>{product.merchant_id_uuid&&<button className="chip !text-red-700" onClick={()=>void deleteProduct(product.id)}>Xóa</button>}</div>
   </div>)}</div>
  </>}

  {tab==='profile'&&<form onSubmit={saveProfile} className="card grid md:grid-cols-2 gap-3">
   <label>Tên gian hàng / HTX<input value={shopName} onChange={e=>setShopName(e.target.value)} required/></label>
   <label>Số điện thoại liên hệ<input type="tel" value={shopPhone} onChange={e=>setShopPhone(e.target.value)} required/></label>
   <label className="md:col-span-2">Địa chỉ tại Đồng Nai<input value={shopAddress} onChange={e=>setShopAddress(e.target.value)} required/></label>
   <label className="flex items-center gap-2"><input type="checkbox" checked={shopOpen} onChange={e=>setShopOpen(e.target.checked)}/>Đang mở bán</label>
   <button className="btn on w-fit" type="submit">Lưu hồ sơ Hộ dân</button>
  </form>}

  {tab==='voice'&&<div className="grid gap-3">{phrases.map((phrase,index)=><div key={index} className="card grid gap-2 md:grid-cols-[1fr_auto]">
   <b>{phrase[0]}</b><div className="md:col-span-2 text-sm text-slate-600">{phrase[1]}<br/>{phrase[2]}</div>
   <div className="flex gap-2"><button className="chip flex items-center gap-2" onClick={()=>{navigator.clipboard?.writeText(phrase[0]);setToast(lang==='vi'?'Đã sao chép':'Copied')}}><Copy size={16}/>Copy</button><button className="chip flex items-center gap-2" onClick={()=>{if('speechSynthesis'in window){const u=new SpeechSynthesisUtterance(phrase[0]);u.lang=lang==='en'?'en-US':lang==='kr'?'ko-KR':'vi-VN';speechSynthesis.speak(u)}}}><Volume2 size={16}/>{tx(lang,['Đọc loa','Speak','읽기'] as [string,string,string])}</button></div>
  </div>)}</div>}
 </>;
}
