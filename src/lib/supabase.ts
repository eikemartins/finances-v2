import { createClient } from "@supabase/supabase-js";

// Mesmo projeto e mesma tabela do app atual. A chave é pública (anon); a segurança está na regra de acesso (RLS).
const SB_URL = "https://hdmavjxetttfnlptanja.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkbWF2anhldHR0Zm5scHRhbmphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2ODM2NTYsImV4cCI6MjA5MTI1OTY1Nn0.L-aa2W8If_e-qexujjG-U6b9BljWYlw2Qb5rAimYP3w";

export const supabase = createClient(SB_URL, SB_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
