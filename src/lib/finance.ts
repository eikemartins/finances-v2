// Lógica de finanças (portada do app atual, sem interface).
export type Sec = "rec" | "desp";
export type Tipo = "var" | "fix" | "rep";
export type Ciclo = "monthly" | "biweekly" | "weekly" | "quarterly" | "semiannual" | "annual";

export interface Cat { id: string; name: string; color: string }

export interface Template {
  id: number; sec: Sec; nome: string; valor: number; obs: string; cat: string;
  tipo: "fix" | "rep"; ciclo?: Ciclo; repeticoes?: number | null; templateDay: number;
  startYear: number; startMonth: number; endYear?: number | null; endMonth?: number | null;
}

export interface VarItem {
  id: number; sec: Sec; nome: string; valor: number; data: string; obs: string; cat: string;
  tipo: "var"; pago: boolean;
}

export interface Override {
  nome?: string; valor?: number; data?: string; obs?: string; cat?: string;
  pago?: boolean; __deleted?: boolean;
}

export interface Orca { id: number; emoji: string; nome: string; limite: number }

export interface FinData {
  templates: Template[];
  overrides: Record<string, Override>;
  vars: Record<string, VarItem[]>;
  orca: Orca[];
  orcaSpend: Record<string, Record<string, number>>;
  cats: Cat[];
}

export interface MonthItem {
  id: number; sec: Sec; nome: string; valor: number; data: string; obs: string; cat: string;
  tipo: Tipo; ciclo?: Ciclo; repeticoes?: number | null; remaining: number | null;
  pago: boolean; isTemplate: boolean; overridden: boolean;
}

export const DEFAULT_CATS: Cat[] = [
  { id: "moradia", name: "Moradia", color: "#3b82f6" },
  { id: "alimentacao", name: "Alimentação", color: "#22c55e" },
  { id: "transporte", name: "Transporte", color: "#eab308" },
  { id: "saude", name: "Saúde", color: "#ef4444" },
  { id: "lazer", name: "Lazer", color: "#8b5cf6" },
  { id: "educacao", name: "Educação", color: "#f97316" },
  { id: "cartao", name: "Cartão de Crédito", color: "#ec4899" },
  { id: "cartao_s", name: "Cartão de Débito", color: "#f43f5e" },
  { id: "assinaturas", name: "Assinaturas", color: "#06b6d4" },
  { id: "imposto", name: "Imposto", color: "#4ade80" },
  { id: "salario", name: "Salário", color: "#22c55e" },
  { id: "renda", name: "Renda", color: "#818cf8" },
  { id: "freelance", name: "Freelance", color: "#e879f9" },
  { id: "venda", name: "Venda", color: "#34d399" },
  { id: "outros", name: "Outros", color: "#71717a" },
];

export const MO_PT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
export const CICLO_LABEL: Record<Ciclo, string> = {
  monthly: "Mensal", biweekly: "Quinzenal", weekly: "Semanal",
  quarterly: "Trimestral", semiannual: "Semestral", annual: "Anual",
};

export function emptyData(): FinData {
  return { templates: [], overrides: {}, vars: {}, orca: [], orcaSpend: {}, cats: [...DEFAULT_CATS] };
}

/** Garante que os dados vindos do banco tenham a forma esperada. */
export function normalize(raw: Partial<FinData> | null | undefined): FinData {
  const d = emptyData();
  if (!raw) return d;
  d.templates = Array.isArray(raw.templates) ? raw.templates : [];
  d.overrides = raw.overrides && typeof raw.overrides === "object" ? raw.overrides : {};
  d.vars = raw.vars && typeof raw.vars === "object" ? raw.vars : {};
  d.orca = Array.isArray(raw.orca) ? raw.orca : [];
  d.orcaSpend = raw.orcaSpend && typeof raw.orcaSpend === "object" ? raw.orcaSpend : {};
  const cats = Array.isArray(raw.cats) ? raw.cats : [];
  d.cats = [...cats];
  DEFAULT_CATS.forEach((dc) => { if (!d.cats.find((c) => c.id === dc.id)) d.cats.push({ ...dc }); });
  return d;
}

export const mKey = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, "0")}`;
const lastDay = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const clamp = (y: number, m: number, d: number) => Math.min(d, lastDay(y, m));
const ovKey = (tid: number, mk: string) => `${tid}__${mk}`;

export function templateAppearsInMonth(t: Template, y: number, m: number): boolean {
  const abs = y * 12 + m;
  const startAbs = t.startYear * 12 + t.startMonth;
  if (t.endYear != null && t.endMonth != null && abs > t.endYear * 12 + t.endMonth) return false;
  if (t.tipo === "fix") {
    const c = t.ciclo || "monthly";
    if (c === "monthly" || c === "biweekly" || c === "weekly") return abs >= startAbs;
    if (c === "quarterly") return (abs - startAbs) % 3 === 0 && abs >= startAbs;
    if (c === "semiannual") return (abs - startAbs) % 6 === 0 && abs >= startAbs;
    if (c === "annual") return (abs - startAbs) % 12 === 0 && abs >= startAbs;
  }
  if (t.tipo === "rep") {
    const endAbs = startAbs + ((t.repeticoes || 1) - 1);
    return abs >= startAbs && abs <= endAbs;
  }
  return false;
}

export function getMonthItems(d: FinData, sec: Sec, y: number, m: number): MonthItem[] {
  const mk = mKey(y, m);
  const items: MonthItem[] = [];
  d.templates.filter((t) => t.sec === sec).forEach((t) => {
    if (!templateAppearsInMonth(t, y, m)) return;
    const ov = d.overrides[ovKey(t.id, mk)] || {};
    if (ov.__deleted) return;
    const day = clamp(y, m, t.templateDay || 1);
    const dateStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const remaining = t.tipo === "rep" ? t.startYear * 12 + t.startMonth + ((t.repeticoes || 1) - 1) - (y * 12 + m) + 1 : null;
    items.push({
      id: t.id, sec, nome: ov.nome ?? t.nome, valor: ov.valor ?? t.valor, data: ov.data ?? dateStr,
      obs: ov.obs ?? t.obs ?? "", cat: ov.cat ?? t.cat ?? "", tipo: t.tipo, ciclo: t.ciclo,
      repeticoes: t.repeticoes, remaining, pago: ov.pago ?? false, isTemplate: true,
      overridden: Object.keys(ov).filter((k) => k !== "pago").length > 0,
    });
  });
  (d.vars[mk] || []).filter((v) => v.sec === sec).forEach((v) => {
    items.push({ ...v, isTemplate: false, remaining: null, overridden: false, tipo: v.tipo });
  });
  return items;
}

export const sumOf = (items: MonthItem[]) => items.reduce((s, i) => s + i.valor, 0);

export interface MonthSummary { rT: number; rP: number; rN: number; dT: number; dP: number; dN: number; saldoAtual: number; saldoPrevisto: number }

export function summarize(d: FinData, y: number, m: number): MonthSummary {
  const ri = getMonthItems(d, "rec", y, m);
  const di = getMonthItems(d, "desp", y, m);
  const paid = (a: MonthItem[]) => sumOf(a.filter((i) => i.pago));
  const rT = sumOf(ri), rP = paid(ri), dT = sumOf(di), dP = paid(di);
  return { rT, rP, rN: rT - rP, dT, dP, dN: dT - dP, saldoAtual: rP - dP, saldoPrevisto: rT - dT };
}

export function health(s: MonthSummary, y: number, m: number, now = new Date()) {
  const totalDays = lastDay(y, m);
  const isCurrent = y === now.getFullYear() && m === now.getMonth();
  const today = isCurrent ? now.getDate() : totalDays;
  if (s.rT > 0) {
    const pct = Math.round((s.dT / s.rT) * 100);
    const status = pct <= 60 ? "Saudável" : pct <= 85 ? "Atenção" : pct >= 100 ? "No limite" : "Crítico";
    const tone = pct <= 60 ? "green" : pct <= 85 ? "amber" : "red";
    return { pct, status, tone, width: Math.min(pct, 100), msg: `Dia ${today} de ${totalDays}${totalDays - today > 0 ? ` · ${totalDays - today} dias restantes` : ""}.` };
  }
  if (s.dT > 0) return { pct: 100, status: "Sem receita", tone: "red", width: 100, msg: "Nenhuma receita registrada este mês." };
  return null;
}

export function byCategory(items: MonthItem[], cats: Cat[]) {
  const acc: Record<string, number> = {};
  items.forEach((i) => { const k = i.cat || "outros"; acc[k] = (acc[k] || 0) + i.valor; });
  const total = sumOf(items);
  return Object.entries(acc)
    .sort((a, b) => b[1] - a[1])
    .map(([id, val]) => {
      const c = cats.find((x) => x.id === id);
      return { id, name: c?.name ?? id, color: c?.color ?? "#71717a", val, pct: total > 0 ? Math.round((val / total) * 100) : 0 };
    });
}

export interface UpcomingItem extends MonthItem { diffDays: number }

/** Contas a vencer nos próximos 7 dias (mês atual e seguinte), sem pagas. */
export function upcoming(d: FinData, y: number, m: number, today = new Date()): UpcomingItem[] {
  const t0 = new Date(today); t0.setHours(0, 0, 0, 0);
  const out: UpcomingItem[] = [];
  for (let delta = 0; delta <= 1; delta++) {
    let yy = y, mm = m + delta;
    if (mm > 11) { mm = 0; yy++; }
    [...getMonthItems(d, "desp", yy, mm), ...getMonthItems(d, "rec", yy, mm)].forEach((it) => {
      if (it.pago || !it.data) return;
      const dt = new Date(it.data + "T12:00");
      if (isNaN(dt.getTime())) return;
      dt.setHours(0, 0, 0, 0);
      const diffDays = Math.round((dt.getTime() - t0.getTime()) / 86400000);
      if (diffDays >= 0 && diffDays <= 7) out.push({ ...it, diffDays });
    });
  }
  const seen = new Set<number>();
  return out.filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true))).sort((a, b) => a.diffDays - b.diffDays);
}

export function yearReport(d: FinData, y: number) {
  const rows = Array.from({ length: 12 }, (_, m) => {
    const r = sumOf(getMonthItems(d, "rec", y, m));
    const dd = sumOf(getMonthItems(d, "desp", y, m));
    return { m, r, d: dd, bal: r - dd };
  });
  const totalRec = rows.reduce((s, r) => s + r.r, 0);
  const totalDesp = rows.reduce((s, r) => s + r.d, 0);
  const active = rows.filter((r) => r.r > 0 || r.d > 0);
  const best = active.reduce<null | (typeof rows)[number]>((b, r) => (!b || r.bal > b.bal ? r : b), null);
  const worst = active.reduce<null | (typeof rows)[number]>((b, r) => (!b || r.bal < b.bal ? r : b), null);
  return { rows, totalRec, totalDesp, totalBal: totalRec - totalDesp, best, worst, max: Math.max(1, ...rows.map((r) => Math.max(r.r, r.d))) };
}

export const fmtBRL = (v: number) => "R$ " + Number(Math.abs(v)).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtSigned = (v: number, sign: "" | "−") => (sign ? "−" : "") + fmtBRL(v);
export const fmtCompact = (v: number) => {
  const a = Math.abs(v);
  const n = a >= 1000 ? (a / 1000).toFixed(1).replace(".", ",") + "k" : a.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (v < 0 ? "−" : "") + "R$ " + n;
};

/** Converte texto digitado em pt-BR (1.234,56) para número. */
export function parseBRL(s: string): number {
  return parseFloat((s || "0").replace(/\./g, "").replace(",", ".")) || 0;
}
export function formatInput(v: number): string {
  return v ? v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "";
}
