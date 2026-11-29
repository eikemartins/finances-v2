import { useState } from "react";
import { byCategory, fmtBRL, fmtCompact, fmtSigned, getMonthItems, health, summarize, type Cat, type FinData, type Sec } from "../lib/finance";
import { Amount, Card, Chip } from "./ui";

export function Summary({ data, y, m }: { data: FinData; y: number; m: number }) {
  const s = summarize(data, y, m);
  const h = health(s, y, m);
  const [mode, setMode] = useState<Sec>("desp");
  const cats = byCategory(getMonthItems(data, mode, y, m), data.cats as Cat[]);
  const max = cats[0]?.val ?? 1;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-text-2">Receitas</p>
          <Amount value={fmtBRL(s.rT)} tone="in" className="mt-1 block text-xl" />
          <p className="mt-1 text-[11px] text-text-2">A receber {fmtBRL(s.rN)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-text-2">Despesas</p>
          <Amount value={fmtSigned(s.dT, "−")} tone="out" className="mt-1 block text-xl" />
          <p className="mt-1 text-[11px] text-text-2">A pagar {fmtBRL(s.dN)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-text-2">Saldo atual</p>
          <Amount value={fmtSigned(s.saldoAtual, s.saldoAtual < 0 ? "−" : "")} tone={s.saldoAtual < 0 ? "neg" : "pos"} className="mt-1 block text-xl" />
          <p className="mt-1 text-[11px] text-text-2">Recebido − pago</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-text-2">Saldo previsto</p>
          <Amount value={fmtSigned(s.saldoPrevisto, s.saldoPrevisto < 0 ? "−" : "")} tone={s.saldoPrevisto < 0 ? "neg" : "pos"} className="mt-1 block text-xl" />
          <p className="mt-1 text-[11px] text-text-2">Receitas − despesas</p>
        </Card>
      </div>

      {h && (
        <Card className="p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-text-2">Comprometimento da renda</span>
            <span className={h.tone === "green" ? "text-green" : h.tone === "amber" ? "text-amber" : "text-red"}>{h.status} · {h.pct}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div className={`h-full rounded-full transition-all ${h.tone === "green" ? "bg-green" : h.tone === "amber" ? "bg-amber" : "bg-red"}`} style={{ width: `${h.width}%` }} />
          </div>
          <p className="mt-2 text-[11px] text-text-2">{h.msg}</p>
        </Card>
      )}

      <Card className="p-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-medium">Por categoria</h3>
          <div className="flex gap-1.5">
            <Chip active={mode === "desp"} onClick={() => setMode("desp")}>Despesas</Chip>
            <Chip active={mode === "rec"} onClick={() => setMode("rec")}>Receitas</Chip>
          </div>
        </div>
        {cats.length === 0 ? (
          <p className="py-6 text-center text-xs text-text-2">Sem lançamentos neste mês.</p>
        ) : (
          <div className="space-y-3">
            {cats.map((c) => (
              <div key={c.id}>
                <div className="mb-1 flex items-baseline justify-between text-xs">
                  <span className="flex items-center gap-2 text-text-2">
                    <span className="inline-block h-2 w-2 rounded-full" style={{ background: c.color }} />
                    {c.name}
                  </span>
                  <span className="font-mono tabular-nums">{fmtCompact(c.val)} <span className="text-text-2">{c.pct}%</span></span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full opacity-80" style={{ width: `${Math.max(3, (c.val / max) * 100)}%`, background: c.color }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
