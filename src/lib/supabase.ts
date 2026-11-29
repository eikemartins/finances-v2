import { createClient } from "@supabase/supabase-js";

// Projeto próprio do finances-v2 (separado do app atual). A chave é pública (anon); a segurança está na regra de acesso (RLS).
const SB_URL = "https://axubmkvvtfldmouqmmsm.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF4dWJta3Z2dGZsZG1vdXFtbXNtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5NzYwMTIsImV4cCI6MjExMTU1MjAxMn0.OFzbOuQAqnpfaunjdp7WN0ni8CTRWaaY4aLJOsKkqog";

export const supabase = createClient(SB_URL, SB_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
