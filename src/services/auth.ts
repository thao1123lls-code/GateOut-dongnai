import type {Session} from '@supabase/supabase-js';
import {supabase} from './supabaseClient';

export type Role='PASSENGER'|'MERCHANT'|'ADMIN';
export interface Profile{
 id:string;
 email:string|null;
 full_name:string|null;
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
  .select('id,email,full_name,role,merchant_id')
  .eq('id',userId)
  .maybeSingle();
 if(error)throw error;
 return data as Profile|null;
}

export function getProfileDisplayName(profile:Pick<Profile,'full_name'|'email'>):string{
 return profile.full_name?.trim()||profile.email||'';
}

export const signUp=(email:string,password:string,fullName:string,redirectTo?:string)=>
 requireSupabase().auth.signUp({
  email:email.trim().toLowerCase(),
  password,
  options:{
   data:{full_name:fullName.trim(),name:fullName.trim(),role:'PASSENGER'},
   emailRedirectTo:redirectTo
  }
 });

export const signIn=(email:string,password:string)=>
 requireSupabase().auth.signInWithPassword({email:email.trim().toLowerCase(),password});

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
