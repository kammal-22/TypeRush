/* TypeRush Supabase configuration.
   Replace the placeholder below with your complete sb_publishable_ key.
   Never put an sb_secret_ key in browser code. */
const SUPABASE_URL = "https://hlojkqlcboaysjqakgze.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__kksXwGdr5ay0MyeBSVNkw_TRV2kTVv";

if (!window.supabase) {
  throw new Error("Supabase library did not load. Check your internet connection.");
}
if (SUPABASE_PUBLISHABLE_KEY === "PASTE_YOUR_SB_PUBLISHABLE_KEY_HERE") {
  console.warn("Add your Supabase publishable key in auth-config.js before testing authentication.");
}

// Supabase persists the session in localStorage by default, like Gmail/GitHub.
window.typerushSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
);
