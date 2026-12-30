import {createClient} from '@supabase/supabase-js';
export const supabaseUrl=(import.meta.env.VITE_SUPABASE_URL as string|undefined)?.trim();
export const supabaseAnonKey=(import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined)?.trim();
const url=supabaseUrl;
const key=supabaseAnonKey;
let passengerSession='';
try{passengerSession=localStorage.getItem('aeropulse_passenger_session')??''}catch{/* localStorage optional */}
export const supabase=url&&key?createClient(url,key,{
 auth:{persistSession:true,autoRefreshToken:true},
 global:{headers:passengerSession?{'x-aeropulse-session':passengerSession}:{}}
}):null;
export const hasSupabase=!!supabase;

export function setPassengerSessionHeader(sessionId:string){
 try{(supabase as any)?.rest?.headers?.set('x-aeropulse-session',sessionId)}catch{/* Header is optional */}
}
