import { useState } from "react";
import { Amount, Button, Card, Input } from "./components/ui";

export default function App() {
  const [dark, setDark] = useState(true);
  const toggle = () => {
    document.documentElement.classList.toggle("dark", !dark);
    setDark(!dark);
  };

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-bg text-text">
        <header className="flex items-center justify-between border-b border-border px-6 h-14">
          <span className="font-semibold tracking-tight">Finances</span>
          <Button variant="ghost" onClick={toggle}>{dark ? "Tema claro" : "Tema escuro"}</Button>
        </header>
        <main className="mx-auto max-w-3xl space-y-6 p-6">
          <h1 className="text-2xl font-semibold tracking-tight">Cash flow</h1>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card><p className="text-sm text-text-2">Receitas</p><Amount value={8400} tone="in" /></Card>
            <Card><p className="text-sm text-text-2">Despesas</p><Amount value={3150.5} tone="out" /></Card>
            <Card><p className="text-sm text-text-2">Saldo</p><Amount value={5249.5} /></Card>
          </div>
          <Card>
            <div className="flex gap-2">
              <Input placeholder="Descrição" />
              <Button>Adicionar</Button>
              <Button variant="secondary">Cancelar</Button>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
