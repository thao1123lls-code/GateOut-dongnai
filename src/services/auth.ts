import {supabase} from './supabaseClient';
export type Role='passenger'|'merchant'|'admin'|null;
export interface Profile{id:string;email:string;role:Role}
export async function getProfile():Promise<Profile|null>{
 if(!supabase)return null;
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return null;
 const {data}=await supabase.from('profiles').select('id,email,role').eq('id',user.id).single();
 return data as Profile|null;
}
export const signUp=(email:string,password:string)=>supabase!.auth.signUp({email,password});
export const signIn=(email:string,password:string)=>supabase!.auth.signInWithPassword({email,password});
export const signOut=()=>supabase!.auth.signOut();
