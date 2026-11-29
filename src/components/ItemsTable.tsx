import { useMemo, useState } from "react";
import { CICLO_LABEL, fmtBRL, getMonthItems, sumOf, type Cat, type FinData, type MonthItem, type Sec, type Tipo } from "../lib/finance";
import { Amount, Badge, Button, Card, Chip, Input } from "./ui";

type Filter = "all" | Tipo;
const FILTERS: [Filter, string][] = [["all", "Todos"], ["fix", "Fixas"], ["var", "Variáveis"], ["rep", "Repetidas"]];

function badgeFor(i: MonthItem) {
  if (i.tipo === "rep") return <Badge>{i.remaining ?? i.repeticoes}× restantes</Badge>;
  if (i.tipo === "fix") return <Badge>{CICLO_LABEL[i.ciclo ?? "monthly"]}</Badge>;
  return <Badge>Variável</Badge>;
}

export function ItemsTable({ data, sec, y, m, onToggle, onEdit, onAdd }: {
  data: FinData; sec: Sec; y: number; m: number;
  onToggle: (i: MonthItem) => void; onEdit: (i: MonthItem) => void; onAdd: (sec: Sec) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ col: "data" | "nome" | "valor"; dir: 1 | -1 }>({ col: "data", dir: 1 });
  const isDesp = sec === "desp";
  const all = getMonthItems(data, sec, y, m);

  const rows = useMemo(() => {
    let r = filter === "all" ? all : all.filter((i) => i.tipo === filter);
    const s = q.trim().toLowerCase();
    if (s) r = r.filter((i) => i.nome.toLowerCase().includes(s) || (i.obs || "").toLowerCase().includes(s));
    return [...r].sort((a, b) => {
      if (sort.col === "nome") return sort.dir * a.nome.localeCompare(b.nome, "pt-BR");
      if (sort.col === "valor") return sort.dir * (a.valor - b.valor);
      return sort.dir * (a.data || "").localeCompare(b.data || "");
    });
  }, [all, filter, q, sort]);

  const total = sumOf(rows);
  const cats = data.cats as Cat[];
  const head = (col: typeof sort.col, label: string, cls = "") => (
    <th className={`px-3 py-2 text-left text-xs font-normal text-text-2 cursor-pointer select-none hover:text-text ${cls}`}
      onClick={() => setSort((s) => ({ col, dir: s.col === col ? (s.dir === 1 ? -1 : 1) : 1 }))}>
      {label}{sort.col === col ? (sort.dir === 1 ? " ↑" : " ↓") : ""}
    </th>
  );

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
        <div className="mr-auto">
          <h2 className="text-sm font-medium">{isDesp ? "Despesas" : "Receitas"}</h2>
          <p className="text-[11px] text-text-2">Total{filter === "all" ? "" : ` · ${FILTERS.find((f) => f[0] === filter)?.[1]}`}: <Amount value={fmtBRL(total)} className="text-xs" /></p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map(([k, l]) => <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>{l}</Chip>)}
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Input placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} className="h-8 min-w-0 flex-1 sm:w-40 sm:flex-none" />
          <Button onClick={() => onAdd(sec)}>{isDesp ? "Nova despesa" : "Nova receita"}</Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-xs text-text-2">Nenhum {isDesp ? "lançamento" : "item"} neste mês.</p>
          <Button variant="secondary" onClick={() => onAdd(sec)}>{isDesp ? "Nova despesa" : "Nova receita"}</Button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-border">
              <tr>
                <th className="w-10 px-3 py-2" />
                {head("nome", "Nome")}
                {head("valor", "Valor", "text-right")}
                {head("data", "Data")}
                <th className="px-3 py-2 text-left text-xs font-normal text-text-2">Tipo</th>
                <th className="px-3 py-2 text-left text-xs font-normal text-text-2">Categoria</th>
                <th className="px-3 py-2 text-left text-xs font-normal text-text-2">Obs.</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => {
                const cat = cats.find((c) => c.id === i.cat);
                const dt = i.data ? new Date(i.data + "T12:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" }) : "—";
                return (
                  <tr key={`${i.isTemplate ? "t" : "v"}-${i.id}`} onClick={() => onEdit(i)}
                    className={`cursor-pointer border-b border-border last:border-0 hover:bg-surface-2 ${i.pago ? "opacity-50" : ""}`}>
                    <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" className="accent-current" checked={i.pago} onChange={() => onToggle(i)} aria-label="Pago" />
                    </td>
                    <td className="px-3 py-2.5">
                      {i.nome}{i.overridden && <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-amber align-middle" title="Editado neste mês" />}
                    </td>
                    <td className="px-3 py-2.5 text-right"><Amount value={fmtBRL(i.valor)} tone={isDesp ? "out" : "in"} /></td>
                    <td className="px-3 py-2.5 text-xs text-text-2">{dt}</td>
                    <td className="px-3 py-2.5">{badgeFor(i)}</td>
                    <td className="px-3 py-2.5 text-xs text-text-2">{cat ? <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.color }} />{cat.name}</span> : "—"}</td>
                    <td className="px-3 py-2.5 text-xs text-text-2 max-w-[160px] truncate" title={i.obs || ""}>{i.obs || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
