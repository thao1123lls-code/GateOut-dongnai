import {supabase as legacyClient,hasSupabase as legacyConfigured} from '../services/supabaseClient';

export const supabase=legacyClient;
export const isSupabaseConfigured=legacyConfigured;
