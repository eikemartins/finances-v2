import { useEffect, useState } from "react";
import { CICLO_LABEL, DEFAULT_CATS, formatInput, MO_PT, parseBRL, type Cat, type Ciclo, type MonthItem, type Sec, type Tipo } from "../lib/finance";
import { Button, Field, Input, Modal, Select, Textarea } from "./ui";

export type ItemDraft = {
  tipo: Tipo; nome: string; valor: number; data: string; cat: string; obs: string; ciclo: Ciclo; repeticoes: number;
};
export type DeleteScope = "month" | "fromNow" | "all";

export function ItemModal({ open, onClose, sec, editing, y, m, cats, onSave, onDelete }: {
  open: boolean; onClose: () => void; sec: Sec; editing: MonthItem | null; y: number; m: number; cats: Cat[];
  onSave: (d: ItemDraft) => void; onDelete: (scope: DeleteScope) => void;
}) {
  const [f, setF] = useState<ItemDraft & { valorTxt: string }>({ tipo: "var", nome: "", valor: 0, valorTxt: "", data: "", cat: "", obs: "", ciclo: "monthly", repeticoes: 2 });
  const [err, setErr] = useState("");
  const [askDel, setAskDel] = useState(false);
  const isEdit = !!editing;
  const isTemplate = !!editing?.isTemplate;
  const mes = `${MO_PT[m]}/${String(y).slice(-2)}`;

  useEffect(() => {
    if (!open) return;
    setErr(""); setAskDel(false);
    if (editing) {
      setF({ tipo: editing.tipo, nome: editing.nome, valor: editing.valor, valorTxt: formatInput(editing.valor), data: editing.data, cat: editing.cat || "", obs: editing.obs || "", ciclo: (editing.ciclo as Ciclo) || "monthly", repeticoes: editing.repeticoes || 2 });
    } else {
      setF({ tipo: "var", nome: "", valor: 0, valorTxt: "", data: "", cat: "", obs: "", ciclo: "monthly", repeticoes: 2 });
    }
  }, [open, editing]);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.nome.trim()) { setErr("Informe um nome."); return; }
    const valor = parseBRL(f.valorTxt);
    if (!valor) { setErr("Informe um valor."); return; }
    if (f.tipo === "rep" && f.repeticoes < 2) { setErr("Repetições: mínimo 2."); return; }
    onSave({ ...f, nome: f.nome.trim(), valor, obs: f.obs.trim() });
  }

  const categories = cats.length ? cats : DEFAULT_CATS;
  const isRec = sec === "rec";

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Editar item" : isRec ? "Nova receita" : "Nova despesa"}>
      {askDel ? (
        <div className="space-y-3">
          <p className="text-sm">Como deseja excluir <span className="font-medium">{editing?.nome}</span>?</p>
          {!isTemplate && <p className="text-xs text-text-2">Este lançamento é avulso e será removido.</p>}
          {isTemplate && (
            <div className="space-y-2">
              <button onClick={() => onDelete("month")} className="w-full rounded-md border border-border p-3 text-left hover:bg-surface-2">
                <div className="text-sm font-medium">Só {mes}</div>
                <div className="text-xs text-text-2">Remove apenas deste mês. Meses anteriores e futuros não são afetados.</div>
              </button>
              <button onClick={() => onDelete("fromNow")} className="w-full rounded-md border border-border p-3 text-left hover:bg-surface-2">
                <div className="text-sm font-medium">Deste mês em diante</div>
                <div className="text-xs text-text-2">Encerra o item a partir de agora. O histórico é mantido.</div>
              </button>
              <button onClick={() => onDelete("all")} className="w-full rounded-md border border-red/40 p-3 text-left hover:bg-red/10">
                <div className="text-sm font-medium text-red">Todos os meses</div>
                <div className="text-xs text-text-2">Remove o item completamente, incluindo o histórico.</div>
              </button>
            </div>
          )}
          <div className="flex justify-end pt-2"><Button variant="ghost" onClick={() => setAskDel(false)}>Voltar</Button></div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5">
            {(["var", "fix", "rep"] as Tipo[]).map((t) => (
              <button key={t} type="button" disabled={isEdit && editing?.tipo !== t && isTemplate}
                onClick={() => set("tipo", t)}
                className={`h-8 rounded-md text-xs transition ${f.tipo === t ? "bg-text text-bg font-medium" : "border border-border-strong text-text-2 hover:text-text"}`}>
                {t === "var" ? "Variável" : t === "fix" ? "Fixa" : "Repetir"}
              </button>
            ))}
          </div>
          <Field label="Nome"><Input value={f.nome} onChange={(e) => set("nome", e.target.value)} autoFocus placeholder={isRec ? "Ex.: Salário" : "Ex.: Aluguel"} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Valor (R$)"><Input inputMode="decimal" value={f.valorTxt} onChange={(e) => set("valorTxt", e.target.value)} onBlur={() => set("valorTxt", formatInput(parseBRL(f.valorTxt)))} placeholder="0,00" className="font-mono" /></Field>
            {f.tipo === "var" ? (
              <Field label="Data"><Input type="date" value={f.data} onChange={(e) => set("data", e.target.value)} /></Field>
            ) : (
              <Field label="Dia do vencimento"><Input type="number" min={1} max={31} value={f.data ? Number(f.data.split("-")[2]) : ""} onChange={(e) => {
                const d = Math.min(31, Math.max(1, Number(e.target.value) || 1));
                set("data", `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
              }} /></Field>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Categoria">
              <Select value={f.cat} onChange={(e) => set("cat", e.target.value)}>
                <option value="">Sem categoria</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            {f.tipo === "fix" && (
              <Field label="Ciclo">
                <Select value={f.ciclo} onChange={(e) => set("ciclo", e.target.value as Ciclo)}>
                  {(Object.keys(CICLO_LABEL) as Ciclo[]).map((c) => <option key={c} value={c}>{CICLO_LABEL[c]}</option>)}
                </Select>
              </Field>
            )}
            {f.tipo === "rep" && (
              <Field label="Número de vezes"><Input type="number" min={2} max={120} value={f.repeticoes} onChange={(e) => set("repeticoes", Number(e.target.value) || 0)} /></Field>
            )}
          </div>
          <Field label="Observação"><Textarea value={f.obs} onChange={(e) => set("obs", e.target.value)} placeholder="Notas opcionais…" /></Field>
          {err && <p className="text-xs text-red">{err}</p>}
          <div className="flex items-center justify-between pt-1">
            {isEdit ? <Button type="button" variant="danger" onClick={() => setAskDel(true)}>Excluir</Button> : <span />}
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
              <Button type="submit">Salvar</Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}

export type { Sec };
