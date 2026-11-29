import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
export function Button({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  const v = {
    primary: "bg-accent text-accent-fg hover:opacity-90",
    secondary: "border border-border-strong text-text hover:bg-surface-2",
    ghost: "text-text-2 hover:text-text hover:bg-surface-2",
    danger: "border border-red/40 text-red hover:bg-red/10",
  }[variant];
  return <button className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 h-8 text-[13px] font-medium transition disabled:opacity-40 disabled:pointer-events-none ${v} ${className}`} {...p} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-md border border-border bg-surface ${className}`}>{children}</section>;
}

const fieldBase = "w-full rounded-md border border-border-strong bg-transparent px-3 h-9 text-sm text-text placeholder:text-text-2 focus:outline-none focus:ring-2 focus:ring-text/25";
export function Input({ className = "", ...p }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${fieldBase} ${className}`} {...p} />;
}
export function Select({ className = "", ...p }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${fieldBase} ${className}`} {...p} />;
}
export function Textarea({ className = "", ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${fieldBase} h-auto min-h-20 py-2 ${className}`} {...p} />;
}

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs text-text-2">{label}</span>
      {children}
    </label>
  );
}

/** Pílula de filtro: tracejada quando inativa, sólida quando ativa. */
export function Chip({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`h-7 rounded-full px-3 text-xs transition ${active ? "bg-text text-bg font-medium" : "border border-dashed border-border-strong text-text-2 hover:text-text"}`}>
      {children}
    </button>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "green" | "red" | "amber" }) {
  const t = { neutral: "border-border-strong text-text-2", green: "border-green/40 text-green", red: "border-red/40 text-red", amber: "border-amber/40 text-amber" }[tone];
  return <span className={`inline-flex items-center rounded-full border px-2 h-5 text-[11px] whitespace-nowrap ${t}`}>{children}</span>;
}

export function Amount({ value, tone = "neutral", className = "" }: { value: string; tone?: "neutral" | "in" | "out" | "pos" | "neg"; className?: string }) {
  const c = { neutral: "text-text", in: "text-green", out: "text-red", pos: "text-green", neg: "text-red" }[tone];
  return <span className={`font-mono tabular-nums ${c} ${className}`}>{value}</span>;
}

export function Modal({ open, title, onClose, children, wide = false }: { open: boolean; title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} max-h-[90vh] overflow-y-auto rounded-md border border-border-strong bg-surface p-5`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          <button onClick={onClose} className="text-text-2 hover:text-text text-lg leading-none px-1" aria-label="Fechar">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
