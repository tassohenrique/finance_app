import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn, formatCurrency } from "@/lib/utils";

interface SummaryCardsProps {
  totalIncome: number;
  totalExpense: number;
}

export function SummaryCards({ totalIncome, totalExpense }: SummaryCardsProps) {
  const balance = totalIncome - totalExpense;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card className="sm:col-span-1">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted">Saldo do período</span>
          <span className="rounded-full bg-subtle p-1.5 text-ink">
            <Wallet size={16} />
          </span>
        </div>
        <p
          className={cn(
            "tabular mt-3 font-mono text-2xl font-semibold",
            balance >= 0 ? "text-ink" : "text-expense"
          )}
        >
          {formatCurrency(balance)}
        </p>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted">Receitas</span>
          <span className="rounded-full bg-income-soft p-1.5 text-income">
            <ArrowUpRight size={16} />
          </span>
        </div>
        <p className="tabular mt-3 font-mono text-2xl font-semibold text-income">
          {formatCurrency(totalIncome)}
        </p>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted">Despesas</span>
          <span className="rounded-full bg-expense-soft p-1.5 text-expense">
            <ArrowDownRight size={16} />
          </span>
        </div>
        <p className="tabular mt-3 font-mono text-2xl font-semibold text-expense">
          {formatCurrency(totalExpense)}
        </p>
      </Card>
    </div>
  );
}
