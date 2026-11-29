import { useEffect, useState } from "react";
import { fmtBRL, formatInput, mKey, parseBRL, type FinData, type Orca } from "../lib/finance";
import { Button, Card, Field, Input, Modal } from "./ui";

export function Budgets({ data, y, m, onOpen }: { data: FinData; y: number; m: number; onOpen: (o: Orca | null) => void }) {
  const spend = data.orcaSpend[mKey(y, m)] || {};
  return (
    <Card className="p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium">Orçamentos</h3>
          <p className="text-[11px] text-text-2">Gasto do mês por categoria que você define</p>
        </div>
        <Button variant="secondary" onClick={() => onOpen(null)}>Novo</Button>
      </div>
      {data.orca.length === 0 ? (
        <p className="py-6 text-center text-xs text-text-2">Nenhum orçamento criado.</p>
      ) : (
        <div className="space-y-4">
          {data.orca.map((o) => {
            const gasto = spend[o.id] || 0;
            const pct = Math.min((gasto / o.limite) * 100, 100);
            const tone = pct < 70 ? "bg-green" : pct < 100 ? "bg-amber" : "bg-red";
            const rest = o.limite - gasto;
            return (
              <button key={o.id} onClick={() => onOpen(o)} className="block w-full text-left">
                <div className="mb-1.5 flex items-baseline justify-between">
                  <span className="text-sm">{o.emoji || "📦"} {o.nome}</span>
                  <span className="font-mono text-xs tabular-nums">{fmtBRL(gasto)} <span className="text-text-2">de {fmtBRL(o.limite)}</span></span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-surface-2">
                  <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1 text-[11px] text-text-2">
                  {rest >= 0 ? `Faltam ${fmtBRL(rest)}` : <span className="text-red">{fmtBRL(-rest)} acima do limite</span>}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export function BudgetModal({ open, onClose, orca, y, m, spent, onSave, onDelete }: {
  open: boolean; onClose: () => void; orca: Orca | null; y: number; m: number; spent: number;
  onSave: (v: { emoji: string; nome: string; gasto: number; limite: number }) => void; onDelete: () => void;
}) {
  const [emoji, setEmoji] = useState("");
  const [nome, setNome] = useState("");
  const [gasto, setGasto] = useState("");
  const [limite, setLimite] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!open) return;
    setErr("");
    setEmoji(orca?.emoji ?? "");
    setNome(orca?.nome ?? "");
    setGasto(spent ? formatInput(spent) : "");
    setLimite(orca ? formatInput(orca.limite) : "");
  }, [open, orca, spent]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) { setErr("Informe um nome."); return; }
    const lim = parseBRL(limite);
    if (!lim) { setErr("Informe o limite."); return; }
    onSave({ emoji: emoji.trim() || "📦", nome: nome.trim(), gasto: parseBRL(gasto), limite: lim });
  }

  return (
    <Modal open={open} onClose={onClose} title={orca ? "Editar orçamento" : "Novo orçamento"}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-[72px_1fr] gap-3">
          <Field label="Ícone"><Input value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={4} className="text-center" /></Field>
          <Field label="Nome"><Input value={nome} onChange={(e) => setNome(e.target.value)} autoFocus placeholder="Ex.: Mercado" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Gasto em ${y}-${String(m + 1).padStart(2, "0")}`}><Input className="font-mono" value={gasto} onChange={(e) => setGasto(e.target.value)} onBlur={() => setGasto(formatInput(parseBRL(gasto)))} placeholder="0,00" /></Field>
          <Field label="Limite (R$)"><Input className="font-mono" value={limite} onChange={(e) => setLimite(e.target.value)} onBlur={() => setLimite(formatInput(parseBRL(limite)))} placeholder="0,00" /></Field>
        </div>
        {err && <p className="text-xs text-red">{err}</p>}
        <div className="flex items-center justify-between pt-1">
          {orca ? <Button type="button" variant="danger" onClick={onDelete}>Excluir</Button> : <span />}
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
