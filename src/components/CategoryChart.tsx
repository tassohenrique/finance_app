import { useMemo } from "react";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card } from "@/components/ui/Card";
import { Transaction } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface CategoryChartProps {
  transactions: Transaction[];
}

const CATEGORY_COLORS: Record<string, string> = {
  "Custo Fixo": "#A1A1AA",
  Lazer: "#A78BFA",
  "Gasolina / Transporte": "#FBBF24",
  Mercado: "#38BDF8",
  Compras: "#F472B6",
  Pets: "#2DD4BF",
  Outros: "#D4D4D8",
};

export function CategoryChart({ transactions }: CategoryChartProps) {
  const data = useMemo(() => {
    const totals = new Map<string, number>();
    let total = 0;

    transactions
      .filter((t) => t.type === "despesa")
      .forEach((t) => {
        totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
        total += t.amount;
      });

    return Array.from(totals, ([category, value]) => ({
      category,
      value,
      percentage: total > 0 ? (value / total) * 100 : 0,
    })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  if (data.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-10 text-center">
        <p className="text-sm font-medium text-ink">Sem despesas no período selecionado.</p>
        <p className="mt-1 text-sm text-muted">
          O gráfico de categorias aparece assim que houver despesas lançadas.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <p className="mb-4 text-sm font-medium text-ink">Despesas por categoria</p>
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="h-56 w-full sm:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="category"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] ?? "#A1A1AA"} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, _name, item) => [
                  `${formatCurrency(value)} (${item.payload.percentage.toFixed(1)}%)`,
                  item.payload.category,
                ]}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid rgb(var(--border))",
                  fontSize: 13,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="w-full space-y-2 sm:w-1/2">
          {data.map((entry) => (
            <li key={entry.category} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-ink">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: CATEGORY_COLORS[entry.category] ?? "#A1A1AA" }}
                />
                {entry.category}
              </span>
              <span className="tabular font-mono text-xs text-muted">
                {entry.percentage.toFixed(1)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
