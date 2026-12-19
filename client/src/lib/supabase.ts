import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL      = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!SUPABASE_URL)      console.error("Missing VITE_SUPABASE_URL");
if (!SUPABASE_ANON_KEY) console.error("Missing VITE_SUPABASE_ANON_KEY");

// Read before the client consumes the URL: did we arrive from a sign-in link or Google?
const arrival = new URL(window.location.href);
const arrivalHash = new URLSearchParams(arrival.hash.slice(1));
export const arrivedFromSignIn = ["code", "error_code", "error_description"].some(
  (key) => arrival.searchParams.has(key) || arrivalHash.has(key),
);

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    // PKCE: the magic link redirect carries a one-time code, not tokens in the URL.
    flowType: "pkce",
  },
});
