import { useState } from "react";
import { supabase } from "../lib/supabase";
import { Button, Input } from "./ui";

export function Login() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean.includes("@")) { setMsg({ text: "Digite um e-mail válido.", ok: false }); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: clean,
      options: { emailRedirectTo: window.location.origin + window.location.pathname },
    });
    setBusy(false);
    setMsg(error
      ? { text: "Não foi possível enviar o link. Aguarde alguns minutos e tente de novo.", ok: false }
      : { text: `Enviamos um link de acesso para ${clean}. Abra o e-mail e clique no link.`, ok: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg p-4">
      <form onSubmit={send} className="w-full max-w-sm rounded-md border border-border-strong bg-surface p-6 space-y-5">
        <div className="space-y-1 text-center">
          <h1 className="text-lg font-semibold tracking-tight">Finances</h1>
          <p className="text-sm text-text-2">Digite seu e-mail. Enviaremos um link para entrar, sem senha.</p>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-text-2">E-mail</span>
          <Input type="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </label>
        {msg && <p className={`text-xs text-center ${msg.ok ? "text-text-2" : "text-red"}`}>{msg.text}</p>}
        <Button type="submit" className="w-full h-9" disabled={busy}>{busy ? "Enviando…" : "Entrar"}</Button>
        <p className="text-center text-[11px] text-text-2">Seus dados ficam salvos na nuvem e carregados automaticamente.</p>
      </form>
    </div>
  );
}
