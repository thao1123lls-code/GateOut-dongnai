import {createClient} from '@supabase/supabase-js';
export const supabaseUrl=(import.meta.env.VITE_SUPABASE_URL as string|undefined)?.trim();
export const supabaseAnonKey=(import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined)?.trim();
const url=supabaseUrl;
const key=supabaseAnonKey;
export const supabase=url&&key?createClient(url,key,{
 auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce'}
}):null;
export const hasSupabase=!!supabase;
