import { useState } from "react";
import { byCategory, fmtBRL, fmtCompact, fmtSigned, getMonthItems, health, summarize, type Cat, type FinData, type Sec } from "../lib/finance";
import { Amount, Card, Chip } from "./ui";

function Row({ label, value, tone }: { label: string; value: string; tone?: "in" | "out" | "pos" | "neg" }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5 text-sm">
      <span className="text-text-2">{label}</span>
      <Amount value={value} tone={tone} className="text-sm" />
    </div>
  );
}

export function Summary({ data, y, m }: { data: FinData; y: number; m: number }) {
  const s = summarize(data, y, m);
  const h = health(s, y, m);
  const [mode, setMode] = useState<Sec>("desp");
  const cats = byCategory(getMonthItems(data, mode, y, m), data.cats as Cat[]);
  const max = cats[0]?.val ?? 1;
  const fin = s.saldoPrevisto;

  return (
    <div className="space-y-4">
      <Card className="space-y-5 p-5">
        <div>
          <p className="text-sm text-text-2">Saldo final</p>
          <Amount value={fmtSigned(fin, fin < 0 ? "−" : "")} tone={fin < 0 ? "neg" : "pos"} className="mt-1 block text-3xl" />
          <p className="mt-1 text-xs text-text-2">Receitas − despesas do mês</p>
        </div>

        {h && (
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-text-2">Saúde financeira</span>
              <span className={h.tone === "green" ? "text-green" : h.tone === "amber" ? "text-amber" : "text-red"}>{h.status} · {h.pct}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className={`h-full rounded-full transition-all ${h.tone === "green" ? "bg-green" : h.tone === "amber" ? "bg-amber" : "bg-red"}`} style={{ width: `${h.width}%` }} />
            </div>
            <p className="mt-2 text-[11px] text-text-2">{h.msg}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-text-2">Saldo atual</p>
            <Amount value={fmtSigned(s.saldoAtual, s.saldoAtual < 0 ? "−" : "")} tone={s.saldoAtual < 0 ? "neg" : "pos"} className="mt-1 block whitespace-nowrap text-base" />
            <p className="mt-1 text-[11px] text-text-2">Recebido − pago</p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-text-2">A receber</p>
            <Amount value={fmtBRL(s.rN)} className="mt-1 block whitespace-nowrap text-base" />
            <p className="mt-1 text-[11px] text-text-2">Pendente</p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-text-2">Receitas</p>
          <Row label="Total" value={fmtBRL(s.rT)} tone="in" />
          <Row label="Recebido" value={fmtBRL(s.rP)} />
          <Row label="Pendente" value={fmtBRL(s.rN)} />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-text-2">Despesas</p>
          <Row label="Total" value={fmtSigned(s.dT, "−")} tone="out" />
          <Row label="Pago" value={fmtSigned(s.dP, "−")} />
          <Row label="Pendente" value={fmtSigned(s.dN, "−")} />
        </div>
      </Card>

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
