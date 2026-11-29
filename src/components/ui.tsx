import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

export function Button({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const styles = {
    primary: "bg-accent text-accent-fg hover:opacity-90",
    secondary: "border border-border-strong text-text hover:bg-surface-2",
    ghost: "text-text-2 hover:text-text hover:bg-surface-2",
  }[variant];
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md px-3 h-9 text-sm font-medium transition disabled:opacity-50 ${styles} ${className}`}
      {...props}
    />
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-md border border-border bg-surface p-5 ${className}`}>{children}</section>;
}

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`h-9 w-full rounded-md border border-border-strong bg-transparent px-3 text-sm text-text placeholder:text-text-2 focus:outline-none focus:ring-2 focus:ring-text/30 ${className}`}
      {...props}
    />
  );
}

export function Amount({ value, tone = "neutral" }: { value: number; tone?: "neutral" | "in" | "out" }) {
  const color = tone === "in" ? "text-green" : tone === "out" ? "text-red" : "text-text";
  const formatted = value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  return <span className={`font-mono tabular-nums ${color}`}>{formatted}</span>;
}
