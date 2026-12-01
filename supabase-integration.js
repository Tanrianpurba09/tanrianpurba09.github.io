import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://hnhbavlgqbkxbvqdrlgh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Lb2iv7AJ1bABxADToJ9g4Q_S6CczSYN";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

window.rangersSupabase = supabase;
window.hanSupabase = supabase;

async function ensureProfile(session) {
  if (!session?.user) return;
  try {
    const { data } = await supabase.from("profiles").select("id").eq("id", session.user.id).maybeSingle();
    if (!data) await supabase.rpc("ensure_my_profile");
  } catch (error) {
    console.warn("Han profile setup will retry when needed.", error);
  }
}

supabase.auth.onAuthStateChange((_event, session) => {
  window.rangersAccountId = session?.user?.id || "guest";
  window.dispatchEvent(new Event("rangers-auth-state"));
  window.dispatchEvent(new Event("han-auth-state"));
  if (session) setTimeout(() => ensureProfile(session), 0);
});

supabase.auth.getSession().then(({ data }) => {
  window.rangersAccountId = data?.session?.user?.id || "guest";
  if (data?.session) ensureProfile(data.session);
  window.dispatchEvent(new Event("rangers-auth-state"));
  window.dispatchEvent(new Event("han-auth-state"));
});
