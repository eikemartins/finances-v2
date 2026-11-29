import { useEffect, useRef, useState } from "react";
import { fmtBRL, type UpcomingItem } from "../lib/finance";
import { Badge } from "./ui";

export function Alerts({ items, onGo }: { items: UpcomingItem[]; onGo: (dateStr: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-label="Contas a vencer" className="relative flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md px-2 sm:px-2.5 text-[13px] text-text-2 hover:bg-surface-2 hover:text-text">
        <span className="hidden sm:inline">Contas a vencer</span><span className="sm:hidden">Vencer</span>
        {items.length > 0 && <span className="rounded-full bg-red px-1.5 text-[10px] font-semibold text-white">{items.length > 9 ? "9+" : items.length}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-md border border-border-strong bg-surface shadow-none">
          <div className="border-b border-border px-4 py-2.5 text-xs text-text-2">Próximos 7 dias</div>
          {items.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-text-2">Nenhuma conta vencendo nos próximos 7 dias.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((it) => {
                const lbl = it.diffDays === 0 ? "Hoje" : it.diffDays === 1 ? "Amanhã" : `Em ${it.diffDays} dias`;
                return (
                  <li key={`${it.sec}-${it.id}-${it.data}`}>
                    <button onClick={() => { setOpen(false); onGo(it.data); }} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-surface-2">
                      <span className={`h-1.5 w-1.5 rounded-full ${it.diffDays <= 0 ? "bg-red" : "bg-amber"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm">{it.sec === "desp" ? "↓" : "↑"} {it.nome}</span>
                        <span className="block text-[11px] text-text-2">{fmtBRL(it.valor)} · {lbl}</span>
                      </span>
                      <Badge tone={it.sec === "desp" ? "red" : "green"}>{it.sec === "desp" ? "Despesa" : "Receita"}</Badge>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
