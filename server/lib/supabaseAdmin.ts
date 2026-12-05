import { createClient } from "@supabase/supabase-js";

// Support both the backend-only variable and Vite-prefixed project URL. Never
// put the service role key in a VITE_ variable or expose it to the browser.
const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const serverSupabase = url && serviceRoleKey
  ? createClient(url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    })
  : null;
