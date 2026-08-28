import { Pencil, Repeat, Trash2 } from "lucide-react";
import { Transaction } from "@/types";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/Card";

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  onStopRecurring: (recurringId: string) => void;
}

const categoryDot: Record<string, string> = {
  "Custo Fixo": "bg-zinc-400",
  Lazer: "bg-violet-400",
  "Gasolina / Transporte": "bg-amber-400",
  Mercado: "bg-sky-400",
  Compras: "bg-pink-400",
  Pets: "bg-teal-400",
  Salário: "bg-income",
  Freelance: "bg-emerald-400",
  Bonificação: "bg-lime-400",
  Investimentos: "bg-cyan-400",
  Outros: "bg-zinc-300",
};

export function TransactionList({ transactions, onDelete, onEdit, onStopRecurring }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-sm font-medium text-ink">Nenhum lançamento por aqui.</p>
        <p className="mt-1 text-sm text-muted">
          Ajuste os filtros ou adicione uma nova transação para começar.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-0">
      <ul className="divide-y divide-border">
        {transactions.map((t) => (
          <li
            key={t.id}
            className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-subtle/60"
          >
            <span
              className={cn("h-2 w-2 shrink-0 rounded-full", categoryDot[t.category] ?? "bg-zinc-300")}
            />

            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 truncate text-sm font-medium text-ink">
                <span className="truncate">{t.description}</span>
                {t.recurringId && (
                  <span title="Lançamento recorrente" className="shrink-0 text-muted">
                    <Repeat size={12} />
                  </span>
                )}
              </p>
              <p className="text-xs text-muted">
                {t.category} · {formatDate(t.date)}
              </p>
            </div>

            <span
              className={cn(
                "tabular shrink-0 font-mono text-sm font-semibold",
                t.type === "receita" ? "text-income" : "text-expense"
              )}
            >
              {t.type === "receita" ? "+" : "−"} {formatCurrency(t.amount)}
            </span>

            <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              {t.recurringId && (
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Parar a repetição automática deste lançamento? Os lançamentos já criados continuam no histórico."
                      )
                    ) {
                      onStopRecurring(t.recurringId!);
                    }
                  }}
                  aria-label="Parar repetição automática"
                  title="Parar repetição automática"
                  className="rounded-md p-1.5 text-muted hover:bg-subtle hover:text-ink focus-ring"
                >
                  <Repeat size={15} />
                </button>
              )}
              <button
                onClick={() => onEdit(t)}
                aria-label={`Editar lançamento ${t.description}`}
                className="rounded-md p-1.5 text-muted hover:bg-subtle hover:text-ink focus-ring"
              >
                <Pencil size={15} />
              </button>
              <button
                onClick={() => onDelete(t.id)}
                aria-label={`Remover lançamento ${t.description}`}
                className="rounded-md p-1.5 text-muted hover:bg-expense-soft hover:text-expense focus-ring"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
