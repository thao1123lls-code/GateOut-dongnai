import type {Session} from '@supabase/supabase-js';
import {supabase} from './supabaseClient';

export type Role='PASSENGER'|'MERCHANT'|'ADMIN';
export interface Profile{
 id:string;
 email:string|null;
 full_name:string|null;
 phone:string|null;
 role:Role;
 merchant_id:string|null;
}

function requireSupabase(){
 if(!supabase)throw new Error('Supabase chưa được cấu hình.');
 return supabase;
}

export async function getProfile(userId:string):Promise<Profile|null>{
 const client=requireSupabase();
 const {data,error}=await client.from('profiles')
  .select('id,email,full_name,phone,role,merchant_id')
  .eq('id',userId)
  .maybeSingle();
 if(error)throw error;
 return data as Profile|null;
}

export function normalizeVietnamPhone(value:string):string|null{
 const phone=value.trim().replace(/[\s().-]/g,'');
 if(/^0[35789]\d{8}$/.test(phone))return `+84${phone.slice(1)}`;
 if(/^\+84[35789]\d{8}$/.test(phone))return phone;
 return null;
}

export function getProfileDisplayName(profile:Pick<Profile,'full_name'|'phone'|'email'>):string{
 const email=profile.email?.toLowerCase();
 return profile.full_name?.trim()||profile.phone||(email?.endsWith('@phone.gateout.vn')?'':profile.email)||'';
}

export const signUp=(email:string,password:string,role:'PASSENGER'|'MERCHANT'='PASSENGER',redirectTo?:string)=>
 requireSupabase().auth.signUp({
  email,
  password,
  options:{data:{role},emailRedirectTo:redirectTo}
 });

export const signIn=(email:string,password:string)=>
 requireSupabase().auth.signInWithPassword({email,password});

export const signUpWithPhone=(phone:string,password:string)=>
 requireSupabase().auth.signUp({
  phone,
  password,
  options:{data:{role:'PASSENGER',phone},channel:'sms'}
 });

export const signInWithPhone=(phone:string,password:string)=>
 requireSupabase().auth.signInWithPassword({phone,password});

export const verifyPhoneOtp=(phone:string,token:string)=>
 requireSupabase().auth.verifyOtp({phone,token,type:'sms'});

export const resendPhoneOtp=(phone:string)=>
 requireSupabase().auth.resend({phone,type:'sms'});

export const signOut=()=>requireSupabase().auth.signOut();

export async function getCurrentSession():Promise<Session|null>{
 const {data,error}=await requireSupabase().auth.getSession();
 if(error)throw error;
 return data.session;
}

export function safeReturnUrl(value:unknown){
 if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||value.includes('\\'))return '/';
 const url=new URL(value,'https://gateout.invalid');
 if(url.origin!=='https://gateout.invalid'||url.pathname==='/login'||url.pathname==='/auth/callback')return '/';
 return `${url.pathname}${url.search}${url.hash}`;
}
