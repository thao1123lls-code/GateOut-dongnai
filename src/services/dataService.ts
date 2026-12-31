import {supabase,isSupabaseConfigured} from '../lib/supabaseClient';
import {PRODUCTS} from '../data/mockData';

export type CloudOrderStatus='pending'|'packaging'|'in_locker'|'completed'|'cancelled'|'picked_up';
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
 customer_name?:string|null;
 packing_type?:string|null;
 destination_country?:string|null;
 cancellation_reason?:string|null;
}
export interface CloudConfig{traffic_alpha:number;congestion_active:boolean;alert_message:string|null}
export interface CloudProduct{
 id:string;
 merchant_id:string;
 merchant_id_uuid:string|null;
 merchant_slug:string|null;
 name:string;
 category:string;
 description:string|null;
 origin:string|null;
 weight_kg:number|null;
 price_vnd:number;
 co2_saved_g:number;
 air_ready_approved:boolean;
 in_stock:boolean;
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
 const {data:cloudProducts,error:productError}=await supabase.from('products')
  .select('id,merchant_id,merchant_slug,in_stock,price_vnd,co2_saved_g')
  .in('id',[...new Set(ids)]);
 if(productError)throw productError;
 const available=(cloudProducts??[]).filter((row:any)=>row.in_stock!==false);
 const groups=new Map<string,string[]>();
 available.forEach((product:any)=>{
  const merchantId=String(product.merchant_slug||product.merchant_id||'locan');
  groups.set(merchantId,[...(groups.get(merchantId)??[]),product.id]);
 });
 if(!groups.size)throw new Error('Không có sản phẩm hợp lệ.');
 const rows=[...groups.entries()].map(([merchantId,groupIds],index)=>{
  const groupItems=groupIds.map(id=>{
   const cloud=available.find((product:any)=>product.id===id);
   if(cloud)return {price:Number(cloud.price_vnd),co2:Number(cloud.co2_saved_g)};
   const local=PRODUCTS.find(product=>product.id===id);
   return local?{price:local.price,co2:local.co2}:{price:0,co2:0};
  }).filter(item=>item.price>0);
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

export async function updateCloudOrderStatus(
 id:string,
 status:CloudOrderStatus,
 lockerSlot?:string,
 cancellationReason?:string
){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const update:Record<string,unknown>={status};
 if(lockerSlot)update.locker_slot=lockerSlot;
 if(cancellationReason!==undefined)update.cancellation_reason=cancellationReason;
 const {error}=await supabase.from('orders').update(update).eq('order_code',id);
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

export interface ProductInput{
 id?:string;
 name:string;
 category:string;
 price_vnd:number;
 description:string;
 origin:string;
 weight_kg:number|null;
 liquid_ml:number|null;
 air_ready_approved:boolean;
 in_stock:boolean;
 co2_saved_g:number;
}

export async function createMerchantProduct(input:ProductInput){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const {data:{user},error:userError}=await supabase.auth.getUser();
 if(userError)throw userError;if(!user)throw new Error('Bạn cần đăng nhập.');
 const id=input.id?.trim()||`ocp-${crypto.randomUUID().replace(/-/g,'').slice(0,16)}`;
 const row={
  id,
  merchant_id:'locan',
  merchant_slug:'locan',
  merchant_id_uuid:user.id,
  name:input.name,
  category:input.category,
  price_vnd:input.price_vnd,
  description:input.description,
  origin:input.origin,
  weight_kg:input.weight_kg,
  liquid_ml:input.liquid_ml,
  air_ready_approved:input.air_ready_approved,
  in_stock:input.in_stock,
  co2_saved_g:input.co2_saved_g,
  qr_hash:`gateout-${id}`,
 };
 const {data,error}=await supabase.from('products').insert(row).select('*').single();
 if(error)throw error;
 return data as CloudProduct;
}

export async function updateMerchantProduct(id:string,input:Partial<ProductInput>){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const update:Record<string,unknown>={...input};
 delete update.id;
 const {error}=await supabase.from('products').update(update).eq('id',id);
 if(error)throw error;
}

export async function setMerchantProductStock(id:string,inStock:boolean){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const {error}=await supabase.from('products').update({in_stock:inStock}).eq('id',id);
 if(error)throw error;
}

export async function deleteMerchantProduct(id:string){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const {error}=await supabase.from('products').delete().eq('id',id).eq('merchant_id_uuid',(await supabase.auth.getUser()).data.user?.id??'');
 if(error)throw error;
}

export async function updateMerchantProfile(input:{shop_name:string;shop_address:string;shop_phone:string;is_shop_open:boolean}){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 const {data:{user},error:userError}=await supabase.auth.getUser();
 if(userError)throw userError;if(!user)throw new Error('Bạn cần đăng nhập.');
 const {error}=await supabase.from('profiles').update(input).eq('id',user.id);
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
