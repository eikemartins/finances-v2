import { fmtBRL, fmtCompact, MO_PT, yearReport, type FinData } from "../lib/finance";
import { Button, Card, Modal } from "./ui";

export function Report({ open, onClose, data, year, setYear }: { open: boolean; onClose: () => void; data: FinData; year: number; setYear: (y: number) => void }) {
  const r = yearReport(data, year);
  return (
    <Modal open={open} onClose={onClose} title={`Relatório ${year}`} wide>
      <div className="mb-4 flex items-center justify-end gap-2">
        <Button variant="secondary" onClick={() => setYear(year - 1)}>←</Button>
        <span className="w-14 text-center font-mono text-sm">{year}</span>
        <Button variant="secondary" onClick={() => setYear(year + 1)}>→</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4"><p className="text-xs text-text-2">Total receitas</p><p className="mt-1 font-mono text-lg text-green">{fmtBRL(r.totalRec)}</p></Card>
        <Card className="p-4"><p className="text-xs text-text-2">Total despesas</p><p className="mt-1 font-mono text-lg text-red">{fmtBRL(r.totalDesp)}</p></Card>
        <Card className="p-4"><p className="text-xs text-text-2">Saldo do ano</p><p className={`mt-1 font-mono text-lg ${r.totalBal >= 0 ? "text-green" : "text-red"}`}>{fmtBRL(r.totalBal)}</p></Card>
      </div>
      {(r.best || r.worst) && (
        <p className="mt-3 text-xs text-text-2">
          {r.best && <>Melhor mês: <span className="text-text">{MO_PT[r.best.m]}</span> ({fmtCompact(r.best.bal)}) </>}
          {r.worst && <>· Pior mês: <span className="text-text">{MO_PT[r.worst.m]}</span> ({fmtCompact(r.worst.bal)})</>}
        </p>
      )}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead className="border-b border-border text-xs text-text-2">
            <tr><th className="px-3 py-2 text-left font-normal">Mês</th><th className="px-3 py-2 text-right font-normal">Receitas</th><th className="px-3 py-2 text-right font-normal">Despesas</th><th className="px-3 py-2 text-right font-normal">Saldo</th></tr>
          </thead>
          <tbody>
            {r.rows.map((row) => {
              const empty = row.r === 0 && row.d === 0;
              return (
                <tr key={row.m} className="border-b border-border last:border-0">
                  <td className="px-3 py-2">{MO_PT[row.m]}</td>
                  {empty ? (
                    <td colSpan={3} className="px-3 py-2 text-right text-xs text-text-2">sem lançamentos</td>
                  ) : (
                    <>
                      <td className="px-3 py-2 text-right font-mono text-xs text-green">
                        {fmtBRL(row.r)}
                        <div className="ml-auto mt-1 h-0.5 w-full overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-green" style={{ width: `${(row.r / r.max) * 100}%` }} /></div>
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-xs text-red">
                        {fmtBRL(row.d)}
                        <div className="ml-auto mt-1 h-0.5 w-full overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-red" style={{ width: `${(row.d / r.max) * 100}%` }} /></div>
                      </td>
                      <td className={`px-3 py-2 text-right font-mono text-sm ${row.bal >= 0 ? "text-green" : "text-red"}`}>{fmtBRL(row.bal)}</td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
