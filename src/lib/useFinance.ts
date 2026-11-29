import { useCallback, useEffect, useRef, useState } from "react";
import { emptyData, normalize, type FinData } from "./finance";
import { supabase } from "./supabase";

export type SaveStatus = "idle" | "loading" | "saving" | "saved" | "error";

/**
 * Estado dos lançamentos ligado à conta logada.
 * Tudo fica na nuvem (tabela finances_data, chave = e-mail). Não há cópia local,
 * então dados de uma conta nunca são enviados para outra.
 * A linha no banco é mesclada: outras chaves (ex.: dados de outros módulos) são preservadas.
 */
export function useFinance(email: string | null) {
  const [data, setData] = useState<FinData>(emptyData());
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [ready, setReady] = useState(false);
  const dataRef = useRef<FinData>(data);
  const rawRef = useRef<Record<string, unknown>>({});
  const timer = useRef<number | null>(null);
  const emailRef = useRef<string | null>(null);

  const write = useCallback(async (next: FinData) => {
    const who = emailRef.current;
    if (!who) return;
    setStatus("saving");
    const payload = { ...rawRef.current, finances: next };
    const { error } = await supabase
      .from("finances_data")
      .upsert({ user_id: who, data: payload, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) { setStatus("error"); return; }
    rawRef.current = payload;
    setStatus("saved");
  }, []);

  const scheduleSave = useCallback((next: FinData) => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => write(next), 500);
  }, [write]);

  // Carrega os dados da conta ao entrar
  useEffect(() => {
    emailRef.current = email;
    setReady(false);
    if (!email) return;
    let cancelled = false;
    (async () => {
      setStatus("loading");
      const { data: row, error } = await supabase
        .from("finances_data").select("data").eq("user_id", email).maybeSingle();
      if (cancelled) return;
      if (error) { setStatus("error"); return; }
      const raw = (row?.data ?? {}) as Record<string, unknown>;
      rawRef.current = raw;
      const next = normalize(raw.finances as Partial<FinData> | undefined);
      dataRef.current = next;
      setData(next);
      setStatus(row ? "saved" : "idle");
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, [email]);

  /** Altera os dados (função recebe uma cópia) e agenda o salvamento. */
  const mutate = useCallback((fn: (d: FinData) => void) => {
    const next = structuredClone(dataRef.current);
    fn(next);
    dataRef.current = next;
    setData(next);
    scheduleSave(next);
  }, [scheduleSave]);

  /** Substitui tudo (usado em importação e desfazer). Retorna a versão anterior. */
  const replace = useCallback((next: FinData) => {
    const prev = dataRef.current;
    dataRef.current = next;
    setData(next);
    scheduleSave(next);
    return prev;
  }, [scheduleSave]);

  return { data, mutate, replace, status, ready, snapshot: () => structuredClone(dataRef.current) };
}
