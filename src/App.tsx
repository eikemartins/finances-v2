import { useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Alerts } from "./components/Alerts";
import { BudgetModal, Budgets } from "./components/Budgets";
import { Categories } from "./components/Categories";
import { Button, Chip } from "./components/ui";
import { ItemModal, type DeleteScope, type ItemDraft } from "./components/ItemModal";
import { ItemsTable } from "./components/ItemsTable";
import { Login } from "./components/Login";
import { Report } from "./components/Report";
import { Summary } from "./components/Summary";
import { MO_PT, mKey, normalize, upcoming, type Cat, type FinData, type MonthItem, type Orca, type Sec } from "./lib/finance";
import { supabase } from "./lib/supabase";
import { useFinance } from "./lib/useFinance";

type Toast = { text: string; undo?: () => void } | null;

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  const email = session?.user.email?.toLowerCase() ?? null;

  if (session === undefined) return <div className="min-h-screen bg-bg" />;
  if (!email) return <Login />;
  return <Finances email={email} />;
}

function Finances({ email }: { email: string }) {
  const { data, mutate, replace, status, ready, snapshot } = useFinance(email);
  const [y, setY] = useState(() => new Date().getFullYear());
  const [m, setM] = useState(() => new Date().getMonth());
  const [item, setItem] = useState<{ open: boolean; sec: Sec; editing: MonthItem | null }>({ open: false, sec: "desp", editing: null });
  const [budget, setBudget] = useState<{ open: boolean; orca: Orca | null }>({ open: false, orca: null });
  const [catsOpen, setCatsOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportYear, setReportYear] = useState(y);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const toastTimer = useRef<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const mk = mKey(y, m);
  const alerts = useMemo(() => upcoming(data, y, m), [data, y, m]);
  const cats = data.cats as Cat[];

  function notify(text: string, undo?: () => void) {
    setToast({ text, undo });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 5000);
  }

  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  function shift(delta: number) {
    const d = new Date(y, m + delta, 1);
    setY(d.getFullYear()); setM(d.getMonth());
  }
  function goToDate(dateStr: string) {
    const d = new Date(dateStr + "T12:00");
    if (!isNaN(d.getTime())) { setY(d.getFullYear()); setM(d.getMonth()); }
  }

  // ── Lançamentos ──
  function openNew(sec: Sec) { setItem({ open: true, sec, editing: null }); }
  function openEdit(i: MonthItem) { setItem({ open: true, sec: i.sec, editing: i }); }

  function saveItem(f: ItemDraft) {
    const { editing, sec } = item;
    mutate((d) => {
      if (editing?.isTemplate) {
        const k = `${editing.id}__${mk}`;
        d.overrides[k] = d.overrides[k] || {};
        Object.assign(d.overrides[k], { nome: f.nome, valor: f.valor, data: f.data, obs: f.obs, cat: f.cat });
      } else if (editing) {
        const arr = d.vars[mk] || [];
        const it = arr.find((x) => x.id === editing.id);
        if (it) Object.assign(it, { nome: f.nome, valor: f.valor, data: f.data, obs: f.obs, cat: f.cat, tipo: f.tipo });
        d.vars[mk] = arr;
      } else if (f.tipo === "fix" || f.tipo === "rep") {
        const templateDay = f.data ? Number(f.data.split("-")[2]) || 1 : 1;
        d.templates.push({
          id: Date.now(), sec, nome: f.nome, valor: f.valor, obs: f.obs, cat: f.cat,
          tipo: f.tipo, ciclo: f.ciclo, repeticoes: f.tipo === "rep" ? f.repeticoes : null,
          templateDay, startYear: y, startMonth: m,
        });
      } else {
        (d.vars[mk] ||= []).push({ id: Date.now(), sec, nome: f.nome, valor: f.valor, data: f.data, obs: f.obs, cat: f.cat, tipo: "var", pago: false });
      }
    });
    setItem((s) => ({ ...s, open: false }));
    notify(editing ? "Item atualizado" : "Item salvo");
  }

  function deleteItem(scope: DeleteScope) {
    const it = item.editing;
    if (!it) return;
    const snap = snapshot();
    mutate((d) => {
      if (!it.isTemplate) {
        d.vars[mk] = (d.vars[mk] || []).filter((x) => x.id !== it.id);
      } else if (scope === "month") {
        const k = `${it.id}__${mk}`;
        d.overrides[k] = { ...(d.overrides[k] || {}), __deleted: true };
      } else if (scope === "fromNow") {
        const t = d.templates.find((x) => x.id === it.id);
        if (t) { t.endYear = y; t.endMonth = m - 1; }
      } else {
        d.templates = d.templates.filter((t) => t.id !== it.id);
        Object.keys(d.overrides).filter((k) => k.startsWith(it.id + "__")).forEach((k) => delete d.overrides[k]);
      }
    });
    setItem((s) => ({ ...s, open: false }));
    notify(`"${it.nome}" excluído`, () => replace(snap));
  }

  function toggle(i: MonthItem) {
    mutate((d) => {
      if (i.isTemplate) {
        const k = `${i.id}__${mk}`;
        d.overrides[k] = d.overrides[k] || {};
        d.overrides[k].pago = !i.pago;
      } else {
        const arr = d.vars[mk] || [];
        const it = arr.find((x) => x.id === i.id);
        if (it) it.pago = !it.pago;
        d.vars[mk] = arr;
      }
    });
  }

  // ── Orçamentos ──
  function saveBudget(v: { emoji: string; nome: string; gasto: number; limite: number }) {
    const editing = budget.orca;
    mutate((d) => {
      d.orcaSpend[mk] = d.orcaSpend[mk] || {};
      if (editing) {
        const o = d.orca.find((x) => x.id === editing.id);
        if (o) Object.assign(o, { emoji: v.emoji, nome: v.nome, limite: v.limite });
        d.orcaSpend[mk][editing.id] = v.gasto;
      } else {
        const id = Date.now();
        d.orca.push({ id, emoji: v.emoji, nome: v.nome, limite: v.limite });
        d.orcaSpend[mk][id] = v.gasto;
      }
    });
    setBudget({ open: false, orca: null });
    notify(editing ? "Orçamento atualizado" : "Orçamento criado");
  }

  function deleteBudget() {
    const o = budget.orca;
    if (!o) return;
    const snap = snapshot();
    mutate((d) => {
      d.orca = d.orca.filter((x) => x.id !== o.id);
      Object.values(d.orcaSpend).forEach((mo) => delete mo[o.id]);
    });
    setBudget({ open: false, orca: null });
    notify(`"${o.nome}" excluído`, () => replace(snap));
  }

  // ── Categorias ──
  function renameCat(id: string, name: string) { mutate((d) => { const c = d.cats.find((x) => x.id === id); if (c) c.name = name; }); }
  function addCat(name: string, color: string) {
    mutate((d) => { d.cats.push({ id: `c${Date.now()}`, name, color }); });
  }
  function removeCat(id: string) {
    mutate((d) => { d.cats = d.cats.filter((c) => c.id !== id); });
  }

  // ── Importar / exportar ──
  function exportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `financas_${mk}.json`; a.click();
    URL.revokeObjectURL(url);
    setMenu(false);
  }
  function importJson(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const req = ["templates", "overrides", "vars", "orca", "orcaSpend"];
        const missing = req.filter((k) => !(k in parsed));
        if (missing.length) throw new Error("Chaves ausentes: " + missing.join(", "));
        if (!window.confirm("Isso substituirá todos os seus dados atuais. Continuar?")) return;
        replace(normalize(parsed as Partial<FinData>));
        notify("Dados importados");
      } catch (e) {
        window.alert("Arquivo inválido: " + (e as Error).message + "\n\nUse um JSON exportado por este app.");
      }
    };
    reader.readAsText(file);
  }

  const saveLabel = { idle: "", loading: "Carregando…", saving: "Salvando…", saved: "Salvo na nuvem", error: "Erro ao salvar" }[status];

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/95">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <span className="hidden text-[15px] font-semibold tracking-tight sm:inline">Finances</span>
            <nav className="hidden items-center gap-1 sm:flex">
              <span className="rounded-md bg-surface-2 px-2.5 h-8 flex items-center text-[13px]">Cash flow</span>
            </nav>
          </div>
          <div className="flex items-center gap-1">
            {saveLabel && <span className={`mr-2 hidden text-[11px] md:inline ${status === "error" ? "text-red" : "text-text-2"}`}>{saveLabel}</span>}
            <Alerts items={alerts} onGo={goToDate} />
            <Button variant="ghost" className="px-2 sm:px-3" onClick={() => { setReportYear(y); setReportOpen(true); }}>Relatório</Button>
            <Button variant="ghost" className="px-2 sm:px-3" onClick={() => setCatsOpen(true)}>Categorias</Button>
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenu((o) => !o)} className="flex h-8 w-8 items-center justify-center rounded-full border border-border-strong text-xs font-medium hover:bg-surface-2" aria-label="Conta">
                {email[0].toUpperCase()}
              </button>
              {menu && (
                <div className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-md border border-border-strong bg-surface">
                  <div className="border-b border-border px-4 py-3">
                    <p className="text-[11px] text-text-2">Conectado como</p>
                    <p className="truncate text-sm">{email}</p>
                  </div>
                  <button onClick={exportJson} className="block w-full px-4 py-2.5 text-left text-sm hover:bg-surface-2">Exportar backup (JSON)</button>
                  <button onClick={() => { setMenu(false); fileRef.current?.click(); }} className="block w-full px-4 py-2.5 text-left text-sm hover:bg-surface-2">Importar backup</button>
                  <button onClick={() => supabase.auth.signOut()} className="block w-full border-t border-border px-4 py-2.5 text-left text-sm text-red hover:bg-surface-2">Sair</button>
                </div>
              )}
              <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ""; }} />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Cash flow</h1>
            <p className="text-sm text-text-2">{MO_PT[m]} de {y}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button variant="secondary" onClick={() => shift(-1)} aria-label="Mês anterior">←</Button>
            <Button variant="secondary" onClick={() => { setY(new Date().getFullYear()); setM(new Date().getMonth()); }}>Hoje</Button>
            <Button variant="secondary" onClick={() => shift(1)} aria-label="Próximo mês">→</Button>
          </div>
        </div>

        {!ready ? (
          <p className="py-16 text-center text-sm text-text-2">Carregando seus dados…</p>
        ) : (
          <>
            <Summary data={data} y={y} m={m} />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <ItemsTable data={data} sec="rec" y={y} m={m} onToggle={toggle} onEdit={openEdit} onAdd={openNew} />
                <ItemsTable data={data} sec="desp" y={y} m={m} onToggle={toggle} onEdit={openEdit} onAdd={openNew} />
              </div>
              <div>
                <Budgets data={data} y={y} m={m} onOpen={(o) => setBudget({ open: true, orca: o })} />
              </div>
            </div>
          </>
        )}
      </main>

      <ItemModal
        open={item.open} onClose={() => setItem((s) => ({ ...s, open: false }))}
        sec={item.sec} editing={item.editing} y={y} m={m} cats={cats}
        onSave={saveItem} onDelete={deleteItem}
      />
      <BudgetModal
        open={budget.open} onClose={() => setBudget({ open: false, orca: null })}
        orca={budget.orca} y={y} m={m}
        spent={budget.orca ? data.orcaSpend[mk]?.[budget.orca.id] || 0 : 0}
        onSave={saveBudget} onDelete={deleteBudget}
      />
      <Categories open={catsOpen} onClose={() => setCatsOpen(false)} cats={cats} onRename={renameCat} onAdd={addCat} onRemove={removeCat} />
      <Report open={reportOpen} onClose={() => setReportOpen(false)} data={data} year={reportYear} setYear={setReportYear} />

      {toast && (
        <div className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-4 rounded-md border border-border-strong bg-surface px-4 py-2.5 text-sm shadow-none">
          <span>{toast.text}</span>
          {toast.undo && <button onClick={() => { toast.undo?.(); setToast(null); }} className="text-text underline underline-offset-2">Desfazer</button>}
          <Chip active={false} onClick={() => setToast(null)}>OK</Chip>
        </div>
      )}
    </div>
  );
}
