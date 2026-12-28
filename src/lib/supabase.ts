import { createClient } from "@supabase/supabase-js";

// Chave pública (publishable): vai no navegador. Quem protege os dados são as regras RLS.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL ?? "https://wcxicnvbacajlytbehjz.supabase.co",
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_ZUFFiwDjA_aFHlat4EITtg_ECbinC0n",
);
