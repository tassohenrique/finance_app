import { supabase } from "@/lib/supabase";
import { Category, RecurringTemplate, Transaction, TransactionType } from "@/types";

interface TemplateRow {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  day_of_month: number;
  start_month: string;
  active: boolean;
}

function fromRow(row: TemplateRow): RecurringTemplate {
  return {
    id: row.id,
    description: row.description,
    amount: Number(row.amount),
    type: row.type,
    category: row.category,
    dayOfMonth: row.day_of_month,
    startMonth: row.start_month,
    active: row.active,
  };
}

export async function loadTemplates(userId: string): Promise<RecurringTemplate[]> {
  const { data, error } = await supabase
    .from("recurring_templates")
    .select("*")
    .eq("user_id", userId);

  if (error) {
    console.error("Erro ao carregar recorrências:", error.message);
    return [];
  }
  return (data as TemplateRow[]).map(fromRow);
}

export async function insertTemplate(
  userId: string,
  tpl: Omit<RecurringTemplate, "id">
): Promise<RecurringTemplate | null> {
  const { data, error } = await supabase
    .from("recurring_templates")
    .insert({
      user_id: userId,
      description: tpl.description,
      amount: tpl.amount,
      type: tpl.type,
      category: tpl.category,
      day_of_month: tpl.dayOfMonth,
      start_month: tpl.startMonth,
      active: tpl.active,
    })
    .select()
    .single();

  if (error) {
    console.error("Erro ao criar recorrência:", error.message);
    return null;
  }
  return fromRow(data as TemplateRow);
}

export async function deactivateTemplate(id: string): Promise<boolean> {
  const { error } = await supabase.from("recurring_templates").update({ active: false }).eq("id", id);
  if (error) {
    console.error("Erro ao parar recorrência:", error.message);
    return false;
  }
  return true;
}

// ------------------------------------------------------------------
// Lógica pura de datas (sem chamadas de rede) — igual à versão anterior.
// ------------------------------------------------------------------

function daysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

/** Soma 1 mês a uma chave "yyyy-mm". */
function addMonth(monthKeyStr: string): string {
  const [y, m] = monthKeyStr.split("-").map(Number);
  const nextM = m === 12 ? 1 : m + 1;
  const nextY = m === 12 ? y + 1 : y;
  return `${nextY}-${String(nextM).padStart(2, "0")}`;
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
 * A partir dos templates ativos, calcula quais lançamentos ainda faltam
 * (do início da recorrência até o mês seguinte ao atual) e retorna os
 * objetos prontos para inserir no banco — assim o aluguel aparece sozinho
 * todo mês, e o próximo mês já fica visível com antecedência para
 * planejamento.
 */
export function generateDueTransactions(
  templates: RecurringTemplate[],
  existing: Transaction[],
  todayIso: string
): Omit<Transaction, "id">[] {
  const currentMonth = todayIso.slice(0, 7);
  const lookaheadMonth = addMonth(currentMonth);
  const existingKeys = new Set(
    existing.filter((t) => t.recurringId).map((t) => `${t.recurringId}:${t.date.slice(0, 7)}`)
  );

  const generated: Omit<Transaction, "id">[] = [];

  templates
    .filter((tpl) => tpl.active)
    .forEach((tpl) => {
      monthsFromTo(tpl.startMonth, lookaheadMonth).forEach((monthKeyStr) => {
        const key = `${tpl.id}:${monthKeyStr}`;
        if (existingKeys.has(key)) return;

        const [y, m] = monthKeyStr.split("-").map(Number);
        const day = Math.min(tpl.dayOfMonth, daysInMonth(y, m - 1));
        const date = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        generated.push({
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
