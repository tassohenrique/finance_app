import { RecurringTemplate, Transaction } from "@/types";

function templatesKey(userId: string) {
  return `financas:recurring:${userId}`;
}

export function loadTemplates(userId: string): RecurringTemplate[] {
  try {
    return JSON.parse(localStorage.getItem(templatesKey(userId)) ?? "[]") as RecurringTemplate[];
  } catch {
    return [];
  }
}

export function saveTemplates(userId: string, templates: RecurringTemplate[]) {
  localStorage.setItem(templatesKey(userId), JSON.stringify(templates));
}

function daysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

/** Lista de meses "yyyy-mm", do início ao fim, inclusive. */
function monthsFromTo(startMonth: string, endMonth: string): string[] {
  const [sy, sm] = startMonth.split("-").map(Number);
  const [ey, em] = endMonth.split("-").map(Number);
  const months: string[] = [];
  let y = sy;
  let m = sm;
  while (y < ey || (y === ey && m <= em)) {
    months.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return months;
}

/**
 * Verifica os templates ativos e cria os lançamentos que ainda não existem
 * para os meses entre o início da recorrência e o mês atual — assim o
 * aluguel (por exemplo) aparece sozinho todo mês, sem relançar manualmente.
 */
export function generateDueTransactions(
  templates: RecurringTemplate[],
  existing: Transaction[],
  todayIso: string
): Transaction[] {
  const currentMonth = todayIso.slice(0, 7);
  const existingKeys = new Set(
    existing.filter((t) => t.recurringId).map((t) => `${t.recurringId}:${t.date.slice(0, 7)}`)
  );

  const generated: Transaction[] = [];

  templates
    .filter((tpl) => tpl.active)
    .forEach((tpl) => {
      monthsFromTo(tpl.startMonth, currentMonth).forEach((monthKeyStr) => {
        const key = `${tpl.id}:${monthKeyStr}`;
        if (existingKeys.has(key)) return;

        const [y, m] = monthKeyStr.split("-").map(Number);
        const day = Math.min(tpl.dayOfMonth, daysInMonth(y, m - 1));
        const date = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        generated.push({
          id: crypto.randomUUID(),
          description: tpl.description,
          amount: tpl.amount,
          type: tpl.type,
          date,
          category: tpl.category,
          recurringId: tpl.id,
        });
      });
    });

  return generated;
}
