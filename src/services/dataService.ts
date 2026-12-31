import {supabase,isSupabaseConfigured} from '../lib/supabaseClient';
import {PRODUCTS} from '../data/mockData';

export type CloudOrderStatus='pending'|'in_locker'|'picked_up';
export interface CloudOrder{
 id:string;
 order_code:string;
 user_id:string|null;
 flight_code:string;
 merchant_id:string;
 items:string[]|unknown[];
 total_vnd:number;
 co2_saved_g:number;
 locker_slot:string;
 status:CloudOrderStatus;
 created_at:string;
}
export interface CloudConfig{traffic_alpha:number;congestion_active:boolean;alert_message:string|null}
export interface CloudProduct{
 id:string;
 merchant_id:string;
 name:string;
 category:string;
 price_vnd:number;
 co2_saved_g:number;
 air_ready_approved:boolean;
 liquid_ml:number|null;
 customs_meta:unknown;
 qr_hash:string|null;
}

const merchantForProduct=(id:string)=>{
 const p=PRODUCTS.find(x=>x.id===id);
 if(p?.coop.includes('Tân Triều'))return 'tantrieu';
 if(p?.coop.includes('Lộc An')||p?.coop.includes('Bình Sơn'))return 'locan';
 if(p?.coop.includes('Gốm'))return 'bienhoa';
 return 'locan';
};

export async function placeCloudOrder(ids:string[],locker:string,flightCode:string){
 if(!supabase||!isSupabaseConfigured)throw new Error('Supabase chưa được cấu hình.');
 const {data:{user},error:userError}=await supabase.auth.getUser();
 if(userError)throw userError;
 if(!user)throw new Error('Bạn cần đăng nhập trước khi đặt hàng.');
 const groups=new Map<string,string[]>();
 ids.forEach(id=>{
  if(!PRODUCTS.some(product=>product.id===id))return;
  const merchantId=merchantForProduct(id);
  groups.set(merchantId,[...(groups.get(merchantId)??[]),id]);
 });
 if(!groups.size)throw new Error('Không có sản phẩm hợp lệ.');
 const rows=[...groups.entries()].map(([merchantId,groupIds],index)=>{
  const groupItems=groupIds.map(id=>PRODUCTS.find(product=>product.id===id)!);
  return {
   order_code:`DN${Date.now()}${crypto.randomUUID().replace(/-/g,'').slice(0,8)}${index+1}`,
   user_id:user.id,
   flight_code:flightCode,
   merchant_id:merchantId,
   items:groupIds,
   total_vnd:groupItems.reduce((sum,product)=>sum+product.price,0),
   co2_saved_g:groupItems.reduce((sum,product)=>sum+product.co2,0),
   locker_slot:locker,
   status:'pending' as const
  };
 });
 const {data,error}=await supabase.from('orders').insert(rows).select();
 if(error)throw error;
 return (data??[]) as CloudOrder[];
}

export async function getCloudOrders(){
 if(!supabase)return [];
 const {data,error}=await supabase.from('orders').select('*').order('created_at',{ascending:false});
 if(error)throw error;
 return (data??[]) as CloudOrder[];
}

export async function getPassengerOrders(){
 if(!supabase)return [];
 const {data:{user},error:userError}=await supabase.auth.getUser();
 if(userError)throw userError;
 if(!user)return [];
 const {data,error}=await supabase.from('orders').select('*')
  .eq('user_id',user.id).order('created_at',{ascending:false});
 if(error)throw error;
 return (data??[]) as CloudOrder[];
}

export async function updateCloudOrderStatus(id:string,status:CloudOrderStatus){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const {error}=await supabase.from('orders').update({status}).eq('order_code',id);
 if(error)throw error;
}

export async function getSystemConfig(){
 if(!supabase)return null;
 const {data,error}=await supabase.from('system_config')
  .select('traffic_alpha,congestion_active,alert_message').eq('id',1).maybeSingle();
 if(error)throw error;
 return data as CloudConfig|null;
}

export async function updateSystemConfig(traffic_alpha:number,congestion_active:boolean,alert_message:string|null){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const {error}=await supabase.from('system_config')
  .update({traffic_alpha,congestion_active,alert_message,updated_at:new Date().toISOString()}).eq('id',1);
 if(error)throw error;
}

export async function getCloudProducts(){
 if(!supabase)return [];
 const {data,error}=await supabase.from('products').select('*').order('name');
 if(error)throw error;
 return (data??[]) as CloudProduct[];
}

export async function updateProductApproval(productId:string,approved:boolean){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const {error}=await supabase.from('products').update({air_ready_approved:approved}).eq('id',productId);
 if(error)throw error;
}

export async function resetCloudDemo(){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const {error:orderError}=await supabase.from('orders').delete().neq('order_code','');
 if(orderError)throw orderError;
 await updateSystemConfig(1,false,null);
}

export async function pingSupabase(){
 if(!supabase||!navigator.onLine)return false;
 try{
  const {error}=await supabase.from('system_config').select('id').eq('id',1).limit(1);
  return !error;
 }catch{return false}
}

export function subscribeOrders(callback:(order:CloudOrder,event:'INSERT'|'UPDATE')=>void){
 const client=supabase;if(!client)return ()=>{};
 const channel=client.channel('orders-live')
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'orders'},payload=>{
   callback(payload.new as CloudOrder,'INSERT');
  })
  .on('postgres_changes',{event:'UPDATE',schema:'public',table:'orders'},payload=>{
   callback(payload.new as CloudOrder,'UPDATE');
  })
  .subscribe();
 return ()=>{void client.removeChannel(channel)};
}

export function subscribeTraffic(callback:(config:CloudConfig)=>void){
 const client=supabase;if(!client)return ()=>{};
 const channel=client.channel('traffic-live').on('postgres_changes',{event:'UPDATE',schema:'public',table:'system_config'},payload=>{
  const row=payload.new as Partial<CloudConfig>;
  callback({
   traffic_alpha:Number(row.traffic_alpha),
   congestion_active:!!row.congestion_active,
   alert_message:row.alert_message??null
  });
 }).subscribe();
 return ()=>{void client.removeChannel(channel)};
}

export function subscribeProducts(callback:(product:CloudProduct)=>void){
 const client=supabase;if(!client)return ()=>{};
 const channel=client.channel('products-live')
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'products'},payload=>callback(payload.new as CloudProduct))
  .on('postgres_changes',{event:'UPDATE',schema:'public',table:'products'},payload=>callback(payload.new as CloudProduct))
  .subscribe();
 return ()=>{void client.removeChannel(channel)};
}
