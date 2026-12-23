import { createClient } from "@supabase/supabase-js";

const DEFAULT_URL = "https://wljiztzzjyudxvcrnnyg.supabase.co";
const DEFAULT_ANON_KEY = "sb_publishable_KzcVD0H4DaSjPuvlIV6INQ_3AR1LmXI";

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

const supabaseUrl =
  rawUrl.startsWith("https://") || rawUrl.startsWith("http://")
    ? rawUrl
    : DEFAULT_URL;

const supabaseAnonKey = rawKey || DEFAULT_ANON_KEY;

export const isSupabaseConfigured = true;
export const supabase = createClient(supabaseUrl, supabaseAnonKey);