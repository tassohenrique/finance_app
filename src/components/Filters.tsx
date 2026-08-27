import { Category, CATEGORIES } from "@/types";
import { Chip } from "@/components/ui/Chip";

interface FiltersProps {
  months: { key: string; label: string }[];
  selectedMonth: string | "todos";
  onMonthChange: (month: string | "todos") => void;
  selectedCategory: Category | "todas";
  onCategoryChange: (category: Category | "todas") => void;
}

export function Filters({
  months,
  selectedMonth,
  onMonthChange,
  selectedCategory,
  onCategoryChange,
}: FiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <select
          value={selectedMonth}
          onChange={(e) => onMonthChange(e.target.value as string | "todos")}
          className="h-9 shrink-0 rounded-lg border border-border bg-canvas px-3 text-sm text-ink focus-ring"
        >
          <option value="todos">Todos os meses</option>
          {months.map((m) => (
            <option key={m.key} value={m.key}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        <Chip active={selectedCategory === "todas"} onClick={() => onCategoryChange("todas")}>
          Todas as categorias
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c} active={selectedCategory === c} onClick={() => onCategoryChange(c)}>
            {c}
          </Chip>
        ))}
      </div>
    </div>
  );
}
