import { useState } from "react";
import type { Cat } from "../lib/finance";
import { Button, Input, Modal } from "./ui";

const PALETTE = ["#3b82f6", "#22c55e", "#eab308", "#ef4444", "#8b5cf6", "#f97316", "#ec4899", "#06b6d4", "#818cf8", "#e879f9", "#34d399", "#71717a"];

export function Categories({ open, onClose, cats, onRename, onAdd, onRemove }: {
  open: boolean; onClose: () => void; cats: Cat[];
  onRename: (id: string, name: string) => void; onAdd: (name: string, color: string) => void; onRemove: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(PALETTE[0]);
  return (
    <Modal open={open} onClose={onClose} title="Categorias">
      <div className="space-y-2">
        {cats.map((c) => (
          <div key={c.id} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
            <Input defaultValue={c.name} onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== c.name) onRename(c.id, v); else e.target.value = c.name; }} />
            <Button variant="ghost" onClick={() => onRemove(c.id)} aria-label={`Remover ${c.name}`}>Remover</Button>
          </div>
        ))}
      </div>
      <div className="mt-5 border-t border-border pt-4 space-y-3">
        <p className="text-xs text-text-2">Nova categoria</p>
        <div className="flex gap-2">
          <Input placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} />
          <Button disabled={!name.trim()} onClick={() => { onAdd(name.trim(), color); setName(""); }}>Adicionar</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {PALETTE.map((p) => (
            <button key={p} type="button" onClick={() => setColor(p)} aria-label={p}
              className={`h-5 w-5 rounded-full ${color === p ? "ring-2 ring-text ring-offset-2 ring-offset-surface" : ""}`} style={{ background: p }} />
          ))}
        </div>
      </div>
    </Modal>
  );
}
