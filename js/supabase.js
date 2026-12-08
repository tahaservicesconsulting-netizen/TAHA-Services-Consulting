// 1) Remplace ces deux valeurs par celles de ton projet Supabase.
// La clé anon/publishable peut être utilisée dans le navigateur avec des politiques RLS correctes.
// Ne place JAMAIS la clé service_role ici.
const SUPABASE_URL = "https://rklunxosgyzynyiifzdz.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_1k4R_IWFydHiYagMLxPyMg_HyiXMWCl";
const supabaseReady = window.supabase && SUPABASE_URL.includes(".supabase.co") && !SUPABASE_URL.includes("TON-PROJET") && !SUPABASE_ANON_KEY.includes("TA_CLE");
const db = supabaseReady ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;


